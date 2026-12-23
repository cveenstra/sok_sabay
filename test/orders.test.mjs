// Which orders count as right when a sentence is built from tiles, checked on the course's own sentences.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isCorrect, orders } from '../js/engine.js';

const load = (f) => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8'));
const item = Object.fromEntries((load('items').items ?? load('items')).map((x) => [x.id, x]));
const all = load('sentences').sentences ?? load('sentences');
const ids = (s) => s.ids ?? s.tokens;
const built = all.filter((s) => ids(s)?.every?.((id) => item[id]));
const asked = (s) => ({ type: 'build', words: ids(s).map((id) => item[id]) });
const words = (list) => list.map((id) => item[id]);

test('"when" at either end counts, nowhere else', () => {
  assert.deepEqual(orders(['he', 'pay', 'now']), [['he', 'pay', 'now'], ['now', 'he', 'pay']]);
  assert.deepEqual(orders(['today', 'hot']), [['today', 'hot'], ['hot', 'today']]);
  assert.deepEqual(orders(['no', 'now']), [['no', 'now']]);
  assert.deepEqual(orders(['i', 'drink', 'water']), [['i', 'drink', 'water']]);
  assert.deepEqual(orders(['i', 'now', 'drink', 'water']), [['i', 'now', 'drink', 'water']]);
});

test('every sentence is right as written, and with "when" moved', () => {
  assert.ok(built.length > 40);
  for (const s of built) for (const o of orders(ids(s))) assert.ok(isCorrect(asked(s), words(o)), s.id);
  assert.ok(built.some((s) => orders(ids(s)).length === 2), 'the course has such a sentence');
});

test('any other order is wrong', () => {
  for (const s of built.filter((x) => new Set(ids(x)).size > 2)) {
    const [a, b, ...rest] = ids(s);
    const swapped = [b, a, ...rest];
    if (!orders(ids(s)).some((o) => o.join() === swapped.join())) assert.ok(!isCorrect(asked(s), words(swapped)), s.id);
  }
});
