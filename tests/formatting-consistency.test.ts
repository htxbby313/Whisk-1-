import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function read(rel: string): string {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('shared formatting tokens and components exist', () => {
  const css = read('src/index.css');
  assert.match(css, /--whisk-font-display:/);
  assert.match(css, /--whisk-font-body:/);
  assert.match(css, /--whisk-space-section:/);
  assert.match(css, /--whisk-card-radius:/);
  assert.match(css, /\.whisk-page\s*\{/);
  assert.match(css, /\.whisk-eyebrow\s*\{/);
  assert.match(css, /\.whisk-section-desc\s*\{/);
  assert.match(css, /\.whisk-card\s*\{/);
  assert.match(css, /\.whisk-read-link\s*\{/);
  assert.match(css, /\.whisk-btn-primary\s*\{/);
  assert.match(css, /\.whisk-btn-secondary\s*\{/);
  assert.match(css, /\.whisk-section-title\s*\{[^}]*background:\s*transparent/);
  assert.match(css, /\.whisk-section-title\s*\{[^}]*color:\s*#0e307e/);
  assert.equal(fs.existsSync(path.join(ROOT, 'src/components/SectionHeader.tsx')), true);
  assert.equal(fs.existsSync(path.join(ROOT, 'src/components/GuideCard.tsx')), true);
});

test('public pages use the shared header, card, and button styles', () => {
  const app = read('App.tsx');
  const sample = read('src/components/SamplePreviewPage.tsx');
  const destinations = read('src/components/DestinationsHubPage.tsx');
  const pricing = read('src/components/PricingPage.tsx');
  const faq = read('src/components/WhiskFaqPage.tsx');
  const related = read('src/components/RelatedGuides.tsx');
  const itinerary = read('src/components/ItineraryDayCard.tsx');
  const homeSample = read('src/components/HomepageSampleCard.tsx');

  assert.match(app, /SectionHeader/);
  assert.match(app, /whisk-card/);
  assert.match(app, /whisk-btn whisk-btn-primary/);
  assert.match(app, /Read guide/);
  assert.match(sample, /SectionHeader/);
  assert.match(sample, /relatedGuidesForSample/);
  assert.match(destinations, /GuideCard/);
  assert.match(destinations, /whisk-page/);
  assert.match(pricing, /SectionHeader/);
  assert.match(faq, /SectionHeader/);
  assert.match(related, /GuideCard/);
  assert.match(related, /Read guide|GuideCard/);
  assert.match(itinerary, /whisk-section-title/);
  assert.match(homeSample, /SectionHeader/);
});

test('hero photo, polaroids, where to bar, and headline rotation stay in place', () => {
  const app = read('App.tsx');
  const intake = read('src/components/HomepageTripIntake.tsx');
  const headline = read('src/components/HeroRotatingHeadline.tsx');
  assert.match(app, /<HeroMosaic \/>/);
  assert.match(app, /<HeroRotatingHeadline \/>/);
  assert.match(app, /polaroid-caption/);
  assert.match(intake, /placeholder="Where to\?"/);
  assert.match(headline, /HERO_HEADLINE_ROTATE_MS = 17000/);
});
