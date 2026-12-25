import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGuidePath,
  normalizeGuideSlug,
  parseGuideSlugFromHref,
  parseGuideSlugFromLocation,
} from '../src/utils/guideUrls.ts';

test('normalizeGuideSlug maps legacy aliases onto canonical editorial slugs', () => {
  assert.equal(normalizeGuideSlug('sydney-australia-field-guide'), 'three-days-in-sydney-without-a-car');
  assert.equal(normalizeGuideSlug('rome'), 'rome-trastevere-colosseum-golden-hour-guide');
  assert.equal(normalizeGuideSlug('rome-field-guide'), 'rome-trastevere-colosseum-golden-hour-guide');
  assert.equal(normalizeGuideSlug('three-days-in-sydney-without-a-car'), 'three-days-in-sydney-without-a-car');
});

test('buildGuidePath emits clean /guides/<slug> URLs', () => {
  assert.equal(buildGuidePath('three-days-in-sydney-without-a-car'), '/guides/three-days-in-sydney-without-a-car');
  assert.equal(buildGuidePath('sydney-australia-field-guide'), '/guides/three-days-in-sydney-without-a-car');
});

test('parseGuideSlugFromLocation reads path and legacy query URLs', () => {
  assert.equal(
    parseGuideSlugFromLocation('/guides/three-days-in-sydney-without-a-car'),
    'three-days-in-sydney-without-a-car'
  );
  assert.equal(
    parseGuideSlugFromLocation('/', '?guide=sydney-australia-field-guide'),
    'three-days-in-sydney-without-a-car'
  );
  assert.equal(parseGuideSlugFromLocation('/blog'), null);
});

test('parseGuideSlugFromHref accepts clean and legacy internal guide links', () => {
  assert.equal(
    parseGuideSlugFromHref('/guides/rome-trastevere-colosseum-golden-hour-guide'),
    'rome-trastevere-colosseum-golden-hour-guide'
  );
  assert.equal(
    parseGuideSlugFromHref('/?guide=rome'),
    'rome-trastevere-colosseum-golden-hour-guide'
  );
});
