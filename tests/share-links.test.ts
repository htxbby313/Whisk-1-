import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDay1ShareUrl,
  buildGuideShareUrl,
  buildPreviewShareUrl,
  buildShareMessage,
  buildTripShareUrl,
  PLANNED_WITH_STAMP,
} from '../src/lib/shareLinks.ts';
import { sanitizeDay1ShareInput } from '../src/lib/day1Share.ts';
import { resolveDestinationOgImageUrl } from '../src/lib/ogImages.ts';

test('share URLs stay on whisk.travel and carry the from=share stamp', () => {
  assert.match(buildPreviewShareUrl('rome'), /^https:\/\/whisk\.travel\/preview\/rome\?from=share$/);
  assert.match(
    buildGuideShareUrl('three-days-in-sydney-without-a-car'),
    /^https:\/\/whisk\.travel\/guides\/three-days-in-sydney-without-a-car\?from=share$/
  );
  assert.match(buildTripShareUrl('Tokyo, Japan'), /destination=Tokyo/);
  assert.match(buildTripShareUrl('Tokyo, Japan'), /from=share/);
  assert.match(buildDay1ShareUrl('d1_abc12345'), /^https:\/\/whisk\.travel\/share\/d1_abc12345\?from=share$/);
});

test('sanitizeDay1ShareInput keeps public Day 1 stops and rejects empty plans', () => {
  const snapshot = sanitizeDay1ShareInput({
    destination: 'Lisbon, Portugal',
    title: 'Day 1 in Lisbon',
    stops: [{ time: '9:00 AM', location: 'Alfama', description: 'Walk the miradouros.' }],
  });
  assert.equal(snapshot?.destination, 'Lisbon, Portugal');
  assert.equal(snapshot?.stops[0]?.location, 'Alfama');
  assert.equal(sanitizeDay1ShareInput({ destination: 'Lisbon, Portugal', stops: [] }), null);
});

test('share message includes the planned-with stamp and destination card image', () => {
  const message = buildShareMessage({
    title: 'A day in Rome',
    destination: 'Rome, Italy',
    url: buildPreviewShareUrl('rome'),
  });
  assert.match(message, /Rome/);
  assert.match(message, new RegExp(PLANNED_WITH_STAMP));
  assert.equal(
    resolveDestinationOgImageUrl('Rome, Italy'),
    'https://whisk.travel/img/destinations/rome.webp'
  );
  assert.equal(
    resolveDestinationOgImageUrl('sydney'),
    'https://whisk.travel/img/destinations/sydney.webp'
  );
});
