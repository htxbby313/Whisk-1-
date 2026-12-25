import * as React from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { getRelatedDestinationGuides } from '../data/destinationCatalog';
import { buildGuidePath } from '../utils/guideUrls';

interface RelatedGuidesProps {
  currentSlug: string;
  heading?: string;
  onOpenGuide?: (slug: string) => void;
}

export const RelatedGuides: React.FC<RelatedGuidesProps> = ({
  currentSlug,
  heading = 'More Car-Free City Guides',
  onOpenGuide,
}) => {
  const related = getRelatedDestinationGuides(currentSlug, 6);
  if (related.length === 0) return null;

  return (
    <section aria-label={heading} className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl sm:text-2xl font-black text-[var(--whisk-navy)] tracking-tight">
          {heading}
        </h2>
        <a
          href="/destinations"
          className="text-xs font-bold uppercase tracking-wider text-[var(--whisk-terracotta)] hover:underline underline-offset-4"
        >
          All destinations
        </a>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
              className="block rounded-2xl border border-slate-200 bg-white p-4 hover:border-[var(--whisk-terracotta)] transition-colors no-underline"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--whisk-terracotta)]">
                <MapPin className="w-3.5 h-3.5" />
                {guide.destination}
              </div>
              <h3 className="mt-1 text-sm font-extrabold text-[var(--whisk-navy)] leading-snug">
                {guide.title}
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">{guide.description}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[var(--whisk-navy)]">
                Read guide <ArrowRight className="w-3 h-3" />
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
};
