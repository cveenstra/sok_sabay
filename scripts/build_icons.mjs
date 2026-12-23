// Draws the icons of the app, a krama that hangs over its pole: icons/icon.svg for the tab of
// a browser, and icons/plate.svg for the first screen of a phone, which cuts icons round. The
// PNG files are made from these two:
//   node scripts/build_icons.mjs && node kit/tools/make-icons.mjs
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LAC = '#b3132d', HALF = '#e3919e', COTTON = '#ffffff', WOOD = '#5a2430';
const at = (n) => Number(n.toFixed(2));
const box = (x, y, w, h, fill, more = '') => `<rect x="${at(x)}" y="${at(y)}" width="${at(w)}" height="${at(h)}" fill="${fill}"${more}/>`;
/** The cloth: `n` stripes each way, the first and the last red. Where red crosses white the color is half as strong, as in the weave itself. */
export const cloth = ({ x, y, side, n }) => {
  const step = side / n, all = Array.from({ length: n }, (_, i) => i);
  const fields = all.flatMap((r) => all.filter((c) => r % 2 === 0 || c % 2 === 0).map((c) => box(x + c * step, y + r * step, step, step, r % 2 || c % 2 ? HALF : LAC)));
  return [box(x, y, side, side, COTTON), ...fields].join('');
};
/** The fringe under it: `n` tassels. */
export const tassels = ({ x, y, side, n, long }) => { const step = side / n; return Array.from({ length: n }, (_, i) => `${box(x + (i + 0.22) * step, y, 0.56 * step, long * 0.42, LAC, ` rx="${at(0.2 * step)}"`)}${[0.24, 0.46, 0.68].map((from) => box(x + (i + from) * step, y, 0.1 * step, long, LAC)).join('')}`).join(''); };
const hanging = ({ x, y, side }) => `${cloth({ x, y, side, n: 7 })}${tassels({ x, y: y + side, side, n: 7, long: side * 0.2 })}${box(x - side * 0.1, y - side * 0.05, side * 1.2, side * 0.1, WOOD, ` rx="${at(side * 0.05)}"`)}`;
const picture = (inside) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 100 100">${inside}</svg>\n`;
export const ICONS = {
  'icon.svg': picture(`<rect width="100" height="100" rx="16" fill="${COTTON}"/>${hanging({ x: 14, y: 11, side: 72 })}`),
  'plate.svg': picture(`${box(0, 0, 100, 100, COTTON)}${hanging({ x: 27, y: 25, side: 46 })}`),
};

if (import.meta.main) Object.entries(ICONS).forEach(([name, svg]) => { writeFileSync(join(import.meta.dirname, '..', 'icons', name), svg); console.log(`icons/${name}: ${svg.length} bytes`); });
