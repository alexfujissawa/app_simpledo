import crypto from 'node:crypto';

const DEFAULT_SUPABASE_URL = 'https://uwsdqrdzfvijezasoswp.supabase.co';
const DEFAULT_NOTIFICATION_URL = 'https://app-simpledo.vercel.app/api/square-webhook';
const VALID_PLANS = new Set(['monthly', 'annual', 'lifetime']);
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SQUARE_VERSION = '2024-10-17';

export function verifySquareSignature(rawBody, signatureHeader, signatureKey, notificationUrl) {
  if (!rawBody || !signatureHeader || !signatureKey || !notificationUrl) {
    return false;
  }

  try {
    const payload = `${notificationUrl}${rawBody}`;
    const expected = crypto
      .createHmac('sha256', signatureKey)
      .update(payload, 'utf8')
      .digest('base64');

    const providedBuf = Buffer.from(String(signatureHeader).trim(), 'utf8');
    const expectedBuf = Buffer.from(expected, 'utf8');

    if (providedBuf.length !== expectedBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(providedBuf, expectedBuf);
  } catch {
    return false;
  }
}

export function resolvePlanFromPayment({ metadata, orderMetadata, amountMoney, note } = {}) {
  const explicitPlan =
    metadata?.plan_id ||
    metadata?.planId ||
    orderMetadata?.plan_id ||
    orderMetadata?.planId ||
    null;

  if (explicitPlan && VALID_PLANS.has(String(explicitPlan).toLowerCase())) {
    return String(explicitPlan).toLowerCase();
  }

  if (amountMoney && amountMoney.amount != null) {
    const currency = (amountMoney.currency || 'JPY').toUpperCase();
    const amount = Number(amountMoney.amount);

    if (currency === 'JPY' && Number.isFinite(amount)) {
      const monthlyPrice = Number(process.env.SQUARE_PRICE_MONTHLY || 290);
      const annualPrice = Number(process.env.SQUARE_PRICE_ANNUAL || 1990);
      const lifetimePrice = Number(process.env.SQUARE_PRICE_LIFETIME || 2990);

      if (amount === lifetimePrice) return 'lifetime';
      if (amount === annualPrice) return 'annual';
      if (amount === monthlyPrice) return 'monthly';
    }
  }

  if (typeof note === 'string' && note.trim()) {
    const normalized = note.toLowerCase();
    if (normalized.includes('vitalício') || normalized.includes('vitalicio') || normalized.includes('lifetime')) {
      return 'lifetime';
    }
    if (normalized.includes('anual') || normalized.includes('annual')) {
      return 'annual';
    }
    if (normalized.includes('mensal') || normalized.includes('monthly')) {
      return 'monthly';
    }
  }

  return null;
}

export function computeExpiresAt(planId, baseDate = new Date()) {
  if (planId === 'lifetime') return null;
  if (planId === 'annual') {
    return new Date(baseDate.getTime() + 370 * 24 * 60 * 60 * 1000).toISOString();
  }
  if (planId === 'monthly') {
    return new Date(baseDate.getTime() + 32 * 24 * 60 * 60 * 1000).toISOString();
  }
  return null;
}

function getSquareBaseUrl() {
  return process.env.SQUARE_ENV === 'sandbox'
    ? 'https://connect.squareupsandbox.com'
    : 'https://connect.squareup.com';
}

async function fetchSquareJson(path, accessToken) {
  if (!accessToken) return null;
  try {
    const res = await fetch(`${getSquareBaseUrl()}${path}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Square-Version': SQUARE_VERSION,
        'Content-Type': 'application/json',
      },
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error(`Square API GET ${path} failed (${res.status}):`, errText);
      return null;
    }
    return await res.json();
  } catch (err) {
    console.error(`Square API GET ${path} error:`, err);
    return null;
  }
}

async function callSupabaseRpc(fnName, params, supabaseUrl, serviceRoleKey) {
  const headers = {
    apikey: serviceRoleKey,
    'Content-Type': 'application/json',
  };
  if (!serviceRoleKey.startsWith('sb_secret_')) {
    headers.Authorization = `Bearer ${serviceRoleKey}`;
  }

  const res = await fetch(`${supabaseUrl}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const bodyText = await res.text().catch(() => '');
    throw new Error(`Supabase RPC ${fnName} failed (${res.status}): ${bodyText}`);
  }

  return await res.json().catch(() => ({ ok: true }));
}

export async function GET() {
  const serviceRoleKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const configured = Boolean(
    process.env.SQUARE_WEBHOOK_SIGNATURE_KEY && serviceRoleKey
  );
  return Response.json({
    ok: true,
    service: 'square-webhook',
    configured,
  });
}

export async function POST(request) {
  const signatureKey = process.env.SQUARE_WEBHOOK_SIGNATURE_KEY;
  const serviceRoleKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;

  if (!signatureKey || !serviceRoleKey) {
    console.error(
      'square-webhook misconfigured: missing SQUARE_WEBHOOK_SIGNATURE_KEY or SUPABASE_SECRET_KEY/SUPABASE_SERVICE_ROLE_KEY'
    );
    return Response.json({ error: 'Webhook server not configured' }, { status: 500 });
  }

  const rawBody = await request.text();
  const signatureHeader = request.headers.get('x-square-hmacsha256-signature');
  const notificationUrl =
    process.env.SQUARE_WEBHOOK_NOTIFICATION_URL || DEFAULT_NOTIFICATION_URL;

  if (!verifySquareSignature(rawBody, signatureHeader, signatureKey, notificationUrl)) {
    console.error('square-webhook rejected invalid Square HMAC signature');
    return Response.json({ error: 'Invalid signature' }, { status: 403 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const eventType = event?.type || '';
  const squareToken = process.env.SQUARE_ACCESS_TOKEN;

  try {
    if (eventType === 'payment.updated' || eventType === 'payment.created') {
      let payment = event?.data?.object?.payment;
      if (!payment || payment.status !== 'COMPLETED') {
        return Response.json({
          received: true,
          ignored: true,
          reason: 'payment_not_completed',
        });
      }

      const paymentId = payment.id;
      let orderId = payment.order_id || null;
      let customerId = payment.customer_id || null;
      let buyerEmail = payment.buyer_email_address || null;
      let userIdCandidate = payment.reference_id || null;
      let amountMoney = payment.amount_money || payment.total_money || null;
      let note = payment.note || null;
      let orderMetadata = null;

      let planId = resolvePlanFromPayment({
        metadata: payment.metadata,
        amountMoney,
        note,
      });

      if (squareToken && (!buyerEmail || !userIdCandidate || !planId)) {
        if ((!buyerEmail || !orderId || !customerId) && paymentId) {
          const paymentResp = await fetchSquareJson(`/v2/payments/${paymentId}`, squareToken);
          if (paymentResp?.payment) {
            payment = paymentResp.payment;
            orderId = orderId || payment.order_id || null;
            customerId = customerId || payment.customer_id || null;
            buyerEmail = buyerEmail || payment.buyer_email_address || null;
            userIdCandidate = userIdCandidate || payment.reference_id || null;
            amountMoney = amountMoney || payment.amount_money || payment.total_money || null;
            note = note || payment.note || null;
          }
        }

        if (orderId) {
          const orderResp = await fetchSquareJson(`/v2/orders/${orderId}`, squareToken);
          const order = orderResp?.order;
          if (order) {
            orderMetadata = order.metadata || null;
            customerId = customerId || order.customer_id || null;
            userIdCandidate =
              userIdCandidate || order.metadata?.user_id || order.reference_id || null;
            buyerEmail =
              buyerEmail || order.fulfillments?.[0]?.recipient?.email_address || null;
            if (!note && order.line_items?.[0]?.name) {
              note = order.line_items[0].name;
            }
          }
        }

        if (!buyerEmail && customerId) {
          const customerResp = await fetchSquareJson(`/v2/customers/${customerId}`, squareToken);
          buyerEmail = customerResp?.customer?.email_address || null;
        }

        planId = resolvePlanFromPayment({
          metadata: payment?.metadata,
          orderMetadata,
          amountMoney,
          note,
        });
      }

      const validUserId =
        userIdCandidate && UUID_REGEX.test(String(userIdCandidate).trim())
          ? String(userIdCandidate).trim()
          : null;

      const expiresAt = computeExpiresAt(planId);
      const amountInt =
        amountMoney?.amount != null && Number.isFinite(Number(amountMoney.amount))
          ? Math.round(Number(amountMoney.amount))
          : null;

      const result = await callSupabaseRpc(
        'apply_square_payment',
        {
          p_square_payment_id: paymentId,
          p_square_order_id: orderId,
          p_square_customer_id: customerId,
          p_event_type: eventType,
          p_buyer_email: buyerEmail ? String(buyerEmail).trim() : null,
          p_user_id: validUserId,
          p_plan_id: planId,
          p_amount_jpy: amountInt,
          p_currency: amountMoney?.currency || 'JPY',
          p_expires_at: expiresAt,
          p_raw_payload: {
            event_id: event.event_id || null,
            type: eventType,
            payment_id: paymentId,
            order_id: orderId,
            customer_id: customerId,
            status: payment.status,
          },
        },
        supabaseUrl,
        serviceRoleKey
      );

      return Response.json({ received: true, result });
    }

    if (eventType === 'refund.updated') {
      const refund = event?.data?.object?.refund;
      if (refund?.status === 'COMPLETED' && refund?.payment_id) {
        const result = await callSupabaseRpc(
          'revoke_square_payment',
          {
            p_square_payment_id: refund.payment_id,
            p_square_customer_id: null,
            p_reason: 'refunded',
          },
          supabaseUrl,
          serviceRoleKey
        );
        return Response.json({ received: true, result });
      }
      return Response.json({ received: true, ignored: true });
    }

    if (eventType === 'subscription.updated') {
      const subscription = event?.data?.object?.subscription;
      if (subscription?.status === 'CANCELED' && subscription?.customer_id) {
        const result = await callSupabaseRpc(
          'revoke_square_payment',
          {
            p_square_payment_id: null,
            p_square_customer_id: subscription.customer_id,
            p_reason: 'canceled',
          },
          supabaseUrl,
          serviceRoleKey
        );
        return Response.json({ received: true, result });
      }
      return Response.json({ received: true, ignored: true });
    }

    return Response.json({ received: true, ignored: true });
  } catch (err) {
    console.error('square-webhook processing failed:', err);
    return Response.json({ error: 'Internal processing error' }, { status: 500 });
  }
}
