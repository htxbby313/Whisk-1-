import test from 'node:test';
import assert from 'node:assert/strict';
import { draftToSearchParams } from '../src/lib/plannerDraft.ts';

test('draftToSearchParams keeps accessibility, interests, and sharing preference', () => {
  const params = draftToSearchParams({
    destination: 'Rome',
    duration: '4 days',
    budget: 'Mid-range',
    pace: 'Relaxed',
    interests: ['food'],
    accessibility: ['step-free'],
    publishPublicGuide: false,
    startDate: '2026-05-01',
    endDate: '2026-05-04',
  });
  assert.deepEqual(params.interests, ['food']);
  assert.deepEqual(params.accessibility, ['step-free']);
  assert.equal(params.publishPublicGuide, false);
  assert.equal(params.startDate, '2026-05-01');
});
