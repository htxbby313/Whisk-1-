import test from 'node:test';
import assert from 'node:assert/strict';
import {
  estimateGeminiCostCents,
  geminiActionRequiresAdmin,
  geminiActionRequiresAuth,
  geminiUserCap,
  marginHealthLabel,
} from '../src/lib/aiGuardrails.ts';

test('itinerary generation requires auth and stays capped for Wanderer accounts', () => {
  assert.equal(geminiActionRequiresAuth('itinerary'), true);
  assert.equal(geminiActionRequiresAdmin('generate'), true);
  assert.equal(geminiUserCap('itinerary', 'Wanderer'), 3);
  assert.equal(geminiUserCap('itinerary', 'Explorer'), 24);
  assert.equal(geminiUserCap('places', 'anonymous'), 6);
});

test('estimated Gemini cost and margin health stay consistent', () => {
  const cost = estimateGeminiCostCents({ itinerary: 10, chat: 5 });
  assert.equal(cost, 45);
  assert.equal(marginHealthLabel(499, 45).status, 'healthy');
  assert.equal(marginHealthLabel(40, 45).status, 'tight');
});
