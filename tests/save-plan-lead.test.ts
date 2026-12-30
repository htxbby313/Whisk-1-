import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizePreviewUrl, validateSavePlanLead } from '../src/lib/savePlanLead.ts';

test('validateSavePlanLead accepts a real email and Whisk preview URL', () => {
  const result = validateSavePlanLead({
    email: 'Friend@Example.com',
    destination: 'Rome, Italy',
    previewUrl: 'https://whisk.travel/preview/rome',
    tripLength: 'Day 1',
  });
  assert.equal(result.ok, true);
  assert.equal(result.value?.email, 'friend@example.com');
  assert.equal(result.value?.source, 'whisk_save_plan');
  assert.equal(result.value?.destination, 'Rome, Italy');
});

test('validateSavePlanLead rejects synthetic and empty emails', () => {
  assert.equal(validateSavePlanLead({ email: '' }).ok, false);
  assert.equal(validateSavePlanLead({ email: 'bot@whisk.local' }).ok, false);
});

test('sanitizePreviewUrl keeps whisk.travel links and drops foreign hosts', () => {
  assert.equal(
    sanitizePreviewUrl('https://whisk.travel/preview/tokyo'),
    'https://whisk.travel/preview/tokyo'
  );
  assert.equal(
    sanitizePreviewUrl('https://evil.example/phish'),
    'https://whisk.travel/preview/sydney'
  );
});
