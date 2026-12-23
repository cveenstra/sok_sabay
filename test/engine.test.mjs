// The Khmer questions: fair, answerable, and made only of what has been taught.
import test from 'node:test';
import assert from 'node:assert/strict';
import { alike, buildCards, buildLesson, buildLettersLesson, buildReview, buildUnitPractice, buildUnitTest, foldReading, foldScript, keysIn, knownAfter, knownFrom, knows, readable, senses, syllableAt, TEST, wordsReadable } from '../js/engine.js';
import { DB as db } from './apps.mjs';

const lessons = db.course.units.flatMap((u) => u.lessons.map((l) => [l, u])), groups = db.letters.groups;
const everyStep = [1, 2, 3].flatMap((seed) => [...lessons.flatMap(([l, u]) => buildLesson(db, l, u, { seed, speech: true })), ...db.course.units.flatMap((u) => [...buildUnitPractice(db, u, { seed, speech: true }), ...buildUnitTest(db, u, { seed })]), ...groups.flatMap((g) => [...buildLettersLesson(db, g, { seed }), ...buildLettersLesson(db, g, { practiceOnly: true, seed })])]);
const of = (...kinds) => everyStep.filter((s) => kinds.includes(s.kind)), word = (id) => db.item[id];

test('the wrong answers can not be right too', () => {
  for (const s of of('k2e', 'e2k', 'rom', 'listen', 'readWord')) {
    const all = s.options.map(word);
    assert.ok(all.includes(word(s.id)) && all.length === 4, `${s.kind} ${s.id}: ${all.length} answers`);
    for (const [i, x] of all.entries()) for (const y of all.slice(i + 1)) assert.ok(!alike(x, y), `${s.kind} ${s.id}: ${x.id} and ${y.id}`);
  }
  for (const s of of('match')) assert.ok(s.ids.length > 2 && s.ids.every((id, i) => s.ids.slice(i + 1).every((y) => !alike(word(id), word(y)))), s.ids.join());
});
test('words are alike when a sense is the same, and not when only what stands in brackets is', () => {
  const pair = (x, y) => alike(word(x), word(y));
  assert.ok(pair('doctor', 'physician') && pair('tired', 'exhausted'), 'the same sense in other words');
  assert.ok(pair('two', 'from') && pair('and', 'will'), 'read alike');
  assert.ok(!pair('yes-m', 'yes-f') && !pair('hello', 'goodbye'));
  assert.deepEqual(senses('sir; you (to a man, respectfully)'), [{ words: 'sir', aside: '' }, { words: 'you', aside: 'to a man, respectfully' }]);
  assert.deepEqual(senses('to eat, to drink').map((x) => x.words), ['eat', 'drink']);
});
test('a new word or sign is met on a card before it is asked', () => {
  for (const [l, u] of lessons) { const steps = buildLesson(db, l, u, { seed: 4 }); for (const id of l.items) { const met = steps.findIndex((s) => s.kind === 'word' && s.id === id); assert.ok(met >= 0 && met < steps.findIndex((s) => s.key === `item:${id}`), `${l.id}: ${id}`); } }
  for (const g of groups) { const steps = buildLettersLesson(db, g, { seed: 4 }); for (const key of keysIn(g)) { const met = steps.findIndex((s) => s.kind === 'sign' && s.id === key); assert.ok(met >= 0 && met < steps.findIndex((s) => s.key === key), `${g.id}: ${key}`); } }
});
test('every word of a lesson is asked at least twice, and every sign of a set at least once', () => {
  for (const [l, u] of lessons) { const steps = buildLesson(db, l, u, { seed: 4 }); for (const id of l.items) assert.ok(steps.filter((s) => s.key === `item:${id}`).length >= 2, `${l.id}: ${id}`); }
  for (const g of groups) { const steps = buildLettersLesson(db, g, { seed: 4 }); for (const key of keysIn(g)) assert.ok(steps.some((s) => s.key === key), `${g.id}: ${key}`); }
});
test('the test of a unit has ten questions from many of its lessons, and asks nothing twice', () => {
  for (const u of db.course.units) for (const seed of [1, 2, 3, 4]) {
    const steps = buildUnitTest(db, u, { seed }), from = new Set(steps.map((s) => u.lessons.findIndex((l) => l.items.includes(s.id) || l.sentences?.includes(s.id) || l.digits?.includes(s.id))));
    assert.equal(steps.length, TEST.length, u.id);
    assert.equal(new Set(steps.map((s) => s.key)).size, TEST.length);
    assert.ok(!from.has(-1) && from.size >= Math.min(u.lessons.length, 5), `${u.id}: ${from.size} of ${u.lessons.length} lessons`);
  }
});
test('a word to read has only letters, vowels, marks and feet that were taught', () => {
  groups.forEach((g, i) => { for (const seed of [1, 2, 3]) for (const s of buildLettersLesson(db, g, { seed }).filter((x) => x.kind === 'readWord')) assert.ok(readable(word(s.id).km, knownAfter(db, i)), `${g.id}: ${s.id}`); });
  assert.ok(of('readWord').length > 60);
  const with_ = (...ids) => knownFrom(db, ids.map((id) => db.group[id]));
  assert.ok(!readable('\u179f\u17d2\u179a\u17b8', with_('a3', 'o4', 'v1')), 'srey needs the foot of ro, not only ro');
  assert.ok(readable('\u179f\u17d2\u179a\u17b8', with_('a3', 'o4', 'v1', 's1', 's2', 's3')));
  assert.equal(wordsReadable(db, knownFrom(db, groups)).length, 503, 'the other 24 words have a foot that no set teaches');
});
test('a syllable has one right reading, and the reading of the other series is among the wrong ones', () => {
  for (const s of of('syllable')) {
    const read = s.options.map((id) => syllableAt(db, id).rom), other = syllableAt(db, `${s.id}~`).rom;
    assert.equal(new Set(read).size, read.length, `${s.id}: ${read}`);
    assert.ok(syllableAt(db, s.id).rom === other || read.includes(other), `${s.id}: ${read}, not ${other}`);
  }
  for (const s of of('pair')) { const [a, o] = s.options.map((id) => syllableAt(db, id)); assert.notEqual(a.rom, o.rom, `${a.km} ${o.km}`); assert.deepEqual([a.c.series, o.c.series].toSorted(), ['a', 'o']); assert.equal(a.c.value, o.c.value); }
  assert.ok(of('syllable').length > 60 && of('pair').length > 10);
});
test('a syllable is read by the series of its letter', () => {
  const read = (id) => { const { km, rom, ipa } = syllableAt(db, id); return [km, rom, ipa]; };
  assert.deepEqual(read('c01+v01'), ['\u1780\u17b6', 'ka', '[ka\u02d0]']);
  assert.deepEqual(read('c03+v01'), ['\u1782\u17b6', 'k\u00e9a', '[ki\u02d0\u0259]']);
  assert.deepEqual(read('c01+v01~'), ['\u1780\u17b6', 'k\u00e9a', '[ki\u02d0\u0259]'], 'the wrong answer: the same letters, read with the other series');
});
test('two letters that share a foot are never offered together', () => {
  const shared = db.script.consonants.filter((c) => c.same_foot).map((c) => c.id);
  assert.deepEqual(shared.map((id) => db.sign.cons[id].char), ['\u178a', '\u178f']);
  for (const s of of('foot')) assert.ok(!shared.every((id) => s.options.includes(id)), s.id);
  assert.ok(of('foot').some((s) => shared.includes(s.id)));
});
test('signs that are read or described alike are never offered together', () => {
  const by = { name: ['cons', 'name'], pick: ['cons', 'name'], vowel: ['vow', 'rom_a'], vowelPick: ['vow', 'rom_a'], combo: ['comb', 'rom_a'], alone: ['ind', 'rom'], alonePick: ['ind', 'rom'], mark: ['mark', 'short'], digit: ['dig', 'value'] };
  for (const [kind, [sign, field]] of Object.entries(by)) { assert.ok(of(kind).length, kind); for (const s of of(kind)) assert.equal(new Set(s.options.map((id) => db.sign[sign][id][field])).size, s.options.length, `${kind} ${s.id}`); }
});
test('without a voice nothing is asked by ear, with one every lesson has such a question', () => {
  for (const [l, u] of lessons) { const heard = (speech) => buildLesson(db, l, u, { seed: 2, speech }).filter((s) => s.kind === 'listen').length; assert.deepEqual([heard(false), heard(true)], [0, 1], l.id); }
  const keys = db.items.slice(0, 40).map((x) => `item:${x.id}`), kinds = (speech) => new Set(buildReview(db, keys, { speech }).map((s) => s.kind));
  assert.deepEqual([kinds(false).has('listen'), kinds(true).has('listen')], [false, true]);
});
test('review asks for every card it knows, and skips what the course no longer has', () => {
  const keys = ['item:hello', 'item:gone', 'cons:c01', 'vow:v01', 'comb:k01', 'ind:i01', 'mark:m04', 'sub:c02', 'dig:d3', `sent:${db.sentences[0].id}`, 'odd', 'item:colour'], there = keys.filter((k) => !['item:gone', 'odd'].includes(k));
  assert.deepEqual(buildReview(db, keys).map((s) => s.key), there);
  assert.deepEqual(keys.filter((k) => knows(db, k)), there);
});
test('a stack of cards has each card once', () => {
  for (const u of db.course.units) assert.deepEqual(buildCards(db, `unit:${u.id}`).map((s) => s.key).toSorted(), [...new Set(u.lessons.flatMap((l) => l.items.map((id) => `item:${id}`)))].toSorted());
  for (const g of groups) assert.deepEqual(buildCards(db, `letters:${g.id}`).map((s) => s.key).toSorted(), keysIn(g).toSorted());
});
test('the same seed gives the same lesson, another seed another one', () => {
  const [l, u] = lessons[9], make = (seed) => JSON.stringify(buildLesson(db, l, u, { seed }));
  assert.equal(make(3), make(3));
  assert.notEqual(make(3), make(4));
});
test('in the look-up a reading may be written in plain letters', () => {
  for (const [read, typed] of [['suəsdəy', 'suesdey'], ['ʼaɑkun', 'aakun'], ['bɑɑng', 'BAANG'], ['pɛɛt', 'peet'], ['mɔɔk', 'mook'], ['khñom', 'khnom'], ['sɑmpĕəh', 'sampeeh']]) assert.equal(foldReading(read), foldReading(typed), read);
  for (const it of db.items) assert.match(foldReading(it.rom), /^[a-z]+$/, it.id);
  assert.equal(foldScript(' \u1780\u200b\u1781 '), '\u1780\u1781');
});
