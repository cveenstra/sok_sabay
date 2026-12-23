// How each kind of step looks: what is asked, the sign, the answers. Pure: a step from
// engine.js goes in, plain data with HTML in it comes out. The shapes are described in
// kit/contract.js.
import { esc, prose } from '../kit/html.js';
import { hear } from '../kit/parts.js';
import { brief, isBuilt, signAt, syllableAt } from './engine.js';
import { named, SIGN_KINDS } from './signs.js';
import { glossed, km, line, lineRead, mixed, parted, read, sign, whole, word } from './words.js';

const notes = (list) => (list.some(Boolean) ? `<div class="facts">${list.filter(Boolean).map((x) => `<p>${x}</p>`).join('')}</div>` : '');

export const makeKinds = (db) => {
  const item = (step) => db.item[step.id];
  // ---------- Words: the answers to choose from ----------
  const inEnglish = (step) => step.options.map((id) => ({ id, html: prose(db.item[id].en) }));
  const inKhmer = (step) => step.options.map((id) => ({ id, html: km(db.item[id].km) }));
  const asRead = (step) => step.options.map((id) => ({ id, html: read(db.item[id].rom) }));
  const ofWord = (ask, later, options, more = {}) => ({ does: 'choose', show: (step) => ({ ask, hero: sign(word(item(step)), later), options: options(step), right: step.id, say: item(step).km, ...more }) });

  // ---------- Signs: a question about one, with others of its kind as answers ----------
  const linesOf = (key) => { const { kind, x } = signAt(db, key); return SIGN_KINDS[kind].lines(x); };
  const ofSign = (kind, ask, later, option, more = {}) => ({ does: 'choose', show: (step) => ({ ask, hero: sign(linesOf(step.key), later), options: step.options.map((id) => ({ id, html: option(db.sign[kind][id]) })), right: step.id, ...more }) });
  const glyphOf = (kind) => (x) => km(SIGN_KINDS[kind].glyph(x), 'glyph');
  const syllableSign = (s, later, more = {}) => sign({ glyph: esc(s.km), reading: named(s.rom, s.ipa), ...more }, later);

  return {
    // ---------- To read ----------
    tip: { does: 'read', show: (step) => ({ ask: 'Before you start', hero: `<div class="tip"><p>${mixed(step.text)}</p></div>` }) },
    word: { does: 'read', show: (step) => ({ ask: 'A new word', hero: sign(word(item(step))) + notes([item(step).note && mixed(item(step).note)]), say: item(step).km }) },
    sign: { does: 'read', show: (step) => { const { kind, x } = signAt(db, step.id); return { ask: SIGN_KINDS[kind].what, hero: sign(SIGN_KINDS[kind].lines(x)) + notes(SIGN_KINDS[kind].facts(x)) }; } },

    // ---------- Words ----------
    k2e: ofWord('What does this mean?', 'meaning', inEnglish),
    e2k: ofWord('How do you write this?', 'script reading', inKhmer, { big: true, sayLater: true }),
    rom: ofWord('How is this read?', 'reading', asRead, { sayLater: true }),
    listen: { does: 'choose', show: (step) => ({ ask: 'What did you hear?', hero: sign({ hear: hear(item(step).km), ...word(item(step)) }, 'script reading meaning'), options: inKhmer(step), right: step.id, big: true, say: item(step).km, aloud: true }) },
    readWord: ofWord('You can read this. What does it mean?', 'reading meaning', inEnglish, { sayLater: true, note: 'You have met every letter in it.' }),
    match: { does: 'match', show: (step) => ({ ask: 'Which belong together?', pairs: step.ids.map((id) => ({ id, key: `item:${id}`, left: km(db.item[id].km), right: prose(brief(db.item[id].en)), say: db.item[id].km })) }) },

    // ---------- Sentences ----------
    sent: { does: 'choose', show: (step) => {
      const s = db.sentence[step.id], { html, gloss } = glossed(db, s);
      return { ask: 'What does this say?', hero: sign({ script: html, reading: parted(lineRead(db, s)), meaning: prose(s.en) }, 'meaning'), options: step.options.map((id) => ({ id, html: prose(db.sentence[id].en) })), right: step.id, note: 'Tap a word to see what it means.', gloss, say: line(db, s) };
    } },
    build: { does: 'build', check: (step, given) => ({ ok: isBuilt(db, db.sentence[step.id], given.map((i) => step.tiles[i])) }), show: (step) => {
      const s = db.sentence[step.id];
      return {
        ask: 'Write this in Khmer', hero: sign({ script: whole(line(db, s)), reading: parted(lineRead(db, s)), meaning: prose(s.en) }, 'script reading'), say: line(db, s), sayLater: true,
        tiles: step.tiles.map((id, i) => ({ id: String(i), html: km(db.item[id].km), under: read(db.item[id].rom), hint: prose(brief(db.item[id].en)), say: db.item[id].km })),
        right: s.tokens.map((id) => String(step.tiles.indexOf(id))),
      };
    } },

    // ---------- Letters ----------
    name: ofSign('cons', 'What is this letter called?', 'reading meaning', (c) => named(c.name, c.ipa_name)),
    pick: ofSign('cons', 'Which letter is it?', 'glyph', glyphOf('cons'), { big: true }),
    series: { does: 'choose', show: (step) => ({ ask: 'Which series is this letter?', hero: sign(linesOf(step.key), 'reading meaning'), options: [{ id: 'a', html: named('a-series', 'read with â [ɑː]') }, { id: 'o', html: named('o-series', 'read with ô [ɔː]') }], right: db.sign.cons[step.id].series }) },
    vowel: ofSign('vow', 'How is it read after an a-series letter?', 'reading', (v) => named(v.rom_a, v.ipa_a)),
    vowelPick: { does: 'choose', show: (step) => { const v = db.sign.vow[step.id]; return { ask: 'Which vowel is it?', hero: sign({ glyph: esc(v.example), reading: `${named(v.rom_a, v.ipa_a)} after an a-series letter` }, 'glyph'), options: step.options.map((id) => ({ id, html: glyphOf('vow')(db.sign.vow[id]) })), right: step.id, big: true }; } },
    syllable: { does: 'choose', show: (step) => {
      const s = syllableAt(db, step.id);
      return { ask: 'How is this read?', hero: syllableSign(s, 'reading', { meaning: `${km(s.c.char)} is of the ${s.c.series}-series` }), options: step.options.map((id) => { const x = syllableAt(db, id); return { id, html: named(x.rom, x.ipa) }; }), right: step.id };
    } },
    pair: { does: 'choose', show: (step) => {
      const s = syllableAt(db, step.id);
      return { ask: `Which one is read ${esc(s.rom)}?`, hero: syllableSign(s, 'glyph', { meaning: `${esc(s.c.name)} is of the ${s.c.series}-series` }), options: step.options.map((id) => ({ id, html: km(syllableAt(db, id).km, 'glyph') })), right: step.id, big: true, note: 'The same vowel, after letters of two series.' };
    } },
    combo: ofSign('comb', 'How is it read after an a-series letter?', 'reading', (k) => named(k.rom_a, k.ipa_a)),
    alone: ofSign('ind', 'How is this vowel read?', 'reading', (i) => named(i.rom, i.ipa)),
    alonePick: ofSign('ind', 'Which vowel is it?', 'glyph', glyphOf('ind'), { big: true }),
    mark: ofSign('mark', 'What does this mark do?', 'meaning', (m) => mixed(m.short)),
    foot: ofSign('sub', 'Which letter is this the foot of?', 'reading', (c) => `${km(c.char, 'glyph')} <small>${esc(c.name)}</small>`, { big: true }),
    digit: ofSign('dig', 'Which number is this?', 'reading meaning', (d) => `<b>${d.value}</b>`),

    // ---------- Cards ----------
    card: { does: 'flip', show: (step) => ({ ask: 'Do you know this one?', hero: sign(word(item(step)), 'reading meaning'), say: item(step).km }) },
    signCard: { does: 'flip', show: (step) => ({ ask: 'Do you know this one?', hero: sign(linesOf(step.key), 'reading meaning') }) },
  };
};
