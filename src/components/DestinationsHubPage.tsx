import * as React from 'react';
import { ArrowRight, Compass, MapPin, Search, Shuffle } from 'lucide-react';
import {
  buildPlannerHref,
  destinationSearchHaystack,
  getDestinationPublicImage,
  getDestinationPublicImageSrcSet,
  listDestinationRegions,
  type DestinationGuideEntry,
  type DestinationPace,
  type DestinationRegion,
  type DestinationVibe,
} from '../data/destinationCatalog';
import { listAllDestinationGuides } from '../data/homepageDestinations';

const DESTINATION_GUIDES = listAllDestinationGuides();
import { buildGuidePath } from '../utils/guideUrls';
import { WorldwidePlannerBar } from './WorldwidePlannerBar';

interface DestinationsHubPageProps {
  onBackHome: () => void;
  onOpenGuide: (slug: string) => void;
  onOpenSamplePreview: () => void;
  onStartPlanning: (destination?: string) => void;
}

type StyleFilter = 'all' | 'car-free' | DestinationPace | DestinationVibe;
type SortMode = 'featured' | 'az';

const STYLE_FILTERS: Array<{ id: StyleFilter; label: string }> = [
  { id: 'all', label: 'All styles' },
  { id: 'car-free', label: 'Car-Free' },
  { id: 'weekend', label: 'Weekend 3-Day' },
  { id: 'deep-dive', label: 'Deep Dive' },
  { id: 'coastal', label: 'Coastal' },
  { id: 'alpine', label: 'Alpine' },
  { id: 'city', label: 'City' },
];

function matchesStyle(guide: DestinationGuideEntry, style: StyleFilter): boolean {
  if (style === 'all') return true;
  if (style === 'car-free') return guide.carFree;
  if (style === 'weekend' || style === 'deep-dive') return guide.pace === style;
  return guide.vibe === style;
}

export const DestinationsHubPage: React.FC<DestinationsHubPageProps> = ({
  onBackHome,
  onOpenGuide,
  onOpenSamplePreview,
  onStartPlanning,
}) => {
  const regions = listDestinationRegions(DESTINATION_GUIDES);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [regionFilter, setRegionFilter] = React.useState<'all' | DestinationRegion>('all');
  const [styleFilter, setStyleFilter] = React.useState<StyleFilter>('all');
  const [sortMode, setSortMode] = React.useState<SortMode>('featured');

  const filteredGuides = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const next = DESTINATION_GUIDES.filter((guide) => {
      if (regionFilter !== 'all' && guide.region !== regionFilter) return false;
      if (!matchesStyle(guide, styleFilter)) return false;
      if (!query) return true;
      return destinationSearchHaystack(guide).includes(query);
    });
    if (sortMode === 'az') {
      return [...next].sort((a, b) => a.city.localeCompare(b.city));
    }
    return next;
  }, [regionFilter, searchQuery, sortMode, styleFilter]);

  const surpriseMe = () => {
    const pool = filteredGuides.length > 0 ? filteredGuides : DESTINATION_GUIDES;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) onOpenGuide(pick.slug);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-8 animate-in fade-in duration-500">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 font-black text-xs sm:text-sm uppercase tracking-widest text-[var(--whisk-orange)] hover:-translate-x-1 transition-transform cursor-pointer"
      >
        Back to Homepage
      </button>

      <header className="relative overflow-hidden rounded-3xl sm:rounded-[2.75rem] shadow-xl border border-white min-h-[280px] sm:min-h-[340px]">
        <img
          src={getDestinationPublicImage('sydney')}
          srcSet={getDestinationPublicImageSrcSet('sydney')}
          sizes="100vw"
          alt="Sydney Opera House and Harbour Bridge, one of Whisk’s featured worldwide destinations"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F2439]/90 via-[#0F2439]/55 to-[#0F2439]/25" />
        <div className="relative z-10 p-6 sm:p-10 space-y-5 text-white">
          <div className="inline-flex items-center gap-2 text-amber-200 text-xs font-bold uppercase tracking-[0.2em]">
            <Compass className="w-4 h-4" /> Worldwide AI Travel Itinerary Planner
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight max-w-4xl">
            Explore featured guides or plan a custom itinerary for anywhere in the world
          </h1>
          <p className="text-white/90 text-sm sm:text-base font-medium leading-relaxed max-w-3xl">
            Whisk builds day-by-day trips for any city, country, or region. Browse destination-matched
            field guides below, or type a place that is not in the featured set.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onStartPlanning()}
              className="vibrant-gradient text-white px-5 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md hover:opacity-95 transition-opacity cursor-pointer"
            >
              Plan a trip free
            </button>
            <a
              href="/preview/sydney"
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onOpenSamplePreview();
              }}
              className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold no-underline"
            >
              See a live sample itinerary
            </a>
          </div>
        </div>
      </header>

      <WorldwidePlannerBar onPlanDestination={(destination) => onStartPlanning(destination)} />
      <p className="text-xs text-slate-600 font-medium bg-white/90 border border-slate-200/80 rounded-2xl px-4 py-3">
        Bookings, permits, and travel activities are subject to the local laws and regulations of the destination country or jurisdiction. Verify official local requirements before booking.
      </p>

      <section aria-label="Destination filters" className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search city or vibe"
              aria-label="Search destination guides"
              className="w-full h-11 pl-10 pr-4 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-medium text-[var(--whisk-navy)] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[var(--whisk-terracotta)]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSortMode((mode) => (mode === 'featured' ? 'az' : 'featured'))}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[var(--whisk-navy)] cursor-pointer"
            >
              Sort: {sortMode === 'featured' ? 'Featured' : 'A–Z'}
            </button>
            <button
              type="button"
              onClick={surpriseMe}
              className="px-3 py-2 rounded-xl bg-[var(--whisk-navy)] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Surprise me
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by region">
          <button
            type="button"
            onClick={() => setRegionFilter('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              regionFilter === 'all' ? 'bg-[var(--whisk-navy)] text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            All ({DESTINATION_GUIDES.length})
          </button>
          {regions.map((region) => {
            const count = DESTINATION_GUIDES.filter((guide) => guide.region === region).length;
            return (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  regionFilter === region ? 'bg-[var(--whisk-navy)] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {region} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2" aria-label="Filter by style and pacing">
          {STYLE_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setStyleFilter(filter.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                styleFilter === filter.id
                  ? 'bg-[var(--whisk-terracotta)] text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold text-slate-500">
          Showing {filteredGuides.length} of {DESTINATION_GUIDES.length} featured guides
        </p>
      </section>

      {filteredGuides.length > 0 ? (
        <section aria-label="Featured destination guides" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredGuides.map((guide) => (
            <article
              key={guide.slug}
              className="group overflow-hidden bg-white rounded-3xl border border-slate-200/80 shadow-sm"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={getDestinationPublicImage(guide.imageKey)}
                  srcSet={getDestinationPublicImageSrcSet(guide.imageKey)}
                  sizes="(max-width: 640px) 100vw, 33vw"
                  alt={guide.imageAlt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 text-white text-[11px] font-bold">
                  <MapPin className="w-3 h-3" />
                  {guide.destination}
                </span>
              </div>
              <div className="p-5 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-1 rounded-lg bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    {guide.region}
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    {guide.daysLabel}
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    {guide.transitStyle}
                  </span>
                </div>
                <h2 className="text-lg font-black text-[var(--whisk-navy)] leading-snug">{guide.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{guide.highlights.join(' · ')}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={buildGuidePath(guide.slug)}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      onOpenGuide(guide.slug);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--whisk-navy)] text-white text-xs font-bold no-underline"
                  >
                    Read Guide <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={buildPlannerHref(guide.destination)}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      onStartPlanning(guide.destination);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-[var(--whisk-terracotta)] text-xs font-bold no-underline"
                  >
                    Plan {guide.city} Trip
                  </a>
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className="bg-white rounded-3xl p-8 text-center border border-slate-200/80 space-y-3">
          <p className="text-base font-bold text-[var(--whisk-navy)]">No featured guides matched that search.</p>
          <p className="text-sm text-slate-600">
            Whisk can still plan {searchQuery.trim() || 'that destination'} as a custom itinerary.
          </p>
          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => onStartPlanning(searchQuery.trim())}
              className="vibrant-gradient text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              Plan {searchQuery.trim()}
            </button>
          )}
        </div>
      )}
    </main>
  );
};
