import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withDraft } from '../src/mobile/workspaceSync.ts';

test('writing one draft preserves the latest contents of other forms', () => {
  const first = { notes: 'A', checked: { 0: true }, sig: 'signature' };
  const second = { notes: 'B', checked: {}, sig: '' };
  const previous = { a: first };
  const both = withDraft(previous, 'b', second);
  const edited = withDraft(both, 'a', { ...first, notes: 'changed', sig: '' });
  assert.equal(edited.b, second);
  assert.equal(edited.a.notes, 'changed');
  assert.deepEqual(previous, { a: first });
  assert.equal(both.a.sig, 'signature');
});

test('completing one draft does not remove or resurrect a different draft', () => {
  const remaining = withDraft({ a: 'completed', b: 'editing' }, 'a');
  assert.deepEqual(remaining, { b: 'editing' });
  assert.deepEqual(withDraft(remaining, 'b', 'updated'), { b: 'updated' });
  assert.deepEqual(withDraft(remaining, 'missing'), remaining);
});
