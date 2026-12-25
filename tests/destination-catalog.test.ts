import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DESTINATION_GUIDES,
  buildPlannerHref,
  getDestinationGuideBySlug,
  getDestinationPublicImage,
  getRelatedDestinationGuides,
  isResearchGuideSlug,
} from '../src/data/destinationCatalog.ts';
import { buildGuidePath } from '../src/utils/guideUrls.ts';

test('destination catalog covers 20 curated city guides with clean /guides paths', () => {
  assert.ok(DESTINATION_GUIDES.length >= 20);
  const slugs = new Set(DESTINATION_GUIDES.map((entry) => entry.slug));
  assert.equal(slugs.size, DESTINATION_GUIDES.length);
  for (const entry of DESTINATION_GUIDES) {
    assert.equal(buildGuidePath(entry.slug), `/guides/${entry.slug}`);
    assert.ok(entry.destination.includes(','));
  }
  assert.equal(
    getDestinationGuideBySlug('sydney-australia-field-guide')?.slug,
    'three-days-in-sydney-without-a-car'
  );
});

test('related destination guides exclude the current city and prefer nearby regions', () => {
  const related = getRelatedDestinationGuides('rome-trastevere-colosseum-golden-hour-guide', 6);
  assert.equal(related.length, 6);
  assert.equal(
    related.some((entry) => entry.slug === 'rome-trastevere-colosseum-golden-hour-guide'),
    false
  );
  assert.equal(related[0]?.region, 'Europe');
});

test('planner hrefs prefill destination query params', () => {
  assert.equal(buildPlannerHref('Sydney, Australia'), '/?destination=Sydney%2C%20Australia');
  assert.equal(buildPlannerHref('Lisbon, Portugal'), '/?destination=Lisbon%2C%20Portugal');
  assert.equal(isResearchGuideSlug('best-ai-travel-planner-apps-2026'), true);
  assert.equal(isResearchGuideSlug('three-days-in-sydney-without-a-car'), false);
});

test('every curated destination has a public image file and exact local photo match', () => {
  const publicDir = path.join(process.cwd(), 'public', 'img', 'destinations');
  for (const entry of DESTINATION_GUIDES) {
    const publicPath = path.join(publicDir, `${entry.imageKey}.webp`);
    assert.equal(fs.existsSync(publicPath), true, `Missing public image for ${entry.city}`);
    assert.equal(getDestinationPublicImage(entry.imageKey), `/img/destinations/${entry.imageKey}.webp`);
    assert.ok(entry.imageAlt.length > 20, `Missing descriptive alt text for ${entry.city}`);
  }

  const mediaSource = fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'destinationMedia.ts'), 'utf8');
  assert.match(mediaSource, /queenstown:\s*\[queenstownImg\]/);
  assert.match(mediaSource, /goa:\s*\[goaImg\]/);
});
