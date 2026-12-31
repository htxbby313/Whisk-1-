/**
 * One booking toast at a time. Dismissals are remembered per trip.
 */

export interface ToastQueueState {
  activeId: string | null;
  dismissedIds: string[];
}

export function emptyToastQueue(): ToastQueueState {
  return { activeId: null, dismissedIds: [] };
}

export function isDismissed(state: ToastQueueState, itemId: string): boolean {
  return state.dismissedIds.includes(itemId);
}

export function dismissToastItem(state: ToastQueueState, itemId: string): ToastQueueState {
  const dismissedIds = state.dismissedIds.includes(itemId)
    ? state.dismissedIds
    : [...state.dismissedIds, itemId];
  return {
    activeId: state.activeId === itemId ? null : state.activeId,
    dismissedIds,
  };
}

/**
 * Show a toast for `itemId` only when nothing else is active, the item was
 * not dismissed, and the booking sheet is closed.
 */
export function offerToast(
  state: ToastQueueState,
  itemId: string,
  options?: { sheetOpen?: boolean }
): ToastQueueState {
  if (!itemId) return state;
  if (options?.sheetOpen) return state;
  if (isDismissed(state, itemId)) return state;
  if (state.activeId && state.activeId !== itemId) return state;
  return { ...state, activeId: itemId };
}

export function clearActiveToast(state: ToastQueueState): ToastQueueState {
  return { ...state, activeId: null };
}

/** Tap-to-book can swap the single visible toast to the block the traveler chose. */
export function replaceToast(
  state: ToastQueueState,
  itemId: string,
  options?: { sheetOpen?: boolean }
): ToastQueueState {
  if (!itemId) return state;
  if (options?.sheetOpen) return state;
  if (isDismissed(state, itemId)) return state;
  return { ...state, activeId: itemId };
}

const STORAGE_PREFIX = 'whisk.booking.dismissed.v1:';

export function dismissalStorageKey(tripKey: string): string {
  const clean = (tripKey || 'trip').replace(/[^a-zA-Z0-9:_-]+/g, '_').slice(0, 80);
  return `${STORAGE_PREFIX}${clean || 'trip'}`;
}

export function readDismissedIds(tripKey: string, storage?: Pick<Storage, 'getItem'> | null): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(dismissalStorageKey(tripKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && id.length > 0).slice(0, 80);
  } catch {
    return [];
  }
}

export function writeDismissedIds(
  tripKey: string,
  ids: string[],
  storage?: Pick<Storage, 'setItem'> | null
): void {
  if (!storage) return;
  try {
    storage.setItem(dismissalStorageKey(tripKey), JSON.stringify(ids.slice(0, 80)));
  } catch {
    // Ignore quota / private-mode failures.
  }
}

const STORAGE_PROBE_KEY = 'whisk.booking.storage.probe';
const memoryDismissals = new Map<string, string>();

export const memoryBookingStorage: Pick<Storage, 'getItem' | 'setItem'> = {
  getItem: (key: string) => memoryDismissals.get(key) ?? null,
  setItem: (key: string, value: string) => {
    memoryDismissals.set(key, value);
  },
};

/**
 * Reading `window.localStorage` can throw a SecurityError before getItem runs.
 * Fall back to in-memory storage so the app never crashes from blocked storage.
 */
export function getSafeBookingStorage(
  source: { localStorage?: Pick<Storage, 'getItem' | 'setItem'> } | null | undefined = typeof window ===
  'undefined'
    ? null
    : window
): Pick<Storage, 'getItem' | 'setItem'> {
  try {
    const storage = source?.localStorage;
    if (!storage) return memoryBookingStorage;
    storage.getItem(STORAGE_PROBE_KEY);
    return storage;
  } catch {
    return memoryBookingStorage;
  }
}
