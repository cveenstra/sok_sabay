// What the kit's tools need to know about this app. The page itself never loads this file.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DATA, makeApp } from './js/sok-sabay.js';

export const ROOT = import.meta.dirname;
const read = (name) => JSON.parse(readFileSync(join(ROOT, 'data', `${name}.json`), 'utf8'));
const range = (from, to) => String.fromCodePoint(...Array.from({ length: to - from + 1 }, (_, i) => from + i));
/** Khmer, and the circle that a mark without a letter stands on. Everything else is for the text font. */
const isKhmer = (c) => (c >= '\u1780' && c <= '\u17ff') || c === '\u25cc';
/** The text font: one file for text, and one for all that is bold. */
const fira = (name, weight) => ({
  family: 'Fira Sans', out: `fira-${weight.slice(0, 3)}`, weight, from: '@expo-google-fonts/fira-sans', license: 'LICENSE_FONT', files: [`${name}/FiraSans_${name}.ttf`],
  only: (text) => [...text].filter((c) => !isKhmer(c)).join(''), also: range(32, 126),
});

export default {
  root: ROOT,
  /** Where the site lives: the last part of its address. The tools serve it at the same place. */
  base: '/sok_sabay/',
  /** What the site is made of. Everything here goes into the offline copy. */
  site: ['index.html', 'manifest.webmanifest', 'css', 'data', 'fonts', 'icons', 'js', 'kit'],
  /** Parts of those folders that the page does not need. */
  leave: ['kit/tools', 'kit/test', 'kit/MANIFEST.json', 'kit/contract.js', 'fonts/LICENSE.txt', 'icons/plate.svg', 'icons/made-from.json'],
  /** The icons for phones and computers, and the drawing that each is made from. */
  icons: [['icons/icon.svg', 192], ['icons/icon.svg', 512], ['icons/plate.svg', 180], ['icons/plate.svg', 512]].map(([from, size]) => ({ from, size, to: from.replace('.svg', `-${size}.png`) })),
  styles: ['kit/kit.css', 'css/sok-sabay.css'],
  /** Text in colors of its own, and what it stands on: the kit's checks look at the contrast. */
  contrast: [['red', 'surface'], ['red', 'paper'], ['red', 'sign'], ['blue', 'surface'], ['blue', 'paper'], ['blue', 'sign']],
  /** Parts of the data that never come on the screen, so the fonts do not need their signs. */
  unseen: [/"(?:src|source)":\s*"[^"]*"/g],
  /** The app object, made here as the page makes it. */
  load: () => makeApp(Object.fromEntries(DATA.map((name) => [name, read(name)]))),
  fonts: [{
    family: 'Noto Serif Khmer', out: 'khmer', weight: '400 800', axes: { wght: { min: 400, max: 800, default: 500 } },
    from: '@fontsource-variable/noto-serif-khmer', files: ['files/noto-serif-khmer-khmer-wght-normal.woff2'], only: (text) => [...text].filter(isKhmer).join(''),
    /** The space, so that lines of Khmer get their height from this font; and more than the course shows: what a person may type into the look-up. */
    also: ` ${range(0x1780, 0x17a2)}${range(0x17a5, 0x17b3)}${range(0x17b6, 0x17d3)}${range(0x17e0, 0x17e9)}\u17d4\u17db`,
  }, fira('500Medium', '500'), fira('600SemiBold', '600 700')],
  /** All fonts together, in bytes. Khmer has many shapes for a letter that stands under another. */
  fontBytes: 110_000,
  /** Ids in people's saves that keep their old spelling, though the words themselves are written as in America. */
  oldKeys: ['item:colour', 'item:grey'],
  /** A save as the app wrote it before it had this kit, with a field that nobody knows: kit/tools/flows.mjs opens it. */
  oldSave: {
    'soksabay.v1': {
      xp: 640, streak: { count: 6, last: '2026-12-21' }, today: { date: '2026-12-21', xp: 40 }, done: { 'u1-1': 2, 'u1-2': 1, 'L:a1': 1, 'P:u1': 3 },
      srs: { 'item:hello': { box: 4, due: '2026-12-28', miss: 1, seen: 7 }, 'item:colour': { box: 5, due: '2099-01-01', miss: 0, seen: 5 }, 'cons:c01': { box: 2, due: '2026-12-20', miss: 0, seen: 3 }, 'vow:v01': { box: 1, due: '2026-12-20', miss: 2, seen: 4 }, 'item:a-word-that-is-gone': { box: 3, due: '2026-12-30', miss: 0, seen: 3 } },
      savedAt: 1766300000000, merged: true, fromTheFuture: { keep: ['me', 1] },
    },
  },
  /** Addresses of the old app, and where they lead now. */
  oldLinks: { '#/lesson/u2-1': 'unit/u2', '#/practice/u3': 'practice/u3', '#/learn-letters/a2': 'letters/a2', '#/letters': 'letters', '#/cards/unit/u4': 'cards/unit:u4', '#/cards/letters/v1': 'cards/letters:v1', '#/about': 'about' },
  /** The texts that are shaped, letter by letter, in the check of the fonts. */
  shaped: () => {
    const { items } = read('items'), script = read('script'), { sentences } = read('sentences'), of = Object.fromEntries(items.map((x) => [x.id, x.km]));
    return { lang: 'km', script: 'Khmr', direction: 'ltr', texts: [...items.map((x) => x.km), ...sentences.map((s) => s.tokens.map((id) => of[id]).join('')), ...script.consonants.flatMap((c) => [c.char, c.sub]), ...[...script.vowels, ...script.combos].flatMap((v) => [v.char, v.example]), ...script.independents.flatMap((i) => i.chars), ...script.marks.flatMap((m) => [m.shown, m.name_km]), ...script.digits.map((d) => d.char)].filter(Boolean) };
  },
};
