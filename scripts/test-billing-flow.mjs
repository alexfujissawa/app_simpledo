import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

import {
  getTrialStatus,
  sanitizeReadingState,
  loadUserReadingState,
} from '../simpledo-app/src/services/storage.js';
import {
  verifySquareSignature,
  resolvePlanFromPayment,
  computeExpiresAt,
  POST as webhookPost,
} from '../api/square-webhook.mjs';
import { POST as createCheckoutPost } from '../api/create-checkout.mjs';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

function signSquareBody(rawBody, key, url) {
  return crypto
    .createHmac('sha256', key)
    .update(`${url}${rawBody}`, 'utf8')
    .digest('base64');
}

test('getTrialStatus covers unauthenticated, Day 0, Day 6, Day 7, Day 10, active, expired, and canceled', () => {
  const dayMs = 24 * 60 * 60 * 1000;
  const user = { id: '11111111-1111-1111-1111-111111111111', created_at: new Date().toISOString() };

  const unauth = getTrialStatus(null, null);
  assert.equal(unauth.isAuthenticated, false);
  assert.equal(unauth.isPremium, false);
  assert.equal(unauth.isTrialExpired, false);
  assert.equal(unauth.daysRemaining, 7);

  const day0 = getTrialStatus({ trial_started_at: new Date(Date.now() - 1000).toISOString(), subscription_status: 'free' }, user);
  assert.equal(day0.isPremium, false);
  assert.equal(day0.isTrialExpired, false);
  assert.equal(day0.daysRemaining, 7);
  assert.equal(day0.label, '7d grátis');

  const day6 = getTrialStatus({ trial_started_at: new Date(Date.now() - 6 * dayMs - 1000).toISOString(), subscription_status: 'free' }, user);
  assert.equal(day6.isPremium, false);
  assert.equal(day6.isTrialExpired, false);
  assert.equal(day6.daysRemaining, 1);
  assert.equal(day6.label, '1d grátis');

  const day7 = getTrialStatus({ trial_started_at: new Date(Date.now() - 7 * dayMs - 1000).toISOString(), subscription_status: 'free' }, user);
  assert.equal(day7.isPremium, false);
  assert.equal(day7.isTrialExpired, true);
  assert.equal(day7.daysRemaining, 0);
  assert.equal(day7.label, 'Teste encerrado');

  const day10 = getTrialStatus({ trial_started_at: new Date(Date.now() - 10 * dayMs).toISOString(), subscription_status: 'free' }, user);
  assert.equal(day10.isPremium, false);
  assert.equal(day10.isTrialExpired, true);
  assert.equal(day10.daysRemaining, 0);

  const lifetime = getTrialStatus(
    {
      trial_started_at: new Date(Date.now() - 30 * dayMs).toISOString(),
      subscription_status: 'premium',
      plan_id: 'lifetime',
      subscription_expires_at: null,
    },
    user
  );
  assert.equal(lifetime.isPremium, true);
  assert.equal(lifetime.isTrialExpired, false);
  assert.equal(lifetime.label, 'Vitalício Ativo');

  const activeAnnual = getTrialStatus(
    {
      trial_started_at: new Date(Date.now() - 30 * dayMs).toISOString(),
      subscription_status: 'premium',
      plan_id: 'annual',
      subscription_expires_at: new Date(Date.now() + 30 * dayMs).toISOString(),
    },
    user
  );
  assert.equal(activeAnnual.isPremium, true);
  assert.equal(activeAnnual.isTrialExpired, false);
  assert.equal(activeAnnual.label, 'Anual Ativo');

  const activeMonthly = getTrialStatus(
    {
      trial_started_at: new Date(Date.now() - 30 * dayMs).toISOString(),
      subscription_status: 'premium',
      plan_id: 'monthly',
      subscription_expires_at: new Date(Date.now() + 10 * dayMs).toISOString(),
    },
    user
  );
  assert.equal(activeMonthly.isPremium, true);
  assert.equal(activeMonthly.label, 'Mensal Ativo');

  const expiredSub = getTrialStatus(
    {
      trial_started_at: new Date(Date.now() - 40 * dayMs).toISOString(),
      subscription_status: 'premium',
      plan_id: 'monthly',
      subscription_expires_at: new Date(Date.now() - 2 * dayMs).toISOString(),
    },
    user
  );
  assert.equal(expiredSub.isPremium, false);
  assert.equal(expiredSub.isTrialExpired, true);

  const canceled = getTrialStatus(
    {
      trial_started_at: new Date(Date.now() - 40 * dayMs).toISOString(),
      subscription_status: 'canceled',
      plan_id: 'monthly',
    },
    user
  );
  assert.equal(canceled.isPremium, false);
  assert.equal(canceled.isTrialExpired, true);
});

test('sanitizeReadingState and loadUserReadingState strip forged subscription and trialStartedAt from legacy state', () => {
  const prevStorage = globalThis.localStorage;
  const mem = createMemoryStorage();
  globalThis.localStorage = mem;

  try {
    mem.setItem(
      'simpledo_v2_state',
      JSON.stringify({
        activePlan: { id: 'plan-1', name: 'Meu Plano' },
        savedPlans: [{ id: 'plan-0', name: 'Antigo' }],
        highlights: { '0:0:1': 'amber' },
        readingSpeed: 'fast',
        bibleVersion: 'blivre',
        subscription: { planId: 'lifetime', status: 'active' },
        trialStartedAt: '2099-01-01T00:00:00.000Z',
      })
    );

    const directSanitized = sanitizeReadingState(JSON.parse(mem.getItem('simpledo_v2_state')));
    assert.equal('subscription' in directSanitized, false);
    assert.equal('trialStartedAt' in directSanitized, false);
    assert.equal(directSanitized.activePlan.id, 'plan-1');

    const loaded = loadUserReadingState('user-abc');
    assert.equal('subscription' in loaded, false);
    assert.equal('trialStartedAt' in loaded, false);
    assert.equal(loaded.activePlan.id, 'plan-1');
    assert.equal(loaded.highlights['0:0:1'], 'amber');
    assert.equal(mem.getItem('simpledo_v2_state'), null);

    const storedV3 = JSON.parse(mem.getItem('simpledo_v3_user_user-abc'));
    assert.equal('subscription' in storedV3, false);
    assert.equal('trialStartedAt' in storedV3, false);
  } finally {
    if (prevStorage === undefined) {
      delete globalThis.localStorage;
    } else {
      globalThis.localStorage = prevStorage;
    }
  }
});

test('square-webhook signature verification, plan resolution, and POST handlers', async () => {
  const sigKey = 'test-square-signing-secret';
  const notifUrl = 'https://app-simpledo.vercel.app/api/square-webhook';
  const body = JSON.stringify({ type: 'payment.updated', data: { object: { payment: { id: 'pay_1', status: 'PENDING' } } } });
  const validSig = signSquareBody(body, sigKey, notifUrl);

  assert.equal(verifySquareSignature(body, validSig, sigKey, notifUrl), true);
  assert.equal(verifySquareSignature(body, 'wrong-sig', sigKey, notifUrl), false);
  assert.equal(verifySquareSignature(body, '', sigKey, notifUrl), false);

  assert.equal(resolvePlanFromPayment({ amountMoney: { amount: 290, currency: 'JPY' } }), 'monthly');
  assert.equal(resolvePlanFromPayment({ amountMoney: { amount: 1990, currency: 'JPY' } }), 'annual');
  assert.equal(resolvePlanFromPayment({ amountMoney: { amount: 2990, currency: 'JPY' } }), 'lifetime');
  assert.equal(computeExpiresAt('lifetime'), null);
  assert.ok(computeExpiresAt('monthly'));
  assert.ok(computeExpiresAt('annual'));

  const prevEnv = {
    SQUARE_WEBHOOK_SIGNATURE_KEY: process.env.SQUARE_WEBHOOK_SIGNATURE_KEY,
    SQUARE_WEBHOOK_NOTIFICATION_URL: process.env.SQUARE_WEBHOOK_NOTIFICATION_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
    SQUARE_ACCESS_TOKEN: process.env.SQUARE_ACCESS_TOKEN,
  };
  const prevFetch = globalThis.fetch;

  process.env.SQUARE_WEBHOOK_SIGNATURE_KEY = sigKey;
  process.env.SQUARE_WEBHOOK_NOTIFICATION_URL = notifUrl;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-secret';
  delete process.env.SUPABASE_SECRET_KEY;
  delete process.env.SQUARE_ACCESS_TOKEN;

  try {
    // 1. Invalid signature -> 403
    const badReq = new Request(notifUrl, {
      method: 'POST',
      headers: { 'x-square-hmacsha256-signature': 'bad' },
      body,
    });
    const badRes = await webhookPost(badReq);
    assert.equal(badRes.status, 403);

    // 2. PENDING payment -> 200 ignored
    const pendingReq = new Request(notifUrl, {
      method: 'POST',
      headers: { 'x-square-hmacsha256-signature': validSig },
      body,
    });
    const pendingRes = await webhookPost(pendingReq);
    assert.equal(pendingRes.status, 200);
    const pendingJson = await pendingRes.json();
    assert.equal(pendingJson.ignored, true);

    // 3. COMPLETED payments for 290, 1990, 2990 -> invokes apply_square_payment RPC
    const rpcCalls = [];
    globalThis.fetch = async (url, opts) => {
      rpcCalls.push({ url: String(url), headers: opts.headers, body: JSON.parse(opts.body) });
      return new Response(JSON.stringify({ status: 'applied' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };

    for (const [amount, expectedPlan] of [
      [290, 'monthly'],
      [1990, 'annual'],
      [2990, 'lifetime'],
    ]) {
      const completedPayload = JSON.stringify({
        type: 'payment.updated',
        data: {
          object: {
            payment: {
              id: `pay_${amount}`,
              order_id: `ord_${amount}`,
              customer_id: `cust_${amount}`,
              buyer_email_address: 'buyer@example.com',
              status: 'COMPLETED',
              amount_money: { amount, currency: 'JPY' },
            },
          },
        },
      });
      const req = new Request(notifUrl, {
        method: 'POST',
        headers: { 'x-square-hmacsha256-signature': signSquareBody(completedPayload, sigKey, notifUrl) },
        body: completedPayload,
      });
      const res = await webhookPost(req);
      assert.equal(res.status, 200);
      const lastCall = rpcCalls[rpcCalls.length - 1];
      assert.ok(lastCall.url.endsWith('/rest/v1/rpc/apply_square_payment'));
      assert.equal(lastCall.body.p_plan_id, expectedPlan);
      assert.equal(lastCall.body.p_buyer_email, 'buyer@example.com');
      assert.equal(lastCall.headers.apikey, 'service-role-secret');
      assert.equal(lastCall.headers.Authorization, 'Bearer service-role-secret');
    }

    // 3b. sb_secret_ key sends apikey without Authorization header
    process.env.SUPABASE_SECRET_KEY = 'sb_secret_test1234567890';
    const secretKeyPayload = JSON.stringify({
      type: 'payment.created',
      data: {
        object: {
          payment: {
            id: 'pay_secret_check',
            buyer_email_address: 'secret@example.com',
            status: 'COMPLETED',
            amount_money: { amount: 2990, currency: 'JPY' },
          },
        },
      },
    });
    const secretReq = new Request(notifUrl, {
      method: 'POST',
      headers: { 'x-square-hmacsha256-signature': signSquareBody(secretKeyPayload, sigKey, notifUrl) },
      body: secretKeyPayload,
    });
    const secretRes = await webhookPost(secretReq);
    assert.equal(secretRes.status, 200);
    const secretCall = rpcCalls[rpcCalls.length - 1];
    assert.equal(secretCall.headers.apikey, 'sb_secret_test1234567890');
    assert.equal('Authorization' in secretCall.headers, false);
    delete process.env.SUPABASE_SECRET_KEY;

    // 4. refund.updated -> invokes revoke_square_payment RPC
    const refundPayload = JSON.stringify({
      type: 'refund.updated',
      data: {
        object: {
          refund: {
            id: 'ref_1',
            payment_id: 'pay_2990',
            status: 'COMPLETED',
          },
        },
      },
    });
    const refundReq = new Request(notifUrl, {
      method: 'POST',
      headers: { 'x-square-hmacsha256-signature': signSquareBody(refundPayload, sigKey, notifUrl) },
      body: refundPayload,
    });
    const refundRes = await webhookPost(refundReq);
    assert.equal(refundRes.status, 200);
    const lastRpc = rpcCalls[rpcCalls.length - 1];
    assert.ok(lastRpc.url.endsWith('/rest/v1/rpc/revoke_square_payment'));
    assert.equal(lastRpc.body.p_square_payment_id, 'pay_2990');
  } finally {
    globalThis.fetch = prevFetch;
    for (const [k, v] of Object.entries(prevEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});

test('create-checkout enforces auth, validates planId, and falls back to static URL when Square API is unset', async () => {
  const prevFetch = globalThis.fetch;
  const prevToken = process.env.SQUARE_ACCESS_TOKEN;
  const prevLoc = process.env.SQUARE_LOCATION_ID;
  delete process.env.SQUARE_ACCESS_TOKEN;
  delete process.env.SQUARE_LOCATION_ID;

  try {
    // 1. Missing Authorization -> 401
    const unauthReq = new Request('https://app-simpledo.vercel.app/api/create-checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId: 'lifetime' }),
    });
    const unauthRes = await createCheckoutPost(unauthReq);
    assert.equal(unauthRes.status, 401);

    // Mock Supabase /auth/v1/user
    globalThis.fetch = async (url) => {
      if (String(url).endsWith('/auth/v1/user')) {
        return new Response(
          JSON.stringify({
            id: '11111111-1111-1111-1111-111111111111',
            email: 'user@example.com',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      throw new Error(`Unexpected fetch URL: ${url}`);
    };

    // 2. Invalid planId -> 400
    const badPlanReq = new Request('https://app-simpledo.vercel.app/api/create-checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-jwt',
      },
      body: JSON.stringify({ planId: 'invalid_plan' }),
    });
    const badPlanRes = await createCheckoutPost(badPlanReq);
    assert.equal(badPlanRes.status, 400);

    // 3. Valid planId without SQUARE_ACCESS_TOKEN -> static fallback URL
    const okReq = new Request('https://app-simpledo.vercel.app/api/create-checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-jwt',
      },
      body: JSON.stringify({ planId: 'lifetime' }),
    });
    const okRes = await createCheckoutPost(okReq);
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.url, 'https://mpago.la/32e2iw6');
    assert.equal(okJson.mode, 'static');
    assert.equal(okJson.buyerEmail, 'user@example.com');
  } finally {
    globalThis.fetch = prevFetch;
    if (prevToken !== undefined) process.env.SQUARE_ACCESS_TOKEN = prevToken;
    if (prevLoc !== undefined) process.env.SQUARE_LOCATION_ID = prevLoc;
  }
});
