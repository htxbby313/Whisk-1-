import * as React from 'react';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import { SAMPLE_ITINERARIES, SAMPLE_PREVIEW_SLUGS, SYDNEY_SAMPLE_ITINERARY } from '../data/sampleItineraries';
import { SectionTitle } from './SectionTitle';

interface HomepageSampleCardProps {
  onOpenSample: (slug?: string) => void;
}

export const HomepageSampleCard: React.FC<HomepageSampleCardProps> = ({ onOpenSample }) => {
  const sample = SYDNEY_SAMPLE_ITINERARY;
  return (
    <section aria-labelledby="homepage-sample-heading" className="space-y-4">
      <SectionTitle id="homepage-sample-heading" tone="teal" className="whisk-section-title--on-bright text-2xl sm:text-3xl">
        free one-day sample
      </SectionTitle>
      <a
        href="/preview/sydney"
        onClick={(event) => {
          if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            event.preventDefault();
            onOpenSample('sydney');
          }
        }}
        className="group grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-lg no-underline"
      >
        <div className="relative md:col-span-5 min-h-[220px] bg-slate-900">
          <img
            src={sample.heroImageUrl}
            alt={sample.heroAlt}
            width={1200}
            height={800}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent" />
          <p className="absolute bottom-4 left-4 right-4 text-sm font-bold text-white">
            {sample.cityShort} · morning to evening
          </p>
        </div>
        <div className="md:col-span-7 p-5 sm:p-7 space-y-4">
          <p className="text-sm text-slate-600 font-medium leading-relaxed">
            A timed Sydney day with real photos, walking notes, and official links. No account needed.
          </p>
          <ul className="space-y-2">
            {sample.stops.slice(0, 3).map((stop) => (
              <li key={stop.id} className="flex items-start gap-2 text-sm text-[var(--whisk-navy)]">
                <Clock className="w-4 h-4 mt-0.5 text-[var(--whisk-terracotta)] shrink-0" />
                <span>
                  <strong>{stop.period}</strong> · {stop.name}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-2">
            {SAMPLE_PREVIEW_SLUGS.map((slug) => (
              <span
                key={slug}
                className="inline-flex items-center gap-1 rounded-full bg-slate-50 border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-[var(--whisk-navy)]"
              >
                <MapPin className="w-3 h-3 text-[var(--whisk-orange)]" />
                {SAMPLE_ITINERARIES[slug].cityShort}
              </span>
            ))}
          </div>
          <span className="inline-flex items-center gap-2 text-sm font-black text-[var(--whisk-navy)]">
            Open the full sample
            <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </a>
    </section>
  );
};
