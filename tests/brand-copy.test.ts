import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { listAllDestinationGuides } from '../src/data/homepageDestinations.ts';
import {
  ROME_SAMPLE_ITINERARY,
  SYDNEY_SAMPLE_ITINERARY,
  TOKYO_SAMPLE_ITINERARY,
} from '../src/data/sampleItineraries.ts';
import { relatedGuidesForSample } from '../src/lib/guideRelevance.ts';
import { getDestinationPublicImage } from '../src/data/destinationCatalog.ts';

const ROOT = process.cwd();
const SCAN_ROOTS = ['src', 'App.tsx', 'server.ts', 'index.html', 'functions/src'];
const CODE_MATCHER = /replace\(|\[-–—|]|\[,;:\\-–—]/;

function walk(entry: string, files: string[] = []): string[] {
  const full = path.join(ROOT, entry);
  if (!fs.existsSync(full)) return files;
  const stat = fs.statSync(full);
  if (stat.isFile()) {
    files.push(full);
    return files;
  }
  for (const name of fs.readdirSync(full)) {
    if (name === 'node_modules' || name === 'dist') continue;
    walk(path.join(entry, name), files);
  }
  return files;
}

function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

test('user-facing copy does not use em dashes', () => {
  const offenders: string[] = [];
  for (const root of SCAN_ROOTS) {
    for (const file of walk(root)) {
      if (!/\.(ts|tsx|html|md|css)$/.test(file)) continue;
      const source = stripComments(fs.readFileSync(file, 'utf8'));
      source.split('\n').forEach((line, index) => {
        if (!line.includes('—')) return;
        if (CODE_MATCHER.test(line)) return;
        offenders.push(`${path.relative(ROOT, file)}:${index + 1}`);
      });
    }
  }
  assert.deepEqual(offenders, []);
});

test('sample related guides use a distinct image on every preview city', () => {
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

test('section titles use one navy color, with near-black on bright surfaces and white on navy', () => {
  const css = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  assert.match(css, /\.whisk-section-title\s*\{[^}]*color:\s*#0e307e/);
  assert.match(css, /\.whisk-section-title--magenta[\s\S]*color:\s*#0e307e/);
  assert.match(css, /\.whisk-section-title--on-bright[\s\S]*color:\s*#0F172A/);
  assert.match(css, /\.whisk-section-title--on-dark[\s\S]*color:\s*#ffffff/);
  assert.match(css, /\.whisk-eyebrow\s*\{[^}]*color:\s*var\(--whisk-terracotta\)/);
});
