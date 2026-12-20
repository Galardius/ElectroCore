import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clearDraftSignatures, clearSignature, currentSignature, signDraft } from '../src/mobile/draftSignature.ts';
import type { SignatureDraft } from '../src/mobile/draftSignature.ts';

const form = {
  id: 'a', formCode: 'A1', title: 'Example', location: 'Room', freq: 'Monthly',
  items: ['One', 'Two'], params: ['Limit'], tab: 'A', week: '1', colHeader: 'Item',
};

function signed() {
  const draft: SignatureDraft = { checked: { 0: true }, notes: 'original', sig: '' };
  signDraft(form, draft, 'A', 'image');
  return draft;
}

test('a restored signature requires the same technician, form and checklist', () => {
  const draft = JSON.parse(JSON.stringify(signed()));
  assert.equal(currentSignature(form, draft, 'A'), 'image');
  assert.equal(currentSignature(form, draft, 'B'), '');
  assert.equal(currentSignature({ ...form, id: 'b' }, draft, 'A'), '');
  assert.equal(currentSignature({ ...form, items: ['Two', 'One'] }, draft, 'A'), '');
  assert.equal(currentSignature({ ...form, params: [] }, draft, 'A'), '');
});

test('edits require a new signature and empty ink cannot sign', () => {
  const draft = signed();
  draft.notes += ' changed';
  assert.equal(currentSignature(form, draft, 'A'), '');
  signDraft(form, draft, 'A', 'updated');
  assert.equal(currentSignature(form, draft, 'A'), 'updated');
  draft.checked[1] = true;
  assert.equal(currentSignature(form, draft, 'A'), '');
  signDraft(form, draft, 'A', '');
  assert.equal(draft.sig, '');
  assert.equal(draft.signedContext, undefined);
});

test('switching technician clears all draft signatures and preserves edits', () => {
  const drafts = { a: signed(), b: signed() };
  assert.equal(clearDraftSignatures(drafts), true);
  for (const draft of Object.values(drafts)) {
    assert.equal(currentSignature(form, draft, 'A'), '');
    assert.equal(draft.notes, 'original');
    assert.deepEqual(draft.checked, { 0: true });
  }
  assert.equal(clearDraftSignatures(drafts), false);
});

test('legacy and manually cleared signatures cannot be reused', () => {
  const draft = signed();
  delete draft.signedContext;
  assert.equal(currentSignature(form, draft, 'A'), '');
  clearSignature(draft);
  assert.equal(draft.sig, '');
});
