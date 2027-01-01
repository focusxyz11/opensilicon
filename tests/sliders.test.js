/* What a hand can change (lab/sliders.js): one line each, and whatever is added to it holds what the frame, the race, the page and the
   engine count on. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SLIDERS, PULL, NONE, asItIs, changeOf, changedIn, changes, placeOf, pulled, sliderAt, steps, valueAt } from '../lab/sliders.js';
import { FINDINGS, MACHINES, LAYERS, find } from '../lab/atlas.js';
import { MEASURES, judged } from '../lab/measures.js';
import { waitAt } from '../lab/numbers.js';
import { takesOf, word } from '../words/index.js';
import wait from '../engines/wait.js';
import { shutAt } from '../kit/words.js';

test('every slider is whole: it stands somewhere that is there, alone, goes from end to end, and has its words', () => {
  assert.equal(new Set(SLIDERS.map(s => s.id)).size, SLIDERS.length);
  const at = SLIDERS.flatMap(s => s.at);
  assert.equal(new Set(at).size, at.length, 'one slider at an address');
  for (const a of [...at, ...NONE]) assert.ok(find(a));
  for (const s of SLIDERS) {
    assert.ok(word(`lab.sliders.${s.id}.name`));
    if (s.at.length) assert.ok(word(`lab.sliders.${s.id}.do`));
    if (s.layer) assert.ok(!s.at.length && find(s.layer), `${s.id} is set in the picture, and changes a layer that is there`);
    if (s.among) assert.ok(s.among.length > 1 && s.among.includes(s.start), s.id); else assert.ok(s.min < s.max && s.start >= s.min && s.start <= s.max && steps(s.id) >= 1, s.id);
    assert.equal(valueAt(s.id, 0), s.among?.[0] ?? s.min, s.id); assert.ok(Math.abs(valueAt(s.id, 1) - (s.among?.at(-1) ?? s.max)) < 1e-9, s.id);
    assert.equal(valueAt(s.id, placeOf(s.id, s.start)), s.start, `${s.id}: today's can be found again`);
    /* by the keys: every press changes something, up to the end and all the way back */
    for (const by of [1, -1]) { let v = by > 0 ? valueAt(s.id, 0) : valueAt(s.id, 1), n = 0; const end = by > 0 ? valueAt(s.id, 1) : valueAt(s.id, 0); while (Math.abs(v - end) > 1e-9 && n++ < 200) { const to = pulled(s.id, v, by); assert.ok((placeOf(s.id, to) - placeOf(s.id, v)) * by > 0, `${s.id} stands still at ${v}`); assert.ok(s.show(to)); v = to; } assert.ok(n < 200, s.id); }
  }
  for (const a of FINDINGS) { const k = sliderAt(a.address); assert.ok(k === null ? NONE.includes(a.address.replace(/\+\w+/, '')) : PULL[k], a.address); }
});

test('a slider that changes a machine: one for a layer, judged by the race, and left alone it changes nothing', () => {
  for (const [m, x] of MACHINES.entries()) {
    const by = changes(x.id), layers = Object.entries(by).filter(([k]) => !PULL[k].layer).map(([, l]) => l);
    assert.equal(new Set(layers).size, layers.length, `${x.id}: one slider for a layer`);
    for (const [k, layer] of Object.entries(by)) {
      const s = PULL[k], input = wait.inputs[k], ends = s.among ? [Math.min(...s.among), Math.max(...s.among)] : [s.min, s.max];
      assert.ok(LAYERS.some(p => p.id === layer));
      assert.ok(input && input.range[0] <= ends[0] && input.range[1] >= ends[1], `${k} is no input of engines/wait.js, or goes past what that takes`);
      assert.equal(input.default, s.start, `${k}: left alone the machine does as it did`);
      if (!m) { assert.ok(word(`lab.sliders.${k}.with`)); assert.ok(takesOf(layer, 'today', {}, 'changed').of, `${layer} says what one word takes once it is changed`); }
      /* it moves something, on the way at least: what does nothing has no slider */
      const all = [0, 0.25, 0.5, 0.75, 1].map(t => valueAt(k, t)).map(v => waitAt(8, m, { [k]: v }));
      assert.ok(MEASURES.some(of => new Set(all.map(w => judged(of, w).said)).size > 1) || (x.job && new Set(all.map(w => w.limit)).size > 1), `${k} changes nothing that is judged`);
      const set = { ...asItIs(), [k]: ends.find(v => v !== s.start) };
      assert.deepEqual(changedIn(x.id, set), [k]); assert.deepEqual(Object.keys(changeOf(x.id, set)), [k]);
    }
    assert.deepEqual(changedIn(x.id, asItIs()), []);
    assert.deepEqual(waitAt(8, m, changeOf(x.id, asItIs())), waitAt(8, m));
  }
});

test('with a stack of memory taken off, the slider says the road that is left', () => {
  assert.equal(PULL.road.show(2, { stacks: 5 }), PULL.road.show(2)); assert.equal(PULL.road.show(2, { stacks: 4 }), PULL.road.show(1.6)); assert.equal(PULL.road.show(2, { stacks: 0 }), PULL.road.show(0));
});

test('past the widest road that was ever measured the race says that it guesses', () => {
  assert.match(judged(MEASURES[0], waitAt(1, 0, { road: 22 })).said, /^≈/);
  for (const road of [1, PULL.road.start, 4]) assert.doesNotMatch(judged(MEASURES[0], waitAt(1, 0, { road })).said, /≈/);
});

test('a number in the text shows which way is closed: none in the middle, one at each end, and that one is the way a pull does nothing', () => {
  for (const k of Object.keys(PULL)) {
    const from = valueAt(k, 0), to = valueAt(k, 1);
    const back = to < from; assert.equal(shutAt(k, from), back ? 'up' : 'down', k); assert.equal(shutAt(k, to), back ? 'down' : 'up', k); if (steps(k) > 2) assert.equal(shutAt(k, valueAt(k, 0.5)), '', k);
    assert.ok(pulled(k, from, -1) === from && pulled(k, from, 1) !== from && pulled(k, to, 1) === to && pulled(k, to, -1) !== to, k);
  }
});
