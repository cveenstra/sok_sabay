// Which orders count as right when a sentence is built from tiles, checked on the course's own sentences.
import test from 'node:test';
import assert from 'node:assert/strict';
import { isBuilt, orders } from '../js/engine.js';
import { DB as db } from './apps.mjs';

test('"when" at either end counts, nowhere else', () => {
  assert.deepEqual(orders(['he', 'pay', 'now']), [['he', 'pay', 'now'], ['now', 'he', 'pay']]);
  assert.deepEqual(orders(['today', 'hot']), [['today', 'hot'], ['hot', 'today']]);
  assert.deepEqual(orders(['no', 'now']), [['no', 'now']]);
  assert.deepEqual(orders(['i', 'drink', 'water']), [['i', 'drink', 'water']]);
  assert.deepEqual(orders(['i', 'now', 'drink', 'water']), [['i', 'now', 'drink', 'water']]);
});
test('every sentence is right as written, and with "when" moved', () => {
  assert.ok(db.sentences.length > 40);
  for (const s of db.sentences) for (const order of orders(s.tokens)) assert.ok(isBuilt(db, s, order), s.id);
  assert.ok(db.sentences.some((s) => orders(s.tokens).length === 2), 'the course has such a sentence');
});
test('any other order is wrong, and so is a sentence with a word too many or too few', () => {
  for (const s of db.sentences.filter((x) => x.tokens.length > 2)) {
    const [a, b, ...rest] = s.tokens, swapped = [b, a, ...rest];
    if (!orders(s.tokens).some((o) => o.join() === swapped.join())) assert.ok(!isBuilt(db, s, swapped), s.id);
    assert.ok(!isBuilt(db, s, s.tokens.slice(1)) && !isBuilt(db, s, [...s.tokens, a]), s.id);
  }
});
