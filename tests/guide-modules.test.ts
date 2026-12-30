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
