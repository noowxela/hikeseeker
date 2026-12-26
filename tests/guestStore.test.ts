import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyGuestDraw,
  isGuestEmpty,
  mergeGuestIntoCloud,
  parseGuestDoc,
} from '../src/lib/guestStore.ts';

test('parseGuestDoc rejects junk and sanitises lists', () => {
  assert.equal(parseGuestDoc(null), null);
  assert.equal(parseGuestDoc('not json'), null);
  assert.equal(parseGuestDoc('"str"'), null);
  assert.deepEqual(
    parseGuestDoc(
      JSON.stringify({
        ownedCardIds: ['a', 'a', 3, '', 'b'],
        lastDrawDate: 'bad',
        lastDrawIds: ['x'],
      }),
    ),
    { ownedCardIds: ['a', 'b'], lastDrawDate: null, lastDrawIds: [] },
  );
});

test('isGuestEmpty', () => {
  assert.equal(isGuestEmpty(null), true);
  assert.equal(
    isGuestEmpty({ ownedCardIds: [], lastDrawDate: null, lastDrawIds: [] }),
    true,
  );
  assert.equal(
    isGuestEmpty({ ownedCardIds: ['a'], lastDrawDate: null, lastDrawIds: [] }),
    false,
  );
});

test('applyGuestDraw unions owned without duplicates and is idempotent', () => {
  const first = applyGuestDraw(null, '2026-12-25', ['a', 'b', 'c']);
  assert.deepEqual(first.ownedCardIds, ['a', 'b', 'c']);
  const second = applyGuestDraw(first, '2026-12-26', ['c', 'd', 'e']);
  assert.deepEqual(second.ownedCardIds, ['a', 'b', 'c', 'd', 'e']);
  assert.deepEqual(second.lastDrawIds, ['c', 'd', 'e']);
  assert.deepEqual(applyGuestDraw(second, '2026-12-26', ['c', 'd', 'e']), second);
});

test('merge: new account gets the whole guest collection', () => {
  const { next, changed } = mergeGuestIntoCloud(
    { ownedCardIds: [], lastDrawDate: null, lastDrawIds: [] },
    { ownedCardIds: ['a', 'b', 'c'], lastDrawDate: '2026-12-26', lastDrawIds: ['a', 'b', 'c'] },
  );
  assert.equal(changed, true);
  assert.deepEqual(next, {
    ownedCardIds: ['a', 'b', 'c'],
    lastDrawDate: '2026-12-26',
    lastDrawIds: ['a', 'b', 'c'],
  });
});

test('merge: unions collections, keeps cloud draw when both drew today', () => {
  const { next } = mergeGuestIntoCloud(
    { ownedCardIds: ['x', 'a'], lastDrawDate: '2026-12-26', lastDrawIds: ['a', 'b', 'c'] },
    { ownedCardIds: ['a', 'd'], lastDrawDate: '2026-12-26', lastDrawIds: ['a', 'b', 'c'] },
  );
  assert.deepEqual(next.ownedCardIds, ['x', 'a', 'b', 'c', 'd']);
  assert.equal(next.lastDrawDate, '2026-12-26');
  assert.deepEqual(next.lastDrawIds, ['a', 'b', 'c']);
});

test('merge: guest drew today, cloud last drew earlier -> adopt guest today draw', () => {
  const { next } = mergeGuestIntoCloud(
    { ownedCardIds: ['x'], lastDrawDate: '2026-12-20', lastDrawIds: ['x', 'y', 'z'] },
    { ownedCardIds: ['a', 'b', 'c'], lastDrawDate: '2026-12-26', lastDrawIds: ['a', 'b', 'c'] },
  );
  assert.equal(next.lastDrawDate, '2026-12-26');
  assert.deepEqual(next.lastDrawIds, ['a', 'b', 'c']);
  assert.deepEqual(next.ownedCardIds, ['x', 'y', 'z', 'a', 'b', 'c']);
});

test('merge: guest last draw older than cloud -> keep cloud draw, keep guest cards', () => {
  const { next } = mergeGuestIntoCloud(
    { ownedCardIds: ['p'], lastDrawDate: '2026-12-26', lastDrawIds: ['p', 'q', 'r'] },
    { ownedCardIds: ['a'], lastDrawDate: '2026-12-10', lastDrawIds: ['a', 'b', 'c'] },
  );
  assert.equal(next.lastDrawDate, '2026-12-26');
  assert.deepEqual(next.lastDrawIds, ['p', 'q', 'r']);
  assert.deepEqual(next.ownedCardIds, ['p', 'q', 'r', 'a', 'b', 'c']);
});

test('merge is idempotent (re-running does not double count)', () => {
  const guest = { ownedCardIds: ['a', 'd'], lastDrawDate: '2026-12-26', lastDrawIds: ['a', 'b', 'c'] };
  const cloud = { ownedCardIds: ['x'], lastDrawDate: '2026-12-25', lastDrawIds: ['x', 'y', 'z'] };
  const once = mergeGuestIntoCloud(cloud, guest).next;
  const twice = mergeGuestIntoCloud(once, guest);
  assert.deepEqual(twice.next, once);
  assert.equal(twice.changed, false);
});

test('merge: nothing new -> unchanged', () => {
  const cloud = { ownedCardIds: ['a', 'b'], lastDrawDate: '2026-12-26', lastDrawIds: ['a', 'b', 'c'] };
  const { changed } = mergeGuestIntoCloud(cloud, {
    ownedCardIds: ['a'],
    lastDrawDate: '2026-12-26',
    lastDrawIds: ['a', 'b', 'c'],
  });
  // 'c' is in lastDrawIds but missing from owned -> repaired
  assert.equal(changed, true);
  const ok = mergeGuestIntoCloud(
    { ownedCardIds: ['a', 'b', 'c'], lastDrawDate: '2026-12-26', lastDrawIds: ['a', 'b', 'c'] },
    { ownedCardIds: ['a'], lastDrawDate: '2026-12-26', lastDrawIds: ['a', 'b', 'c'] },
  );
  assert.equal(ok.changed, false);
});
