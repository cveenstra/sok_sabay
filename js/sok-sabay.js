// The Khmer app: the one frozen object that the kit draws (see kit/contract.js). Pure.
import { esc } from '../kit/html.js';
import { isLearned } from '../kit/course.js';
import { freeze } from '../kit/names.js';
import { buildCards, buildLesson, buildLettersLesson, buildReview, buildUnitPractice, buildUnitTest, foldReading, foldScript, indexData, keysIn, knows, signAt, TEST } from './engine.js';
import { makeKinds } from './kinds.js';
import { fringe, loom, piece } from './krama.js';
import { makeSheets, setName } from './sheets.js';
import { SIGN_KINDS } from './signs.js';
import { km, line, parted, read, sign, whole, word } from './words.js';

export const DATA = Object.freeze(['items', 'script', 'sentences', 'course', 'letters']);

/** `files` has the content of data/items.json and so on, by name. */
export const makeApp = (files) => {
  const db = indexData({ ...files, items: files.items.items, sentences: files.sentences.sentences });
  const units = db.course.units.map((u) => ({ id: u.id, name: u.title, line: u.subtitle, script: km(u.km), lessons: u.lessons.map((l) => ({ id: l.id, name: l.title, keys: [...l.items.map((id) => `item:${id}`), ...(l.digits ?? []).map((id) => `dig:${id}`)] })) }));
  const lessons = units.flatMap((u) => u.lessons), unitWith = (id) => db.course.units.find((u) => u.lessons.some((l) => l.id === id)), groups = db.letters.groups;
  const unitUp = (id) => ({ sheet: 'unit', id }), letterUp = (id) => ({ sheet: 'set', id });
  /** For every set of letters: how much of it is learned. */
  const setShares = (ctx) => groups.map((g) => { const keys = keysIn(g); return keys.filter((key) => isLearned(ctx.progress, key, `L:${g.id}` in ctx.progress.done)).length / keys.length; });
  const letterSitting = (practiceOnly) => ({ ids: groups.map((g) => g.id), make: (_, id, seed) => ({ name: setName(db, db.group[id]), steps: buildLettersLesson(db, db.group[id], { practiceOnly, seed }), marks: [`L:${id}`], base: 10, again: true, up: letterUp(id) }) });

  return freeze({
    id: 'sok-sabay', name: 'Sok Sabay', purpose: 'Khmer in small steps.',
    writing: { lang: 'km', dir: 'ltr', voice: ['km'], rate: 0.85, aloud: false },
    ground: { day: '#ffffff', night: '#2a0c14' },
    praise: ['Nice.', 'Right!', 'Well done.', 'Very good!', 'That is it.'], becomes: 'woven',
    saved: { key: 'soksabay.v1', settingsKey: 'soksabay.settings', unpack: (kept) => ({ progress: kept, settings: {} }), pack: ({ progress }) => progress },
    settings: [],
    tabs: [{ id: 'letters', name: 'Letters', icon: 'letters', sheet: 'letters' }],
    more: [{ sheet: 'grammar', name: 'How Khmer works', icon: 'book' }, { sheet: 'people', name: 'Being polite', icon: 'people' }, { sheet: 'reading', name: 'How it is read', icon: 'read' }, { sheet: 'about', name: 'About', icon: 'about' }],
    units,
    words: {
      list: db.items.map((it) => ({ id: it.id, key: `item:${it.id}`, script: [it.km], reading: [it.rom], meaning: [it.en] })),
      fold: { script: foldScript, reading: foldReading },
      row: (_, id) => { const { km: text, rom } = db.item[id]; return { script: km(text), reading: read(rom), meaning: word(db.item[id]).meaning }; },
    },
    knows: (key) => knows(db, key),
    label: (_, key) => { const id = key.slice(key.indexOf(':') + 1); if (key.startsWith('item:')) return km(db.item[id].km); if (key.startsWith('sent:')) return km(line(db, db.sentence[id])); const { kind, x } = signAt(db, key); return km(SIGN_KINDS[kind].glyph(x)); },
    kinds: makeKinds(db),
    sittings: {
      lesson: { ids: lessons.map((l) => l.id), make: (ctx, id, seed) => { const u = unitWith(id), l = u.lessons.find((x) => x.id === id); return { name: l.title, steps: buildLesson(db, l, u, { speech: ctx.voice, seed }), marks: [id], base: 10, again: true, up: unitUp(u.id) }; } },
      test: { ids: units.map((u) => u.id), make: (_, id, seed) => ({ name: db.unit[id].title, steps: buildUnitTest(db, db.unit[id], { seed }), marks: db.unit[id].lessons.map((l) => l.id), base: 5, again: false, need: TEST.need, up: unitUp(id) }) },
      practice: { ids: units.map((u) => u.id), make: (ctx, id, seed) => ({ name: db.unit[id].title, steps: buildUnitPractice(db, db.unit[id], { speech: ctx.voice, seed }), marks: [`P:${id}`], base: 10, again: true, up: unitUp(id) }) },
      review: { ids: [], make: (ctx, keys, seed) => ({ name: 'Review', steps: buildReview(db, keys, { speech: ctx.voice, seed }), marks: [], base: 5, again: true, up: { sheet: 'today' } }) },
      cards: { ids: [...units.map((u) => `unit:${u.id}`), ...groups.map((g) => `letters:${g.id}`)], make: (_, deck, seed) => { const [kind, id] = deck.split(':'); return { name: kind === 'unit' ? db.unit[id].title : setName(db, db.group[id]), steps: buildCards(db, deck, { seed }), marks: [], base: 0, again: true, up: kind === 'unit' ? unitUp(id) : letterUp(id) }; } },
      letters: letterSitting(false),
      again: letterSitting(true),
    },
    sheets: makeSheets(db),
    picture: (ctx, standings) => loom(standings, setShares(ctx)),
    art: (_, standing, was) => piece(standing, units.findIndex((u) => u.id === standing.id), was),
    cheer: (ctx, what) => (/^(letters|again|cards.letters:)/.test(what) ? fringe(setShares(ctx)) : sign({ script: whole(`${db.item.good.km}${db.item.very.km}`), reading: parted(`${db.item.good.rom} ${db.item.very.rom}`), meaning: 'very good' })),
    links: (path) => {
      const [page, a, b] = path.split('/'), known = (list, x) => list.some((y) => y.id === x);
      if (page === 'lesson' && known(lessons, a)) return { do: 'go', id: `unit/${unitWith(a).id}` };
      if (page === 'practice' && known(units, a)) return { do: 'start', id: `practice/${a}` };
      if (page === 'learn-letters' && known(groups, a)) return { do: 'start', id: `letters/${a}` };
      if (page === 'practice-letters' && known(groups, a)) return { do: 'start', id: `again/${a}` };
      if (page === 'cards' && (a === 'unit' ? known(units, b) : a === 'letters' && known(groups, b))) return { do: 'start', id: `cards/${a}:${b}` };
      return { letters: { do: 'go', id: 'letters' }, cards: { do: 'go', id: 'units' }, review: { do: 'go', id: 'today' }, about: { do: 'go', id: 'about' } }[page] ?? null;
    },
  });
};
