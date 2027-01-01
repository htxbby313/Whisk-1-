import * as React from 'react';
import {
  getDestinationPublicImage,
  getDestinationPublicImageSrcSet,
} from '../data/destinationCatalog';
import { listAllDestinationGuides } from '../data/homepageDestinations';
import { buildGuidePath } from '../utils/guideUrls';
import { GuideCard } from './GuideCard';
import { SectionHeader } from './SectionHeader';

interface RelatedGuidesProps {
  currentSlug: string;
  heading?: string;
  description?: string;
  guides?: ReturnType<typeof listAllDestinationGuides>;
  onOpenGuide?: (slug: string) => void;
}

export const RelatedGuides: React.FC<RelatedGuidesProps> = ({
  currentSlug,
  heading = 'More destination guides',
  description = 'Guides with a similar destination, region, or trip style.',
  guides,
  onOpenGuide,
}) => {
  const related = (guides || listAllDestinationGuides().filter((entry) => entry.slug !== currentSlug)).slice(
    0,
    guides ? guides.length : 6
  );
  if (related.length === 0) return null;

  return (
    <section aria-label={heading} className="space-y-4">
      <SectionHeader
        eyebrow="Field guides"
        title={heading}
        description={description}
        tone="royal"
        action={
          <a href="/destinations" className="whisk-btn whisk-btn-secondary">
            All destinations
          </a>
        }
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {related.map((guide) => (
          <GuideCard
            key={guide.slug}
            href={buildGuidePath(guide.slug)}
            title={guide.title}
            description={guide.description}
            imageSrc={getDestinationPublicImage(guide.imageKey)}
            imageSrcSet={getDestinationPublicImageSrcSet(guide.imageKey)}
            imageAlt={guide.imageAlt}
            destination={guide.destination}
            onOpen={onOpenGuide ? () => onOpenGuide(guide.slug) : undefined}
          />
        ))}
      </div>
    </section>
  );
};
