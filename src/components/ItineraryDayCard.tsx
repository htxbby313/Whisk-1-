import * as React from 'react';
import {
  Armchair,
  ArrowDown,
  ArrowUp,
  BedDouble,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  Loader2,
  LockKeyhole,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Sun,
  Trash2,
  Umbrella,
  X,
} from 'lucide-react';
import { Activity, DayPlan, Recommendation } from '../../types';
import { buildCustomActivity } from '../lib/itineraryEdits';
import {
  buildStay22AllezUrl,
  getStay22CtaLabel,
  inferStay22ActivityKind,
  isValidStay22Coords,
  sanitizeStay22Campaign,
} from '../utils/stay22';
import { buildGetYourGuideSearchUrl, inferAffiliateProvider } from '../utils/affiliates';
import { trackAffiliateClick } from '../lib/funnelClient';
import { getClientAffiliateConfig } from '../lib/affiliateClient';
import { BookableStop } from './BookableStop';
import { useBookingTrip } from '../context/BookingExperienceContext';
import { detectBookableItem } from '../lib/bookableItems';
import { useOptionalBookingExperience } from '../context/BookingExperienceContext';

export interface ChronologicalBookingItem {
  id: string;
  title: string;
  category: string;
  ctaLabel: string;
  timeLabel?: string;
  price?: string;
  affiliateUrl: string;
  isFlight?: boolean;
  departureAirport?: string;
  description?: string;
  sortOrder: number;
}

interface ItineraryDayCardProps {
  itineraryId?: string;
  day: DayPlan;
  destination: string;
  dateLabel: string | null;
  tripStartDate?: string;
  tripEndDate?: string;
  dayBookings: Recommendation[];
  isUnlocked: boolean;
  isDayLocked: boolean;
  isFocusedDay: boolean;
  isRainySwapped: boolean;
  savedPlaceNames: Set<string>;
  buildActivityMapsUrl: (activity: DayPlan['activities'][number]) => string;
  onToggleRainySwap: (dayNumber: number) => void;
  onFocusMapDay: (dayNumber: number) => void;
  onSavePlace: (place: {
    name: string;
    type: 'hotel' | 'tour' | 'restaurant' | 'flight' | 'place';
    destination: string;
    description: string;
    price?: string;
    availability?: string;
    affiliateUrl?: string;
    mapsUri?: string;
  }) => void;
  onUnlock: () => void;
  onOpenFlightSearch: (origin?: string) => void;
  onMoveStop?: (dayNumber: number, fromIndex: number, toIndex: number) => void;
  onRemoveStop?: (dayNumber: number, index: number) => void;
  onAddStop?: (dayNumber: number, activity: Activity) => void;
  onUpdateStop?: (dayNumber: number, index: number, patch: Partial<Activity>) => void;
  onSwapStopWithAi?: (dayNumber: number, index: number, activity: Activity) => Promise<Activity>;
  onRestoreDayActivities?: (dayNumber: number, activities: Activity[]) => void;
}

function parseMinutesFromTime(timeStr?: string): number {
  if (!timeStr) return 9999;
  const cleaned = timeStr.trim().toLowerCase();
  const match = cleaned.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  if (match) {
    let hours = Number(match[1]);
    const mins = Number(match[2] || 0);
    const meridiem = match[3];
    if (meridiem === 'pm' && hours < 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;
    return hours * 60 + mins;
  }
  if (cleaned.includes('morning') || cleaned.includes('breakfast')) return 9 * 60;
  if (cleaned.includes('midday') || cleaned.includes('lunch')) return 12 * 60 + 30;
  if (cleaned.includes('afternoon')) return 15 * 60;
  if (cleaned.includes('sunset') || cleaned.includes('evening')) return 18 * 60;
  if (cleaned.includes('dinner') || cleaned.includes('night')) return 20 * 60;
  return 9999;
}

function formatShortHoverSummary(text?: string): string {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Curated stop along your daily route.';
  if (cleaned.length <= 190) return cleaned;
  return `${cleaned.slice(0, 187).replace(/\s+\S*$/, '')}…`;
}

export const ItineraryDayCard: React.FC<ItineraryDayCardProps> = ({
  itineraryId,
  day,
  destination,
  dateLabel,
  tripStartDate,
  tripEndDate,
  dayBookings,
  isUnlocked,
  isDayLocked,
  isFocusedDay,
  isRainySwapped,
  savedPlaceNames,
  buildActivityMapsUrl,
  onToggleRainySwap,
  onFocusMapDay,
  onSavePlace,
  onUnlock,
  onOpenFlightSearch,
  onMoveStop,
  onRemoveStop,
  onAddStop,
  onUpdateStop,
  onSwapStopWithAi,
  onRestoreDayActivities,
}) => {
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = React.useState<number | null>(null);
  const [bookingIndex, setBookingIndex] = React.useState<number>(0);
  const [swappingIdx, setSwappingIdx] = React.useState<number | null>(null);
  const [editingIdx, setEditingIdx] = React.useState<number | null>(null);
  const [editDraft, setEditDraft] = React.useState<{
    time: string;
    location: string;
    neighborhood: string;
    description: string;
  }>({ time: '', location: '', neighborhood: '', description: '' });
  const [isAddingStop, setIsAddingStop] = React.useState(false);
  const [addDraft, setAddDraft] = React.useState<{
    time: string;
    location: string;
    neighborhood: string;
    description: string;
  }>({ time: '', location: '', neighborhood: '', description: '' });
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = React.useState<{
    label: string;
    activities: Activity[];
  } | null>(null);
  const canEdit = Boolean(
    !isDayLocked && (onMoveStop || onRemoveStop || onAddStop || onUpdateStop || onSwapStopWithAi)
  );
  const bookingExperience = useOptionalBookingExperience();
  useBookingTrip({
    tripKey: itineraryId ? `itinerary:${itineraryId}` : `itinerary:${destination}`,
    destination,
    checkin: tripStartDate,
    checkout: tripEndDate,
  });

  const hasRainyFallback = React.useMemo(
    () => (day.activities || []).some((a) => Boolean(a.rainyDayFallback)),
    [day.activities]
  );

  // Resolve active stops (normal or rainy-day indoor backup)
  const resolvedActivities = React.useMemo(() => {
    return (day.activities || []).map((base) => {
      if (isRainySwapped && base.rainyDayFallback) {
        return {
          ...base,
          location: base.rainyDayFallback.location,
          description: base.rainyDayFallback.description,
          insiderTip: base.rainyDayFallback.insiderTip || base.insiderTip,
          walkTime: base.rainyDayFallback.walkTime || base.walkTime,
          neighborhood: base.rainyDayFallback.neighborhood || base.neighborhood,
          isSwapped: true,
        };
      }
      return { ...base, isSwapped: false };
    });
  }, [day.activities, isRainySwapped]);

  // Build chronological list of booking links for this day
  const chronologicalBookings = React.useMemo<ChronologicalBookingItem[]>(() => {
    const items: ChronologicalBookingItem[] = [];
    const seenNames = new Set<string>();

    const findMatchedActivity = (name: string) => {
      const lower = name.toLowerCase();
      const tokens = lower.split(/[^a-z0-9]+/).filter((t) => t.length >= 4);
      for (let i = 0; i < resolvedActivities.length; i++) {
        const act = resolvedActivities[i];
        const hay = `${act.location} ${act.description}`.toLowerCase();
        if (hay.includes(lower) || (tokens.length > 0 && tokens.some((tok) => hay.includes(tok)))) {
          return { index: i, activity: act };
        }
      }
      return null;
    };

    // 1. Matched partner recommendations placed in chronological order
    (dayBookings || []).forEach((rec, rIdx) => {
      const key = rec.name.trim().toLowerCase();
      if (!key || seenNames.has(key)) return;
      seenNames.add(key);

      if (rec.type === 'flight') {
        items.push({
          id: `rec-flight-${rIdx}`,
          title: rec.name,
          category: 'Flight',
          ctaLabel: getStay22CtaLabel('flight'),
          timeLabel: 'Departure',
          price: rec.price,
          affiliateUrl: rec.affiliateUrl,
          isFlight: true,
          departureAirport: rec.departureAirport,
          description: rec.description,
          sortOrder: -200 + rIdx,
        });
        return;
      }

      if (rec.type === 'hotel') {
        items.push({
          id: `rec-hotel-${rIdx}`,
          title: rec.name,
          category: 'Stay',
          ctaLabel: getStay22CtaLabel('hotel'),
          timeLabel: 'Check-in',
          price: rec.price,
          affiliateUrl: rec.affiliateUrl,
          description: rec.description,
          sortOrder: -100 + rIdx,
        });
        return;
      }

      const matched = findMatchedActivity(rec.name);
      const sortOrder = matched
        ? parseMinutesFromTime(matched.activity.time) !== 9999
          ? parseMinutesFromTime(matched.activity.time)
          : matched.index * 60 + 480
        : 1200 + rIdx * 30;

      const isDining = rec.type === 'restaurant';
      items.push({
        id: `rec-${rIdx}-${key}`,
        title: rec.name,
        category: isDining ? 'Dining' : 'Experience',
        ctaLabel: getStay22CtaLabel(isDining ? 'restaurant' : 'tour', `${rec.name} ${rec.description}`),
        timeLabel: matched?.activity.time || (isDining ? 'Dining' : 'Reserve'),
        price: rec.price,
        affiliateUrl: isDining
          ? rec.affiliateUrl
          : rec.affiliateUrl ||
            buildGetYourGuideSearchUrl(
              `${rec.name} ${destination}`,
              getClientAffiliateConfig().getYourGuidePartnerId
            ),
        description: rec.description,
        sortOrder,
      });
    });

    const dayCheckin = day.date || tripStartDate;
    const dayCheckout = tripEndDate;

    // 2. Timed-entry ticketed stops from the day's chronological activities
    resolvedActivities.forEach((act, aIdx) => {
      const key = act.location.trim().toLowerCase();
      if (seenNames.has(key)) return;
      if (act.ticketSlots && act.ticketSlots.length > 0) {
        seenNames.add(key);
        const mins = parseMinutesFromTime(act.time);
        const contextText = `${act.location} ${act.description}`;
        const inferred = inferStay22ActivityKind(contextText);
        items.push({
          id: `ticket-${aIdx}-${key}`,
          title: act.location,
          category: inferred === 'restaurant' ? 'Dining' : 'Timed Entry',
          ctaLabel: getStay22CtaLabel('timed_entry', contextText),
          timeLabel: act.time || act.ticketSlots[0],
          price: act.ticketPrice,
          affiliateUrl:
            inferred === 'hotel'
              ? buildStay22AllezUrl({
                  category: 'accommodation',
                  lat: act.latitude,
                  lng: act.longitude,
                  address: act.formattedAddress || `${act.location}, ${destination}`,
                  hotelname: act.location,
                  checkin: dayCheckin,
                  checkout: dayCheckout,
                  campaign: ['whisk', 'itinerary_day_activity', `day_${day.dayNumber}`],
                })
              : inferred === 'restaurant'
              ? buildStay22AllezUrl({
                  category: 'activity',
                  lat: act.latitude,
                  lng: act.longitude,
                  address: act.formattedAddress || `${act.location}, ${destination}`,
                  search: act.location,
                  checkin: dayCheckin,
                  checkout: dayCheckout,
                  campaign: ['whisk', 'itinerary_day_activity', `day_${day.dayNumber}`],
                })
              : buildGetYourGuideSearchUrl(
                  `${act.location} ${destination}`,
                  getClientAffiliateConfig().getYourGuidePartnerId
                ),
          description: act.description,
          sortOrder: mins !== 9999 ? mins : aIdx * 60 + 500,
        });
      }
    });

    // 3. Fallback: if day has no explicit partner/ticket items, infer stop category & route via Stay22 Roam
    if (items.length === 0) {
      resolvedActivities.forEach((act, aIdx) => {
        const mins = parseMinutesFromTime(act.time);
        const contextText = `${act.location} ${act.description}`;
        const inferred = inferStay22ActivityKind(contextText);
        items.push({
          id: `stop-book-${aIdx}`,
          title: act.location,
          category:
            inferred === 'hotel'
              ? 'Stay'
              : inferred === 'restaurant'
              ? 'Dining'
              : 'Experience',
          ctaLabel: getStay22CtaLabel(inferred, contextText),
          timeLabel: act.time,
          affiliateUrl:
            inferred === 'experience'
              ? buildGetYourGuideSearchUrl(
                  `${act.location} ${destination}`,
                  getClientAffiliateConfig().getYourGuidePartnerId
                )
              : buildStay22AllezUrl({
                  category: inferred === 'hotel' ? 'accommodation' : 'activity',
                  lat: act.latitude,
                  lng: act.longitude,
                  address: act.formattedAddress || `${act.location}, ${destination}`,
                  hotelname: inferred === 'hotel' ? act.location : undefined,
                  search: inferred === 'hotel' ? undefined : act.location,
                  checkin: dayCheckin,
                  checkout: dayCheckout,
                  campaign: ['whisk', 'itinerary_day_activity', `day_${day.dayNumber}`],
                }),
          description: act.description,
          sortOrder: mins !== 9999 ? mins : aIdx * 60 + 500,
        });
      });
    }

    items.sort((a, b) => a.sortOrder - b.sortOrder);
    return items;
  }, [dayBookings, resolvedActivities, destination, day.date, day.dayNumber, tripStartDate, tripEndDate]);

  const dayHotelsUrl = React.useMemo(() => {
    const primaryStop =
      resolvedActivities.find((act) => isValidStay22Coords(act.latitude, act.longitude)) ||
      resolvedActivities[0];
    const tripCampaign = itineraryId
      ? sanitizeStay22Campaign(`trip_${itineraryId}_day_${day.dayNumber}`)
      : `day_${day.dayNumber}`;
    return buildStay22AllezUrl({
      category: 'accommodation',
      lat: primaryStop?.latitude,
      lng: primaryStop?.longitude,
      address: primaryStop?.formattedAddress || (primaryStop ? `${primaryStop.location}, ${destination}` : destination),
      checkin: day.date || tripStartDate,
      checkout: tripEndDate,
      campaign: ['whisk', 'itinerary_day_hotels', tripCampaign],
    });
  }, [resolvedActivities, destination, day.date, day.dayNumber, itineraryId, tripStartDate, tripEndDate]);

  React.useEffect(() => {
    setBookingIndex(0);
    setHoveredIdx(null);
    setPinnedIdx(null);
  }, [day.dayNumber, chronologicalBookings.length]);

  React.useEffect(() => {
    setActionError(null);
    setEditingIdx(null);
    setIsAddingStop(false);
    setUndoSnapshot(null);
  }, [itineraryId, day.dayNumber]);

  const handleStartEdit = (idx: number, activity: Activity) => {
    setActionError(null);
    setPinnedIdx(null);
    setHoveredIdx(null);
    setIsAddingStop(false);
    setEditingIdx(idx);
    setEditDraft({
      time: activity.time || '',
      location: activity.location || '',
      neighborhood: activity.neighborhood || '',
      description: activity.description || '',
    });
  };

  const handleCommitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingIdx === null || !onUpdateStop) return;
    const cleanLocation = editDraft.location.trim();
    if (!cleanLocation) {
      setActionError('Please enter a place name for this stop.');
      return;
    }
    onUpdateStop(day.dayNumber, editingIdx, {
      time: editDraft.time.trim() || 'Flexible',
      location: cleanLocation,
      neighborhood: editDraft.neighborhood.trim() || undefined,
      description: editDraft.description.trim() || `Stop in ${destination}.`,
    });
    setEditingIdx(null);
    setActionError(null);
  };

  const handleCommitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddStop) return;
    const cleanLocation = addDraft.location.trim();
    if (!cleanLocation) {
      setActionError('Please enter a place name to add a stop.');
      return;
    }
    setUndoSnapshot({
      label: `Added ${cleanLocation}`,
      activities: [...(day.activities || [])],
    });
    onAddStop(day.dayNumber, buildCustomActivity(addDraft));
    setAddDraft({ time: '', location: '', neighborhood: '', description: '' });
    setIsAddingStop(false);
    setActionError(null);
  };

  const handleRemoveWithUndo = (idx: number, label: string) => {
    if (!onRemoveStop) return;
    setActionError(null);
    setPinnedIdx(null);
    setHoveredIdx(null);
    setEditingIdx(null);
    setUndoSnapshot({
      label: `Removed ${label}`,
      activities: [...(day.activities || [])],
    });
    onRemoveStop(day.dayNumber, idx);
  };

  const handleSwapWithAi = async (idx: number, activity: Activity) => {
    if (!onSwapStopWithAi || swappingIdx !== null) return;
    setActionError(null);
    setPinnedIdx(null);
    setHoveredIdx(null);
    setEditingIdx(null);
    const previousActivities = [...(day.activities || [])];
    setSwappingIdx(idx);
    try {
      const replacement = await onSwapStopWithAi(day.dayNumber, idx, activity);
      setUndoSnapshot({
        label: `Swapped ${activity.location} for ${replacement.location}`,
        activities: previousActivities,
      });
    } catch (err: any) {
      setActionError(err?.message || 'Could not swap this stop right now.');
    } finally {
      setSwappingIdx(null);
    }
  };

  const handleUndo = () => {
    if (!undoSnapshot || !onRestoreDayActivities) return;
    onRestoreDayActivities(day.dayNumber, undoSnapshot.activities);
    setUndoSnapshot(null);
    setActionError(null);
  };

  const activeBooking =
    chronologicalBookings.length > 0
      ? chronologicalBookings[bookingIndex % chronologicalBookings.length]
      : null;

  const goPrevBooking = () => {
    if (chronologicalBookings.length <= 1) return;
    setBookingIndex((prev) => (prev - 1 + chronologicalBookings.length) % chronologicalBookings.length);
  };

  const goNextBooking = () => {
    if (chronologicalBookings.length <= 1) return;
    setBookingIndex((prev) => (prev + 1) % chronologicalBookings.length);
  };

  return (
    <article
      id={`itinerary-day-${day.dayNumber}`}
      className={`bg-white rounded-3xl border p-5 sm:p-7 relative transition-colors scroll-mt-24 ${
        isFocusedDay
          ? 'border-[var(--whisk-orange)] ring-1 ring-[var(--whisk-orange)]/20'
          : 'border-slate-200/80'
      }`}
    >
      {/* Day Header */}
      <div className="flex items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="vibrant-gradient w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-black tabular-nums shrink-0">
            {String(day.dayNumber).padStart(2, '0')}
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[var(--whisk-terracotta)]">
              Day {day.dayNumber}
              {dateLabel ? ` · ${dateLabel}` : ''}
              <span className="text-slate-400 font-semibold normal-case tracking-normal ml-1.5 tabular-nums">
                · {resolvedActivities.length} {resolvedActivities.length === 1 ? 'stop' : 'stops'}
              </span>
            </div>
            <h2 className="whisk-section-title whisk-section-title--navy truncate">
              {day.theme}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {hasRainyFallback && (
            <button
              type="button"
              onClick={() => onToggleRainySwap(day.dayNumber)}
              title={isRainySwapped ? 'Switch back to sunny plan' : 'Swap to indoor rainy-day backups'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isRainySwapped
                  ? 'bg-sky-50 border-sky-200 text-sky-800'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {isRainySwapped ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span className="hidden sm:inline">Sunny Plan</span>
                </>
              ) : (
                <>
                  <Umbrella className="w-3.5 h-3.5 text-sky-600" />
                  <span className="hidden sm:inline">Rain Backup</span>
                </>
              )}
            </button>
          )}

          <a
            href={dayHotelsUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 hover:text-[var(--whisk-navy)] transition-colors whitespace-nowrap"
            title={`Reserve a room near Day ${day.dayNumber} stops (partner link)`}
          >
            <BedDouble className="w-3.5 h-3.5 text-[var(--whisk-terracotta)]" />
            <span className="hidden sm:inline">{getStay22CtaLabel('hotel')}</span>
          </a>

          <button
            type="button"
            onClick={() => onFocusMapDay(day.dayNumber)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 hover:text-[var(--whisk-navy)] transition-colors cursor-pointer whitespace-nowrap"
            title={`Show Day ${day.dayNumber} on map`}
          >
            <MapPin className="w-3.5 h-3.5 text-[var(--whisk-orange)]" />
            <span className="hidden sm:inline">Map</span>
          </button>
        </div>
      </div>

      {/* Main Body (Blurred if locked) */}
      <div
        className={`transition-all duration-300 ${
          isDayLocked ? 'blur-md pointer-events-none select-none opacity-35' : ''
        }`}
      >
        {/* Undo / Error Feedback Strip (only shown after user action) */}
        {(undoSnapshot || actionError) && (
          <div
            className={`mt-3 rounded-xl px-3.5 py-2 text-xs flex flex-wrap items-center justify-between gap-2 ${
              actionError
                ? 'bg-rose-50 border border-rose-200 text-rose-800'
                : 'bg-slate-50 border border-slate-200/90 text-slate-700'
            }`}
          >
            <span className="font-semibold">{actionError || undoSnapshot?.label}</span>
            <div className="flex items-center gap-2 shrink-0">
              {!actionError && undoSnapshot && onRestoreDayActivities && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="inline-flex items-center gap-1 font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Undo
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setActionError(null);
                  setUndoSnapshot(null);
                }}
                aria-label="Dismiss notice"
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Title-Only Chronological Stops with Hover Description Popover + Edit Controls */}
        <ul className="divide-y divide-slate-100 mt-1">
          {resolvedActivities.map((activity, idx) => {
            const isOpen = hoveredIdx === idx || pinnedIdx === idx;
            const isEditingThis = editingIdx === idx;
            const isSwappingThis = swappingIdx === idx;
            const activityMapUrl = buildActivityMapsUrl(activity);
            const isSpotSaved = savedPlaceNames.has(activity.location.toLowerCase());
            const stopHotelsUrl = buildStay22AllezUrl({
              category: 'accommodation',
              lat: activity.latitude,
              lng: activity.longitude,
              address: activity.formattedAddress || `${activity.location}, ${destination}`,
              checkin: day.date || tripStartDate,
              checkout: tripEndDate,
              campaign: [
                'whisk',
                'itinerary_stop_hotels',
                sanitizeStay22Campaign(`day_${day.dayNumber}_${activity.location}`),
              ],
            });

            if (isEditingThis) {
              return (
                <li
                  key={`${day.dayNumber}-edit-${idx}`}
                  className="py-3.5"
                >
                  <form
                    onSubmit={handleCommitEdit}
                    className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-2">
                      <input
                        type="text"
                        value={editDraft.time}
                        onChange={(e) => setEditDraft((prev) => ({ ...prev, time: e.target.value }))}
                        placeholder="9:00 AM"
                        aria-label="Stop time"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[var(--whisk-navy)] focus:outline-none focus:border-[var(--whisk-orange)]"
                      />
                      <input
                        type="text"
                        value={editDraft.location}
                        onChange={(e) => setEditDraft((prev) => ({ ...prev, location: e.target.value }))}
                        placeholder="Place name"
                        aria-label="Stop place name"
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[var(--whisk-navy)] focus:outline-none focus:border-[var(--whisk-orange)]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={editDraft.neighborhood}
                        onChange={(e) => setEditDraft((prev) => ({ ...prev, neighborhood: e.target.value }))}
                        placeholder="Neighborhood (optional)"
                        aria-label="Stop neighborhood"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-[var(--whisk-orange)]"
                      />
                      <input
                        type="text"
                        value={editDraft.description}
                        onChange={(e) => setEditDraft((prev) => ({ ...prev, description: e.target.value }))}
                        placeholder="Short note (optional)"
                        aria-label="Stop description"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-[var(--whisk-orange)]"
                      />
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingIdx(null)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-lg bg-[var(--whisk-navy)] text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
                      >
                        Save stop
                      </button>
                    </div>
                  </form>
                </li>
              );
            }

            return (
              <li
                key={`${day.dayNumber}-${activity.time}-${activity.location}-${idx}`}
                className="py-3.5 relative group/stop"
                onMouseLeave={() => setHoveredIdx((curr) => (curr === idx ? null : curr))}
              >
                <BookableStop
                  as="div"
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3"
                  id={`day-${day.dayNumber}-stop-${idx}`}
                  name={activity.location}
                  timeBlock={activity.time}
                  detail={`${activity.description} ${activity.insiderTip || ''}`}
                  destination={destination}
                  ticketSlots={activity.ticketSlots}
                  lat={activity.latitude}
                  lng={activity.longitude}
                  address={activity.formattedAddress}
                  checkin={day.date || tripStartDate}
                  checkout={tripEndDate}
                >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                  <span className="text-xs font-bold text-slate-400 tabular-nums w-16 sm:w-20 shrink-0 truncate">
                    {activity.time}
                  </span>

                  {/* Interactive Title with Quick-Description Hover Popover */}
                  <div className="relative min-w-0 flex-1">
                    <button
                      type="button"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onFocus={() => setHoveredIdx(idx)}
                      onBlur={() => setHoveredIdx((curr) => (curr === idx ? null : curr))}
                      onClick={() => setPinnedIdx((curr) => (curr === idx ? null : idx))}
                      aria-expanded={isOpen}
                      className="group inline-flex items-center gap-1.5 text-left max-w-full cursor-pointer focus:outline-none"
                    >
                      <span className="text-sm sm:text-[15px] font-bold text-[var(--whisk-navy)] group-hover:text-[var(--whisk-orange)] transition-colors truncate border-b border-dotted border-slate-300 group-hover:border-[var(--whisk-orange)]">
                        {activity.location}
                      </span>
                      <Info className="w-3.5 h-3.5 text-slate-300 group-hover:text-[var(--whisk-orange)] shrink-0 transition-colors" />
                    </button>

                    {isOpen && (
                      <div
                        role="tooltip"
                        onMouseEnter={() => setHoveredIdx(idx)}
                        className="absolute left-0 top-full mt-2 w-72 sm:w-80 bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-800 p-4 z-30 space-y-2 text-left"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <span className="truncate">
                            {activity.neighborhood || `Day ${day.dayNumber} · Stop ${idx + 1}`}
                            {activity.walkTime ? ` · ${activity.walkTime}` : ''}
                          </span>
                          {activity.isSwapped && (
                            <span className="text-sky-300 shrink-0">Indoor</span>
                          )}
                        </div>

                        <div className="text-sm font-black text-white leading-snug">
                          {activity.location}
                        </div>

                        <p className="text-xs text-slate-200 leading-relaxed font-medium">
                          {formatShortHoverSummary(activity.description)}
                        </p>

                        {activity.insiderTip && (
                          <p className="text-[11px] text-amber-200/95 leading-snug pt-1 border-t border-slate-800">
                            <span className="font-bold">Tip: </span>
                            {formatShortHoverSummary(activity.insiderTip)}
                          </p>
                        )}

                        <div className="pt-1.5 border-t border-slate-800 flex items-center justify-between gap-2 text-[11px]">
                          <a
                            href={stopHotelsUrl}
                            target="_blank"
                            rel="sponsored noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-amber-300 hover:text-amber-200 whitespace-nowrap shrink-0"
                          >
                            <BedDouble className="w-3 h-3" /> {getStay22CtaLabel('hotel')} Nearby
                          </a>
                          <a
                            href={activityMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-orange-400 hover:text-orange-300 whitespace-nowrap shrink-0"
                          >
                            Maps <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Quiet Single-Line Stop Controls */}
                <div className="flex items-center gap-0.5 shrink-0 ml-auto">
                  {canEdit && onMoveStop && resolvedActivities.length > 1 && (
                    <div className="flex items-center gap-0.5 sm:opacity-0 sm:group-hover/stop:opacity-100 sm:focus-within:opacity-100 transition-opacity">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMoveStop(day.dayNumber, idx, idx - 1)}
                        title="Move stop up"
                        aria-label={`Move ${activity.location} up`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[var(--whisk-navy)] hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === resolvedActivities.length - 1}
                        onClick={() => onMoveStop(day.dayNumber, idx, idx + 1)}
                        title="Move stop down"
                        aria-label={`Move ${activity.location} down`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[var(--whisk-navy)] hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {canEdit && onUpdateStop && (
                    <button
                      type="button"
                      onClick={() => handleStartEdit(idx, activity)}
                      title="Edit stop"
                      aria-label={`Edit ${activity.location}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[var(--whisk-navy)] hover:bg-slate-100 sm:opacity-0 sm:group-hover/stop:opacity-100 sm:focus-within:opacity-100 transition-all cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {canEdit && onSwapStopWithAi && (
                    <button
                      type="button"
                      disabled={swappingIdx !== null}
                      onClick={() => handleSwapWithAi(idx, activity)}
                      title="Swap this stop with an AI suggestion"
                      aria-label={`Swap ${activity.location} with AI`}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer disabled:opacity-60 ${
                        isSwappingThis
                          ? 'bg-orange-50 text-[var(--whisk-terracotta)] opacity-100'
                          : 'text-slate-400 hover:text-[var(--whisk-terracotta)] hover:bg-orange-50 sm:opacity-0 sm:group-hover/stop:opacity-100 sm:focus-within:opacity-100'
                      }`}
                    >
                      {isSwappingThis ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      <span className="hidden md:inline">{isSwappingThis ? 'Swapping' : 'Swap'}</span>
                    </button>
                  )}

                  {canEdit && onRemoveStop && (
                    <button
                      type="button"
                      onClick={() => handleRemoveWithUndo(idx, activity.location)}
                      title="Remove stop"
                      aria-label={`Remove ${activity.location}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 sm:opacity-0 sm:group-hover/stop:opacity-100 sm:focus-within:opacity-100 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onSavePlace({
                        name: activity.location,
                        type: 'place',
                        destination,
                        description: activity.insiderTip || activity.description,
                        mapsUri: activityMapUrl,
                      })
                    }
                    title={isSpotSaved ? 'Saved to My Places' : 'Save stop'}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isSpotSaved
                        ? 'text-emerald-600 bg-emerald-50'
                        : 'text-slate-300 hover:text-[var(--whisk-orange)] hover:bg-slate-50'
                    }`}
                  >
                    {isSpotSaved ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                  <a
                    href={activityMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open in Google Maps"
                    className="p-1.5 rounded-lg text-slate-300 hover:text-[var(--whisk-navy)] hover:bg-slate-50 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                </BookableStop>
              </li>
            );
          })}
        </ul>

        {/* Add Custom Stop Row */}
        {canEdit && onAddStop && (
          <div className="pt-3 border-t border-slate-100">
            {isAddingStop ? (
              <form
                onSubmit={handleCommitAdd}
                className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-2">
                  <input
                    type="text"
                    value={addDraft.time}
                    onChange={(e) => setAddDraft((prev) => ({ ...prev, time: e.target.value }))}
                    placeholder="4:00 PM"
                    aria-label="New stop time"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[var(--whisk-navy)] focus:outline-none focus:border-[var(--whisk-orange)]"
                  />
                  <input
                    type="text"
                    value={addDraft.location}
                    onChange={(e) => setAddDraft((prev) => ({ ...prev, location: e.target.value }))}
                    placeholder="Add a café, museum, viewpoint..."
                    aria-label="New stop place name"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[var(--whisk-navy)] focus:outline-none focus:border-[var(--whisk-orange)]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={addDraft.neighborhood}
                    onChange={(e) => setAddDraft((prev) => ({ ...prev, neighborhood: e.target.value }))}
                    placeholder="Neighborhood (optional)"
                    aria-label="New stop neighborhood"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-[var(--whisk-orange)]"
                  />
                  <input
                    type="text"
                    value={addDraft.description}
                    onChange={(e) => setAddDraft((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Short note (optional)"
                    aria-label="New stop note"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-[var(--whisk-orange)]"
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingStop(false);
                      setActionError(null);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-[var(--whisk-navy)] text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
                  >
                    Add stop
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditingIdx(null);
                  setActionError(null);
                  setIsAddingStop(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[var(--whisk-terracotta)] transition-colors cursor-pointer py-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add a stop to Day {day.dayNumber}
              </button>
            )}
          </div>
        )}

        {/* Booking stays in the itinerary side drawer. */}
        {false && activeBooking && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/90 rounded-2xl px-4 py-3 border border-slate-200/70">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 tabular-nums">
                  <span className="text-[var(--whisk-terracotta)]">
                    Booking {bookingIndex + 1} of {chronologicalBookings.length}
                  </span>
                  {activeBooking.timeLabel && (
                    <>
                      <span>·</span>
                      <span>{activeBooking.timeLabel}</span>
                    </>
                  )}
                  <span>·</span>
                  <span>{activeBooking.category}</span>
                </div>
                <div className="flex items-baseline gap-2 mt-0.5 min-w-0">
                  <span className="text-sm font-black text-[var(--whisk-navy)] truncate">
                    {activeBooking.title}
                  </span>
                  {activeBooking.price && (
                    <span className="text-xs font-bold text-slate-500 tabular-nums shrink-0">
                      {activeBooking.price}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!isDayLocked ? (
                  <>
                    {activeBooking.isFlight && (
                      <button
                        type="button"
                        onClick={() => onOpenFlightSearch(activeBooking.departureAirport)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-sky-300 text-sky-700 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                        title="Check live seats & cabin pricing"
                      >
                        <Armchair className="w-3.5 h-3.5" />
                        Seats
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const item = detectBookableItem({
                          id: activeBooking.id,
                          name: activeBooking.title,
                          timeBlock: activeBooking.timeLabel,
                          detail: activeBooking.description,
                          destination,
                          checkin: day.date || tripStartDate,
                          checkout: tripEndDate,
                        });
                        if (item && bookingExperience) {
                          bookingExperience.openBooking(item);
                          return;
                        }
                        const provider = inferAffiliateProvider(activeBooking.affiliateUrl) || 'stay22';
                        trackAffiliateClick(provider, destination);
                        window.open(activeBooking.affiliateUrl, 'whisk-partner-checkout', 'popup=yes,width=480,height=760');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {activeBooking.ctaLabel}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={onUnlock}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl vibrant-gradient text-white text-xs font-bold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                  >
                    <LockKeyhole className="w-3.5 h-3.5" />
                    Unlock
                  </button>
                )}

                {chronologicalBookings.length > 1 && (
                  <div className="flex items-center gap-1 pl-1 border-l border-slate-200">
                    <button
                      type="button"
                      onClick={goPrevBooking}
                      aria-label="Previous booking link"
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-[var(--whisk-orange)] text-slate-600 hover:text-[var(--whisk-navy)] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNextBooking}
                      aria-label="Next booking link"
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-[var(--whisk-orange)] text-slate-600 hover:text-[var(--whisk-navy)] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Locked Day Overlay */}
      {isDayLocked && (
        <div className="absolute inset-0 flex items-center justify-center p-6 z-20 rounded-3xl">
          <div className="whisk-frosted p-6 rounded-2xl text-center shadow-xl border border-slate-200 max-w-sm">
            <LockKeyhole className="w-8 h-8 text-[var(--whisk-terracotta)] mx-auto mb-3" />
            <h4 className="text-lg font-black text-[var(--whisk-navy)] mb-1.5 tracking-tight">
              Unlock Day {day.dayNumber}
            </h4>
            <p className="text-xs text-slate-600 font-medium mb-4">
              Day 1 stays free. Unlock every remaining day of this trip for $4.99 once, or save $40/yr with Annual Passport.
            </p>
            <button
              type="button"
              onClick={onUnlock}
              className="w-full vibrant-gradient text-white py-2.5 px-4 rounded-xl font-bold text-xs tracking-wide cursor-pointer"
            >
              Unlock this trip: $4.99
            </button>
          </div>
        </div>
      )}
    </article>
  );
};
