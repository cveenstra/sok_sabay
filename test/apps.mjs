// The Khmer app as an object, made from the real course data, for the tests.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { indexData } from '../js/engine.js';
import { DATA, makeApp } from '../js/sok-sabay.js';

export const HERE = join(import.meta.dirname, '..');
export const FILES = Object.fromEntries(DATA.map((name) => [name, JSON.parse(readFileSync(join(HERE, 'data', `${name}.json`), 'utf8'))]));
export const DB = indexData({ ...FILES, items: FILES.items.items, sentences: FILES.sentences.sentences });
export const SOK_SABAY = makeApp(FILES);
export const CSS = readFileSync(join(HERE, 'css/sok-sabay.css'), 'utf8');
