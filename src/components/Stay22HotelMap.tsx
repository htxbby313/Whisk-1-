import * as React from 'react';
import { BedDouble, Calendar, ExternalLink, MapPin } from 'lucide-react';
import {
  buildStay22AllezUrl,
  buildStay22EmbedMapUrl,
  getDefaultStay22DateRange,
  isValidIsoDate,
  isValidStay22Coords,
} from '../utils/stay22';

export interface Stay22MapFocusOption {
  id: string;
  label: string;
  locationName: string;
  lat?: number | null;
  lng?: number | null;
  address?: string;
  checkin?: string;
  checkout?: string;
}

interface Stay22HotelMapProps {
  title?: string;
  subtitle?: string;
  destination: string;
  lat?: number | null;
  lng?: number | null;
  address?: string;
  checkin?: string;
  checkout?: string;
  /** Underscore-separated Stay22 campaign name(s) for the embedded map iframe */
  mapCampaign: string | string[];
  /** Underscore-separated Stay22 campaign name(s) for the "Find Hotels Nearby" Allez Roam CTA */
  roamCampaign: string | string[];
  /** Optional focus presets (e.g., Day 1, Day 2, Day 3 anchor stops) */
  focusOptions?: Stay22MapFocusOption[];
  /** Controlled active focus option ID (optional) */
  activeFocusId?: string | null;
  heightClassName?: string;
}

function formatReadableDateRange(checkin?: string, checkout?: string): string | null {
  if (!isValidIsoDate(checkin)) return null;
  const fmt = (iso: string) => {
    const d = new Date(`${iso}T12:00:00Z`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  };
  if (isValidIsoDate(checkout) && checkout > checkin) {
    return `${fmt(checkin)} – ${fmt(checkout)}`;
  }
  return fmt(checkin);
}

export const Stay22HotelMap: React.FC<Stay22HotelMapProps> = ({
  title,
  subtitle,
  destination,
  lat,
  lng,
  address,
  checkin,
  checkout,
  mapCampaign,
  roamCampaign,
  focusOptions,
  activeFocusId,
  heightClassName = 'h-[380px]',
}) => {
  const options = React.useMemo(
    () => (Array.isArray(focusOptions) ? focusOptions : []),
    [focusOptions]
  );

  const [selectedOptionId, setSelectedOptionId] = React.useState<string | null>(
    () => activeFocusId ?? options[0]?.id ?? null
  );

  React.useEffect(() => {
    if (activeFocusId !== undefined && activeFocusId !== null) {
      setSelectedOptionId(activeFocusId);
      return;
    }
    if (options.length > 0 && !options.some((o) => o.id === selectedOptionId)) {
      setSelectedOptionId(options[0].id);
    }
  }, [activeFocusId, options, selectedOptionId]);

  const activeFocus = React.useMemo(
    () => options.find((o) => o.id === selectedOptionId) || null,
    [options, selectedOptionId]
  );

  const resolvedLat = activeFocus?.lat ?? lat;
  const resolvedLng = activeFocus?.lng ?? lng;
  const resolvedAddress = (
    activeFocus?.address ||
    address ||
    destination
  ).trim();
  const fallbackDates = React.useMemo(() => getDefaultStay22DateRange(3, 30), []);
  const explicitCheckin = activeFocus?.checkin || checkin;
  const explicitCheckout = activeFocus?.checkout || checkout;
  const hasExplicitDates = isValidIsoDate(explicitCheckin);
  const resolvedCheckin = hasExplicitDates ? explicitCheckin : fallbackDates.checkin;
  const resolvedCheckout =
    hasExplicitDates &&
    isValidIsoDate(explicitCheckout) &&
    explicitCheckout! >= resolvedCheckin!
      ? explicitCheckout
      : hasExplicitDates
      ? explicitCheckout
      : fallbackDates.checkout;
  const hasCoords = isValidStay22Coords(resolvedLat, resolvedLng);

  const iframeSrc = React.useMemo(
    () =>
      buildStay22EmbedMapUrl({
        lat: hasCoords ? resolvedLat : undefined,
        lng: hasCoords ? resolvedLng : undefined,
        address: resolvedAddress,
        checkin: resolvedCheckin,
        checkout: resolvedCheckout,
        campaign: mapCampaign,
      }),
    [hasCoords, resolvedLat, resolvedLng, resolvedAddress, resolvedCheckin, resolvedCheckout, mapCampaign]
  );

  const allezRoamHref = React.useMemo(
    () =>
      buildStay22AllezUrl({
        category: 'accommodation',
        lat: hasCoords ? resolvedLat : undefined,
        lng: hasCoords ? resolvedLng : undefined,
        address: resolvedAddress,
        checkin: resolvedCheckin,
        checkout: resolvedCheckout,
        campaign: roamCampaign,
      }),
    [hasCoords, resolvedLat, resolvedLng, resolvedAddress, resolvedCheckin, resolvedCheckout, roamCampaign]
  );

  const dateRangeLabel = formatReadableDateRange(resolvedCheckin, resolvedCheckout);
  const cityShort = destination.split(',')[0]?.trim() || destination;

  return (
    <section
      aria-label={`Hotels near ${activeFocus?.locationName || cityShort}`}
      className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden"
    >
      {/* Header Bar */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[var(--whisk-terracotta)]">
            <BedDouble className="w-3.5 h-3.5 shrink-0" />
            <span>Stays Near Your Route</span>
            {dateRangeLabel && (
              <span className="inline-flex items-center gap-1 text-slate-500 font-semibold normal-case tracking-normal">
                <Calendar className="w-3 h-3" />
                {hasExplicitDates ? dateRangeLabel : `Sample dates · ${dateRangeLabel}`}
              </span>
            )}
          </div>
          <h3 className="text-base sm:text-lg font-black text-[var(--whisk-navy)] tracking-tight truncate mt-0.5">
            {title || `Hotels Near ${cityShort}`}
          </h3>
          {(subtitle || activeFocus?.locationName) && (
            <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
              {activeFocus?.locationName
                ? `Centered near ${activeFocus.locationName}`
                : subtitle}
            </p>
          )}
        </div>

        <a
          href={allezRoamHref}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
        >
          <BedDouble className="w-3.5 h-3.5 text-amber-300" />
          Find Hotels Nearby
          <ExternalLink className="w-3.5 h-3.5 opacity-80" />
        </a>
      </div>

      {/* Optional Day / Neighborhood Focus Switcher */}
      {options.length > 1 && (
        <div className="px-4 sm:px-6 py-2.5 bg-slate-50/80 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 whitespace-nowrap shrink-0 inline-flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[var(--whisk-orange)]" />
            Center near:
          </span>
          {options.map((opt) => {
            const active = opt.id === activeFocus?.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedOptionId(opt.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--whisk-navy)] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-[var(--whisk-navy)] hover:border-slate-300'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Lazy-Loaded Stay22 Interactive Hotel Map */}
      <div className="w-full bg-slate-50">
        <iframe
          key={iframeSrc}
          src={iframeSrc}
          title={`Interactive hotels map near ${activeFocus?.locationName || cityShort}`}
          loading="lazy"
          className={`w-full ${heightClassName} border-0 block`}
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      {/* Honest Affiliate Disclosure Footer */}
      <div className="px-4 sm:px-6 py-2.5 bg-slate-50/90 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>
          Partner hotel map &amp; links — Whisk may earn a commission if you book, at no extra cost to you. Bookings are subject to the local laws and regulations of the destination.
        </span>
        {hasCoords && (
          <span className="text-slate-400 tabular-nums whitespace-nowrap">
            GPS-centered · Best provider matched automatically
          </span>
        )}
      </div>
    </section>
  );
};
