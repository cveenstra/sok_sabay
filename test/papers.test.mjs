// The papers say what the course has.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lineRead } from '../js/words.js';
import { DB as db, HERE } from './apps.mjs';

const paper = (name) => readFileSync(join(HERE, name), 'utf8');
test('the numbers in the README are those of the course, and its table has every unit', () => {
  const text = paper('README.md'), lessons = db.course.units.flatMap((u) => u.lessons).length, { consonants, vowels } = db.script;
  for (const said of [`${db.items.length} words and ${db.sentences.length} sentences, in ${db.course.units.length} units with ${lessons} short lessons`, `${consonants.length} consonants, ${vowels.length} vowel signs`, `in ${db.letters.groups.length} small sets`]) assert.ok(text.includes(said), said);
  assert.deepEqual([...text.matchAll(/^\| ([^|]+) \| /gm)].map(([, name]) => name).slice(2, 2 + db.course.units.length), db.course.units.map((u) => u.title));
});
test('SOURCES.md has every sentence of the course, as it is read there (if not: python3 scripts/build_data.py)', () => {
  const rows = paper('SOURCES.md').split('<!-- sentences -->')[1].split('<!-- end of sentences -->')[0].split('\n').filter((l) => l.startsWith('| ')).slice(1).map((l) => l.slice(2, -2).split(' | '));
  assert.deepEqual(rows.map((r) => r.slice(0, 3)), db.sentences.map((s) => [s.tokens.map((id) => db.item[id].km).join(''), lineRead(db, s), s.en]));
  assert.deepEqual(rows.map((r) => r[3].startsWith('Composed')), db.sentences.map((s) => s.src.startsWith('composed')));
});
