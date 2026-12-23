// Makes the questions. A lesson, a practice, a set of letters or a review becomes a list of
// steps, as plain data: { kind, key, ...ids }. How a step looks is in kinds.js.
//
// New words and letters are always met on a card first. Every question has a key, the card
// it is about, so that a miss (or a look at the answer) can come back later.
//
// Pure: chance comes from a seed (kit/dice.js), and the same seed gives the same steps.
import { apart, one, seedOf, shuffled, some, unlike } from '../kit/dice.js';

const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
/** The seven kinds of signs: where their list is in data/script.json, and what a set calls them. The names on the left stand in saved progress. */
export const SIGNS = Object.freeze({ cons: ['consonants', 'consonants'], vow: ['vowels', 'vowels'], comb: ['combos', 'combos'], ind: ['independents', 'indep'], mark: ['marks', 'marks'], sub: ['consonants', 'subs'], dig: ['digits', 'digits'] });
/** The course data with ways to find things in it. */
export const indexData = (data) => ({ ...data, item: byId(data.items), sentence: byId(data.sentences), group: byId(data.letters.groups), unit: byId(data.course.units), sign: Object.fromEntries(Object.entries(SIGNS).map(([kind, [list]]) => [kind, byId(data.script[list])])) });
const split = (key) => [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
/** 'vow:v01' as { key, kind, id, x }: x is the entry in the data. */
export const signAt = (db, key) => { const [kind, id] = split(key); return { key, kind, id, x: db.sign[kind][id] }; };
/** The keys of what a set teaches. */
export const keysIn = (g) => Object.entries(SIGNS).flatMap(([kind, [, name]]) => (g[name] ?? []).map((id) => `${kind}:${id}`));

// ---------- Which words a learner can read ----------
/** A word in its smallest pieces. The small letter under another one, its foot, is one piece with the sign that makes it: ្រ. */
const pieces = (word) => word.match(/\u17d2.|[\u1780-\u17ff]/gu) ?? [];
/** The pieces that these sets teach. A foot counts only when the foot itself was taught. */
export const knownFrom = (db, groups) => new Set(groups.flatMap(keysIn).map((key) => signAt(db, key)).flatMap(({ kind, x }) => (kind === 'sub' ? [x.sub.slice(1)] : kind === 'ind' ? x.chars : pieces(x.char))));
export const knownAfter = (db, upto) => knownFrom(db, db.letters.groups.slice(0, upto + 1));
export const readable = (word, known) => pieces(word).every((p) => known.has(p));
export const wordsReadable = (db, known) => db.items.filter((it) => readable(it.km, known));

// ---------- Syllables, read by the rule of spelling ----------
const firstOf = (list) => list.split(',')[0].trim(), bare = (ipa) => firstOf(ipa).slice(1, -1);
/** The vowel sign itself, without the circle that keeps the place of a letter. */
export const signOnly = (v) => v.char.replace('\u25cc', '');
/** A consonant with a vowel sign. The series of the consonant says how the vowel is read. */
export const syllable = (c, v, series = c.series) => ({ id: `${c.id}+${v.id}`, km: c.char + signOnly(v), rom: firstOf(c.value) + v[`rom_${series}`], ipa: `[${bare(c.ipa)}${bare(v[`ipa_${series}`])}]`, c, v });
/** 'c01+v01', and 'c01+v01~' for the same letters read with the other series, which is wrong. */
export const syllableAt = (db, id) => { const [c, v] = id.replace('~', '').split('+'), at = db.sign.cons[c]; return { ...syllable(at, db.sign.vow[v], id.endsWith('~') ? { a: 'o', o: 'a' }[at.series] : at.series), id }; };

// ---------- The other answers ----------
/** The senses of a meaning, each as its words and what stands in brackets behind them. */
export const senses = (en) => en.toLowerCase().split(/[;,?](?![^(]*\))/).map((t) => t.trim()).filter(Boolean).map((t) => ({ words: t.replace(/\s*\([^)]*\)/g, '').replace(/^(to be|to|the|a|an) (?=.)/, '').trim(), aside: t.match(/\(([^)]*)\)/)?.[1] ?? '' }));
/** Words that mean nearly the same, though the course writes their meanings differently. */
const NEAR = [['soon', 'fast'], ['toilet', 'bathroom'], ['goodbye', 'see-you-later'], ['goodbye-formal', 'see-you-later'], ['doctor-pet', 'doctor'], ['doctor-pet', 'physician'], ['few', 'a-little'], ['true', 'really'], ['real', 'really'], ['isnt-it', 'really'], ['isnt-it', 'real']].map((pair) => pair.toSorted().join());
/**
 * Two words that must not stand side by side as answers, because both could be right: written
 * or read alike, or with a sense in common. "Yes (said by men)" and "yes (said by women)" may
 * stand together: what is in brackets tells them apart.
 */
export const alike = (x, y) => x.km === y.km || x.rom === y.rom || NEAR.includes([x.id, y.id].toSorted().join()) || senses(x.en).some((a) => senses(y.en).some((b) => a.words === b.words && !(a.aside && b.aside && a.aside !== b.aside)));

/** A meaning in short, for a small button: what stands before the first mark. */
export const brief = (en) => en.split(/[;(]/)[0].trim() || en;

const idsOf = (list) => list.map((x) => x.id);
const mixed = (seed, list) => shuffled(seedOf(seed, 'mixed'), idsOf(list));
/** Three other words: of the same kind if there are enough. */
const otherWords = (db, it, seed) => {
  const fair = db.items.filter((x) => x.id !== it.id && !alike(x, it)), near = shuffled(seedOf(seed, 'near'), fair.filter((x) => x.cat === it.cat)), far = shuffled(seedOf(seed, 'far'), fair.filter((x) => x.cat !== it.cat));
  return apart([...near, ...far], 3, alike);
};
/** Three others from a list, no two of them the same in what `of` gives. */
const others = (seed, list, x, of, n = 3) => apart(shuffled(seedOf(seed, 'others'), list.filter((y) => y.id !== x.id && of(y) !== of(x))), n, (p, q) => of(p) === of(q));

// ---------- One question ----------
const ofWord = (kind) => (db, it, seed) => ({ kind, key: `item:${it.id}`, id: it.id, options: mixed(seed, [it, ...otherWords(db, it, seed)]) });
/** A question about a sign, with other signs of its kind as answers. `of`: what must differ, or two answers would be right. */
const ofSign = (kind, sign, of, list = (db) => db.script[SIGNS[sign][0]]) => (db, x, seed, from = list(db)) => ({ kind, key: `${sign}:${x.id}`, id: x.id, options: mixed(seed, [x, ...others(seed, from, x, of)]) });
export const Q = Object.freeze({
  // words
  word: (db, it) => ({ kind: 'word', key: null, id: it.id }),
  k2e: ofWord('k2e'), e2k: ofWord('e2k'), rom: ofWord('rom'), listen: ofWord('listen'),
  match: (db, items, seed) => ({ kind: 'match', key: null, ids: idsOf(apart(shuffled(seedOf(seed, 'pairs'), items), 5, (x, y) => alike(x, y) || brief(x.en) === brief(y.en))) }),
  readWord: (db, it, seed, pool) => ({ kind: 'readWord', key: `item:${it.id}`, id: it.id, options: mixed(seed, [it, ...apart(shuffled(seedOf(seed, 'others'), pool.filter((x) => x.id !== it.id && !alike(x, it))), 3, alike)]) }),
  // sentences
  sent: (db, s, seed) => ({ kind: 'sent', key: `sent:${s.id}`, id: s.id, options: mixed(seed, [s, ...others(seed, db.sentences, s, (x) => x.en)]) }),
  build: (db, s, seed) => { const words = s.tokens.map((id) => db.item[id]); return { kind: 'build', key: `sent:${s.id}`, id: s.id, tiles: mixed(seed, [...words, ...apart(shuffled(seedOf(seed, 'spare'), db.items.filter((x) => !words.some((w) => alike(w, x)))), 2, alike)]) }; },
  // letters
  sign: (db, key) => ({ kind: 'sign', key: null, id: key }),
  name: ofSign('name', 'cons', (c) => c.name), pick: ofSign('pick', 'cons', (c) => c.name),
  series: (db, c) => ({ kind: 'series', key: `cons:${c.id}`, id: c.id }),
  vowel: ofSign('vowel', 'vow', (v) => v.rom_a), vowelPick: ofSign('vowelPick', 'vow', (v) => v.rom_a),
  syllable: (db, c, seed, v, pool) => {
    const right = syllable(c, v), wrong = [syllableAt(db, `${right.id}~`), ...shuffled(seedOf(seed, 'near'), pool).map((x) => syllable(c, x)), ...shuffled(seedOf(seed, 'far'), db.script.vowels).map((x) => syllable(c, x))];
    return { kind: 'syllable', key: `vow:${v.id}`, id: right.id, options: mixed(seed, [right, ...unlike(wrong.filter((x) => x.rom !== right.rom), (x) => x.rom).slice(0, 3)]) };
  },
  pair: (db, v, seed, a, o) => ({ kind: 'pair', key: `vow:${v.id}`, id: one(seedOf(seed, 'which'), [a, o].map((c) => `${c.id}+${v.id}`)), options: mixed(seed, [a, o].map((c) => ({ id: `${c.id}+${v.id}` }))) }),
  combo: ofSign('combo', 'comb', (k) => k.rom_a),
  alone: ofSign('alone', 'ind', (i) => i.rom), alonePick: ofSign('alonePick', 'ind', (i) => i.rom),
  mark: ofSign('mark', 'mark', (m) => m.short),
  /** Two letters share one foot, so they are never both on offer. */
  foot: ofSign('foot', 'sub', (c) => [c.id, c.same_foot ?? c.id].toSorted()[0], (db) => db.script.consonants.filter((c) => c.sub)),
  digit: ofSign('digit', 'dig', (d) => d.value),
  // cards
  card: (db, key) => ({ kind: key.startsWith('item:') ? 'card' : 'signCard', key, id: key.startsWith('item:') ? key.slice(5) : key }),
});
const tip = (text) => (text ? [{ kind: 'tip', key: null, text }] : []);
const wordsIn = (db, lessons) => [...new Set(lessons.flatMap((l) => l.items ?? []))].map((id) => db.item[id]);
const digitsIn = (db, lessons) => lessons.flatMap((l) => l.digits ?? []).map((id) => db.sign.dig[id]);
const sentencesIn = (db, lessons) => lessons.flatMap((l) => l.sentences ?? []).map((id) => db.sentence[id]);
/** Pairs to match, when at least three can be told apart. */
const matched = (db, items, seed) => [Q.match(db, items, seed)].filter((q) => q.ids.length > 2);

// ---------- Lessons ----------
/** Each new word gets a card, then is asked in several ways, mixed with two words from earlier in the unit. */
export const buildLesson = (db, lesson, unit, { speech = false, seed = 1 } = {}) => {
  const of = (...name) => seedOf(seed, lesson.id, ...name), fresh = wordsIn(db, [lesson]), read = fresh.filter((_, i) => i % 2 === 0);
  const before = some(of('before'), wordsIn(db, unit.lessons.slice(0, unit.lessons.findIndex((l) => l.id === lesson.id))).filter((x) => !fresh.includes(x)), 2);
  return [
    ...tip(lesson.tip),
    ...fresh.flatMap((it) => [Q.word(db, it), Q.k2e(db, it, of('first', it.id))]),
    ...digitsIn(db, [lesson]).flatMap((d) => [Q.sign(db, `dig:${d.id}`), Q.digit(db, d, of('digit', d.id))]),
    ...shuffled(of('middle'), [
      ...fresh.map((it) => (read.includes(it) ? Q.rom : Q.e2k)(db, it, of('way', it.id))),
      ...(speech ? some(of('heard'), fresh, 1).map((it) => Q.listen(db, it, of('heard', it.id))) : []), ...before.map((it) => Q.k2e(db, it, of('before', it.id))),
    ]),
    ...matched(db, [...fresh, ...before], of('match')),
    ...some(of('last'), read, 2).map((it) => Q.e2k(db, it, of('last', it.id))),
    ...sentencesIn(db, [lesson]).flatMap((s) => [Q.sent(db, s, of('sent', s.id)), Q.build(db, s, of('build', s.id))]),
  ];
};

/** Everything of one unit, mixed, without cards. */
export const buildUnitPractice = (db, unit, { speech = false, seed = 1 } = {}) => {
  const of = (...name) => seedOf(seed, unit.id, 'practice', ...name), items = wordsIn(db, unit.lessons);
  const asked = some(of('asked'), items, 9).map((it, i) => [Q.k2e, Q.e2k, Q.rom][i % 3](db, it, of('asked', it.id)));
  return [
    ...asked.slice(0, 3), ...matched(db, some(of('match'), items, 7), of('match')), ...asked.slice(3),
    ...some(of('digits'), digitsIn(db, unit.lessons), 3).map((d) => Q.digit(db, d, of('digit', d.id))),
    ...(speech ? some(of('heard'), items, 2).map((it) => Q.listen(db, it, of('heard', it.id))) : []),
    ...some(of('sent'), sentencesIn(db, unit.lessons), 2).map((s, i) => (i ? Q.sent : Q.build)(db, s, of('sent', s.id))),
  ];
};

/** The short test that opens a unit: ten questions, spread over its lessons. */
export const TEST = Object.freeze({ length: 10, need: 8 });
export const buildUnitTest = (db, unit, { seed = 1 } = {}) => {
  const of = (...name) => seedOf(seed, unit.id, 'test', ...name), sentences = some(of('sent'), sentencesIn(db, unit.lessons), 2), digits = some(of('digits'), digitsIn(db, unit.lessons), 2);
  const rows = unit.lessons.map((l) => shuffled(of('row', l.id), wordsIn(db, [l]))), deep = Math.max(...rows.map((r) => r.length));
  const spread = [...new Set(Array.from({ length: deep }, (_, i) => shuffled(of('turn', i), rows.map((r) => r[i]).filter(Boolean))).flat())];
  const asked = spread.slice(0, TEST.length - sentences.length - digits.length).map((it, i) => [Q.k2e, Q.e2k, Q.rom, Q.e2k][i % 4](db, it, of('asked', it.id)));
  return [...shuffled(of('all'), [...asked, ...digits.map((d) => Q.digit(db, d, of('digit', d.id)))]), ...sentences.map((s, i) => (i ? Q.sent : Q.build)(db, s, of('sent', s.id)))];
};

// ---------- Letters ----------
export const buildLettersLesson = (db, group, { practiceOnly = false, seed = 1 } = {}) => {
  const of = (...name) => seedOf(seed, group.id, ...name), at = db.letters.groups.findIndex((g) => g.id === group.id), upTo = db.letters.groups.slice(0, at + 1);
  const list = (kind) => (group[SIGNS[kind][1]] ?? []).map((id) => db.sign[kind][id]), known = upTo.flatMap((g) => g.consonants ?? []).map((id) => db.sign.cons[id]);
  const [consonants, vowels, combos, alone, marks, feet, digits] = Object.keys(SIGNS).map(list), bySeries = (s) => known.filter((c) => c.series === s), pairs = bySeries('a').flatMap((a) => bySeries('o').filter((o) => o.value === a.value).map((o) => [a, o]));
  const met = (kind, x, ...questions) => [Q.sign(db, `${kind}:${x.id}`), ...questions], pool = wordsReadable(db, knownAfter(db, at));
  const steps = [
    ...consonants.flatMap((c) => met('cons', c, Q.name(db, c, of(c.id)))),
    ...shuffled(of('pick'), consonants).map((c) => Q.pick(db, c, of('pick', c.id))),
    ...(bySeries('o').length ? some(of('series'), consonants, 3).map((c) => Q.series(db, c)) : []),
    ...vowels.flatMap((v) => met('vow', v, Q.vowel(db, v, of(v.id)), ...['a', 'o'].flatMap((s) => some(of('with', v.id, s), bySeries(s), 1)).map((c) => Q.syllable(db, c, of('read', c.id, v.id), v, vowels)))),
    ...some(of('vowels'), vowels, 2).map((v) => Q.vowelPick(db, v, of('pick', v.id))),
    ...(pairs.length ? some(of('pairs'), vowels.filter((v) => v.rom_a !== v.rom_o), 2).map((v) => Q.pair(db, v, of('pair', v.id), ...one(of('twins', v.id), pairs))) : []),
    ...combos.flatMap((k) => met('comb', k, Q.combo(db, k, of(k.id)))),
    ...alone.flatMap((i) => met('ind', i, Q.alone(db, i, of(i.id)))), ...shuffled(of('alone'), alone).map((i) => Q.alonePick(db, i, of('pick', i.id))),
    ...marks.flatMap((m) => met('mark', m, Q.mark(db, m, of(m.id)))),
    ...feet.flatMap((c) => met('sub', c, Q.foot(db, c, of(c.id), known.filter((x) => x.sub)))),
    ...digits.flatMap((d) => met('dig', d, Q.digit(db, d, of(d.id)))),
    ...(pool.length >= 4 ? some(of('words'), pool, practiceOnly ? 4 : 3).map((it) => Q.readWord(db, it, of('words', it.id), pool)) : []),
  ];
  return practiceOnly ? some(of('all'), steps.filter((q) => q.key), 14) : [...tip(group.tip), ...steps];
};

// ---------- Cards and review ----------
/** The keys of a stack of cards: 'unit:u4' or 'letters:a1'. */
export const deckFor = (db, deck) => { const [kind, id] = split(deck); return kind === 'unit' ? wordsIn(db, db.unit[id].lessons).map((it) => `item:${it.id}`) : keysIn(db.group[id]); };
export const buildCards = (db, deck, { seed = 1 } = {}) => shuffled(seedOf(seed, deck), deckFor(db, deck)).map((key) => Q.card(db, key));

/** Does the course still have this card? */
export const knows = (db, key) => { const [kind, id] = split(key); return Boolean((kind === 'item' ? db.item : kind === 'sent' ? db.sentence : Object.hasOwn(SIGNS, kind) ? db.sign[kind] : {})[id]); };
/** One question for each card. What can be asked from two sides is asked from one and then from the other. */
export const buildReview = (db, keys, { speech = false, seed = 1 } = {}) => {
  const sides = { cons: [Q.name, Q.pick], vow: [Q.vowel, Q.vowelPick], comb: [Q.combo], ind: [Q.alone, Q.alonePick], mark: [Q.mark], sub: [Q.foot], dig: [Q.digit], sent: [Q.build, Q.sent], item: [Q.k2e, Q.e2k, speech ? Q.listen : Q.rom, Q.e2k] };
  const asked = keys.filter((key) => knows(db, key)).map((key, i) => { const [kind, id] = split(key), ways = sides[kind]; return ways[i % ways.length](db, kind === 'item' ? db.item[id] : kind === 'sent' ? db.sentence[id] : db.sign[kind][id], seedOf(seed, key)); });
  const words = keys.filter((k) => k.startsWith('item:')).map((k) => db.item[k.slice(5)]).filter(Boolean);
  return [...asked.slice(0, 4), ...(words.length >= 4 ? matched(db, words, seedOf(seed, 'match')) : []), ...asked.slice(4)];
};

// ---------- What counts as right ----------
/** Orders that count as right when a sentence is built. One word for "when" may open or close the sentence. */
const WHEN = new Set(['now', 'today', 'tomorrow', 'yesterday']);
export const orders = (ids) => {
  const when = ids.filter((id) => WHEN.has(id));
  if (when.length !== 1 || ids.includes('no')) return [ids];
  const rest = ids.filter((id) => id !== when[0]);
  if (ids[0] === when[0]) return [ids, [...rest, when[0]]];
  if (ids.at(-1) === when[0]) return [ids, [when[0], ...rest]];
  return [ids];
};
/** Are these the words of a sentence, in an order that counts? Two words spelled alike count as one. */
export const isBuilt = (db, s, ids) => { const line = (list) => list.map((id) => db.item[id].km).join(' '); return orders(s.tokens).some((order) => line(order) === line(ids)); };

/** A reading as someone types it into the look-up: no accents, plain letters, and nothing for the small stop in the throat. */
export const foldReading = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ɑ/g, 'a').replace(/[əɨɛ]/g, 'e').replace(/ɔ/g, 'o').replace(/œ/g, 'oe').replace(/[^a-z]/g, '');
/** Khmer as it is compared in the look-up: no spaces, seen or hidden. */
export const foldScript = (text) => text.normalize('NFC').replace(/[\s\u200b\u200c\u200d]/g, '');
