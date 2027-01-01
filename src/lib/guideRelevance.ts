import { isResearchGuideSlug, type DestinationGuideEntry } from '../data/destinationCatalog.ts';
import type { SampleItineraryData } from '../data/sampleItineraries.ts';

export interface GuideRelevanceContext {
  destination: string;
  city: string;
  country: string;
  region: string;
  tags: string[];
}

const TAG_PATTERNS: Array<{ tag: string; pattern: RegExp }> = [
  { tag: 'car-free', pattern: /\b(car-free|without a car|walk|walking|ferry|ferries|rail|metro|opal|transit)\b/i },
  { tag: 'food', pattern: /\b(food|dining|lunch|dinner|trattoria|cafe|café|coffee|restaurant|market)\b/i },
  { tag: 'harbour', pattern: /\b(harbour|harbor|beach|coast|coastal|ferry|bay|waterfront)\b/i },
  { tag: 'budget', pattern: /\b(budget|mid-range|shoestring|affordable)\b/i },
];

export function interestTagsFromText(text: string): string[] {
  return TAG_PATTERNS.filter((entry) => entry.pattern.test(text)).map((entry) => entry.tag);
}

export function guideInterestTags(guide: DestinationGuideEntry): string[] {
  const text = [
    guide.title,
    guide.description,
    guide.transitStyle,
    guide.vibe,
    guide.daysLabel,
    ...guide.neighborhoods,
    ...guide.highlights,
  ].join(' ');
  const tags = new Set(interestTagsFromText(text));
  if (guide.carFree) tags.add('car-free');
  if (guide.vibe === 'coastal') tags.add('harbour');
  return [...tags];
}

export function sampleRelevanceContext(
  sample: SampleItineraryData,
  catalogGuide?: DestinationGuideEntry | null
): GuideRelevanceContext {
  const sampleText = [
    sample.destination,
    sample.headline,
    sample.dayTitle,
    sample.pace,
    sample.budgetBand,
    sample.seoDescription,
    ...sample.stops.flatMap((stop) => [stop.name, stop.description, stop.neighborhood]),
  ].join(' ');
  const tags = new Set(interestTagsFromText(sampleText));
  if (catalogGuide) {
    for (const tag of guideInterestTags(catalogGuide)) tags.add(tag);
  }
  return {
    destination: sample.destination,
    city: sample.cityShort || catalogGuide?.city || sample.destination.split(',')[0]?.trim() || '',
    country: catalogGuide?.country || sample.destination.split(',')[1]?.trim() || '',
    region: catalogGuide?.region || '',
    tags: [...tags],
  };
}

function sameText(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase() && Boolean(a.trim());
}

export function scoreGuideRelevance(guide: DestinationGuideEntry, context: GuideRelevanceContext): number {
  let score = 0;
  if (sameText(guide.city, context.city) || sameText(guide.destination, context.destination)) score += 1000;
  if (sameText(guide.country, context.country)) score += 400;
  if (context.region && guide.region === context.region) score += 200;
  const guideTags = new Set(guideInterestTags(guide));
  for (const tag of context.tags) {
    if (guideTags.has(tag)) score += 30;
  }
  return score;
}

export function rankRelatedGuides(
  guides: DestinationGuideEntry[],
  context: GuideRelevanceContext,
  limit = 3
): DestinationGuideEntry[] {
  const ranked = guides
    .filter((guide) => !isResearchGuideSlug(guide.slug))
    .map((guide, index) => ({ guide, index, score: scoreGuideRelevance(guide, context) }))
    .sort((a, b) => b.score - a.score || a.index - b.index);
  const related = ranked.filter((entry) => entry.score > 0);
  const fillers = ranked.filter((entry) => entry.score === 0);
  return [...related, ...fillers].slice(0, limit).map((entry) => entry.guide);
}

export function relatedGuidesForSample(
  sample: SampleItineraryData,
  guides: DestinationGuideEntry[],
  limit = 3
): DestinationGuideEntry[] {
  const catalogGuide = guides.find((guide) => guide.slug === sample.guideSlug) || null;
  return rankRelatedGuides(guides, sampleRelevanceContext(sample, catalogGuide), limit);
}
