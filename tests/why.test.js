/* Changes add up, and the lab says what the last one did (lab/why.js): worked out by the law, for every slider beside every other */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { together, whyAt } from '../lab/why.js';
import { MACHINES } from '../lab/machines.js';
import { PULL, asItIs, changeOf, changes, settable, valueAt, withWhat } from '../lab/sliders.js';
import { dareAt, reach } from '../lab/dare.js';
import { waitAt } from '../lab/numbers.js';
import { word } from '../words/index.js';

const move = (made, k, before, now, answers = 1) => ({ made, k, before: { answers, change: before }, now: { answers, change: now } });

test('what helps alone may harm beside another change, and it is said which one', () => {
  const at = c => waitAt(1, 0, c).words;
  assert.ok(at({ share: 8 }) > 2.5 * at({}) && at({ bits: 2, share: 8 }) < at({ bits: 2 }));
  const t = together(move(0, 'share', { bits: 2 }, { bits: 2, share: 8 })); assert.equal(t.by, 'bits'); assert.ok(t.alone > 2.5 && t.here < 1);
  const w = whyAt(move(0, 'share', { road: 15, bits: 8 }, { road: 15, bits: 8, share: 8 }));
  assert.ok(w.ms > w.was && w.parts.find(p => p.longest).id === 'talk' && w.parts.find(p => p.longest).layer === 'machine'); assert.match(w.says.join(' '), /As the only change it helps: 2\.\d times as fast\. Beside your road it does not/);
  assert.match(w.says[0], new RegExp(`^${word('lab.why.slower', { why: '' })}`), 'and that it is slower comes first'); assert.doesNotMatch(whyAt(move(0, 'road', {}, { road: 15 })).says[0], /Slower/);
  assert.equal(together(move(0, 'road', {}, { road: 15 })), null, 'alone there is nothing to compare');
});

test('every slider beside every other: the parts are the time, the words are whole and few, and the longest part lies at a layer', () => {
  for (const [m, x] of MACHINES.entries()) { const ks = Object.keys(changes(x.id)), end = k => [0, 1].map(t => valueAt(k, t)).filter(v => v !== PULL[k].start).at(-1);
    for (const answers of [1, 32]) for (const a of ks) for (const b of [null, ...ks.filter(b => b !== a)]) {
      const before = b ? { [b]: end(b) } : {}, now = { ...before, [a]: end(a) }, w = waitAt(answers, m, now), d = whyAt(move(m, a, before, now, answers));
      if (!d) { assert.ok(w.none || w.limit === 'lost' || waitAt(answers, m, before).limit === 'lost', `${x.id} ${a} ${b}`); continue; }
      assert.ok(Math.abs(d.ms - w.ms) < 1e-6 && Math.abs(d.parts.reduce((s, p) => s + p.ms, 0) - d.ms) < 0.01 * d.ms, `${x.id} ${a} ${b}`);
      const said = d.says.join(' '); assert.ok(d.says.length >= 1 && d.says.length <= 3 && said.split(' ').length <= 40, said); assert.doesNotMatch(said, /undefined|NaN|[{}]|\b0\.0 ms/, `${x.id} ${a} ${b}: ${said}`);
      for (const [, x1, x2] of said.matchAll(/([\d.,]+)(?: ms a word now| joules a word| joules), not ([\d.,]*\d)/g)) assert.notEqual(x1, x2, `${x.id} ${a} ${b}: ${said}`);
      assert.ok(d.parts.filter(p => p.longest).length === 1 && d.parts.find(p => p.longest).layer, `${x.id} ${a} ${b}`);
      if (w.limit === 'slows' && d.parts.some(p => p.id === 'hot')) assert.equal(d.parts.find(p => p.longest).id, 'hot', 'what is red is the problem that is named');
    }
    for (const n of [2, 32]) { const d = whyAt({ made: m, k: 'answers', before: { answers: 1, change: {} }, now: { answers: n, change: {} } }); assert.ok(d && !/[{}]/.test(d.says.join(' '))); }
  }
});

test('with more than one layer changed it is the visitor\'s machine, and the dare asks for more for as long as there is a way', () => {
  const set = { ...asItIs(), road: 15, bits: 4 }, change = changeOf('today', set), now = waitAt(1, 0, change), was = waitAt(1);
  assert.equal(withWhat(Object.keys(change), set), word('lab.frame.yours')); assert.notEqual(withWhat(['road'], set), word('lab.frame.yours'));
  assert.ok(now.words > 6 * was.words && reach('speed', 0, 1) >= now.words / was.words);
  const dare = (c, by) => dareAt({ id: 'speed', made: 0, now: waitAt(1, 0, c), was, moved: c, by, won: [] });
  const two = dare({ road: 5, bits: 8 }, ['package', 'mind']); assert.ok(two.won && !two.met && two.goal === 4 * was.all, two.text); assert.match(two.text, /Four times/);
  const far = dare(change, ['package', 'mind']); assert.ok(far.won && far.met); assert.match(far.text, /6 times/);
});

test('what a browser kept is taken up again, and nothing that no slider can be set to', () => {
  assert.deepEqual(settable({ road: 15, bits: 4 }), { road: 15, bits: 4 });
  assert.deepEqual(settable({ road: 99, bits: 5, answers: 9, nonsense: 1, share: '8', supply: NaN }), {});
});
