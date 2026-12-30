import { isRealDeliverableEmail } from './emailService';
import {
  sendLoopsEvent,
  splitDisplayName,
  upsertLoopsContact,
  type LoopsApiResult,
} from './loopsService';

export const LOOPS_HOME_URL = 'https://whisk.travel/';
export const USER_SIGNED_UP_EVENT = 'user_signed_up';

export type LoopsPlanTier = 'free' | 'single_trip' | 'explorer' | 'cartographer' | 'lifetime';
export type PaidLoopsPlanTier = Exclude<LoopsPlanTier, 'free'>;

export interface SignupTripContext {
  destination?: string;
  tripLength?: string;
  previewUrl?: string;
}

const SAMPLE_PREVIEW_CITIES = new Set(['sydney', 'rome', 'tokyo']);
const MAX_DESTINATION = 120;
const MAX_TRIP_LENGTH = 40;
const MAX_PREVIEW_URL = 300;

export function isLoopsConfigured(apiKey: string | undefined = process.env.LOOPS_API_KEY): boolean {
  return Boolean(typeof apiKey === 'string' && apiKey.trim());
}

export function shouldSendLegacyWelcomeEmail(
  apiKey: string | undefined = process.env.LOOPS_API_KEY
): boolean {
  return !isLoopsConfigured(apiKey);
}

export function mapPassportPlanToLoopsTier(plan: unknown): PaidLoopsPlanTier | null {
  if (typeof plan !== 'string') return null;
  const normalized = plan.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (normalized === 'single' || normalized === 'single_trip' || normalized === 'singletrip') {
    return 'single_trip';
  }
  if (normalized === 'monthly' || normalized === 'explorer') return 'explorer';
  if (normalized === 'annual' || normalized === 'cartographer' || normalized === 'yearly') {
    return 'cartographer';
  }
  if (normalized === 'lifetime') return 'lifetime';
  return null;
}

function cleanText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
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

export function sanitizeSignupTripContext(input: unknown): SignupTripContext {
  const payload = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
  const destination = cleanText(payload.destination ?? payload.draftDestination, MAX_DESTINATION);
  const tripLength = cleanText(
    payload.tripLength ?? payload.draftTripLength ?? payload.duration,
    MAX_TRIP_LENGTH
  );
  const previewRaw = payload.previewUrl ?? payload.draftPreviewUrl;
  const previewUrl =
    destination || previewRaw
      ? sanitizeSignupPreviewUrl(previewRaw, previewUrlForDestination(destination))
      : undefined;

  return {
    ...(destination ? { destination } : {}),
    ...(tripLength ? { tripLength } : {}),
    ...(previewUrl ? { previewUrl } : {}),
  };
}

export function tripContextFromUserProfile(data: Record<string, unknown> | undefined): SignupTripContext {
  if (!data) return {};
  return sanitizeSignupTripContext({
    destination: data.draftDestination,
    tripLength: data.draftTripLength,
    previewUrl: data.draftPreviewUrl,
  });
}

async function settleLoopsCall(promise: Promise<LoopsApiResult>): Promise<LoopsApiResult> {
  try {
    return await promise;
  } catch {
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
}): Promise<{ ok: boolean; skippedReason?: string }> {
  if (!isLoopsConfigured()) {
    return { ok: false, skippedReason: 'LOOPS_API_KEY_NOT_CONFIGURED' };
  }
  if (!isRealDeliverableEmail(params.email)) {
    return { ok: false, skippedReason: 'NON_DELIVERABLE_EMAIL' };
  }

  const paidTier = mapPassportPlanToLoopsTier(params.membershipTier);
  const { firstName, lastName } = splitDisplayName(params.displayName);
  const trip = sanitizeSignupTripContext(params.trip || {});
  const planTier = paidTier || 'free';
  const isPaid = Boolean(paidTier);
  const contactProperties: Record<string, string | number | boolean | null> = {
    ...(firstName ? { firstName } : {}),
    ...(lastName ? { lastName } : {}),
    subscribed: params.marketingOptIn,
    marketingOptIn: params.marketingOptIn,
    planTier,
    isPaid,
    previewUrl: trip.previewUrl || LOOPS_HOME_URL,
    ...(trip.destination ? { destination: trip.destination } : {}),
    ...(trip.tripLength ? { tripLength: trip.tripLength } : {}),
    userGroup: params.membershipTier || 'Wanderer',
    source: 'whisk-firebase',
  };

  const contact = await settleLoopsCall(
    upsertLoopsContact({
      email: params.email,
      userId: params.userId,
      firstName,
      lastName,
      subscribed: params.marketingOptIn,
      userGroup: params.membershipTier || 'Wanderer',
      source: 'whisk-firebase',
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
        previewUrl: trip.previewUrl || LOOPS_HOME_URL,
      },
      contactProperties,
      mailingLists: params.mailingLists,
      idempotencyKey: `signup-${params.userId}`,
    })
  );

  return { ok: Boolean(contact.ok || event.ok) };
}
