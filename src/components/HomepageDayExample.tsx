import * as React from 'react';
import { ArrowRight, Clock, Compass, MapPin, ShieldCheck, Wallet } from 'lucide-react';
import {
  SAMPLE_ITINERARIES,
  SAMPLE_PREVIEW_SLUGS,
  SYDNEY_SAMPLE_ITINERARY,
} from '../data/sampleItineraries';
import { getDestinationSrcSet } from '../data/destinationMedia';

interface HomepageDayExampleProps {
  onOpenSample: (slug: string) => void;
  onStartPlanning: (destination?: string) => void;
}

export const HomepageDayExample: React.FC<HomepageDayExampleProps> = ({
  onOpenSample,
  onStartPlanning,
}) => {
  const example = SYDNEY_SAMPLE_ITINERARY;

  return (
    <section
      aria-labelledby="homepage-day-example-heading"
      className="relative z-10 py-8 sm:py-12"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="bg-white rounded-3xl sm:rounded-[2.5rem] border border-slate-200/80 shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left visual anchor */}
            <div className="relative lg:col-span-5 min-h-[240px] lg:min-h-full bg-slate-900 overflow-hidden">
              <img
                src={example.heroImageUrl}
                srcSet={getDestinationSrcSet(example.heroImageUrl)}
                sizes="(max-width: 1024px) 100vw, 480px"
                width={1200}
                height={896}
                loading="lazy"
                decoding="async"
                alt={example.heroAlt}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7 text-white space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                  Real Day 1 Example
                </p>
                <h2
                  id="homepage-day-example-heading"
                  className="text-2xl sm:text-3xl font-black tracking-tight leading-tight"
                >
                  See what a Whisk day looks like
                </h2>
                <p className="text-xs sm:text-sm font-medium text-white/90">
                  Sydney · {example.budgetBand}
                </p>
              </div>
            </div>

            {/* Right structured Day 1 breakdown */}
            <div className="lg:col-span-7 p-5 sm:p-8 lg:p-9 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--whisk-navy)]">
                  <Compass className="w-4 h-4 text-[var(--whisk-terracotta)]" />
                  <span>Morning, Afternoon &amp; Evening — one walkable loop</span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                  Example route · Confirm live hours before visiting
                </span>
              </div>

              <ol className="divide-y divide-slate-100">
                {example.stops.map((stop) => (
                  <li key={stop.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="text-xs font-black uppercase tracking-wider text-[var(--whisk-terracotta)]">
                        {stop.period}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        {stop.timeWindow}
                      </span>
                      <span className="text-xs font-medium text-slate-400">
                        · {stop.neighborhood}
                      </span>
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-[var(--whisk-navy)]">
                      {stop.name}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 font-medium">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[var(--whisk-azure)] shrink-0" />
                        {stop.transitEstimate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Wallet className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {stop.budgetHint}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                    Full samples:
                  </span>
                  {SAMPLE_PREVIEW_SLUGS.map((slug) => {
                    const sample = SAMPLE_ITINERARIES[slug];
                    return (
                      <a
                        key={sample.slug}
                        href={`/preview/${sample.slug}`}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                            e.preventDefault();
                            onOpenSample(sample.slug);
                          }
                        }}
                        className="inline-flex items-center gap-1 min-h-[32px] px-3 py-1 rounded-xl bg-slate-50 hover:bg-orange-50 border border-slate-200/80 text-xs font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] transition-colors no-underline"
                      >
                        <MapPin className="w-3 h-3 text-[var(--whisk-orange)]" />
                        {sample.cityShort}
                      </a>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => onStartPlanning(example.destination)}
                  className="vibrant-gradient text-white px-5 py-2.5 rounded-2xl text-xs font-bold tracking-wide inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer shrink-0 shadow-[var(--shadow-orange)]"
                >
                  <span>Build your own</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
