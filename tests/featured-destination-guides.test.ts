import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { FEATURED_DESTINATION_GUIDES } from '../src/data/featuredDestinationGuides.ts';
import { DESTINATION_GUIDES } from '../src/data/destinationCatalog.ts';
import { parseGuideTimedBlocks } from '../src/lib/guideModules.ts';

const ROOT = process.cwd();
const BANNED = [
  'hidden gem',
  'hidden gems',
  'nestled in the heart of',
  'vibrant tapestry',
  'unlock your dream journey',
  'elevate',
  'seamless',
  'curated',
];

test('Athens and Johannesburg guides exist with contributor-ready bylines', () => {
  const slugs = FEATURED_DESTINATION_GUIDES.map((guide) => guide.slug);
  assert.deepEqual(slugs, ['a-week-in-athens-greece', 'two-days-in-johannesburg-south-africa']);
  for (const guide of FEATURED_DESTINATION_GUIDES) {
    assert.ok(guide.author);
    assert.ok(guide.authorRole);
    assert.ok(guide.createdAt);
    assert.equal(guide.destination.includes(','), true);
    assert.ok((guide.photoCredits || []).length >= 5);
    const haystack = `${guide.title} ${guide.content} ${guide.metaDescription}`.toLowerCase();
    for (const phrase of BANNED) {
      assert.equal(haystack.includes(phrase), false, `${guide.slug} contains banned phrase: ${phrase}`);
    }
    assert.equal(guide.content.includes('—'), false, `${guide.slug} contains an em dash`);
  }
});

test('featured guides are listed in the destination catalog with local images', () => {
  for (const slug of ['a-week-in-athens-greece', 'two-days-in-johannesburg-south-africa']) {
    const entry = DESTINATION_GUIDES.find((guide) => guide.slug === slug);
    assert.ok(entry, `missing catalog entry for ${slug}`);
    const imagePath = path.join(ROOT, 'public', 'img', 'destinations', `${entry!.imageKey}.webp`);
    assert.equal(fs.existsSync(imagePath), true, `missing image for ${slug}`);
  }
});

test('featured guides parse morning, lunch, afternoon, dinner, and evening blocks', () => {
  for (const guide of FEATURED_DESTINATION_GUIDES) {
    const blocks = parseGuideTimedBlocks(guide.content);
    if (guide.slug === 'a-week-in-athens-greece') {
      assert.equal(blocks.filter((block) => block.title === 'Plaka dinner').length, 2);
    }
    const periods = new Set(blocks.map((block) => block.period));
    for (const period of ['Morning', 'Lunch', 'Afternoon', 'Dinner', 'Evening']) {
      assert.equal(periods.has(period as typeof blocks[number]['period']), true, `${guide.slug} missing ${period}`);
    }
  }
});
