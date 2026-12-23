// Checks the course in data/: every rule that the app and its questions build on. Says all
// that is wrong, and then ends with 1.
//   node scripts/check-data.mjs            check data/
//   node scripts/check-data.mjs <folder>   check another copy
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DOTTED = '\u25cc', FOOT = '\u17d2';
const KHMER_TEXT = /^[\u1780-\u17ff\u200b ?!.,]+$/, KHMER = /[\u1780-\u17ff]/, PICTURE = /\p{Extended_Pictographic}/u;
const digits = (n) => String(n).replace(/\d/g, (d) => String.fromCodePoint(0x17e0 + Number(d)));
const twice = (list) => [...new Set(list.filter((x, i) => list.indexOf(x) !== i))];
const texts = (x, at = '') => (typeof x === 'string' ? [[at, x]] : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => texts(v, `${at}/${k}`)) : []);
/** What does not hold: a list of [is it right, what is wrong if not]. */
const wrong = (...rules) => rules.filter(([right]) => !right).map(([, what]) => what);

/** Every fault in the course, as plain sentences. Pure. */
export const faultsIn = ({ items, script, sentences, course, letters }) => {
  const ids = (list) => new Set(list.map((x) => x.id)), known = { items: ids(items), sentences: ids(sentences), consonants: ids(script.consonants), vowels: ids(script.vowels), combos: ids(script.combos), indep: ids(script.independents), marks: ids(script.marks), subs: new Set(script.consonants.filter((c) => c.sub).map((c) => c.id)), digits: ids(script.digits) };
  const lessons = course.units.flatMap((u) => u.lessons), taught = lessons.flatMap((l) => l.items ?? []), item = Object.fromEntries(items.map((x) => [x.id, x]));
  const all = { items, sentences, consonants: script.consonants, vowels: script.vowels, combos: script.combos, independents: script.independents, marks: script.marks, digits: script.digits, 'letter sets': letters.groups, units: course.units, lessons };
  const inCombo = new Set(script.marks.filter((m) => script.combos.some((k) => k.sign.includes(m.char))).map((m) => m.id)); // these two marks are taught in the vowels that they make
  const has = (what, x, fields) => fields.filter((f) => !x[f] || typeof x[f] !== 'string').map((f) => `${what} ${x.id}: no ${f}`);

  return [
    ...Object.entries(all).flatMap(([what, list]) => [...list.filter((x) => !x.id).map((x) => `${what}: one without an id: ${JSON.stringify(x).slice(0, 60)}`), ...twice(list.map((x) => x.id)).map((id) => `${what}: two are called ${id}`)]),
    // ---------- Words and sentences ----------
    ...items.flatMap((it) => [...has('word', it, ['km', 'rom', 'en', 'cat', 'src']), ...wrong(
      [KHMER_TEXT.test(it.km) && KHMER.test(it.km), `word ${it.id}: "${it.km}" is not Khmer`], [!KHMER.test(`${it.rom}${it.en}`), `word ${it.id}: Khmer letters in the reading or the English`],
      [!it.digits || it.digits === digits(it.value), `word ${it.id}: ${it.value} is written ${digits(it.value)}, not ${it.digits}`],
    )]),
    ...twice(items.map((it) => `${it.km} = ${it.en}`)).map((x) => `two words are the same: ${x}`),
    ...sentences.flatMap((s) => [...has('sentence', s, ['en', 'src']), ...wrong([s.tokens?.length > 1, `sentence ${s.id}: it needs two words or more`]), ...(s.tokens ?? []).filter((id) => !item[id]).map((id) => `sentence ${s.id}: no word is called ${id}`)]),
    // ---------- Signs ----------
    ...wrong([script.consonants.length === 33, `33 consonants are in use today, not ${script.consonants.length}`], [script.digits.length === 10, `there are 10 digits, not ${script.digits.length}`]),
    ...script.consonants.flatMap((c) => [...has('consonant', c, ['name', 'ipa_name', 'ipa', 'series']), ...wrong(
      [/^[\u1780-\u17a2]$/.test(c.char), `consonant ${c.id}: "${c.char}" is not one Khmer letter`], [c.name.normalize('NFC').endsWith({ a: 'â', o: 'ô' }[c.series] ?? '?'), `consonant ${c.id}: the name "${c.name}" does not go with the ${c.series}-series`],
      [c.char === '\u17a1' ? !c.sub : c.sub === `${DOTTED}${FOOT}${c.char}`, `consonant ${c.id}: its foot is not written as the letter after ${FOOT}`],
      [!c.same_foot || script.consonants.some((x) => x.id === c.same_foot && x.same_foot === c.id), `consonant ${c.id}: the letter with the same foot does not say so too`],
    )]),
    ...[...script.vowels.map((v) => ['vowel', v]), ...script.combos.map((v) => ['vowel with a mark', v])].flatMap(([what, v]) => [...has(what, v, ['example', 'ipa_a', 'ipa_o', 'rom_a', 'rom_o']), ...wrong([v.char.startsWith(DOTTED) && KHMER_TEXT.test(v.char.slice(1)), `${what} ${v.id}: "${v.char}" is not a sign on a dotted circle`], [v.example === v.char.replace(DOTTED, '\u17a2'), `${what} ${v.id}: "${v.example}" is not the sign on អ`])]),
    ...script.independents.flatMap((v) => [...has('vowel that stands alone', v, ['rom', 'ipa']), ...wrong([v.chars?.length && v.chars.every((c) => /^[\u17a3-\u17b3]$/.test(c)), `vowel that stands alone ${v.id}: "${v.chars}" is not one`], [!v.example || v.chars.some((c) => v.example.km.includes(c)), `vowel that stands alone ${v.id}: it is not in its example`])]),
    ...script.marks.flatMap((m) => [...has('mark', m, ['name_km', 'name_rom', 'summary', 'short']), ...wrong([/^[\u17c6-\u17d3\u17dd]$/.test(m.char) && m.shown.includes(m.char), `mark ${m.id}: "${m.char}" is not a mark, or not in "${m.shown}"`], [m.short.length <= 48, `mark ${m.id}: "${m.short}" is too long for an answer`])]),
    ...twice(script.marks.map((m) => m.short)).map((x) => `two marks do the same: ${x}`),
    ...script.digits.flatMap((d) => wrong([d.char === digits(d.value), `digit ${d.id}: ${d.value} is written ${digits(d.value)}, not ${d.char}`], [!d.word_item || item[d.word_item]?.km === d.word, `digit ${d.id}: "${d.word}" is not how its word is written`])),
    // ---------- Sets of letters ----------
    ...letters.groups.flatMap((g) => { const own = Object.keys(known).flatMap((kind) => (g[kind] ?? []).map((id) => [kind, id])); return wrong([g.title, `set ${g.id}: no title`], [own.length > 1 && own.length < 7, `set ${g.id}: ${own.length} signs; a set has 2 to 6`], ...own.map(([kind, id]) => [known[kind].has(id), `set ${g.id}: nothing in ${kind} is called ${id}`])); }),
    ...['consonants', 'vowels', 'combos', 'indep', 'marks', 'digits'].flatMap((kind) => { const list = letters.groups.flatMap((g) => g[kind] ?? []); return [...twice(list).map((id) => `${kind}: ${id} is in two sets`), ...[...known[kind]].filter((id) => !list.includes(id) && !inCombo.has(id)).map((id) => `${kind}: ${id} is in no set`)]; }),
    ...wrong([JSON.stringify(letters.sections.flatMap((s) => s.groups)) === JSON.stringify(letters.groups.map((g) => g.id)), 'the sections do not have every set once, in order']),
    // ---------- Lessons ----------
    ...course.units.flatMap((u) => wrong([u.title && u.subtitle && u.lessons?.length, `unit ${u.id}: no title, no second line or no lessons`], [KHMER_TEXT.test(u.km), `unit ${u.id}: "${u.km}" is not Khmer`])),
    ...lessons.flatMap((l, i) => wrong(
      [(l.items ?? []).length || (l.digits ?? []).length, `lesson ${l.id}: it teaches nothing`], [(l.items ?? []).length <= (i ? 4 : 3), `lesson ${l.id}: ${l.items?.length} new words; the first lesson has 3 at most, the others 4`],
      ...['items', 'digits', 'sentences'].flatMap((kind) => (l[kind] ?? []).map((id) => [known[kind].has(id), `lesson ${l.id}: nothing in ${kind} is called ${id}`])),
    )),
    ...twice(taught).map((id) => `the word ${id} is new in two lessons`), ...items.filter((it) => !taught.includes(it.id)).map((it) => `the word ${it.id} is in no lesson`),
    ...sentences.filter((s) => !lessons.some((l) => l.sentences?.includes(s.id))).map((s) => `the sentence ${s.id} is in no lesson`),
    ...lessons.flatMap((l, i) => { const met = new Set(lessons.slice(0, i + 1).flatMap((x) => x.items ?? [])); return (l.sentences ?? []).flatMap((id) => (sentences.find((s) => s.id === id)?.tokens ?? []).filter((t) => !met.has(t)).map((t) => `lesson ${l.id}: the sentence ${id} has ${t}, which comes later`)); }),
    // ---------- Everywhere ----------
    ...texts({ items, script, sentences, course, letters }).flatMap(([at, text]) => wrong([!PICTURE.test(text), `${at}: a picture in "${text}"`], [text === text.trim() && text === text.normalize('NFC'), `${at}: "${text}" has a space at its end, or signs that are not joined`])),
  ];
};

if (import.meta.main) {
  const folder = process.argv[2] ?? join(import.meta.dirname, '..', 'data'), load = (name) => JSON.parse(readFileSync(join(folder, `${name}.json`), 'utf8'));
  const course = { items: load('items').items, script: load('script'), sentences: load('sentences').sentences, course: load('course'), letters: load('letters') }, faults = faultsIn(course);
  if (faults.length) { console.error(`${faults.length} problem(s):\n${faults.slice(0, 40).join('\n')}`); process.exit(1); }
  const { script } = course;
  console.log(`OK: ${course.items.length} words, ${course.sentences.length} sentences, ${course.course.units.length} units / ${course.course.units.flatMap((u) => u.lessons).length} lessons, ${course.letters.groups.length} sets of letters; ${script.consonants.length} consonants, ${script.vowels.length} vowels, ${script.combos.length} vowels with a mark, ${script.independents.length} that stand alone, ${script.marks.length} marks, ${script.digits.length} digits`);
}
