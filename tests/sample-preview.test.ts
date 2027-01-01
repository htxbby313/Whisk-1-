import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ROME_SAMPLE_ITINERARY,
  SYDNEY_SAMPLE_ITINERARY,
  TOKYO_SAMPLE_ITINERARY,
} from '../src/data/sampleItineraries.ts';

test('sample itineraries use five timed blocks with credited photos', () => {
  for (const sample of [SYDNEY_SAMPLE_ITINERARY, ROME_SAMPLE_ITINERARY, TOKYO_SAMPLE_ITINERARY]) {
    assert.deepEqual(
      sample.stops.map((stop) => stop.period),
      ['Morning', 'Lunch', 'Afternoon', 'Dinner', 'Evening']
    );
    for (const stop of sample.stops) {
      assert.match(stop.photo.url, /^\/img\/destinations\/.+\.webp$/);
      assert.ok(stop.photo.caption);
      assert.ok(stop.photo.attribution);
      assert.ok(stop.photo.sourceUrl.startsWith('https://'));
      assert.equal(fs.existsSync(path.join(process.cwd(), 'public', stop.photo.url)), true);
    }
    assert.match(sample.photoCreditNote, /Wikimedia Commons/);
  }
});

test('homepage and sample page keep booking off the public sample', () => {
  const app = fs.readFileSync(path.join(process.cwd(), 'App.tsx'), 'utf8');
  const samplePage = fs.readFileSync(path.join(process.cwd(), 'src/components/SamplePreviewPage.tsx'), 'utf8');
  assert.match(app, /HomepageSampleCard/);
  assert.match(samplePage, /Photos and credits/);
  assert.match(samplePage, /Plan your own trip/);
  assert.match(samplePage, /placeholder="Where to\?"/);
  assert.match(samplePage, /relatedGuidesForSample\(sample, listAllDestinationGuides\(\), 3\)/);
  assert.match(samplePage, /Build your own trip/);
  assert.doesNotMatch(samplePage, /Plan this \{sample\.cityShort\} trip/);
  assert.doesNotMatch(samplePage, /Find Hotels Nearby/);
});
