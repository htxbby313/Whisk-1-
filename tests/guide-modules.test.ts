import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGuideCallouts, parseGuideTimedBlocks } from '../src/lib/guideModules.ts';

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

test('keeps the same timed activity when it repeats on different days', () => {
  const blocks = parseGuideTimedBlocks(`
### Day 1: Arrival
* **Dinner · 7:30 PM – 9:00 PM · Plaka dinner:** Stay in Plaka.
### Day 6: Slower day
* **Dinner · 7:30 PM – 9:00 PM · Plaka dinner:** Book a table if you already know the restaurant.
`);
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].dayLabel, 'Day 1: Arrival');
  assert.equal(blocks[1].dayLabel, 'Day 6: Slower day');
});

test('keeps the full description when a title contains a parenthetical colon', () => {
  const blocks = parseGuideTimedBlocks(`
* **8:30 AM – 10:45 AM · The Rocks & Bennelong Point (Walk: 15 mins):** Exit Circular Quay Station and start along Nurses Walk.
`);
  assert.equal(blocks.length, 1);
  assert.match(blocks[0].title, /Walk: 15 mins/);
  assert.match(blocks[0].detail, /Exit Circular Quay Station/);
  assert.doesNotMatch(blocks[0].detail, /^15 mins\)/);
});

test('budget fallback requires a numeric amount after the currency marker', () => {
  const rental = buildGuideCallouts({
    destination: 'Sydney, Australia',
    content: '## Why Sydney works\nMost rushed itineraries fail.',
    geoSummary:
      'Sydney is easiest without a rental car: contactless Opal tap-on fares cap at $19.30 AUD.',
  });
  assert.match(rental.budgetSnapshot, /\$19\.30/);
  assert.doesNotMatch(rental.budgetSnapshot, /^rental/i);

  const realistic = buildGuideCallouts({
    destination: 'Paris, France',
    content: '## Why generic itineraries fail\nA realistic plan stays in one neighborhood.',
    geoSummary: 'A realistic AI itinerary limits each day to three walkable blocks.',
  });
  assert.doesNotMatch(realistic.budgetSnapshot, /realistic/i);
  assert.match(realistic.budgetSnapshot, /timed blocks/i);

  const rand = buildGuideCallouts({
    destination: 'Johannesburg, South Africa',
    content: '## Arrival\nRide the train.',
    geoSummary: 'Gautrain from O.R. Tambo to Sandton is R228.',
  });
  assert.match(rand.budgetSnapshot, /R228/);
});

