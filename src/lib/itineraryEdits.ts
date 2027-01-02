import type { Activity, DayPlan } from '../../types.ts';

/**
 * Reorder a single activity within a day immutably.
 * Returns the original array reference if indices are invalid or unchanged.
 */
export function moveActivityInDay(
  days: DayPlan[],
  dayNumber: number,
  fromIndex: number,
  toIndex: number
): DayPlan[] {
  if (fromIndex === toIndex) return days;
  const dayIdx = days.findIndex((d) => d.dayNumber === dayNumber);
  if (dayIdx === -1) return days;

  const activities = days[dayIdx].activities || [];
  if (
    fromIndex < 0 ||
    fromIndex >= activities.length ||
    toIndex < 0 ||
    toIndex >= activities.length
  ) {
    return days;
  }

  const nextActivities = [...activities];
  const [moved] = nextActivities.splice(fromIndex, 1);
  nextActivities.splice(toIndex, 0, moved);

  return days.map((d, idx) =>
    idx === dayIdx ? { ...d, activities: nextActivities } : d
  );
}

/**
 * Remove a single activity from a day immutably.
 */
export function removeActivityFromDay(
  days: DayPlan[],
  dayNumber: number,
  index: number
): DayPlan[] {
  const dayIdx = days.findIndex((d) => d.dayNumber === dayNumber);
  if (dayIdx === -1) return days;

  const activities = days[dayIdx].activities || [];
  if (index < 0 || index >= activities.length) return days;

  const nextActivities = activities.filter((_, idx) => idx !== index);
  return days.map((d, idx) =>
    idx === dayIdx ? { ...d, activities: nextActivities } : d
  );
}

/**
 * Add a custom activity to a day immutably.
 * If insertAt is omitted, appends to the end of the day.
 */
export function addActivityToDay(
  days: DayPlan[],
  dayNumber: number,
  activity: Activity,
  insertAt?: number
): DayPlan[] {
  const dayIdx = days.findIndex((d) => d.dayNumber === dayNumber);
  if (dayIdx === -1) return days;

  const activities = days[dayIdx].activities || [];
  const nextActivities = [...activities];
  if (typeof insertAt === 'number' && insertAt >= 0 && insertAt <= nextActivities.length) {
    nextActivities.splice(insertAt, 0, activity);
  } else {
    nextActivities.push(activity);
  }

  return days.map((d, idx) =>
    idx === dayIdx ? { ...d, activities: nextActivities } : d
  );
}

/**
 * Replace a single activity in a day immutably (used by AI single-stop swap and undo).
 */
export function replaceActivityInDay(
  days: DayPlan[],
  dayNumber: number,
  index: number,
  nextActivity: Activity
): DayPlan[] {
  const dayIdx = days.findIndex((d) => d.dayNumber === dayNumber);
  if (dayIdx === -1) return days;

  const activities = days[dayIdx].activities || [];
  if (index < 0 || index >= activities.length) return days;

  const nextActivities = activities.map((act, idx) =>
    idx === index ? nextActivity : act
  );
  return days.map((d, idx) =>
    idx === dayIdx ? { ...d, activities: nextActivities } : d
  );
}

/**
 * Patch selected fields of an activity in place immutably.
 * Clears stale coordinates/place metadata automatically if the location name changes.
 */
export function updateActivityInDay(
  days: DayPlan[],
  dayNumber: number,
  index: number,
  patch: Partial<Activity>
): DayPlan[] {
  const dayIdx = days.findIndex((d) => d.dayNumber === dayNumber);
  if (dayIdx === -1) return days;

  const activities = days[dayIdx].activities || [];
  if (index < 0 || index >= activities.length) return days;

  const current = activities[index];
  const locationChanged =
    typeof patch.location === 'string' &&
    patch.location.trim().toLowerCase() !== current.location.trim().toLowerCase();

  const updated: Activity = locationChanged
    ? {
        ...current,
        ...patch,
        latitude: undefined,
        longitude: undefined,
        placeId: undefined,
        mapsUri: undefined,
        formattedAddress: undefined,
        rainyDayFallback: undefined,
      }
    : { ...current, ...patch };

  const nextActivities = activities.map((act, idx) => (idx === index ? updated : act));
  return days.map((d, idx) =>
    idx === dayIdx ? { ...d, activities: nextActivities } : d
  );
}

/**
 * Create a clean Activity object from user-entered custom stop form fields.
 */
export function buildCustomActivity(input: {
  time: string;
  location: string;
  description?: string;
  neighborhood?: string;
  insiderTip?: string;
}): Activity {
  const location = input.location.trim();
  const time = input.time.trim() || 'Flexible';
  const description = input.description?.trim() || `Custom stop added to your plan: ${location}.`;
  return {
    time,
    location,
    description,
    neighborhood: input.neighborhood?.trim() || undefined,
    insiderTip: input.insiderTip?.trim() || undefined,
  };
}
