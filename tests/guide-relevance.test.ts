import test from 'node:test';
import assert from 'node:assert/strict';
import { DESTINATION_GUIDES } from '../src/data/destinationCatalog.ts';
import { listAllDestinationGuides } from '../src/data/homepageDestinations.ts';
import {
  ROME_SAMPLE_ITINERARY,
  SYDNEY_SAMPLE_ITINERARY,
  TOKYO_SAMPLE_ITINERARY,
} from '../src/data/sampleItineraries.ts';
import {
  rankRelatedGuides,
  relatedGuidesForSample,
  sampleRelevanceContext,
  scoreGuideRelevance,
} from '../src/lib/guideRelevance.ts';

const ALL_GUIDES = listAllDestinationGuides();

test('sample pages rank exactly three related guides', () => {
  for (const sample of [SYDNEY_SAMPLE_ITINERARY, ROME_SAMPLE_ITINERARY, TOKYO_SAMPLE_ITINERARY]) {
    const related = relatedGuidesForSample(sample, ALL_GUIDES, 3);
    assert.equal(related.length, 3, `${sample.slug} should show exactly 3 guides`);
    assert.equal(new Set(related.map((guide) => guide.slug)).size, 3);
  }
});

test('sydney sample ranks the sydney guide first, then oceania, then shared trip tags', () => {
  const related = relatedGuidesForSample(SYDNEY_SAMPLE_ITINERARY, ALL_GUIDES, 3);
  assert.equal(related[0]?.slug, 'three-days-in-sydney-without-a-car');
  assert.equal(related[0]?.city, 'Sydney');
  assert.ok(related.slice(1).every((guide) => guide.region === 'Oceania' || guide.carFree || guide.vibe === 'coastal'));
  assert.equal(
    related.some((guide) => /best-ai-travel-planner|chatgpt-vs-dedicated/.test(guide.slug)),
    false
  );
});

test('rome and tokyo samples prefer the same city, then the same country', () => {
  const rome = relatedGuidesForSample(ROME_SAMPLE_ITINERARY, ALL_GUIDES, 3);
  assert.equal(rome[0]?.city, 'Rome');
  assert.equal(rome[1]?.country, 'Italy');

  const tokyo = relatedGuidesForSample(TOKYO_SAMPLE_ITINERARY, ALL_GUIDES, 3);
  assert.equal(tokyo[0]?.city, 'Tokyo');
  assert.equal(tokyo[1]?.country, 'Japan');
});

test('relevance scoring prefers destination, then country, then region, then tags', () => {
  const sydney = DESTINATION_GUIDES.find((guide) => guide.city === 'Sydney')!;
  const queenstown = DESTINATION_GUIDES.find((guide) => guide.city === 'Queenstown')!;
  const amalfi = DESTINATION_GUIDES.find((guide) => guide.city === 'Amalfi Coast')!;
  const zermatt = DESTINATION_GUIDES.find((guide) => guide.city === 'Zermatt')!;
  const context = sampleRelevanceContext(SYDNEY_SAMPLE_ITINERARY, sydney);

  assert.ok(scoreGuideRelevance(sydney, context) > scoreGuideRelevance(queenstown, context));
  assert.ok(scoreGuideRelevance(queenstown, context) > scoreGuideRelevance(amalfi, context));
  assert.ok(scoreGuideRelevance(amalfi, context) > scoreGuideRelevance(zermatt, context));
});

test('ranking fills to three without putting unrelated guides ahead of related ones', () => {
  const sydney = DESTINATION_GUIDES.find((guide) => guide.city === 'Sydney')!;
  const context = sampleRelevanceContext(SYDNEY_SAMPLE_ITINERARY, sydney);
  const ranked = rankRelatedGuides(DESTINATION_GUIDES, context, 3);
  assert.equal(ranked.length, 3);
  assert.ok(scoreGuideRelevance(ranked[0], context) >= scoreGuideRelevance(ranked[1], context));
  assert.ok(scoreGuideRelevance(ranked[1], context) >= scoreGuideRelevance(ranked[2], context));
  assert.ok(ranked.every((guide) => scoreGuideRelevance(guide, context) > 0));
});
