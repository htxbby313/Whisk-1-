import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHECKOUT_COMPLETED_EVENT,
  USER_SIGNED_UP_EVENT,
  buildCheckoutCompletedContactProperties,
  buildUserSignedUpContactProperties,
  mapPassportPlanToLoopsTier,
  notifyLoopsCheckoutCompleted,
  notifyLoopsUserSignedUp,
  previewUrlForDestination,
  sanitizeSignupTripContext,
  shouldSendLegacyWelcomeEmail,
} from '../src/lib/loopsLifecycle.ts';
import { signupTripContextFromDraft } from '../src/lib/plannerDraft.ts';

function jsonResponse(status: number, body: unknown = { success: true }): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

test('legacy welcome email stays enabled only when Loops is not configured', () => {
  assert.equal(shouldSendLegacyWelcomeEmail(undefined), true);
  assert.equal(shouldSendLegacyWelcomeEmail(''), true);
  assert.equal(shouldSendLegacyWelcomeEmail('   '), true);
  assert.equal(shouldSendLegacyWelcomeEmail('loops_test_key'), false);
});

test('passport plans map onto Loops paid tiers used for suppression', () => {
  assert.equal(mapPassportPlanToLoopsTier('Single'), 'single_trip');
  assert.equal(mapPassportPlanToLoopsTier('Monthly'), 'explorer');
  assert.equal(mapPassportPlanToLoopsTier('Annual'), 'cartographer');
  assert.equal(mapPassportPlanToLoopsTier('Explorer'), 'explorer');
  assert.equal(mapPassportPlanToLoopsTier('Cartographer'), 'cartographer');
  assert.equal(mapPassportPlanToLoopsTier('Wanderer'), null);
});

test('signup trip context keeps destination, trip length, and a Whisk preview URL', () => {
  const trip = sanitizeSignupTripContext({
    destination: 'Tokyo, Japan',
    tripLength: '3 days',
    previewUrl: 'https://whisk.travel/preview/tokyo',
  });
  assert.equal(trip.destination, 'Tokyo, Japan');
  assert.equal(trip.tripLength, '3 days');
  assert.equal(trip.previewUrl, 'https://whisk.travel/preview/tokyo');
  assert.equal(previewUrlForDestination('Rome'), 'https://whisk.travel/preview/rome');
  assert.equal(
    sanitizeSignupTripContext({ previewUrl: 'https://evil.example/phish' }).previewUrl,
    'https://whisk.travel/'
  );

  const fromDraft = signupTripContextFromDraft({
    destination: 'Tokyo',
    duration: '4 days',
    budget: 'Mid-range',
    pace: 'Moderate',
  });
  assert.equal(fromDraft.destination, 'Tokyo');
  assert.equal(fromDraft.tripLength, '4 days');
  assert.equal(fromDraft.previewUrl, 'https://whisk.travel/preview/tokyo');
});

test('user_signed_up contact properties include free plan defaults and trip fields', () => {
  const properties = buildUserSignedUpContactProperties({
    marketingOptIn: true,
    trip: {
      destination: 'Tokyo',
      tripLength: '3 days',
      previewUrl: 'https://whisk.travel/preview/tokyo',
    },
  });
  assert.equal(properties.planTier, 'free');
  assert.equal(properties.isPaid, false);
  assert.equal(properties.destination, 'Tokyo');
  assert.equal(properties.tripLength, '3 days');
  assert.equal(properties.previewUrl, 'https://whisk.travel/preview/tokyo');
  assert.equal(properties.marketingOptIn, true);
});

test('checkout_completed contact properties mark the traveler as paid', () => {
  const properties = buildCheckoutCompletedContactProperties({
    planTier: 'explorer',
    destination: 'Lisbon',
  });
  assert.deepEqual(properties, {
    planTier: 'explorer',
    isPaid: true,
    destination: 'Lisbon',
  });
});

test('Loops lifecycle calls no-op when LOOPS_API_KEY is missing', async () => {
  const previous = process.env.LOOPS_API_KEY;
  delete process.env.LOOPS_API_KEY;
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = (async () => {
    called = true;
    return jsonResponse(200);
  }) as typeof fetch;

  try {
    const signup = await notifyLoopsUserSignedUp({
      email: 'traveler@example.com',
      userId: 'uid_free',
      marketingOptIn: true,
      trip: { destination: 'Tokyo', tripLength: '3 days' },
    });
    const checkout = await notifyLoopsCheckoutCompleted({
      email: 'traveler@example.com',
      userId: 'uid_free',
      plan: 'Monthly',
      sessionId: 'cs_test_missing_key',
    });
    assert.equal(signup.skippedReason, 'LOOPS_API_KEY_NOT_CONFIGURED');
    assert.equal(checkout.skippedReason, 'LOOPS_API_KEY_NOT_CONFIGURED');
    assert.equal(called, false);
  } finally {
    globalThis.fetch = originalFetch;
    if (previous === undefined) delete process.env.LOOPS_API_KEY;
    else process.env.LOOPS_API_KEY = previous;
  }
});

test('user_signed_up sends trip properties to Loops', async () => {
  const previous = process.env.LOOPS_API_KEY;
  process.env.LOOPS_API_KEY = 'loops_test_key';
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
  globalThis.fetch = (async (input, init) => {
    calls.push({
      url: String(input),
      body: JSON.parse(String(init?.body || '{}')) as Record<string, unknown>,
    });
    return jsonResponse(200);
  }) as typeof fetch;

  try {
    const result = await notifyLoopsUserSignedUp({
      email: 'Traveler@Example.com',
      userId: 'uid_tokyo',
      displayName: 'Ava Chen',
      marketingOptIn: true,
      membershipTier: 'Wanderer',
      trip: {
        destination: 'Tokyo',
        tripLength: '3 days',
        previewUrl: 'https://whisk.travel/preview/tokyo',
      },
    });
    assert.equal(result.ok, true);
    const eventCall = calls.find((call) => call.url.endsWith('/events/send'));
    assert.ok(eventCall);
    assert.equal(eventCall?.body.eventName, USER_SIGNED_UP_EVENT);
    assert.equal(eventCall?.body.email, 'traveler@example.com');
    assert.equal(eventCall?.body.destination, 'Tokyo');
    assert.equal(eventCall?.body.tripLength, '3 days');
    assert.equal(eventCall?.body.previewUrl, 'https://whisk.travel/preview/tokyo');
    assert.equal(eventCall?.body.planTier, 'free');
    assert.equal(eventCall?.body.isPaid, false);
  } finally {
    globalThis.fetch = originalFetch;
    if (previous === undefined) delete process.env.LOOPS_API_KEY;
    else process.env.LOOPS_API_KEY = previous;
  }
});

test('checkout_completed updates planTier and isPaid so paid users leave upgrade loops', async () => {
  const previous = process.env.LOOPS_API_KEY;
  process.env.LOOPS_API_KEY = 'loops_test_key';
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method?: string; body: Record<string, unknown>; idempotency?: string }> = [];
  globalThis.fetch = (async (input, init) => {
    const headers = new Headers(init?.headers);
    calls.push({
      url: String(input),
      method: init?.method,
      body: JSON.parse(String(init?.body || '{}')) as Record<string, unknown>,
      idempotency: headers.get('Idempotency-Key') || undefined,
    });
    return jsonResponse(200);
  }) as typeof fetch;

  try {
    const result = await notifyLoopsCheckoutCompleted({
      email: 'paid@example.com',
      userId: 'uid_paid',
      plan: 'Single',
      destination: 'Kyoto',
      sessionId: 'cs_test_single_trip',
    });
    assert.equal(result.ok, true);

    const contactCall = calls.find((call) => call.url.endsWith('/contacts/update'));
    const eventCall = calls.find((call) => call.url.endsWith('/events/send'));
    assert.ok(contactCall);
    assert.ok(eventCall);
    assert.equal(contactCall?.body.planTier, 'single_trip');
    assert.equal(contactCall?.body.isPaid, true);
    assert.equal(contactCall?.body.firstName, undefined);
    assert.equal(eventCall?.body.eventName, CHECKOUT_COMPLETED_EVENT);
    assert.equal(eventCall?.body.planTier, 'single_trip');
    assert.equal(eventCall?.body.isPaid, true);
    assert.equal(eventCall?.body.destination, 'Kyoto');
    assert.equal(eventCall?.idempotency, 'checkout-cs_test_single_trip');
    assert.equal((eventCall?.body.eventProperties as { purchasedPlan?: string } | undefined)?.purchasedPlan, 'single_trip');
  } finally {
    globalThis.fetch = originalFetch;
    if (previous === undefined) delete process.env.LOOPS_API_KEY;
    else process.env.LOOPS_API_KEY = previous;
  }
});

test('user_signed_up keeps paid planTier instead of resetting a paying contact to free', async () => {
  const previous = process.env.LOOPS_API_KEY;
  process.env.LOOPS_API_KEY = 'loops_test_key';
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
  globalThis.fetch = (async (input, init) => {
    calls.push({
      url: String(input),
      body: JSON.parse(String(init?.body || '{}')) as Record<string, unknown>,
    });
    return jsonResponse(200);
  }) as typeof fetch;

  try {
    const result = await notifyLoopsUserSignedUp({
      email: 'paid@example.com',
      userId: 'uid_paid_signup',
      marketingOptIn: true,
      membershipTier: 'Explorer',
    });
    assert.equal(result.ok, true);
    const eventCall = calls.find((call) => call.url.endsWith('/events/send'));
    assert.equal(eventCall?.body.planTier, 'explorer');
    assert.equal(eventCall?.body.isPaid, true);
  } finally {
    globalThis.fetch = originalFetch;
    if (previous === undefined) delete process.env.LOOPS_API_KEY;
    else process.env.LOOPS_API_KEY = previous;
  }
});

test('transient Loops errors stay non-fatal', async () => {
  const previous = process.env.LOOPS_API_KEY;
  process.env.LOOPS_API_KEY = 'loops_test_key';
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    throw new Error('socket hang up');
  }) as typeof fetch;

  try {
    const result = await notifyLoopsCheckoutCompleted({
      email: 'paid@example.com',
      userId: 'uid_paid',
      plan: 'Annual',
      sessionId: 'cs_test_network',
    });
    assert.equal(result.ok, false);
    assert.equal(result.contact?.skippedReason, 'NETWORK_ERROR');
  } finally {
    globalThis.fetch = originalFetch;
    if (previous === undefined) delete process.env.LOOPS_API_KEY;
    else process.env.LOOPS_API_KEY = previous;
  }
});
