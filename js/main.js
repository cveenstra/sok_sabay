// Starts the Khmer app: reads the course, waits for the letters, and hands both to the kit.
import { start } from '../kit/start.js';
import { DATA, makeApp } from './sok-sabay.js';

const read = async (name) => [name, await (await fetch(new URL(`../data/${name}.json`, import.meta.url))).json()];
const letters = Promise.race([Promise.all(['500', '600', '700'].flatMap((w) => [document.fonts.load(`${w} 20px "Fira Sans"`, 'Aa'), document.fonts.load(`${w} 20px "Noto Serif Khmer"`, '\u1780\u17b6')])), new Promise((done) => { setTimeout(done, 3000); })]).catch(() => {});
const [files] = await Promise.all([Promise.all(DATA.map(read)).then(Object.fromEntries), letters]);
start(makeApp(files));
