import type { SearchParams } from '../../types';

export const PLANNER_DRAFT_KEY = 'whisk.plannerDraft';

export interface PlannerDraft {
  destination: string;
  startDate?: string;
  endDate?: string;
  duration: string;
  budget: SearchParams['budget'];
  pace: SearchParams['pace'];
  readyToGenerate?: boolean;
}

const DEFAULT_DRAFT: PlannerDraft = {
  destination: '',
  duration: '3 days',
  budget: 'Mid-range',
  pace: 'Moderate',
};

function isBudget(value: unknown): value is SearchParams['budget'] {
  return value === 'Budget' || value === 'Mid-range' || value === 'Luxury';
}

function isPace(value: unknown): value is SearchParams['pace'] {
  return value === 'Relaxed' || value === 'Moderate' || value === 'Fast-paced';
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
      startDate: typeof parsed.startDate === 'string' ? parsed.startDate : undefined,
      endDate: typeof parsed.endDate === 'string' ? parsed.endDate : undefined,
      duration:
        typeof parsed.duration === 'string' && parsed.duration.trim()
          ? parsed.duration.trim()
          : DEFAULT_DRAFT.duration,
      budget: isBudget(parsed.budget) ? parsed.budget : DEFAULT_DRAFT.budget,
      pace: isPace(parsed.pace) ? parsed.pace : DEFAULT_DRAFT.pace,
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
    startDate: draft.startDate ?? current.startDate,
    endDate: draft.endDate ?? current.endDate,
    duration: draft.duration?.trim() || current.duration,
    budget: isBudget(draft.budget) ? draft.budget : current.budget,
    pace: isPace(draft.pace) ? draft.pace : current.pace,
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

export function draftToSearchParams(draft: PlannerDraft): SearchParams {
  return {
    destination: draft.destination,
    startDate: draft.startDate,
    endDate: draft.endDate,
    duration: draft.duration || '3 days',
    interests: [],
    budget: draft.budget,
    pace: draft.pace,
    accessibility: [],
    publishPublicGuide: true,
  };
}
