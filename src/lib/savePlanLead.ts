import { isDeliverableEmail } from './loops.ts';

export const SAVE_PLAN_SOURCE = 'whisk_save_plan';
export const SAVE_PLAN_EVENT = 'plan_saved';

export interface SavePlanLeadInput {
  email: string;
  destination: string;
  previewUrl: string;
  tripLength: string;
  source: typeof SAVE_PLAN_SOURCE;
}

export interface SavePlanLeadValidation {
  ok: boolean;
  error?: string;
  value?: SavePlanLeadInput;
}

const MAX_DESTINATION = 120;
const MAX_TRIP_LENGTH = 40;
const MAX_PREVIEW_URL = 300;

function cleanText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

export function sanitizePreviewUrl(raw: unknown, fallback = 'https://whisk.travel/preview/sydney'): string {
  const value = cleanText(raw, MAX_PREVIEW_URL);
  if (!value) return fallback;
  try {
    const parsed = new URL(value, 'https://whisk.travel');
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return fallback;
    if (parsed.hostname !== 'whisk.travel' && parsed.hostname !== 'www.whisk.travel' && parsed.hostname !== 'localhost') {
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

export function validateSavePlanLead(body: unknown): SavePlanLeadValidation {
  const payload = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  const emailRaw = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (!isDeliverableEmail(emailRaw)) {
    return { ok: false, error: 'Enter a real email address so we can send the Day 1 plan.' };
  }

  const destination = cleanText(payload.destination, MAX_DESTINATION) || 'your trip';
  const tripLength = cleanText(payload.tripLength, MAX_TRIP_LENGTH) || 'Day 1';
  const previewUrl = sanitizePreviewUrl(payload.previewUrl);

  return {
    ok: true,
    value: {
      email: emailRaw,
      destination,
      previewUrl,
      tripLength,
      source: SAVE_PLAN_SOURCE,
    },
  };
}
