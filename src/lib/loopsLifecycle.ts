import {
  isDeliverableEmail,
  sendLoopsEvent,
  splitDisplayName,
  upsertLoopsContact,
  type LoopsResponse,
} from './loops.ts';

export const LOOPS_HOME_URL = 'https://whisk.travel/';
export const USER_SIGNED_UP_EVENT = 'user_signed_up';
export const CHECKOUT_COMPLETED_EVENT = 'checkout_completed';

export type LoopsPlanTier = 'free' | 'single_trip' | 'explorer' | 'cartographer' | 'lifetime';
export type PaidLoopsPlanTier = Exclude<LoopsPlanTier, 'free'>;

export interface SignupTripContext {
  destination?: string;
  tripLength?: string;
  previewUrl?: string;
}

export interface LoopsLifecycleResult {
  ok: boolean;
  skippedReason?: string;
  contact?: LoopsResponse;
  event?: LoopsResponse;
}

const SAMPLE_PREVIEW_CITIES = new Set(['sydney', 'rome', 'tokyo']);
const MAX_DESTINATION = 120;
const MAX_TRIP_LENGTH = 40;
const MAX_PREVIEW_URL = 300;

export function isLoopsConfigured(apiKey: string | undefined = process.env.LOOPS_API_KEY): boolean {
  return Boolean(typeof apiKey === 'string' && apiKey.trim());
}

/** Legacy Resend/SMTP welcome mail is the fallback only when Loops is not configured. */
export function shouldSendLegacyWelcomeEmail(
  apiKey: string | undefined = process.env.LOOPS_API_KEY
): boolean {
  return !isLoopsConfigured(apiKey);
}

export function mapPassportPlanToLoopsTier(plan: unknown): PaidLoopsPlanTier | null {
  if (typeof plan !== 'string') return null;
  const normalized = plan.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (
    normalized === 'single' ||
    normalized === 'single_trip' ||
    normalized === 'singletrip' ||
    normalized === 'wanderer_single'
  ) {
    return 'single_trip';
  }
  if (normalized === 'monthly' || normalized === 'explorer' || normalized === 'monthly_passport') {
    return 'explorer';
  }
  if (
    normalized === 'annual' ||
    normalized === 'cartographer' ||
    normalized === 'annual_passport' ||
    normalized === 'yearly'
  ) {
    return 'cartographer';
  }
  if (normalized === 'lifetime') return 'lifetime';
  return null;
}

export function isPaidLoopsPlanTier(planTier: unknown): planTier is PaidLoopsPlanTier {
  return (
    planTier === 'single_trip' ||
    planTier === 'explorer' ||
    planTier === 'cartographer' ||
    planTier === 'lifetime'
  );
}

function cleanText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

export function sanitizeSignupPreviewUrl(raw: unknown, fallback = LOOPS_HOME_URL): string {
  const value = cleanText(raw, MAX_PREVIEW_URL);
  if (!value) return fallback;
  try {
    const parsed = new URL(value, 'https://whisk.travel');
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return fallback;
    if (
      parsed.hostname !== 'whisk.travel' &&
      parsed.hostname !== 'www.whisk.travel' &&
      parsed.hostname !== 'localhost'
    ) {
      return fallback;
    }
    parsed.hash = '';
    return parsed.toString();
  } catch {
    if (value.startsWith('/') && !value.startsWith('//')) {
      return `https://whisk.travel${value.slice(0, 180)}`;
    }
    return fallback;
  }
}

export function previewUrlForDestination(destination: unknown): string {
  const city = cleanText(destination, MAX_DESTINATION).split(',')[0]?.trim().toLowerCase() || '';
  if (SAMPLE_PREVIEW_CITIES.has(city)) {
    return `https://whisk.travel/preview/${city}`;
  }
  if (city) {
    return `https://whisk.travel/?destination=${encodeURIComponent(cleanText(destination, MAX_DESTINATION))}`;
  }
  return LOOPS_HOME_URL;
}

export function sanitizeSignupTripContext(input: unknown): SignupTripContext {
  const payload = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
  const destination = cleanText(payload.destination ?? payload.draftDestination, MAX_DESTINATION);
  const tripLength = cleanText(
    payload.tripLength ?? payload.draftTripLength ?? payload.duration,
    MAX_TRIP_LENGTH
  );
  const previewRaw = payload.previewUrl ?? payload.draftPreviewUrl;
  const previewUrl = destination || previewRaw
    ? sanitizeSignupPreviewUrl(previewRaw, previewUrlForDestination(destination))
    : undefined;

  return {
    ...(destination ? { destination } : {}),
    ...(tripLength ? { tripLength } : {}),
    ...(previewUrl ? { previewUrl } : {}),
  };
}

export function buildUserSignedUpContactProperties(params: {
  marketingOptIn: boolean;
  planTier?: LoopsPlanTier;
  isPaid?: boolean;
  trip?: SignupTripContext;
  firstName?: string;
  lastName?: string;
  source?: string;
  userGroup?: string;
}): Record<string, string | number | boolean | null> {
  const trip = sanitizeSignupTripContext(params.trip || {});
  const planTier = params.planTier && isPaidLoopsPlanTier(params.planTier) ? params.planTier : 'free';
  const isPaid = Boolean(params.isPaid) || isPaidLoopsPlanTier(planTier);

  return {
    ...(params.firstName ? { firstName: params.firstName } : {}),
    ...(params.lastName ? { lastName: params.lastName } : {}),
    subscribed: params.marketingOptIn,
    marketingOptIn: params.marketingOptIn,
    planTier: isPaid ? planTier : 'free',
    isPaid,
    previewUrl: trip.previewUrl || LOOPS_HOME_URL,
    ...(trip.destination ? { destination: trip.destination } : {}),
    ...(trip.tripLength ? { tripLength: trip.tripLength } : {}),
    ...(params.userGroup ? { userGroup: params.userGroup } : {}),
    ...(params.source ? { source: params.source } : { source: 'whisk-web' }),
  };
}

export function buildCheckoutCompletedContactProperties(params: {
  planTier: PaidLoopsPlanTier;
  destination?: string | null;
}): Record<string, string | number | boolean | null> {
  const destination = cleanText(params.destination, MAX_DESTINATION);
  return {
    planTier: params.planTier,
    isPaid: true,
    ...(destination ? { destination } : {}),
  };
}

async function settleLoopsCall(promise: Promise<LoopsResponse>): Promise<LoopsResponse> {
  try {
    return await promise;
  } catch (err: any) {
    console.warn('Non-fatal Loops lifecycle warning:', err?.message || err);
    return { ok: false, skippedReason: 'NETWORK_ERROR' };
  }
}

export async function notifyLoopsUserSignedUp(params: {
  email: string;
  userId: string;
  displayName?: string | null;
  marketingOptIn: boolean;
  membershipTier?: string | null;
  trip?: SignupTripContext;
  mailingLists?: Record<string, boolean>;
  source?: string;
}): Promise<LoopsLifecycleResult> {
  if (!isLoopsConfigured()) {
    return { ok: false, skippedReason: 'LOOPS_API_KEY_NOT_CONFIGURED' };
  }
  if (!isDeliverableEmail(params.email)) {
    return { ok: false, skippedReason: 'NON_DELIVERABLE_EMAIL' };
  }

  const paidTier = mapPassportPlanToLoopsTier(params.membershipTier);
  const { firstName, lastName } = splitDisplayName(params.displayName);
  const trip = sanitizeSignupTripContext(params.trip || {});
  const contactProperties = buildUserSignedUpContactProperties({
    marketingOptIn: params.marketingOptIn,
    planTier: paidTier || 'free',
    isPaid: Boolean(paidTier),
    trip,
    firstName: firstName || 'Traveler',
    lastName,
    source: params.source || 'whisk-web',
    userGroup: params.membershipTier || 'Wanderer',
  });

  const contact = await settleLoopsCall(
    upsertLoopsContact({
      email: params.email,
      userId: params.userId,
      firstName: firstName || 'Traveler',
      lastName,
      subscribed: params.marketingOptIn,
      userGroup: params.membershipTier || 'Wanderer',
      source: params.source || 'whisk-web',
      mailingLists: params.mailingLists,
      properties: contactProperties,
    })
  );

  const event = await settleLoopsCall(
    sendLoopsEvent({
      email: params.email,
      userId: params.userId,
      eventName: USER_SIGNED_UP_EVENT,
      eventProperties: {
        marketingOptIn: params.marketingOptIn,
        tier: params.membershipTier || 'Wanderer',
        ...(trip.destination ? { destination: trip.destination } : {}),
        ...(trip.tripLength ? { tripLength: trip.tripLength } : {}),
        ...(trip.previewUrl ? { previewUrl: trip.previewUrl } : { previewUrl: LOOPS_HOME_URL }),
      },
      contactProperties,
      mailingLists: params.mailingLists,
      idempotencyKey: `signup-${params.userId}`,
    })
  );

  return { ok: Boolean(contact.ok || event.ok), contact, event };
}

export async function notifyLoopsCheckoutCompleted(params: {
  email?: string | null;
  userId?: string;
  plan: unknown;
  destination?: string | null;
  sessionId?: string | null;
  subscriptionId?: string | null;
  sendEvent?: boolean;
}): Promise<LoopsLifecycleResult> {
  if (!isLoopsConfigured()) {
    return { ok: false, skippedReason: 'LOOPS_API_KEY_NOT_CONFIGURED' };
  }
  if (!isDeliverableEmail(params.email)) {
    return { ok: false, skippedReason: 'NON_DELIVERABLE_EMAIL' };
  }

  const planTier = mapPassportPlanToLoopsTier(params.plan);
  if (!planTier) {
    return { ok: false, skippedReason: 'UNKNOWN_PLAN' };
  }

  const contactProperties = buildCheckoutCompletedContactProperties({
    planTier,
    destination: params.destination,
  });
  const destination = typeof contactProperties.destination === 'string' ? contactProperties.destination : undefined;
  const sendEvent = params.sendEvent !== false;
  const idempotencyKey = params.sessionId
    ? `checkout-${params.sessionId}`
    : params.subscriptionId
    ? `checkout-sub-${params.subscriptionId}-${planTier}`
    : params.userId
    ? `checkout-${params.userId}-${planTier}`
    : undefined;

  const contact = await settleLoopsCall(
    upsertLoopsContact({
      email: params.email,
      userId: params.userId,
      properties: contactProperties,
    })
  );

  let event: LoopsResponse | undefined;
  if (sendEvent) {
    event = await settleLoopsCall(
      sendLoopsEvent({
        email: params.email,
        userId: params.userId,
        eventName: CHECKOUT_COMPLETED_EVENT,
        eventProperties: {
          planTier,
          purchasedPlan: planTier,
          ...(destination ? { destination } : {}),
        },
        contactProperties,
        idempotencyKey,
      })
    );
  }

  return { ok: Boolean(contact.ok || event?.ok), contact, event };
}

export function fireAndForgetLoops(task: Promise<unknown>, label: string): void {
  void task.catch((err) => {
    console.warn(`Non-fatal ${label} warning:`, err?.message || err);
  });
}
