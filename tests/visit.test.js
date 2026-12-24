/* Coming back is different: other chips, another layer, another question, another thing; and what was just seen comes last. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { again, batchOf, beginsAt, elsewhere, freshAt, load, save, seenAt } from '../kit/visit.js';
import { elsewhereOf } from '../kit/closer.js';
import { ADDRESSES, FINDINGS, LAYERS, askAt, asksOf, find } from '../lab/atlas.js';
import { splitThing, thingsAt } from '../lab/things.js';

/* a browser's memory, holding `text`; or one that refuses */
const holding = (text, f) => { const box = { text }; globalThis.localStorage = { getItem: () => { if (text === undefined) throw new Error('refused'); return box.text; }, setItem: (k, v) => { if (text === undefined) throw new Error('refused'); box.text = v; } }; try { return f(box); } finally { delete globalThis.localStorage; } };
const layer = id => LAYERS.findIndex(p => p.id === id);

test('the browser may keep nothing, hold an older shape or nonsense: it is a visit all the same', () => {
  const first = holding(null, () => load());
  assert.deepEqual([first.met, first.heard, first.seen, first.began], [[], [], [], []]);
  for (const text of [undefined, '{', 'null', '7', '{"met":3,"heard":{},"seen":"x","began":[99]}']) holding(text, () => { const v = load(); assert.deepEqual([v.met, v.heard, v.seen, v.began], [[], [], [], []]); save(v); });
  const old = holding('{"met":["gate/idea","gone/real"],"heard":["trust"],"size":2,"made":{"ways":256}}', () => load());
  assert.deepEqual([old.met, old.heard, old.seen, old.size, old.made], [['gate/idea'], ['trust'], [], 2, { ways: 256 }]);
  assert.deepEqual(holding('{"seen":["package/stack.road","package/stack.gone",4]}', () => load()).seen, ['package/stack.road'], 'a thing that is no longer there is forgotten');
  load().met.push('gate/idea'); assert.deepEqual(load().met, [], 'one visit leaves nothing behind in the next but by the browser');
  /* a visit that a link names is a first one every time, and leaves no trace */
  holding('{"met":["gate/idea"],"heard":["trust"]}', box => { const v = load(true), was = box.text; assert.deepEqual([v.met, v.heard], [[], []]); save(v); assert.equal(box.text, was); });
});

test('other chips than last time, unless a link names them', () => {
  for (const last of [0, 1, 500, 9998, 9999]) for (let k = 0; k < 1; k += 0.0137) { const b = batchOf(0, last, () => k); assert.ok(b >= 1 && b <= 9999 && b !== last); }
  assert.notEqual(batchOf(0, 500, () => 499 / 9998), 500);
  assert.equal(batchOf(7, 7), 7);
  assert.equal(batchOf(NaN, 3, () => 0), 1);
});

test('the story begins at the top, and then never where the visitor has just been or where it has just begun', () => {
  assert.equal(beginsAt({ met: [], began: [] }), 0);
  assert.notEqual(beginsAt({ met: ['whole/stack'], began: [0] }), 0, 'who only looked at the whole sees it begin elsewhere');
  let v = { met: ['mind/stack', 'package/stack', 'package/real'], began: [0] };
  assert.equal(beginsAt(v), layer('machine'), 'one not stood at yet');
  v = { met: LAYERS.map(p => `${p.id}/stack`), began: [3] };
  assert.equal(beginsAt(v), 0, 'all of them met: the one longest ago');
  assert.equal(beginsAt(v, 0), 1, 'but not the one just left');
  assert.equal(beginsAt({ ...v, met: again(v.met, 'mind/stack') }), 1);
  /* visit after visit it moves on, and comes round to every layer */
  v = { met: [], began: [] };
  const seen = []; for (let i = 0; i < 24; i++) { const at = beginsAt(v); assert.notEqual(at, seen.at(-1)); seen.push(at); v.began = again(v.began, at); }
  assert.equal(new Set(seen).size, LAYERS.length);
});

test('the first question of a visit is not the last one of the visit before', () => {
  for (const p of ['mind', 'package', 'chip', 'gate', 'atom']) for (const q of asksOf(p)) assert.notEqual(askAt(p, 'looking', again(asksOf(p), q)), q);
});

test('at a picture one comes back to, one thing stands out: not looked at yet, or longest ago', () => {
  const at = 'package/stack', things = thingsAt(at);
  assert.equal(freshAt({ met: [], seen: [] }, at, things), null, 'the first time nothing does');
  assert.equal(freshAt({ met: [at], seen: [] }, at, []), null);
  let seen = []; for (const id of things) { const f = freshAt({ met: [at], seen }, at, things); assert.ok(seenAt(seen, `${at}.${f}`) < 0); seen = again(seen, `${at}.${f}`); }
  assert.equal(freshAt({ met: [at], seen }, at, things), null, 'and nothing stands out where all has been looked at');
  assert.ok(seenAt(['package/real.road'], 'package/stack.road') === 0, 'the same thing in another picture has been looked at');
});

test('the ways on from a thing do not lead back first to where one has just been', () => {
  let turned = 0;
  for (const a of ADDRESSES) for (const id of thingsAt(a.address)) {
    const first = elsewhereOf(a.address, id, {}, 9), here = `${a.address}.${id}`;
    if (first.length < 2) continue;
    const then = elsewhereOf(a.address, id, { met: first.slice(1).map(to => splitThing(to).address), seen: [first[0], here] }, 9);
    assert.notEqual(then[0], first[0], here); turned++;
  }
  assert.ok(turned > 40);
});

test('somewhere else is never one of the last two places', () => {
  let n = 0; const roll = () => (n = (n * 16807 + 11) % 2147483647) / 2147483647, all = FINDINGS.map(f => f.address);
  for (let i = 2; i < all.length; i++) assert.ok(!elsewhere(all.slice(0, i), [all[i - 1]], 3, roll).some(a => all.slice(Math.max(0, i - 3), i).includes(a)));
  assert.equal(elsewhere(all, [], 1, roll)[0], all[0], 'when all have been met, the one longest ago');
  assert.equal(new Set(elsewhere([], [], 3, roll).map(a => find(a).place)).size, 3);
});
