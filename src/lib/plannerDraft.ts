import type { SearchParams } from '../../types';

export const PLANNER_DRAFT_KEY = 'whisk.plannerDraft';

export interface PlannerDraft {
  destination: string;
  startDate?: string;
  endDate?: string;
  duration: string;
  budget: SearchParams['budget'];
  pace: SearchParams['pace'];
  interests?: string[];
  accessibility?: string[];
  publishPublicGuide?: boolean;
  departureLocation?: string;
  departureAirport?: string;
  readyToGenerate?: boolean;
}

const DEFAULT_DRAFT: PlannerDraft = {
  destination: '',
  duration: '3 days',
  budget: 'Mid-range',
  pace: 'Moderate',
  interests: [],
  accessibility: [],
  publishPublicGuide: true,
};

function isBudget(value: unknown): value is SearchParams['budget'] {
  return value === 'Budget' || value === 'Mid-range' || value === 'Luxury';
}

function isPace(value: unknown): value is SearchParams['pace'] {
  return value === 'Relaxed' || value === 'Moderate' || value === 'Fast-paced';
}

function asStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function optionalText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export function readPlannerDraft(): PlannerDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PLANNER_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlannerDraft>;
    const destination = typeof parsed.destination === 'string' ? parsed.destination.trim() : '';
    if (!destination && !parsed.readyToGenerate) return null;
    return {
      destination,
      startDate: optionalText(parsed.startDate),
      endDate: optionalText(parsed.endDate),
      duration:
        typeof parsed.duration === 'string' && parsed.duration.trim()
          ? parsed.duration.trim()
          : DEFAULT_DRAFT.duration,
      budget: isBudget(parsed.budget) ? parsed.budget : DEFAULT_DRAFT.budget,
      pace: isPace(parsed.pace) ? parsed.pace : DEFAULT_DRAFT.pace,
      interests: asStringList(parsed.interests),
      accessibility: asStringList(parsed.accessibility),
      publishPublicGuide: parsed.publishPublicGuide !== false,
      departureLocation: optionalText(parsed.departureLocation),
      departureAirport: optionalText(parsed.departureAirport),
      readyToGenerate: Boolean(parsed.readyToGenerate),
    };
  } catch {
    return null;
  }
}

export function writePlannerDraft(draft: Partial<PlannerDraft>): PlannerDraft {
  const current = readPlannerDraft() || DEFAULT_DRAFT;
  const next: PlannerDraft = {
    destination:
      typeof draft.destination === 'string' ? draft.destination.trim() : current.destination,
    startDate: 'startDate' in draft ? optionalText(draft.startDate) : current.startDate,
    endDate: 'endDate' in draft ? optionalText(draft.endDate) : current.endDate,
    duration: draft.duration?.trim() || current.duration,
    budget: isBudget(draft.budget) ? draft.budget : current.budget,
    pace: isPace(draft.pace) ? draft.pace : current.pace,
    interests: Array.isArray(draft.interests) ? asStringList(draft.interests) : current.interests,
    accessibility: Array.isArray(draft.accessibility)
      ? asStringList(draft.accessibility)
      : current.accessibility,
    publishPublicGuide:
      typeof draft.publishPublicGuide === 'boolean'
        ? draft.publishPublicGuide
        : current.publishPublicGuide,
    departureLocation:
      'departureLocation' in draft ? optionalText(draft.departureLocation) : current.departureLocation,
    departureAirport:
      'departureAirport' in draft ? optionalText(draft.departureAirport) : current.departureAirport,
    readyToGenerate:
      typeof draft.readyToGenerate === 'boolean' ? draft.readyToGenerate : current.readyToGenerate,
  };
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(PLANNER_DRAFT_KEY, JSON.stringify(next));
    } catch {
      // Ignore private-mode storage failures; in-memory state still continues the flow.
    }
  }
  return next;
}

export function clearPlannerDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(PLANNER_DRAFT_KEY);
  } catch {
    // Ignore storage failures.
  }
}

const SAMPLE_PREVIEW_CITIES = new Set(['sydney', 'rome', 'tokyo']);

export function signupTripContextFromDraft(draft: PlannerDraft | null): {
  destination?: string;
  tripLength?: string;
  previewUrl?: string;
} {
  const destination = typeof draft?.destination === 'string' ? draft.destination.trim() : '';
  if (!destination) return {};
  const city = destination.split(',')[0]?.trim().toLowerCase() || '';
  const previewUrl = SAMPLE_PREVIEW_CITIES.has(city)
    ? `https://whisk.travel/preview/${city}`
    : `https://whisk.travel/?destination=${encodeURIComponent(destination)}`;
  return {
    destination,
    tripLength: draft?.duration?.trim() || '3 days',
    previewUrl,
  };
}

export function draftToSearchParams(draft: PlannerDraft): SearchParams {
  return {
    destination: draft.destination,
    startDate: draft.startDate,
    endDate: draft.endDate,
    duration: draft.duration || '3 days',
    interests: draft.interests || [],
    budget: draft.budget,
    pace: draft.pace,
    accessibility: draft.accessibility || [],
    departureLocation: draft.departureLocation,
    departureAirport: draft.departureAirport,
    publishPublicGuide: draft.publishPublicGuide !== false,
  };
}
