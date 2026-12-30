import test from 'node:test';
import assert from 'node:assert/strict';
import { parseGuideTimedBlocks } from '../src/lib/guideModules.ts';

test('parses timed itinerary blocks from guide markdown', () => {
  const blocks = parseGuideTimedBlocks(`
### 8:30 AM – 11:00 AM · Colosseum, Roman Forum & Palatine Hill
* **Where:** Piazza del Colosseo
* **Estimated spend:** ~€18 standard ticket

### 6:30 PM – 9:30 PM · Trastevere dinner
* Walk 25 minutes across Ponte Sisto.
`);
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].period, 'Morning');
  assert.match(blocks[0].title, /Colosseum/);
  assert.equal(blocks[1].period, 'Dinner');
});

test('parses explicit lunch labels', () => {
  const blocks = parseGuideTimedBlocks(`
* **Lunch · 12:30 PM – 1:30 PM · Plaka lunch:** Eat nearby.
`);
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].period, 'Lunch');
  assert.equal(blocks[0].title, 'Plaka lunch');
});

test('keeps dinner in a place name and groups blocks under day headings', () => {
  const blocks = parseGuideTimedBlocks(`
### Day 1: Airport, Syntagma, and Plaka
* **Dinner · 7:30 PM – 9:00 PM · Plaka dinner:** Stay in Plaka for dinner.
`);
  assert.equal(blocks[0].dayLabel, 'Day 1: Airport, Syntagma, and Plaka');
  assert.match(blocks[0].title, /Plaka dinner/);
  assert.match(blocks[0].detail, /dinner/);
});
