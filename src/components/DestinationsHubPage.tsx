import * as React from 'react';
import { ArrowRight, Compass, MapPin, Plane } from 'lucide-react';
import {
  DESTINATION_GUIDES,
  buildPlannerHref,
  listDestinationRegions,
} from '../data/destinationCatalog';
import { buildGuidePath } from '../utils/guideUrls';

interface DestinationsHubPageProps {
  onBackHome: () => void;
  onOpenGuide: (slug: string) => void;
  onOpenSamplePreview: () => void;
  onStartPlanning: (destination?: string) => void;
}

export const DestinationsHubPage: React.FC<DestinationsHubPageProps> = ({
  onBackHome,
  onOpenGuide,
  onOpenSamplePreview,
  onStartPlanning,
}) => {
  const regions = listDestinationRegions();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-8 animate-in fade-in duration-500">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 font-black text-xs sm:text-sm uppercase tracking-widest text-[var(--whisk-orange)] hover:-translate-x-1 transition-transform cursor-pointer"
      >
        Back to Homepage
      </button>

      <header className="bg-white rounded-3xl sm:rounded-[2.75rem] p-6 sm:p-10 shadow-xl border border-slate-200/80 space-y-5">
        <div className="inline-flex items-center gap-2 text-[var(--whisk-terracotta)] text-xs font-bold uppercase tracking-[0.2em]">
          <Compass className="w-4 h-4" /> Destination Field Guides
        </div>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[var(--whisk-navy)] leading-tight">
          Car-free city guides and neighborhood-first destination blueprints
        </h1>
        <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed max-w-3xl">
          Browse Whisk’s curated city guides, then turn any destination into a free Day 1 itinerary
          around your dates, budget, and pace.
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onStartPlanning()}
            className="vibrant-gradient text-white px-5 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md hover:opacity-95 transition-opacity cursor-pointer inline-flex items-center gap-2"
          >
            <Plane className="w-3.5 h-3.5" />
            Plan a trip free
          </button>
          <a
            href="/preview/sydney"
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onOpenSamplePreview();
            }}
            className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[var(--whisk-navy)] text-xs font-bold no-underline"
          >
            Free Sydney sample
          </a>
          <a
            href="/blog"
            className="px-4 py-2.5 rounded-2xl border border-slate-200 text-[var(--whisk-navy)] text-xs font-bold no-underline"
          >
            All journal guides
          </a>
        </div>
      </header>

      {regions.map((region) => {
        const guides = DESTINATION_GUIDES.filter((entry) => entry.region === region);
        return (
          <section key={region} aria-label={`${region} destination guides`} className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-black text-[var(--whisk-navy)]">{region}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {guides.map((guide) => (
                <article
                  key={guide.slug}
                  className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-3"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--whisk-terracotta)]">
                    <MapPin className="w-3.5 h-3.5" />
                    {guide.destination}
                  </div>
                  <h3 className="text-lg font-black text-[var(--whisk-navy)] leading-snug">
                    {guide.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{guide.description}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={buildGuidePath(guide.slug)}
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                        event.preventDefault();
                        onOpenGuide(guide.slug);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--whisk-navy)] no-underline"
                    >
                      Read guide <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={buildPlannerHref(guide.destination)}
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                        event.preventDefault();
                        onStartPlanning(guide.destination);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--whisk-terracotta)] no-underline"
                    >
                      Plan {guide.city}
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
};
