// The pages of the Khmer app that are not questions: the letters and their sets, all signs,
// the card of a word, how the language works, where it all comes from. Pure: gives pieces of
// HTML, and the kit puts as many on a page as fit.
import { isLearned } from '../kit/course.js';
import { count, esc, printed, prose } from '../kit/html.js';
import { icon } from '../kit/icons.js';
import { cardLine, cell, large, meter, row, sayButton } from '../kit/parts.js';
import { brief, keysIn, knownFrom, signAt, SIGNS, wordsReadable } from './engine.js';
import { SIGN_KINDS } from './signs.js';
import { asIn, km, line, lineRead, mixed, read, sign, whole, word } from './words.js';

const REPO = 'https://github.com/cveenstra/sok_sabay';
const link = (url, name, what) => `<a class="row" href="${url}" target="_blank" rel="noopener"><span class="found"><span>${name}</span><small>${what}</small></span>${icon('out')}</a>`;
const heading = (text) => `<h2 class="heading">${text}</h2>`;
/** What a set is called: by what it teaches, and its number if there are more of the kind. */
const SET_NAMES = { cons: 'Consonants', vow: 'Vowels', comb: 'Vowels with a mark', mark: 'Marks', ind: 'Vowels alone', sub: 'Feet', dig: 'Numbers' };
const kindOf = (g) => Object.keys(SIGNS).find((kind) => g[SIGNS[kind][1]]);
export const setName = (db, g) => { const same = db.letters.groups.filter((x) => kindOf(x) === kindOf(g)); return `${SET_NAMES[kindOf(g)]}${same.length > 1 ? ` ${same.indexOf(g) + 1}` : ''}`; };

export const makeSheets = (db) => {
  const groups = db.letters.groups, isDone = (ctx, g) => `L:${g.id}` in ctx.progress.done;
  const setWith = Object.fromEntries(groups.flatMap((g) => keysIn(g).map((key) => [key, g])));
  const learnedIn = (ctx, g) => { const keys = keysIn(g); return keys.filter((key) => isLearned(ctx.progress, key, isDone(ctx, g))).length / keys.length; };
  const lessonWith = Object.fromEntries(db.course.units.flatMap((u) => u.lessons.flatMap((l) => l.items.map((id) => [id, { u, l }]))));
  const beside = (list, i, sheet) => ({ ...(i > 0 ? { prev: { sheet, id: list[i - 1] } } : {}), ...(i < list.length - 1 ? { next: { sheet, id: list[i + 1] } } : {}) });
  /** One sign with its name. What a mark does is a whole line, so a mark gets the width of the page. */
  const symbol = (ctx, key) => {
    const { kind, x } = signAt(db, key), S = SIGN_KINDS[kind], glyph = km(S.glyph(x), `glyph${kind === 'cons' ? ` series-${x.series}` : ''}`), bar = setWith[key] ? meter(ctx.progress.srs[key]) : '';
    return kind === 'mark' ? row('go', `letter/${key}`, `${glyph}<span class="found"><span>${mixed(x.short)}</span><small>${S.brief(x)}</small></span>`, 'mark') : cell('go', `letter/${key}`, `${glyph}<span>${S.brief(x)}</span>${bar}`, 'symbol');
  };
  const CHART = [
    ['cons', '33 consonants', 'Red letters are of the a-series, blue letters of the o-series. The series changes how a vowel is read.'], ['sub', 'Their feet', 'The second of two consonants is written small under the first.'],
    ['vow', '16 vowel signs', 'They are written around their letter, here អ, and are read after it.'], ['comb', 'Vowels with a mark', ''], ['ind', 'Vowels that stand alone', ''], ['mark', 'Marks', ''], ['dig', 'Numbers', ''],
  ].map(([kind, name, about]) => ({ name, about, keys: db.script[SIGNS[kind][0]].filter((x) => kind !== 'sub' || x.sub).map((x) => `${kind}:${x.id}`) }));
  const allSigns = CHART.flatMap((c) => c.keys);

  return {
    // ---------- Letters ----------
    letters: { ids: [''], show: (ctx) => {
      const met = groups.filter((g) => isDone(ctx, g)), can = wordsReadable(db, knownFrom(db, met)).length, next = groups.find((g) => !isDone(ctx, g));
      const tile = (g, alone) => {
        const signs = keysIn(g).map((key) => signAt(db, key)), glyphs = signs.map(({ kind, x }) => SIGN_KINDS[kind].glyph(x).split(' ')[0]).join(' ');
        return cell('go', `set/${g.id}`, `${km(glyphs, signs[0].x.series ? `series-${signs[0].x.series}` : '')}<span>${esc(setName(db, g))}</span><i class="fill" style="--share:${learnedIn(ctx, g).toFixed(2)}"></i>`, `set${g === next ? ' here' : ''}${alone ? ' alone' : ''}`);
      };
      return {
        title: 'Letters', script: km('កខគ'),
        parts: [
          `<p class="lead">${!met.length ? 'Small sets, four or five signs each. After every one you read real words.' : next ? `You can read ${can} of ${db.items.length} words in this course.` : `You can read ${can} of ${db.items.length} words. The others have a rare foot: see All letters.`}</p>`,
          ...db.letters.sections.flatMap((s) => [heading(mixed(s.title)), ...s.groups.map((id, i) => tile(db.group[id], i % 2 === 0 && i === s.groups.length - 1))]),
        ],
        ...(next ? { main: { do: 'start', id: `letters/${next.id}`, name: `Learn ${setName(db, next).toLowerCase()}` } } : {}), also: [{ do: 'go', id: 'chart', name: 'All letters' }],
      };
    } },
    set: { ids: groups.map((g) => g.id), show: (ctx, id) => {
      const g = db.group[id], done = isDone(ctx, g);
      return {
        title: setName(db, g), up: { sheet: 'letters' }, ...beside(groups.map((x) => x.id), groups.indexOf(g), 'set'),
        parts: [...(g.tip ? [`<p class="lead">${mixed(g.tip)}</p>`] : []), ...keysIn(g).map((key) => symbol(ctx, key))],
        main: { do: 'start', id: `letters/${id}`, name: done ? 'Learn again' : 'Learn these' },
        also: [...(done ? [{ do: 'start', id: `again/${id}`, name: 'Practice' }] : []), { do: 'start', id: `cards/letters:${id}`, name: 'Cards' }],
      };
    } },
    chart: { ids: [''], show: (ctx) => ({ title: 'All letters', up: { sheet: 'letters' }, parts: CHART.flatMap(({ name, about, keys }) => [heading(name), ...(about ? [`<p class="lead">${mixed(about)}</p>`] : []), ...keys.map((key) => symbol(ctx, key))]) }) },
    letter: { ids: allSigns, show: (ctx, id) => {
      const { kind, x } = signAt(db, id), S = SIGN_KINDS[kind], card = ctx.progress.srs[id], g = setWith[id];
      const twins = kind === 'cons' ? db.script.consonants.filter((c) => c.value === x.value && c !== x) : [];
      const more = [
        ...S.facts(x).filter(Boolean), kind === 'cons' && x.sub && `Its foot, under another letter, is ${km(x.sub)}${x.cluster ? `, as in ${asIn(x.cluster)}` : ''}.`,
        twins.length > 0 && `The same sound: ${twins.map((c) => `${km(c.char)} ${esc(c.name)}, ${c.series}-series`).join('; ')}.`, kind === 'sub' && x.same_foot && `${km(db.sign.cons[x.same_foot].char)} ${esc(db.sign.cons[x.same_foot].name)} has the same foot.`,
      ].filter(Boolean);
      return {
        title: S.title(x), up: { sheet: 'chart' }, ...beside(allSigns, allSigns.indexOf(id), 'letter'),
        parts: [large(sign(S.lines(x))), ...more.map((f) => `<p>${f}</p>`), ...(g ? [`<p class="sits">${meter(card)} ${cardLine(card, ctx.today)}</p>`, row('go', `set/${g.id}`, `<span>Taught in ${esc(setName(db, g))}</span>`)] : [])],
      };
    } },

    // ---------- One word ----------
    word: { ids: db.items.map((x) => x.id), show: (ctx, id) => {
      const it = db.item[id], { u, l } = lessonWith[id], card = ctx.progress.srs[`item:${id}`];
      return {
        title: printed(brief(it.en)), up: { sheet: 'words' }, say: it.km,
        parts: [
          large(sign(word(it))), ...(it.note ? [`<p>${mixed(it.note)}</p>`] : []),
          ...db.sentences.filter((s) => s.tokens.includes(id)).slice(0, 4).map((s) => `<div class="example">${km(line(db, s))}${sayButton(ctx, line(db, s))}<p>${read(lineRead(db, s))}</p><p>${prose(s.en)}</p></div>`),
          `<p class="sits">${meter(card)} ${cardLine(card, ctx.today)}</p>`, row('go', `unit/${u.id}`, `<span>Taught in “${prose(u.title)}”: ${prose(l.title)}</span>`),
        ],
      };
    } },

    // ---------- About the language and the course ----------
    grammar: { ids: [''], show: () => {
      const rule = (text, id) => { const s = db.sentence[id]; return `<div class="rule"><p>${text}</p>${sign({ script: whole(line(db, s)), reading: esc(lineRead(db, s)), meaning: prose(s.en) })}</div>`; };
      return {
        title: 'How Khmer works', up: { sheet: 'more' },
        parts: [
          rule('Words stand in the order of English: who, does, what. They have no endings to learn.', 'want-rice'), rule(`For “not”, put ${km('មិន')} before the verb and ${km('ទេ')} at the end.`, 'dont-know'), rule(`${km('ទេ')} at the end also makes a question.`, 'market-far'),
          rule(`${km('តើ')} at the start makes a question polite. The question word stands where the answer would stand.`, 'where-market'), rule(`What describes a thing comes after it, and ${km('ណាស់')}, “very”, comes last.`, 'very-pretty'), rule(`Time is a word of its own: ${km('ហើយ')} says that something is done.`, 'already-left'),
        ],
      };
    } },
    people: { ids: [''], show: () => {
      const line_ = (id, text) => `<div class="rule line">${read(db.item[id].rom)}<p>${km(db.item[id].km)} ${text}</p></div>`;
      return {
        title: 'Being polite', up: { sheet: 'more' },
        parts: [
          '<p class="lead">For “you” and “I”, Khmer uses the words of a family.</p>', line_('bong', 'for someone a little older'), line_('oun', 'for someone younger'), line_('lok', 'for a man you speak to with respect'),
          '<p class="lead">Men and women say “yes” with different words.</p>', line_('yes-m', 'said by men'), line_('yes-f', 'said by women'),
          `<p>People often greet with a ${read(db.item.sampeah.rom)}, ${km(db.item.sampeah.km)}: palms together in front of the chest.</p>`,
          `<p>${km('សុខសប្បាយ')} ${read('sok sapbaay')} means “well and happy”. With these words Cambodians ask “How are you?”, and answer. The app has its name from them.</p>`,
        ],
      };
    } },
    reading: { ids: [''], show: () => ({
      title: 'How it is read', up: { sheet: 'more' },
      parts: [
        '<p class="lead">Under each word you see how it is read in standard Khmer, the speech of schools and the news, written as in Wiktionary. Two of the same vowel are long.</p>',
        ...[['ɑ', 'as in “father”'], ['ə', 'a short “uh”'], ['ɨ', 'like “uh”, with spread lips'], ['ɔ', 'as in “law”'], ['ʼ', 'a small stop in the throat'], ['ñ', 'like “ny” in “canyon”']].map(([s, text]) => `<div class="rule line">${read(s)}<p>${text}</p></div>`),
        '<p>In the look-up you can write plain letters: a for ɑ, e for ə and ɨ, o for ɔ.</p>',
        '<p>The names of letters, and the vowels alone, are written as the United Nations do it, with the sound in brackets: kâ [kɑː].</p>',
        '<p>Syllables in the lessons on letters are read by the rule: the letter, and then the vowel as its series asks. Some real words are read in another way.</p>',
        '<p>In Phnom Penh, the capital, people shorten many words when they talk, and often leave out the r.</p>',
      ],
    }) },
    about: { ids: [''], show: (ctx) => ({
      title: 'About', up: { sheet: 'more' },
      parts: [
        `<p class="lead">A free course in Khmer, the language of Cambodia: ${count(db.course.units.length, 'unit')}, ${count(db.course.units.flatMap((u) => u.lessons).length, 'lesson')}, ${count(db.items.length, 'word')}, ${count(db.sentences.length, 'sentence')}, ${count(groups.length, 'set')} of letters.</p>`,
        '<p>A question you miss comes back at the end of the lesson. After that, a word comes back after 1, 3, 7, 16, 35 and 80 days. Miss it, and it starts again.</p>',
        `<p>${ctx.voice ? 'The voice is the one your device has. It is made by a machine, so take it as a guide.' : 'This device has no Khmer voice, so nothing is read aloud, and questions to listen to are left out. iPhones, iPads, Macs and Windows computers have none. Android phones can have one: look for Khmer in the settings for text-to-speech.'}</p>`,
        '<p>Every word was checked against Wiktionary: spelling, meaning and reading. Letters, vowels, marks and numbers were checked against Wikipedia. Some sentences come from these two as well; the others were written for this course from checked words.</p>',
        link(`${REPO}/blob/main/SOURCES.md`, 'All sources', 'and what was left out'), link(`${REPO}/issues`, 'Report a mistake', 'on GitHub'), link('https://en.wiktionary.org/wiki/Category:Khmer_language', 'Wiktionary', 'words, readings and sentences'), link('https://en.wikipedia.org/wiki/Khmer_script', 'Wikipedia', 'letters, vowels, marks and numbers'),
        '<p>The course is shared under CC BY-SA 4.0, the code under the MIT license. It helps you learn. It does not replace a teacher.</p>', link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0', 'what you may do with the course'),
      ],
    }) },
  };
};
