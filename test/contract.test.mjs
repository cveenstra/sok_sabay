// The Khmer app fits the kit. Its old addresses lead somewhere, and it says which devices have no voice.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkApp } from '../kit/contract.js';
import { signAt } from '../js/engine.js';
import { DB as db, HERE, SOK_SABAY as app } from './apps.mjs';

test('Sok Sabay is accepted by the kit', () => { assert.deepEqual(checkApp(app), []); });
test('every card, lesson and set that people have in their saved progress is still there, and still about the same sign', () => {
  const first = JSON.parse(readFileSync(join(HERE, 'test/first-version.json'), 'utf8')), now = (list) => new Set(list.map((x) => x.id));
  for (const [what, list] of [['item', db.items], ['sent', db.sentences], ['lessons', db.course.units.flatMap((u) => u.lessons)], ['sets', db.letters.groups]]) { const there = now(list); assert.deepEqual(first[what].filter((id) => !there.has(id)), [], what); }
  for (const [key, char] of Object.entries(first.signs)) { const { kind, x } = signAt(db, key); assert.equal((kind === 'sub' ? x.sub : x.char ?? x.chars[0]).replace('\u25cc', ''), char, key); }
});
test('every address of the old app leads to its page or its lesson', () => {
  const lessons = db.course.units.flatMap((u) => u.lessons.map((l) => [l, u])), is = (path, act, id) => assert.deepEqual(app.links(path), { do: act, id }, path);
  for (const [l, u] of lessons) is(`lesson/${l.id}`, 'go', `unit/${u.id}`);
  for (const u of db.course.units) { is(`practice/${u.id}`, 'start', `practice/${u.id}`); is(`cards/unit/${u.id}`, 'start', `cards/unit:${u.id}`); assert.ok(app.sittings.cards.ids.includes(`unit:${u.id}`)); }
  for (const g of db.letters.groups) { is(`learn-letters/${g.id}`, 'start', `letters/${g.id}`); is(`practice-letters/${g.id}`, 'start', `again/${g.id}`); is(`cards/letters/${g.id}`, 'start', `cards/letters:${g.id}`); }
  for (const [path, id] of [['letters', 'letters'], ['cards', 'units'], ['cards/unit/gone', 'units'], ['review', 'today'], ['about', 'about']]) is(path, 'go', id);
  for (const path of ['lesson/gone', 'practice/constructor', 'somewhere', '']) assert.equal(app.links(path), null, path);
});
test('a device without a voice is told so, and which phones can have one', () => {
  const about = (voice) => app.sheets.about.show({ voice, settings: {}, progress: { srs: {}, done: {} }, today: '2026-12-23' }, '').parts.join(' ');
  assert.match(about(false), /no Khmer voice.*iPhones, iPads, Macs and Windows computers have none\. Android phones can have one/);
  assert.ok(!about(true).includes('no Khmer voice'));
});
test('every sign and every word has its page, and every page leads to the next', () => {
  const ctx = { voice: true, settings: {}, progress: { srs: {}, done: {} }, today: '2026-12-23' }, { ids, show } = app.sheets.letter;
  assert.deepEqual(ids.toSorted(), [...db.script.consonants.flatMap((c) => [`cons:${c.id}`, ...(c.sub ? [`sub:${c.id}`] : [])]), ...['vowels:vow', 'combos:comb', 'independents:ind', 'marks:mark', 'digits:dig'].flatMap((x) => { const [list, kind] = x.split(':'); return db.script[list].map((s) => `${kind}:${s.id}`); })].toSorted());
  ids.forEach((id, i) => { const { prev, next } = show(ctx, id); assert.deepEqual([prev?.id, next?.id], [ids[i - 1], ids[i + 1]], id); });
});
