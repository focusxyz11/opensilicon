/* What holds a machine up, asked in two more ways: the part that is wanted, and a world where a rule is gone. Both by the law of the
   race, and neither ever says that something is there which is not. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answersTo, inWorld, layerOf, offered, ruleOf, wantedAt } from '../lab/limits.js';
import { LAYERS, MACHINES } from '../lab/atlas.js';
import { MEASURES, judged } from '../lab/measures.js';
import { PULL, changes, steps, valueAt } from '../lab/sliders.js';
import { waitAt } from '../lab/numbers.js';
import { word } from '../words/index.js';

const WORK = [1, 2, 8, 27, 64, 95], every = f => MACHINES.forEach((x, m) => WORK.forEach(n => [{}, ...Object.keys(changes(x.id)).flatMap(k => [0, 0.5, 1].map(t => ({ [k]: valueAt(k, t) })))].forEach(by => f(m, n, by, waitAt(n, m, by)))));

test('whatever holds a machine up, the part that is wanted has its words, and none is wanted that is there already', () => {
  let said = 0;
  every((m, n, by, now) => { const w = wantedAt(m, n, now.limit, by); if (!w) return; said++; assert.match(w.text, /\d/); assert.doesNotMatch(w.text, /[{}]|\b1\.[01] times/); });
  assert.ok(said > 50);
  /* the road can be made that wide, so it is wanted; what no slider and no machine brings is missing */
  assert.deepEqual([wantedAt(0, 1, 'road').missing, wantedAt(1, 1, waitAt(1, 1).limit).missing], [false, true]);
  assert.equal(wantedAt(1, 32, 'slow').missing, false, 'the next machine moved the adders out');
  assert.equal(wantedAt(0, 95, 'full'), null, 'a memory that is full is no rule of the world');
});

test('a world without a rule: every machine by the same law, no number missing, and what holds it up then has a layer and its words', () => {
  every((m, n, by, now) => {
    const rule = ruleOf(now.limit); if (!rule) return;
    assert.ok(word(`lab.without.${rule}`) && word(`lab.without.kind.${rule}`) && word(`lab.without.ask.${rule}`));
    const then = inWorld(rule, now, by);
    assert.ok(then.all >= now.all * (1 - 1e-9), `${MACHINES[m].id} ${n}: slower without ${rule}`);
    assert.ok(LAYERS.some(p => p.id === layerOf(m, then.limit)), `${MACHINES[m].id}: ${then.limit}`); assert.ok(word(`${m ? MACHINES[m].id : 'lab.frame'}.${then.limit}`));
    for (const of of MEASURES) { const j = judged(of, then); assert.ok(j.said && Number.isFinite(j.v)); if (of.id !== 'slips') assert.match(j.said, /^≈/, 'and never without its mark'); }
  });
});

test('what a winner lives from: where moving takes no time, today’s machine comes much closer to memory that adds, until it may draw no more', () => {
  const all = m => inWorld('moving', waitAt(1, m), {}).all;
  assert.ok(waitAt(1, 1).all > 5 * waitAt(1, 0).all && all(0) < all(1) && all(1) < 2 * all(0)); assert.equal(inWorld('moving', waitAt(1, 0), {}).limit, 'slows');
});

test('where several machines are an answer to one problem they take turns: first one that was not met, then the one left longest ago; none of its own past is offered', () => {
  MACHINES.forEach((x, m) => Object.keys(x.troubles).forEach(limit => {
    const all = answersTo(m, limit), at = i => `whole/stack~${MACHINES[i].id}`;
    assert.ok(all.every(i => i > m && [MACHINES[i].answers].flat().includes(limit)));
    if (!all.length) { assert.equal(offered(m, limit, []), -1); return; }
    let met = []; const turns = all.map(() => { const i = offered(m, limit, met); met = [...met, at(i)]; return i; });
    assert.deepEqual([...turns].sort(), [...all].sort(), 'each once'); assert.equal(offered(m, limit, met), turns[0], 'and from the first again');
  }));
});
