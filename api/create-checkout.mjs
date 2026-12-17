import crypto from 'node:crypto';

const DEFAULT_SUPABASE_URL = 'https://uwsdqrdzfvijezasoswp.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_XHsCKFa-_RVtRTyLdm-aYg_aGfl6G6q';
const DEFAULT_APP_URL = 'https://app-simpledo.vercel.app';
const SQUARE_VERSION = '2024-10-17';

const STATIC_CHECKOUT_URLS = {
  monthly: 'https://mpago.la/29jvJ3m',
  annual: 'https://mpago.la/32e2iw6',
  lifetime: 'https://mpago.la/32e2iw6',
};

const PLAN_DETAILS = {
  monthly: {
    name: 'SimpleDo Mensal',
    amount: 290,
  },
  annual: {
    name: 'SimpleDo Anual',
    amount: 1990,
  },
  lifetime: {
    name: 'SimpleDo Vitalício',
    amount: 2990,
  },
};

function getSquareBaseUrl() {
  return process.env.SQUARE_ENV === 'sandbox'
    ? 'https://connect.squareupsandbox.com'
    : 'https://connect.squareup.com';
}

function getAppUrl(request) {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  try {
    const origin = new URL(request.url).origin;
    if (origin && origin.startsWith('http')) {
      return origin;
    }
  } catch {
    // ignore
  }
  return DEFAULT_APP_URL;
}

async function verifySupabaseUser(accessToken) {
  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
  const supabaseAnonKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    DEFAULT_SUPABASE_ANON_KEY;

  const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
    method: 'GET',
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    return null;
  }

  const user = await res.json().catch(() => null);
  return user?.id ? user : null;
}

export async function POST(request) {
  const authHeader = request.headers.get('authorization') || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const accessToken = match?.[1]?.trim();

  if (!accessToken) {
    return Response.json({ error: 'Authentication required' }, { status: 401 });
  }

  let user;
  try {
    user = await verifySupabaseUser(accessToken);
  } catch (err) {
    console.error('create-checkout Supabase user check error:', err);
    return Response.json({ error: 'Authentication check failed' }, { status: 401 });
  }

  if (!user) {
    return Response.json({ error: 'Invalid or expired session' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const planId = typeof body?.planId === 'string' ? body.planId.trim().toLowerCase() : '';
  if (!STATIC_CHECKOUT_URLS[planId]) {
    return Response.json({ error: 'Invalid planId' }, { status: 400 });
  }

  const staticUrl = STATIC_CHECKOUT_URLS[planId];
  const squareToken = process.env.SQUARE_ACCESS_TOKEN;
  const locationId = process.env.SQUARE_LOCATION_ID;

  if (!squareToken || !locationId) {
    return Response.json({
      url: staticUrl,
      mode: 'static',
      buyerEmail: user.email || null,
    });
  }

  const variationEnvMap = {
    monthly: process.env.SQUARE_PLAN_VARIATION_MONTHLY,
    annual: process.env.SQUARE_PLAN_VARIATION_ANNUAL,
  };

  if (planId !== 'lifetime' && !variationEnvMap[planId]) {
    return Response.json({
      url: staticUrl,
      mode: 'static',
      buyerEmail: user.email || null,
    });
  }

  const appUrl = getAppUrl(request);
  const redirectUrl = `${appUrl}/?pagamento=sucesso&plano=${planId}`;
  const planMeta = PLAN_DETAILS[planId];

  const payload =
    planId === 'lifetime'
      ? {
          idempotency_key: crypto.randomUUID(),
          order: {
            location_id: locationId,
            reference_id: user.id,
            metadata: {
              user_id: user.id,
              plan_id: 'lifetime',
            },
            line_items: [
              {
                name: planMeta.name,
                quantity: '1',
                base_price_money: {
                  amount: Number(process.env.SQUARE_PRICE_LIFETIME || planMeta.amount),
                  currency: 'JPY',
                },
              },
            ],
          },
          checkout_options: {
            redirect_url: redirectUrl,
            ask_for_shipping_address: false,
          },
          ...(user.email ? { pre_populated_data: { buyer_email: user.email } } : {}),
        }
      : {
          idempotency_key: crypto.randomUUID(),
          quick_pay: {
            name: planMeta.name,
            price_money: {
              amount: Number(
                planId === 'annual'
                  ? process.env.SQUARE_PRICE_ANNUAL || planMeta.amount
                  : process.env.SQUARE_PRICE_MONTHLY || planMeta.amount
              ),
              currency: 'JPY',
            },
            location_id: locationId,
          },
          checkout_options: {
            subscription_plan_id: variationEnvMap[planId],
            redirect_url: redirectUrl,
            ask_for_shipping_address: false,
          },
          description: `${planMeta.name} (${user.email || user.id})`,
          ...(user.email ? { pre_populated_data: { buyer_email: user.email } } : {}),
        };

  try {
    const res = await fetch(`${getSquareBaseUrl()}/v2/online-checkout/payment-links`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${squareToken}`,
        'Square-Version': SQUARE_VERSION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error(`Square Payment Link creation failed (${res.status}):`, errText);
      return Response.json({
        url: staticUrl,
        mode: 'static',
        buyerEmail: user.email || null,
      });
    }

    const data = await res.json();
    const dynamicUrl = data?.payment_link?.url || data?.payment_link?.long_url;

    if (!dynamicUrl) {
      console.error('Square Payment Link response missing URL:', data);
      return Response.json({
        url: staticUrl,
        mode: 'static',
        buyerEmail: user.email || null,
      });
    }

    return Response.json({
      url: dynamicUrl,
      mode: 'dynamic',
      buyerEmail: user.email || null,
    });
  } catch (err) {
    console.error('create-checkout Square API error:', err);
    return Response.json({
      url: staticUrl,
      mode: 'static',
      buyerEmail: user.email || null,
    });
  }
}
