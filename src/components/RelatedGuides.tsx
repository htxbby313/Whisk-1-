import * as React from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import {
  getDestinationPublicImage,
  getDestinationPublicImageSrcSet,
} from '../data/destinationCatalog';
import { listAllDestinationGuides } from '../data/homepageDestinations';
import { buildGuidePath } from '../utils/guideUrls';

interface RelatedGuidesProps {
  currentSlug: string;
  heading?: string;
  onOpenGuide?: (slug: string) => void;
}

export const RelatedGuides: React.FC<RelatedGuidesProps> = ({
  currentSlug,
  heading = 'More Destination Guides',
  onOpenGuide,
}) => {
  const related = listAllDestinationGuides()
    .filter((entry) => entry.slug !== currentSlug)
    .slice(0, 6);
  if (related.length === 0) return null;

  return (
    <section aria-label={heading} className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[var(--whisk-navy)] tracking-tight">
            {heading}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Featured city guides from around the world. Whisk can also plan any other destination.
          </p>
        </div>
        <a
          href="/destinations"
          className="text-xs font-bold uppercase tracking-wider text-[var(--whisk-terracotta)] hover:underline underline-offset-4"
        >
          All destinations
        </a>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {related.map((guide) => {
          const href = buildGuidePath(guide.slug);
          return (
            <a
              key={guide.slug}
              href={href}
              onClick={(event) => {
                if (!onOpenGuide) return;
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onOpenGuide(guide.slug);
              }}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-white hover:border-[var(--whisk-terracotta)] transition-colors no-underline"
            >
              <div className="relative h-40 overflow-hidden">
                <img
                  src={getDestinationPublicImage(guide.imageKey)}
                  srcSet={getDestinationPublicImageSrcSet(guide.imageKey)}
                  sizes="(max-width: 640px) 100vw, 33vw"
                  alt={guide.imageAlt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <span className="absolute left-3 bottom-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 text-white text-[11px] font-bold">
                  <MapPin className="w-3 h-3" />
                  {guide.destination}
                </span>
              </div>
              <div className="p-4 space-y-2">
                <h3 className="text-sm font-extrabold text-[var(--whisk-navy)] leading-snug">
                  {guide.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{guide.description}</p>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--whisk-navy)]">
                  Read guide <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
};
