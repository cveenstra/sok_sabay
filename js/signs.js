// The seven kinds of signs that the sets of letters teach: how each stands on a sign, what it
// is called, and what there is to say about it. Pure: an entry of data/script.json goes in.
import { esc } from '../kit/html.js';
import { asIn, km, mixed, read } from './words.js';

const sound = (name, ipa) => `<b>${esc(name)}</b> ${esc(ipa)}`;
/** Khmer letters come in two series, and a vowel sign is read one way after the one and another way after the other. Red thread and blue thread, everywhere in this app. */
export const both = (v) => `<span class="two">${['a', 'o'].map((s) => `<span class="series-${s}"><small>${s}-series</small> ${sound(v[`rom_${s}`], v[`ipa_${s}`])}</span>`).join('')}</span>`;
const twoNames = (v) => [...new Set([v.rom_a, v.rom_o])].join(', ');
const INHERENT = { a: 'â [ɑː]', o: 'ô [ɔː]' };

// what      the line over a new one
// title     what it is called, as text: for the top of its page, and for a line in a list
// lines     the lines of a sign
// glyph     only the writing
// brief     its name on a small button, as HTML
// facts     what else there is to say, in short lines
export const SIGN_KINDS = Object.freeze({
  cons: {
    what: 'A new letter', title: (c) => `The letter ${c.name}`, glyph: (c) => c.char, brief: (c) => esc(c.name),
    lines: (c) => ({ glyph: esc(c.char), reading: `<span class="series-${c.series}">${sound(c.name, c.ipa_name)}</span>`, meaning: `<span class="series-${c.series}">${c.series}-series</span>` }),
    facts: (c) => [mixed(`Letters of the ${c.series}-series are read with ${INHERENT[c.series]} when no vowel is written.`), c.ipa.includes(',') && `Its sound is ${esc(c.ipa.replace(', ', ' or '))}.`],
  },
  vow: {
    what: 'A new vowel sign', title: (v) => `Vowel ${twoNames(v)}`, glyph: (v) => v.example, brief: (v) => esc(twoNames(v)),
    lines: (v) => ({ glyph: esc(v.example), reading: both(v) }),
    facts: () => [`Here it is written with ${km('អ')}. A vowel is read after its letter, wherever it stands.`],
  },
  comb: {
    what: 'A vowel with a mark', title: (k) => `Vowel ${twoNames(k)}`, glyph: (k) => k.example, brief: (k) => esc(twoNames(k)),
    lines: (k) => ({ glyph: esc(k.example), reading: both(k) }),
    facts: (k) => [mixed(k.note)],
  },
  ind: {
    what: 'A vowel that stands alone', title: (i) => `Vowel ${i.rom}`, glyph: (i) => i.chars.join(' '), brief: (i) => esc(i.rom),
    lines: (i) => ({ glyph: esc(i.chars.join(' ')), reading: sound(i.rom, i.ipa), meaning: 'stands alone' }),
    facts: (i) => ['It is written without a consonant. The sound before the vowel is already in it.', i.example && `As in ${asIn(i.example)}.`],
  },
  mark: {
    what: 'A new mark', title: (m) => m.name_rom, glyph: (m) => m.shown, brief: (m) => esc(m.name_rom),
    lines: (m) => ({ glyph: esc(m.shown), reading: `${km(m.name_km)} ${esc(m.name_rom)}`, meaning: mixed(m.short) }),
    facts: (m) => [mixed(m.summary), m.example && `As in ${asIn(m.example)}.`],
  },
  sub: {
    what: 'The foot of a letter', title: (c) => `The foot of ${c.name}`, glyph: (c) => c.sub, brief: (c) => esc(c.name),
    lines: (c) => ({ glyph: esc(c.sub), reading: `the foot of ${km(c.char)} ${esc(c.name)}` }),
    facts: (c) => [c.cluster ? `As in ${asIn(c.cluster)}. The second letter is written small under the first, with no vowel between them.` : 'The second of two letters is written small under the first, with no vowel between them.'],
  },
  dig: {
    what: 'A new number', title: (d) => `Number ${d.value}`, glyph: (d) => d.char, brief: (d) => String(d.value),
    lines: (d) => ({ glyph: esc(d.char), reading: String(d.value), meaning: `${km(d.word)} ${read(d.word_rom)}` }),
    facts: () => [],
  },
});
/** The parts of a sign that differ between two of a kind, on an answer: a name or a reading, with its sound beside it. */
export const named = (name, ipa) => `<b>${esc(name)}</b>${ipa ? ` <small>${esc(ipa)}</small>` : ''}`;
