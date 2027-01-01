import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { HERO_HEADLINES } from '../src/lib/heroHeadlines.ts';

const ROOT = process.cwd();

test('homepage hero keeps polaroids and simplifies title plus destination input', () => {
  const app = fs.readFileSync(path.join(ROOT, 'App.tsx'), 'utf8');
  const intake = fs.readFileSync(path.join(ROOT, 'src/components/HomepageTripIntake.tsx'), 'utf8');
  const headline = fs.readFileSync(path.join(ROOT, 'src/components/HeroRotatingHeadline.tsx'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');

  assert.match(app, /<HeroMosaic \/>/);
  assert.match(app, /<HeroRotatingHeadline \/>/);
  assert.match(app, /handleStartPlanning\(destination\)/);
  assert.doesNotMatch(app, /Stop trip planning in 20 open tabs/);

  assert.match(intake, /placeholder="Where to\?"/);
  assert.match(intake, />\s*Go\s*</);
  assert.doesNotMatch(intake, /homepage-start-date/);
  assert.doesNotMatch(intake, /homepage-budget/);
  assert.doesNotMatch(intake, /homepage-pace/);
  assert.doesNotMatch(intake, /Plan my trip/);

  assert.deepEqual([...HERO_HEADLINES], [
    'stop trip planning in 20 open tabs.',
    'where will you whisk to next?',
    'new city. one clear plan.',
    'which trip is finally leaving the group chat?',
    'one destination. zero guesswork.',
    'ready to close those 20 tabs?',
  ]);
  assert.match(headline, /aria-live="off"/);
  assert.match(headline, /prefers-reduced-motion: reduce/);
  assert.match(headline, /HERO_HEADLINE_ROTATE_MS = 17000/);
  assert.doesNotMatch(headline, /pause headlines/);
  assert.doesNotMatch(headline, /play headlines/);
  assert.match(headline, /<h1/);
  assert.match(css, /\.hero-headline-rotator/);
  assert.match(css, /min-height:\s*3\.24em/);
  assert.match(css, /prefers-reduced-motion: no-preference/);
  assert.match(css, /Nanum Pen Script/);
  assert.match(css, /nanum-pen-script\.woff2/);
  assert.match(css, /font-display:\s*swap/);
  assert.equal(fs.existsSync(path.join(ROOT, 'public/fonts/nanum-pen-script.woff2')), true);
  assert.match(app, /polaroid-caption/);
  assert.match(app, /whisk-article-carousel/);
  assert.doesNotMatch(app, /whisk-section-title--band/);
  assert.doesNotMatch(css, /\.whisk-section-title--band/);
  assert.match(css, /\.whisk-section-title\s*\{[^}]*background:\s*transparent/);
  assert.doesNotMatch(css, /\.whisk-section-title--magenta\s*\{\s*background:/);
  assert.match(css, /\.text-center > \.whisk-section-title/);
  assert.doesNotMatch(css, /\.text-center \.whisk-section-title/);
  assert.match(app, /See all/);
  assert.doesNotMatch(app, /Previous field guides/);
  assert.match(app, /HomepageSampleCard/);
  assert.doesNotMatch(app, /HomepageDayOnePreview/);
});
