import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

test('every homepage polaroid maps to a real guide slug', () => {
  const media = fs.readFileSync(path.join(ROOT, 'src/data/destinationMedia.ts'), 'utf8');
  const links = fs.readFileSync(path.join(ROOT, 'src/data/homepageDestinations.ts'), 'utf8');
  const polaroidBlock = media.split('export const LANDMARK_POLAROIDS')[1] || '';
  const names = Array.from(polaroidBlock.matchAll(/name: '([^']+)'/g), (match) => match[1]);
  assert.ok(names.length >= 20, 'homepage polaroid list should stay populated');
  for (const name of names) {
    assert.match(
      links,
      new RegExp(`'${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}': '([a-z0-9-]+)'`),
      `missing homepage guide mapping for ${name}`
    );
  }
});

test('sample previews resolve to their own city', () => {
  const samples = fs.readFileSync(path.join(ROOT, 'src/data/sampleItineraries.ts'), 'utf8');
  assert.match(samples, /cityShort: 'Rome'/);
  assert.match(samples, /cityShort: 'Tokyo'/);
  assert.match(samples, /isSamplePreviewSlug/);
  assert.match(samples, /canonicalSlug: 'sydney'/);
  assert.match(samples, /period: 'Lunch'/);
  assert.match(samples, /period: 'Dinner'/);
});
