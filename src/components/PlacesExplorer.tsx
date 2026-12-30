import * as React from 'react';
import {
  BedDouble,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Loader2,
  LocateFixed,
  MapPin,
  Search,
  Star,
  X,
} from 'lucide-react';
import { searchMapsPlaces } from '../../geminiService';
import { DiscoveredSpot, VerifiedSpotResult } from '../../types';
import { getVerifiedDestinationImage } from '../data/destinationMedia';
import { buildStay22AllezUrl, sanitizeStay22Campaign } from '../utils/stay22';

interface PlacesExplorerProps {
  defaultDestination?: string;
  defaultQuery?: string;
  savedPlaceNames: Set<string>;
  onSavePlace: (place: {
    name: string;
    type: 'place';
    destination: string;
    description: string;
    mapsUri?: string;
  }) => Promise<void>;
  onSpotsDiscovered?: (spots: DiscoveredSpot[]) => void | Promise<void>;
}

function sanitizeDiscoveryError(raw?: string): string {
  const msg = (raw || '').trim();
  if (
    !msg ||
    /gemini|quota|rate limit|billing|settings\s*>\s*secrets|api[\s_-]*key|resource_exhausted/i.test(msg)
  ) {
    return 'Whisk is busy finding spots right now. Please try again in a moment, or explore a destination below.';
  }
  return msg;
}

export const PlacesExplorer: React.FC<PlacesExplorerProps> = ({
  defaultDestination = '',
  defaultQuery = '',
  savedPlaceNames,
  onSavePlace,
  onSpotsDiscovered,
}) => {
  const [destination, setDestination] = React.useState(defaultDestination);
  const [query, setQuery] = React.useState(defaultQuery);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [spots, setSpots] = React.useState<VerifiedSpotResult[]>([]);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [toastOpen, setToastOpen] = React.useState(false);
  const [failedImages, setFailedImages] = React.useState<Record<string, boolean>>({});
  const [coords, setCoords] = React.useState<{ latitude: number; longitude: number } | undefined>();
  const [usingGps, setUsingGps] = React.useState(false);

  React.useEffect(() => {
    if (defaultDestination) {
      setDestination(defaultDestination);
    }
  }, [defaultDestination]);

  React.useEffect(() => {
    if (defaultQuery) {
      setQuery(defaultQuery);
    }
  }, [defaultQuery]);

  const handlePrev = React.useCallback(() => {
    setActiveIndex((prev) => (spots.length > 0 ? (prev - 1 + spots.length) % spots.length : 0));
  }, [spots.length]);

  const handleNext = React.useCallback(() => {
    setActiveIndex((prev) => (spots.length > 0 ? (prev + 1) % spots.length : 0));
  }, [spots.length]);

  React.useEffect(() => {
    if (!toastOpen || spots.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toastOpen, spots.length, handlePrev, handleNext]);

  const handleLocate = () => {
    if (usingGps) {
      setUsingGps(false);
      setCoords(undefined);
      return;
    }
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
          setUsingGps(true);
        },
        () => {
          setError('Location access is turned off — type any city or region below.');
        },
        { timeout: 6000 }
      );
    }
  };

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim() && !destination.trim()) return;
    setLoading(true);
    setError(null);
    setFailedImages({});
    try {
      const res = await searchMapsPlaces({
        query: query.trim() || 'Standout local dining, boutique stays, and authentic experiences',
        destination: destination.trim() || undefined,
        latitude: usingGps ? coords?.latitude : undefined,
        longitude: usingGps ? coords?.longitude : undefined,
      });

      const curatedTopFive = (res.spots || []).slice(0, 5);
      if (curatedTopFive.length === 0) {
        setSpots([]);
        setToastOpen(false);
        setError('No verified places matched that search. Try broadening your neighborhood or interest.');
        return;
      }

      setSpots(curatedTopFive);
      setActiveIndex(0);
      setToastOpen(true);

      // Persist all discovered spots into Whisk's planning memory
      const discovered: DiscoveredSpot[] = curatedTopFive.map((spot) => ({
        name: spot.name,
        destination: destination.trim() || spot.location || 'Explore',
        description: spot.conciergeNote
          ? `${spot.summary} ${spot.conciergeNote}`
          : spot.summary,
        mapsUri: spot.mapsUri,
      }));
      if (discovered.length > 0 && onSpotsDiscovered) {
        await onSpotsDiscovered(discovered);
      }
    } catch (err: any) {
      setError(sanitizeDiscoveryError(err?.message));
    } finally {
      setLoading(false);
    }
  };

  const currentSpot = spots[activeIndex];
  const currentFallbackImg = currentSpot
    ? getVerifiedDestinationImage(
        currentSpot.location || destination || currentSpot.name,
        `${currentSpot.id}_${activeIndex}`
      )
    : '';
  const currentImgSrc =
    currentSpot && currentSpot.imageUrl && !failedImages[currentSpot.id]
      ? currentSpot.imageUrl
      : currentFallbackImg;
  const isCurrentSaved = currentSpot
    ? savedPlaceNames.has(currentSpot.name.toLowerCase())
    : false;

  return (
    <div className="bg-white rounded-3xl sm:rounded-[2.25rem] p-4 sm:p-6 lg:p-8 shadow-xl border border-slate-100/90 space-y-4 sm:space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[var(--whisk-terracotta)] text-[11px] font-bold uppercase tracking-[0.22em] mb-1">
            <MapPin className="w-3.5 h-3.5" /> Curated Discovery
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-[var(--whisk-navy)] tracking-tight">
            Discover Real-World Places
          </h3>
          <p className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">
            Explore five suggested spots in a city or region. Check current details with each venue before you go.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLocate}
          className={`self-start md:self-auto px-3.5 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            usingGps
              ? 'bg-[var(--whisk-navy)] text-white shadow-sm'
              : 'bg-slate-50 text-slate-600 border border-slate-200/80 hover:bg-slate-100'
          }`}
        >
          <LocateFixed className="w-3.5 h-3.5" />
          {usingGps ? 'Near Me' : 'Use My Location'}
        </button>
      </div>

      <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
        <div className="md:col-span-2 space-y-1">
          <label htmlFor="places-explorer-destination" className="block text-[11px] font-bold text-slate-500">
            Destination
          </label>
          <input
            id="places-explorer-destination"
            type="text"
            placeholder="Queenstown, Kyoto, Amalfi"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="w-full bg-slate-50/90 border border-slate-200 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold text-[var(--whisk-navy)] placeholder:text-slate-400 outline-none focus:border-[var(--whisk-navy)] focus:bg-white transition-colors"
          />
        </div>
        <div className="md:col-span-2 space-y-1">
          <label htmlFor="places-explorer-query" className="block text-[11px] font-bold text-slate-500">
            What are you looking for?
          </label>
          <input
            id="places-explorer-query"
            type="text"
            placeholder="Private guides, bistros"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-slate-50/90 border border-slate-200 rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-[var(--whisk-navy)] placeholder:text-slate-400 outline-none focus:border-[var(--whisk-navy)] focus:bg-white transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={loading || (!query.trim() && !destination.trim())}
          className="vibrant-gradient text-white rounded-xl px-4 py-2.5 font-bold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-1.5 hover:opacity-95 transition-all disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
          {loading ? 'Curating' : 'Explore'}
        </button>
      </form>

      {error && (
        <div className="text-rose-700 bg-rose-50/80 border border-rose-100 text-xs font-semibold px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {/* Luxury Top-5 One-at-a-Time Photo Spotlight Toast */}
      {toastOpen && currentSpot && (
        <div
          role="region"
          aria-label="Curated place spotlight"
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#faf9f7] border border-slate-200/80 shadow-[0_20px_50px_rgba(15,23,42,0.10)] animate-in fade-in slide-in-from-bottom-2 duration-300"
        >
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Verified Location Photograph */}
            <div className="relative md:col-span-7 aspect-[16/10] md:aspect-auto md:min-h-[310px] bg-slate-900 overflow-hidden">
              <img
                key={currentSpot.id}
                src={currentImgSrc}
                referrerPolicy="no-referrer"
                onError={() => {
                  if (currentSpot.imageUrl && !failedImages[currentSpot.id]) {
                    setFailedImages((prev) => ({ ...prev, [currentSpot.id]: true }));
                  }
                }}
                alt={`${currentSpot.name} — ${currentSpot.location}`}
                className="w-full h-full object-cover transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/10 pointer-events-none" />

              {/* Unboxed Editorial Counter & Rating Overlay */}
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                <div className="text-xs font-semibold tracking-[0.22em] uppercase text-white/90 tabular-nums">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(spots.length).padStart(2, '0')}
                </div>
                {typeof currentSpot.rating === 'number' && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/95">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="tabular-nums">{currentSpot.rating.toFixed(1)}</span>
                    {typeof currentSpot.reviewCount === 'number' && (
                      <span className="text-white/75">
                        · {currentSpot.reviewCount.toLocaleString()} reviews
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Quiet Luxury Editorial Details Panel */}
            <div className="md:col-span-5 p-5 sm:p-7 flex flex-col justify-between bg-white">
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--whisk-terracotta)] leading-relaxed">
                    {currentSpot.category}
                    <span className="mx-1.5 text-slate-300">·</span>
                    <span className="text-slate-500">{currentSpot.location}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setToastOpen(false)}
                    aria-label="Close spotlight"
                    className="p-1.5 -mt-1 -mr-1 text-slate-400 hover:text-[var(--whisk-navy)] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h4 className="text-xl sm:text-2xl font-black text-[var(--whisk-navy)] tracking-tight leading-snug">
                  {currentSpot.name}
                </h4>

                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  {currentSpot.summary}
                </p>

                {currentSpot.conciergeNote && (
                  <p className="text-xs text-slate-500 leading-relaxed border-l-2 border-[var(--whisk-terracotta)]/45 pl-3">
                    {currentSpot.conciergeNote}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                  <a
                    href={currentSpot.mapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[var(--whisk-terracotta)]" />
                    Google Maps
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>

                  {currentSpot.websiteUrl && (
                    <a
                      href={currentSpot.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-slate-600 hover:text-[var(--whisk-navy)] transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      Website
                      <ExternalLink className="w-3 h-3 opacity-70" />
                    </a>
                  )}

                  <a
                    href={buildStay22AllezUrl({
                      category: 'accommodation',
                      lat: usingGps ? coords?.latitude : undefined,
                      lng: usingGps ? coords?.longitude : undefined,
                      address: [currentSpot.name, currentSpot.location, destination.trim()]
                        .filter(Boolean)
                        .join(', '),
                      campaign: [
                        'whisk',
                        'places_explorer',
                        sanitizeStay22Campaign(currentSpot.name),
                      ],
                    })}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    title="Find hotels nearby (partner link)"
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--whisk-terracotta)] hover:text-[var(--whisk-navy)] transition-colors"
                  >
                    <BedDouble className="w-3.5 h-3.5" />
                    Hotels Nearby
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      onSavePlace({
                        name: currentSpot.name,
                        type: 'place',
                        destination: destination.trim() || currentSpot.location || 'Explore',
                        description: currentSpot.conciergeNote
                          ? `${currentSpot.summary} ${currentSpot.conciergeNote}`
                          : currentSpot.summary,
                        mapsUri: currentSpot.mapsUri,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                      isCurrentSaved
                        ? 'text-emerald-700'
                        : 'text-slate-500 hover:text-[var(--whisk-navy)]'
                    }`}
                  >
                    {isCurrentSaved ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Bookmark className="w-3.5 h-3.5" />
                    )}
                    {isCurrentSaved ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>

              {/* Navigation Footer: Prev / Next Arrows + Progress Dashes */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5" role="tablist" aria-label="Curated spots">
                    {spots.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`View spot ${idx + 1}: ${s.name}`}
                        aria-selected={idx === activeIndex}
                        className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                          idx === activeIndex
                            ? 'w-7 bg-[var(--whisk-navy)]'
                            : 'w-2.5 bg-slate-200 hover:bg-slate-400'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">
                    Added to Whisk trip memory
                  </span>
                </div>

                {spots.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous spot"
                      className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:border-[var(--whisk-navy)] text-[var(--whisk-navy)] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next spot"
                      className="w-9 h-9 rounded-full bg-[var(--whisk-navy)] hover:bg-slate-800 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
