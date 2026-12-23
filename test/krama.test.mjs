// The krama: a stretch of cloth for every unit and a tassel for every set of letters, woven
// with what is really learned. And how Khmer is written on the pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { openTag } from '../kit/contract.js';
import { tokensOf } from '../kit/tools/css.mjs';
import { fringe, loom, patternOf, piece } from '../js/krama.js';
import { glossed, line, mixed, parted } from '../js/words.js';
import { ICONS } from '../scripts/build_icons.mjs';
import { CSS, DB as db, HERE } from './apps.mjs';

const units = db.course.units, sets = db.letters.groups.map(() => 0);
const standing = (u, i, learned, open = true) => { const total = new Set(u.lessons.flatMap((l) => l.items)).size; return { id: u.id, name: u.title, total, learned, share: learned / total, open, done: learned === total }; };
const after = (n) => units.map((u, i) => standing(u, i, i < n ? new Set(u.lessons.flatMap((l) => l.items)).size : i === n ? 3 : 0, i <= n));
const found = (html, what) => html.match(new RegExp(what, 'g')) ?? [];

test('every unit is a stretch of cloth that opens its page, as wide as its words are many', () => {
  const html = loom(after(4), sets), bands = found(html, '<button [^>]*class="band[^>]*>');
  assert.equal(openTag(html), null);
  assert.equal(bands.length, units.length);
  units.forEach((u, i) => { const s = after(4)[i]; assert.ok(bands[i].includes(`data-id="unit/${u.id}"`) && bands[i].includes(`--n:${s.total};--share:${s.share.toFixed(3)}`) && bands[i].includes(`${s.learned} of ${s.total} words`), bands[i]); });
});
test('the shuttle lies where the next thread goes: in the first open unit that is not finished', () => {
  for (const n of [0, 3, 17]) assert.deepEqual([...loom(after(n), sets).matchAll(/unit\/(u\d+)"[^>]*><i class="woven"><\/i><svg class="shuttle"/g)].map(([, id]) => id), [units[n].id]);
  assert.equal(found(loom(after(18), sets), 'shuttle').length, 0, 'nothing is left to weave');
});
test('neighbors have different checks, above and beside each other, in three pieces and in six', () => {
  const near = units.flatMap((_, i) => [i % 6 < 5 ? [i, i + 1] : null, [i, i + 6], [i, i + 3]]).filter((pair) => pair && pair[1] < units.length);
  for (const [i, j] of near) assert.notEqual(patternOf(i), patternOf(j), `${i} and ${j}`);
  const threads = [...CSS.matchAll(/^\.p(\d) \.woven \{ --across: (.+); \}$/gm)];
  assert.deepEqual(threads.map(([, n]) => Number(n)), [0, 1, 2, 3, 4, 5]);
  assert.equal(new Set(threads.map(([, , how]) => how)).size, 6);
});
test('a tassel is knotted for every set of letters that is learned', () => {
  const some = db.letters.groups.map((_, i) => (i < 2 ? 1 : i === 2 ? 0.5 : 0));
  for (const html of [loom(after(0), some), fringe(some)]) assert.deepEqual([found(html, 'class="tassel').length, found(html, 'class="tassel tied"').length], [25, 2]);
  assert.match(loom(after(0), some), /aria-label="Letters: 2 of 25 sets"/);
});
test('after a lesson only the new threads are laid in, one for each new word, exactly where they belong', () => {
  const s = standing(units[0], 0, 12), threads = (was) => [...piece(s, 0, was).matchAll(/--from:([\d.]+);--each:([\d.]+)/g)].map(([, from, each]) => [Number(from), Number(each)]);
  assert.equal(threads(s.share).length, 0);
  const four = threads(8 / s.total);
  assert.equal(four.length, 4);
  assert.ok(Math.abs(four[0][0] - 8 / s.total) < 0.002 && Math.abs(four[3][0] + four[3][1] - s.share) < 0.002, JSON.stringify(four));
  assert.ok(threads(0).length <= 24 && piece(standing(units[3], 3, 51), 3, 0).match(/fresh/g).length === 24, 'more than 24 would take too long to watch');
  assert.match(piece(standing(units[0], 0, 24), 0, 1), /whole-one/);
});
test('the cloth takes its height from inside the padding, so it ends in the same place on an iPhone', () => {
  const heights = [...CSS.matchAll(/(?:\.stretch|\.piece-of-cloth > \.ends) \{[^}]*?[^-]height: ([^;]+);/g)].map((m) => m[1]);
  assert.equal(heights.length, 4); assert.deepEqual(heights.filter((x) => x.includes('%')), []);
});
test('the first word weaves a thread, however low the cloth is', () => { assert.match(CSS, /\.woven \{[^}]*--one: min\(var\(--t\), 9900% \* var\(--share\)\);[^}]*height: max\(var\(--one\), round\(/); });
test('red letters are red and blue letters are blue, by day and by night; the night is a deep dyed cloth', () => {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  for (const look of ['light', 'dark']) {
    const t = tokensOf(CSS, look), [r, , b] = rgb(t.red), [r2, , b2] = rgb(t.blue);
    assert.ok(r - b > 50 && b2 - r2 > 50, `${look}: ${t.red} ${t.blue}`);
  }
  const [r, g, b] = rgb(tokensOf(CSS, 'dark').paper);
  assert.ok(r < 70 && r - Math.max(g, b) > 15, 'not black, not gray');
});
test('the icons are what scripts/build_icons.mjs draws, in the red of the cloth', () => {
  for (const [name, svg] of Object.entries(ICONS)) {
    assert.equal(readFileSync(join(HERE, 'icons', name), 'utf8'), svg, 'run node scripts/build_icons.mjs');
    assert.ok(svg.includes(tokensOf(CSS, 'light').lac), name);
  }
});

// ---------- Khmer on the page ----------
const isWhole = (html) => !/[\u1780-\u17ff]/.test(html.replace(/<span class="whole">[^<]*<\/span>|<button [^>]*class="word"[^>]*>[^<]*<\/button>/g, ''));
test('a line breaks only between the words of a sentence', () => {
  for (const s of db.sentences) {
    const words = s.tokens.map((id) => db.item[id].km);
    assert.deepEqual(line(db, s).split('\u200b'), words, s.id);
    assert.ok(isWhole(glossed(db, s).html), s.id);
  }
});
test('Khmer inside English is one piece, a mark alone gets its circle, and "a-series" is not torn', () => {
  assert.ok(isWhole(mixed('Put \u178e\u17b6\u179f\u17cb after it.')));
  assert.match(mixed('The mark \u17cb makes'), /<span class="whole">\u25cc\u17cb<\/span>/);
  assert.match(mixed('an a-series letter'), /an <span class="whole">a-series<\/span> letter/);
  for (const text of [...db.items, ...db.course.units.flatMap((u) => u.lessons), ...db.letters.groups].flatMap((x) => [x.note, x.tip]).filter(Boolean)) assert.ok(isWhole(mixed(text)), text);
});
test('a long reading may go on after the stop between two syllables, never before it', () => { assert.equal(parted('phooc\u0115\u0259\u02bcniiy'), 'phooc\u0115\u0259\u02bc<wbr>niiy'); assert.equal(parted('\u02bcae'), '\u02bcae'); });
