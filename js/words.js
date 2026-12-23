// How Khmer is written on a screen: words that are never torn, their readings and meanings,
// sentences whose words can be tapped, Khmer inside an English text. Pure: gives HTML.
import { esc, prose } from '../kit/html.js';
import { inRow, tappable, writingIn } from '../kit/parts.js';

// Khmer sets no space between its words. What hangs under the line: the vowels ុ ូ ួ, the feet, and letters with a tail.
export const { inline: km, sign, whole } = writingIn({ lang: 'km', dir: 'ltr' }, { apart: true, low: /[\u1789\u17ab-\u17ae\u17b1-\u17b3\u17bb-\u17bd\u17d2]/ });
/** A long reading may go on in the next line after the small stop between two syllables. */
export const parted = (text) => esc(text).replace(/(?<=\S)ʼ(?=\S)/g, 'ʼ<wbr>');
export const read = (text) => `<i class="tr">${parted(text)}</i>`;
/** Text of the course with Khmer in it: the Khmer parts get the Khmer letters, a mark that stands alone gets the dotted circle, and "a-series" stays in one line. */
export const mixed = (text) => prose(text).replace(/\b[ao]-series\b/g, '<span class="whole">$&</span>').replace(/(^|[\s“])([\u17b6-\u17d3])/g, '$1\u25cc$2').replace(/[\u1780-\u17ff\u25cc]+(?: [\u1780-\u17ff\u25cc]+)*/g, (w) => km(w));

/** The lines of a sign for a word. */
export const word = (it) => ({ script: whole(it.km), reading: parted(it.rom), meaning: prose(it.en) });
/** A word in the middle of an English line: how it is written and read, and what it means. */
export const asIn = (it) => `${km(it.km)} ${read(it.rom)}, “${esc(it.en)}”`;

export const wordsOf = (db, s) => s.tokens.map((id) => db.item[id]);
/** A sentence, with hidden spaces between its words, where a line may break. */
export const line = (db, s) => inRow(wordsOf(db, s).map((it) => it.km));
export const lineRead = (db, s) => wordsOf(db, s).map((it) => it.rom).join(' ');
/** The same as something to tap: what each word is, how it is read, and what it means. */
export const glossed = (db, s) => tappable(wordsOf(db, s).map((it) => ({ text: it.km, gloss: `${km(it.km)} ${read(it.rom)} = ${prose(it.en)}` })), false);
