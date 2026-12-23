// The picture of progress: a krama, the checked scarf of Cambodia, on its loom. Every unit is
// a stretch of cloth. The strings hang there from the start; every word learned weaves a bit
// more across them. The letters are the fringe: a tassel is knotted for every set. Pure: gives
// HTML. How the threads cross is in css/sok-sabay.css, so day and night each have their dye.
import { act, esc } from '../kit/html.js';

const share = (x) => x.toFixed(3), PATTERNS = 6;
/** Six ways to check a krama. Neighbors never have the same: below each other they go one on, beside each other two. */
export const patternOf = (i) => (i + 2 * Math.floor(i / 6)) % PATTERNS;
/** The weaver's shuttle, a small boat that carries the thread. */
const SHUTTLE = '<svg class="shuttle" viewBox="0 0 64 18" aria-hidden="true"><path class="wood" d="M1 4C8 5 12 7 18 7H46C52 7 56 5 63 4C60 11 54 16 46 16H18C10 16 4 11 1 4Z"/><path class="bobbin" d="M22 3H42V11H22Z"/><path class="wound" d="M25 3V11M29 3V11M33 3V11M37 3V11"/></svg>';

const band = (s, i, here) => `<button type="button" class="band p${patternOf(i)}${s.open ? '' : ' shut'}" style="--n:${s.total};--share:${share(s.share)}" ${act('go', `unit/${s.id}`)} aria-label="${esc(s.name)}: ${s.learned} of ${s.total} words"><i class="woven"></i>${here ? SHUTTLE : ''}</button>`;
/** One tassel for each set of letters: `sets` are shares from 0 to 1. */
const tassels = (sets, from, to) => sets.slice(from, to).map((x) => `<i class="tassel${x === 1 ? ' tied' : ''}" style="--share:${share(x)}"></i>`).join('');

/** The whole loom. Three long pieces of cloth on a tall page, six on a low or a wide one: css/sok-sabay.css chooses. */
export const loom = (standings, sets) => {
  const here = standings.find((s) => s.open && !s.done), lengths = Array.from({ length: 6 }, (_, k) => standings.slice(3 * k, 3 * k + 3).map((s, i) => band(s, 3 * k + i, s === here)).join(''));
  const ends = [0, 5, 9, 13, 17, 21, 25].map((n) => Math.round((n * sets.length) / 25)), tied = sets.filter((x) => x === 1).length;
  const inPairs = (of, tag) => [0, 2, 4].map((k) => `<span class="pair">${[k, k + 1].map((j) => `<${tag} class="${of[j][0]}">${of[j][1]}</${tag}>`).join('')}</span>`).join('');
  return `<div class="loom"><i class="pole"></i><div class="cloth">${inPairs(lengths.map((html) => ['length', html]), 'span')}</div><button type="button" class="fringe" ${act('go', 'letters')} aria-label="Letters: ${tied} of ${sets.length} sets">${inPairs(ends.slice(0, 6).map((from, k) => ['ends', tassels(sets, from, ends[k + 1])]), 'span')}</button></div>`;
};

const MOST = 24; // so many threads are laid in one after the other; more would take too long to watch
/** One unit, large: its cloth from the first word to the last, and the threads that this sitting added. The shuttle goes to and fro with them, and is gone when the cloth is finished. */
export const piece = (s, i, was) => {
  const before = Math.round(was * s.total), added = Math.min(MOST, Math.max(0, s.learned - before)), each = (s.share - was) / (added || 1);
  const threads = Array.from({ length: added }, (_, k) => `<i class="fresh${k % 2 ? ' back' : ''}" style="--i:${k};--from:${share(was + k * each)};--each:${share(each)}"></i>`).join('');
  return `<div class="piece-of-cloth p${patternOf(i)}${s.open ? '' : ' shut'}${s.share === 1 ? ' whole-one' : ''}" style="--share:${share(s.share)};--was:${share(was)};--added:${added};--rest:${!added ? 50 : added % 2 ? 86 : 14}%"><i class="pole"></i><div class="stretch"><i class="woven"></i>${threads}${s.share < 1 || added ? SHUTTLE : ''}</div></div>`;
};
/** The fringe alone, large: after a sitting with letters. */
export const fringe = (sets) => `<div class="piece-of-cloth letters-end p0" style="--share:1"><i class="pole"></i><div class="stretch"><i class="woven"></i></div><div class="ends">${tassels(sets, 0, sets.length)}</div></div>`;
