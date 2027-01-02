import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { FEATURED_DESTINATION_GUIDES } from '../src/data/featuredDestinationGuides.ts';
import { HOMEPAGE_MISSING_GUIDES, listAllDestinationGuides } from '../src/data/homepageDestinations.ts';
import { RESEARCH_ARTICLE_MEDIA } from '../src/data/researchArticleMedia.ts';
import {
  ROME_SAMPLE_ITINERARY,
  SYDNEY_SAMPLE_ITINERARY,
  TOKYO_SAMPLE_ITINERARY,
} from '../src/data/sampleItineraries.ts';
import { relatedGuidesForSample } from '../src/lib/guideRelevance.ts';
import { getDestinationPublicImage } from '../src/data/destinationCatalog.ts';
import { RESEARCH_GUIDE_SLUGS } from '../src/data/destinationCatalog.ts';

const ROOT = process.cwd();

const POLAROID_PUBLIC_KEY: Record<string, string> = {
  paris_landmark_eiffel: 'paris',
  tokyo_landmark_shibuya: 'tokyo',
  amalfi_coast_positano: 'amalfi',
  santorini_oia_blue_domes: 'santorini',
  marrakech_medina_courtyard: 'marrakech',
  swiss_alps_zermatt: 'zermatt',
  rome_colosseum_sunset: 'rome',
  machu_picchu_peru: 'machupicchu',
  taj_mahal_india: 'agra',
  petra_jordan_treasury: 'petra',
  rio_sugarloaf_brazil: 'rio',
  giza_pyramids_egypt: 'giza',
  kyoto_arashiyama_pagoda: 'fuji',
  barcelona_park_guell: 'barcelona',
  bali_ulun_danu_temple: 'bali',
  iceland_kirkjufell_waterfall: 'iceland',
  venice_grand_canal: 'venice',
  new_york_brooklyn_bridge: 'nyc',
  cape_town_bo_kaap: 'capetown',
  sydney_harbour_opera: 'sydney',
  cappadocia_turkey_balloons: 'cappadocia',
  banff_moraine_lake: 'banff',
  bora_bora_lagoon: 'borabora',
  havana_classic_street: 'havana',
  serengeti_safari_sunset: 'serengeti',
  lofoten_norway_cabins: 'lofoten',
  queenstown_lake_wakatipu: 'queenstown',
  goa_mandrem_beach: 'goa',
};

function read(rel: string): string {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function polaroidFiles(): string[] {
  const media = read('src/data/destinationMedia.ts');
  const block = media.split('export const LANDMARK_POLAROIDS')[1] || '';
  const importByName = new Map<string, string>();
  for (const match of media.matchAll(/import (\w+) from '\.\.\/assets\/images\/([^']+_1200\.webp)'/g)) {
    importByName.set(match[1], match[2]);
  }
  const files: string[] = [];
  for (const match of block.matchAll(/url: (\w+),/g)) {
    const file = importByName.get(match[1]);
    assert.ok(file, `Missing polaroid file for ${match[1]}`);
    files.push(path.join(ROOT, 'src/assets/images', file));
  }
  return files;
}

function fileHash(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function canonicalImageKey(imageUrl: string, polaroids: string[]): string {
  if (imageUrl.startsWith('/img/')) {
    const publicPath = path.join(ROOT, 'public', imageUrl);
    assert.equal(fs.existsSync(publicPath), true, `Missing image file ${imageUrl}`);
    const key = path.basename(imageUrl, path.extname(imageUrl));
    if (POLAROID_PUBLIC_KEY[Object.keys(POLAROID_PUBLIC_KEY).find((token) => POLAROID_PUBLIC_KEY[token] === key) || '']) {
      return `hero:${key}`;
    }
    if (key === 'tokyo-sensoji') return 'hero:tokyo';
    return `file:${fileHash(publicPath)}`;
  }

  const polaroidIndex = polaroids.findIndex((file) => imageUrl.includes(path.basename(file, '.webp')) || imageUrl === file);
  if (polaroidIndex >= 0) {
    const token = Object.keys(POLAROID_PUBLIC_KEY).find((name) => polaroids[polaroidIndex].includes(name));
    assert.ok(token, `Unmapped polaroid ${polaroids[polaroidIndex]}`);
    return `hero:${POLAROID_PUBLIC_KEY[token]}`;
  }

  return `url:${imageUrl}`;
}

function homepageCarouselCards(): Array<{ slug: string; imageUrl: string }> {
  const polaroids = polaroidFiles();
  const prioritySource = read('src/data/priorityGeoArticles.ts');
  const cards: Array<{ slug: string; imageUrl: string }> = [];
  const seen = new Set<string>();

  const add = (slug: string, imageUrl: string) => {
    if (!slug || seen.has(slug)) return;
    seen.add(slug);
    cards.push({ slug, imageUrl });
  };

  for (const slug of RESEARCH_GUIDE_SLUGS) {
    const media = RESEARCH_ARTICLE_MEDIA[slug];
    assert.ok(media, `Missing research media for ${slug}`);
    assert.match(prioritySource, new RegExp(`researchArticleMedia\\('${slug}'\\)`));
    add(slug, media.imageUrl);
  }

  assert.match(prioritySource, /slug: 'three-days-in-sydney-without-a-car'/);
  assert.match(prioritySource, /findPolaroidUrl\('Sydney', 19\)/);
  add('three-days-in-sydney-without-a-car', polaroids[19]);

  for (const guide of FEATURED_DESTINATION_GUIDES) {
    add(guide.slug || guide.id, guide.imageUrl);
  }
  for (const guide of HOMEPAGE_MISSING_GUIDES) {
    add(guide.slug || guide.id, guide.imageUrl);
  }

  const app = read('App.tsx');
  const initial = app.split('const INITIAL_ARTICLES: BlogPost[] = [')[1] || '';
  for (const match of initial.matchAll(/slug: '([^']+)'[\s\S]*?imageUrl: LANDMARK_POLAROIDS\[(\d+)\]\.url/g)) {
    const index = Number(match[2]);
    assert.ok(polaroids[index], `Missing polaroid ${index} for ${match[1]}`);
    add(match[1], polaroids[index]);
  }

  return cards;
}

test('homepage Stories and Local Guides carousel cards each use a distinct image', () => {
  const polaroids = polaroidFiles();
  const cards = homepageCarouselCards();
  assert.ok(cards.length >= 30, `Expected a full homepage carousel, got ${cards.length}`);

  const seen = new Map<string, string>();
  for (const card of cards) {
    const key = canonicalImageKey(card.imageUrl, polaroids);
    const previous = seen.get(key);
    assert.equal(previous, undefined, `${card.slug} shares an image with ${previous}: ${card.imageUrl}`);
    seen.set(key, card.slug);
  }
});

test('non-destination research articles use distinct Wikimedia Commons photos with attribution', () => {
  const polaroids = polaroidFiles();
  const destinationHeroes = new Set(
    homepageCarouselCards()
      .filter((card) => !(RESEARCH_GUIDE_SLUGS as readonly string[]).includes(card.slug))
      .map((card) => canonicalImageKey(card.imageUrl, polaroids))
  );

  const researchImages = new Set<string>();
  for (const slug of RESEARCH_GUIDE_SLUGS) {
    const media = RESEARCH_ARTICLE_MEDIA[slug];
    assert.ok(media.imageUrl.startsWith('/img/destinations/'), `${slug} should use a local Commons asset`);
    assert.equal(fs.existsSync(path.join(ROOT, 'public', media.imageUrl)), true, `Missing ${media.imageUrl}`);
    assert.ok(media.photoCredits.length >= 1, `${slug} is missing photo attribution`);
    for (const credit of media.photoCredits) {
      assert.equal(credit.url, media.imageUrl);
      assert.ok(credit.attribution);
      assert.ok(credit.license);
      assert.match(credit.sourceUrl, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
    const key = canonicalImageKey(media.imageUrl, polaroids);
    assert.equal(destinationHeroes.has(key), false, `${slug} reuses a destination guide hero image`);
    assert.equal(researchImages.has(key), false, `${slug} reuses another research article image`);
    researchImages.add(key);
  }
});

test('verified post images keep distinct local /img assets for research articles', () => {
  const media = read('src/data/destinationMedia.ts');
  assert.match(media, /raw\.startsWith\('\/img\/'\)/);
});

test('related-guide cards on every preview city use distinct images', () => {
  const guides = listAllDestinationGuides();
  for (const sample of [SYDNEY_SAMPLE_ITINERARY, ROME_SAMPLE_ITINERARY, TOKYO_SAMPLE_ITINERARY]) {
    const related = relatedGuidesForSample(sample, guides, 3);
    const images = related.map((guide) => getDestinationPublicImage(guide.imageKey));
    assert.equal(related.length, 3);
    assert.equal(new Set(images).size, 3, `${sample.slug} related guides share an image: ${images.join(', ')}`);
    for (const image of images) {
      assert.equal(fs.existsSync(path.join(ROOT, 'public', image)), true, `Missing ${image}`);
    }
  }
});
