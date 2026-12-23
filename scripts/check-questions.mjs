// Makes every lesson, test, practice, stack of cards and set of letters many times, and a
// review each time, and checks every question as it is shown: the right answer is among the
// options, no two options look the same, nothing is missing or undefined, and an answer is
// painted in at the end. It also says how often the right answer is the longest one, and
// whether it stands in every place equally often: neither may give it away.
//
//   node scripts/check-questions.mjs            30 runs
//   RUNS=5 node scripts/check-questions.mjs     fewer
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { stepFaults } from '../kit/contract.js';
import { wordsOf } from '../kit/html.js';
import { DATA, makeApp } from '../js/sok-sabay.js';

const load = (name) => JSON.parse(readFileSync(join(import.meta.dirname, '..', 'data', `${name}.json`), 'utf8'));
const files = Object.fromEntries(DATA.map((name) => [name, load(name)])), app = makeApp(files);
const RUNS = Number(process.env.RUNS || 30);
const ctxOf = (run) => ({ settings: {}, progress: { srs: {}, done: {} }, today: '2026-12-23', voice: run % 2 === 0 });
const keysOf = (run) => [...files.items.items.slice(run * 7, run * 7 + 14).map((x) => `item:${x.id}`), 'cons:c01', 'vow:v05', 'comb:k02', 'ind:i03', 'mark:m07', 'sub:c02', 'dig:d4', `sent:${files.sentences.sentences[run % files.sentences.sentences.length].id}`];

const steps = Array.from({ length: RUNS }, (_, run) => {
  const ctx = ctxOf(run), made = Object.entries(app.sittings).flatMap(([name, maker]) => (name === 'review' ? [keysOf(run)] : maker.ids).flatMap((id) => maker.make(ctx, id, run + 1).steps.map((step) => [step, `${name}/${name === 'review' ? run : id}`])));
  return made.map(([step, at]) => ({ step, at, ctx }));
}).flat();
const faults = [...new Set(steps.flatMap(({ step, at, ctx }) => [...stepFaults(app, step, ctx, at), ...(step.kind === 'match' && step.ids.length < 3 ? [`${at}: only ${step.ids.length} pairs`] : [])]))];

const count = (list) => list.reduce((n, x) => n.set(x, (n.get(x) ?? 0) + 1), new Map());
const chosen = steps.filter(({ step }) => app.kinds[step.kind].does === 'choose').map(({ step, ctx }) => { const s = app.kinds[step.kind].show(step, ctx), size = (o) => wordsOf(o.html).length, right = s.options.find((o) => o.id === s.right); return { kind: step.kind, n: s.options.length, place: s.options.indexOf(right), longest: s.options.every((o) => o === right || size(o) < size(right)) }; });
const share = (list, is) => `${Math.round((100 * list.filter(is).length) / list.length)}%`;
const byKind = [...count(chosen.map((q) => q.kind)).keys()].map((kind) => [kind, chosen.filter((q) => q.kind === kind)]);
const four = chosen.filter((q) => q.n === 4), places = [0, 1, 2, 3].map((p) => four.filter((q) => q.place === p).length / four.length);

console.log('kinds of steps:', [...count(steps.map(({ step }) => step.kind))].map(([k, n]) => `${k} ${n}`).join(', '));
console.log('right answer is the single longest option:', byKind.map(([kind, list]) => `${kind} ${share(list, (q) => q.longest)}`).join(', '));
console.log('place of the right answer among four:', places.map((p) => `${(100 * p).toFixed(1)}%`).join(', '));
const uneven = places.some((p) => Math.abs(p - 0.25) > 0.02) ? ['the right answer does not stand in every place equally often'] : [];
const wrong = [...faults, ...uneven];
if (wrong.length) { console.error(`${wrong.length} problem(s):\n${wrong.slice(0, 30).join('\n')}`); process.exit(1); }
console.log(`OK: ${RUNS} runs of every lesson, test, practice, stack of cards and set of letters, and a review (${steps.length} steps)`);
