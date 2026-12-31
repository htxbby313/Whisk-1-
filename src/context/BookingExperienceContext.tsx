import * as React from 'react';
import type { BookableItem } from '../lib/bookableItems';
import { toastAnnouncement } from '../lib/bookableItems';
import { trackBookingEvent } from '../lib/bookingAnalytics';
import {
  clearActiveToast,
  dismissToastItem,
  emptyToastQueue,
  getSafeBookingStorage,
  offerToast,
  replaceToast,
  readDismissedIds,
  writeDismissedIds,
  type ToastQueueState,
} from '../lib/bookingToastQueue';
import {
  emptyBookingTripHolders,
  flushBookingTripHolders,
  registerBookingTripHolder,
  releaseBookingTripHolder,
  type BookingTripHolderState,
} from '../lib/bookingTripHolders';
import { getClientAffiliateConfig, loadClientAffiliateConfig } from '../lib/affiliateClient';
import {
  defaultBookingWidgetConfig,
  itemHasConfiguredPartner,
  sanitizeBookingWidgetConfig,
  type BookingWidgetConfig,
} from '../lib/bookingWidgets';

export interface BookingTripContext {
  tripKey: string;
  destination: string;
  checkin?: string;
  checkout?: string;
}

interface BookingExperienceValue {
  trip: BookingTripContext;
  setTrip: (trip: BookingTripContext) => void;
  registerTrip: (trip: BookingTripContext) => void;
  releaseTrip: () => void;
  config: BookingWidgetConfig;
  bookingEnabled: boolean;
  setBookingEnabled: (enabled: boolean) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  toastItem: BookableItem | null;
  sheetItem: BookableItem | null;
  liveMessage: string;
  sheetOpen: boolean;
  registerVisible: (item: BookableItem) => void;
  tapBlock: (item: BookableItem) => void;
  openBooking: (item: BookableItem) => void;
  dismissToast: () => void;
  closeSheet: () => void;
}

const BookingExperienceContext = React.createContext<BookingExperienceValue | null>(null);

const DEFAULT_TRIP: BookingTripContext = { tripKey: 'trip', destination: '' };

export const BookingExperienceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [trip, setTripState] = React.useState<BookingTripContext>(DEFAULT_TRIP);
  const [bookingEnabled, setBookingEnabledState] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [config, setConfig] = React.useState<BookingWidgetConfig>(() =>
    sanitizeBookingWidgetConfig(getClientAffiliateConfig())
  );
  const [queue, setQueue] = React.useState<ToastQueueState>(emptyToastQueue);
  const [itemsById, setItemsById] = React.useState<Record<string, BookableItem>>({});
  const [sheetItem, setSheetItem] = React.useState<BookableItem | null>(null);
  const [liveMessage, setLiveMessage] = React.useState('');
  const shownToastIds = React.useRef(new Set<string>());
  const tripHolders = React.useRef<BookingTripHolderState>(emptyBookingTripHolders());
  const releaseTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const configRef = React.useRef(config);
  configRef.current = config;

  React.useEffect(() => {
    let cancelled = false;
    void loadClientAffiliateConfig().then((next) => {
      if (!cancelled) setConfig(sanitizeBookingWidgetConfig(next));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const setTrip = React.useCallback((next: BookingTripContext) => {
    setTripState((prev) => {
      if (
        prev.tripKey === next.tripKey &&
        prev.destination === next.destination &&
        prev.checkin === next.checkin &&
        prev.checkout === next.checkout
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  const clearBookingSurface = React.useCallback(() => {
    setQueue((prev) => ({ activeId: null, dismissedIds: prev.dismissedIds }));
    setSheetItem(null);
    setLiveMessage('');
    setItemsById({});
    shownToastIds.current = new Set();
    setTripState(DEFAULT_TRIP);
    setDrawerOpen(false);
  }, []);

  const setBookingEnabled = React.useCallback((enabled: boolean) => {
    setBookingEnabledState(enabled);
    if (!enabled) {
      setQueue((prev) => ({ activeId: null, dismissedIds: prev.dismissedIds }));
      setSheetItem(null);
      setLiveMessage('');
      setDrawerOpen(false);
      return;
    }
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches) {
      setDrawerOpen(true);
    }
  }, []);

  const registerTrip = React.useCallback(
    (next: BookingTripContext) => {
      if (releaseTimer.current) {
        clearTimeout(releaseTimer.current);
        releaseTimer.current = null;
      }
      tripHolders.current = registerBookingTripHolder(tripHolders.current);
      setTrip(next);
    },
    [setTrip]
  );

  const releaseTrip = React.useCallback(() => {
    tripHolders.current = releaseBookingTripHolder(tripHolders.current);
    if (tripHolders.current.holders > 0) return;
    if (releaseTimer.current) clearTimeout(releaseTimer.current);
    releaseTimer.current = setTimeout(() => {
      releaseTimer.current = null;
      const flushed = flushBookingTripHolders(tripHolders.current);
      tripHolders.current = flushed.state;
      if (flushed.shouldClear) clearBookingSurface();
    }, 0);
  }, [clearBookingSurface]);

  React.useEffect(() => {
    return () => {
      if (releaseTimer.current) clearTimeout(releaseTimer.current);
    };
  }, []);

  React.useEffect(() => {
    const dismissedIds =
      typeof window === 'undefined' ? [] : readDismissedIds(trip.tripKey, getSafeBookingStorage());
    setQueue({ activeId: null, dismissedIds });
    setSheetItem(null);
    shownToastIds.current = new Set();
  }, [trip.tripKey]);

  const rememberItem = React.useCallback((item: BookableItem) => {
    setItemsById((prev) => (prev[item.id] === item ? prev : { ...prev, [item.id]: item }));
  }, []);

  const registerVisible = React.useCallback(
    (item: BookableItem) => {
      if (!bookingEnabled) return;
      if (!itemHasConfiguredPartner(item, configRef.current)) return;
      rememberItem(item);
      setQueue((prev) => offerToast(prev, item.id, { sheetOpen: Boolean(sheetItem) }));
    },
    [bookingEnabled, rememberItem, sheetItem]
  );

  const tapBlock = React.useCallback(
    (item: BookableItem) => {
      if (!bookingEnabled) return;
      if (!itemHasConfiguredPartner(item, configRef.current)) return;
      rememberItem(item);
      setQueue((prev) => replaceToast(prev, item.id, { sheetOpen: Boolean(sheetItem) }));
    },
    [bookingEnabled, rememberItem, sheetItem]
  );

  const openBooking = React.useCallback(
    (item: BookableItem) => {
      if (!bookingEnabled) return;
      if (!itemHasConfiguredPartner(item, configRef.current)) return;
      rememberItem(item);
      setSheetItem(item);
      setDrawerOpen(true);
      setQueue((prev) => clearActiveToast(prev));
      trackBookingEvent('booking_opened', { destination: item.destination });
    },
    [bookingEnabled, rememberItem]
  );

  const dismissToast = React.useCallback(() => {
    setQueue((prev) => {
      if (!prev.activeId) return prev;
      const next = dismissToastItem(prev, prev.activeId);
      if (typeof window !== 'undefined') {
        writeDismissedIds(trip.tripKey, next.dismissedIds, getSafeBookingStorage());
      }
      return next;
    });
  }, [trip.tripKey]);

  const closeSheet = React.useCallback(() => {
    setSheetItem(null);
  }, []);

  const toastItem = queue.activeId ? itemsById[queue.activeId] || null : null;

  React.useEffect(() => {
    if (!toastItem || sheetItem) return;
    setLiveMessage(toastAnnouncement(toastItem));
    const stamp = `${trip.tripKey}:${toastItem.id}`;
    if (!shownToastIds.current.has(stamp)) {
      shownToastIds.current.add(stamp);
      trackBookingEvent('toast_shown', { destination: toastItem.destination });
    }
  }, [toastItem, sheetItem, trip.tripKey]);

  const value = React.useMemo<BookingExperienceValue>(
    () => ({
      trip,
      setTrip,
      registerTrip,
      releaseTrip,
      config: config || defaultBookingWidgetConfig(),
      bookingEnabled,
      setBookingEnabled,
      drawerOpen,
      setDrawerOpen,
      toastItem: sheetItem ? null : toastItem,
      sheetItem,
      liveMessage,
      sheetOpen: Boolean(sheetItem),
      registerVisible,
      tapBlock,
      openBooking,
      dismissToast,
      closeSheet,
    }),
    [
      trip,
      setTrip,
      registerTrip,
      releaseTrip,
      config,
      bookingEnabled,
      setBookingEnabled,
      drawerOpen,
      setDrawerOpen,
      sheetItem,
      toastItem,
      liveMessage,
      registerVisible,
      tapBlock,
      openBooking,
      dismissToast,
      closeSheet,
    ]
  );

  return <BookingExperienceContext.Provider value={value}>{children}</BookingExperienceContext.Provider>;
};

export function useBookingExperience(): BookingExperienceValue {
  const ctx = React.useContext(BookingExperienceContext);
  if (!ctx) {
    throw new Error('useBookingExperience must be used within BookingExperienceProvider');
  }
  return ctx;
}

export function useOptionalBookingExperience(): BookingExperienceValue | null {
  return React.useContext(BookingExperienceContext);
}

export function useBookingTrip(trip: BookingTripContext): void {
  const ctx = useOptionalBookingExperience();
  const registerTrip = ctx?.registerTrip;
  const releaseTrip = ctx?.releaseTrip;
  React.useEffect(() => {
    registerTrip?.(trip);
    return () => {
      releaseTrip?.();
    };
  }, [registerTrip, releaseTrip, trip.tripKey, trip.destination, trip.checkin, trip.checkout]);
}
