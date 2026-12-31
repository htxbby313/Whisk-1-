/**
 * Bookable surfaces can mount more than once (one itinerary day card per day).
 * Clear booking UI only after the last holder releases, and only after a
 * deferred flush so React Strict Mode remounts can re-register first.
 */

export interface BookingTripHolderState {
  holders: number;
  pendingClear: boolean;
}

export function emptyBookingTripHolders(): BookingTripHolderState {
  return { holders: 0, pendingClear: false };
}

export function registerBookingTripHolder(state: BookingTripHolderState): BookingTripHolderState {
  return { holders: state.holders + 1, pendingClear: false };
}

export function releaseBookingTripHolder(state: BookingTripHolderState): BookingTripHolderState {
  const holders = Math.max(0, state.holders - 1);
  return { holders, pendingClear: holders === 0 };
}

export function flushBookingTripHolders(state: BookingTripHolderState): {
  state: BookingTripHolderState;
  shouldClear: boolean;
} {
  const shouldClear = state.pendingClear && state.holders === 0;
  return {
    state: { holders: state.holders, pendingClear: false },
    shouldClear,
  };
}
