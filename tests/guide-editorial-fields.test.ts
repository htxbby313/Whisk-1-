import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildGuideEditorialFields,
  guidePublicationDate,
} from '../src/lib/guideEditorialFields.ts';

const ROOT = process.cwd();

test('editorial guide updates keep createdAt immutable and store publishedAt separately', () => {
  const fields = buildGuideEditorialFields({
    author: 'Whisk Destination Research',
    authorRole: 'Editorial desk',
    publishedAt: '2026-12-30',
  });
  assert.equal(fields.author, 'Whisk Destination Research');
  assert.equal(fields.authorRole, 'Editorial desk');
  assert.equal(fields.publishedAt, '2026-12-30');
  assert.equal('createdAt' in fields, false);

  const service = fs.readFileSync(path.join(ROOT, 'src/services/firestoreService.ts'), 'utf8');
  const saveStart = service.indexOf('export async function adminSaveCommunityGuide');
  const saveEnd = service.indexOf('export async function adminToggleGuidePublished');
  const saveFn = service.slice(saveStart, saveEnd);
  const updateBlock = saveFn.slice(
    saveFn.indexOf('const updatePayload = stripUndefined({'),
    saveFn.indexOf('await updateDoc(ref, updatePayload);')
  );
  assert.match(updateBlock, /buildGuideEditorialFields\(input\)/);
  assert.doesNotMatch(updateBlock, /createdAt:/);
  assert.match(saveFn, /createdAt: serverTimestamp\(\)/);
});

test('firestore rules allow author, authorRole, and publishedAt without allowing createdAt edits', () => {
  const rules = fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8');
  assert.match(rules, /'author', 'authorRole', 'publishedAt', 'createdAt', 'updatedAt'/);
  assert.match(rules, /isValidOptionalString\(data, 'author', 120\)/);
  assert.match(rules, /isValidOptionalString\(data, 'authorRole', 80\)/);
  assert.match(rules, /isValidOptionalString\(data, 'publishedAt', 40\)/);
  assert.match(rules, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(
    rules,
    /'isPublished', 'author', 'authorRole', 'publishedAt', 'updatedAt'/
  );
  assert.match(rules, /data\.createdAt is timestamp/);
});

test('publication date prefers publishedAt over createdAt', () => {
  assert.equal(
    guidePublicationDate({
      publishedAt: '2026-12-30',
      createdAt: '2026-01-01T00:00:00.000Z',
    }),
    '2026-12-30'
  );
});

test('featured guides sit after persisted public guides in the client feed', () => {
  const app = fs.readFileSync(path.join(ROOT, 'App.tsx'), 'utf8');
  assert.match(
    app,
    /\.\.\.PRIORITY_GEO_GUIDES, \.\.\.publicGuides, \.\.\.FEATURED_DESTINATION_GUIDES/
  );
  assert.doesNotMatch(
    app,
    /\.\.\.FEATURED_DESTINATION_GUIDES, \.\.\.publicGuides/
  );
});
