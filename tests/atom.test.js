/* The atoms: a real silicon crystal, at its sourced measure, standing where the switch's middle sheet is. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../kit/vendor/three.min.js';
import { crystal, view, BOX, CELL, BOND, R, BARE } from '../places/atom/index.js';
import { atom as plate } from '../places/plates/atom.js';
import { STRAY, FIVE, THREE as MOST } from '../engines/strays.js';
import { figure } from '../engines/data/facts.js';
import { sizesAt } from '../places/switch/layout.js';
import { PLACES, DIVE } from '../lab/atlas.js';
import { DIALS } from '../kit/dials.js';
import { wordsAt } from '../words/index.js';

test('every atom stands where a silicon crystal has it: each to four others, at one distance, never nearer', () => {
  assert.equal(CELL, figure('silicon-crystal', 'cell').value);
  assert.ok(Math.abs(BOND - 0.2352) < 1e-3 && R === BOND / 2);
  const all = crystal(), near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  assert.ok(all.length > 400 && all.length < 2600, `${all.length} atoms`);
  const S = sizesAt(0), top = S.sheetY[1] + S.sheetThick;
  for (const p of all) { assert.ok(p[1] <= top && p[1] > S.sheetY[1], 'inside the middle sheet'); assert.ok(p[2] <= 0 && p[2] > -BARE - 2 * R, 'behind the cut'); }
  for (const p of all.filter((_, i) => i % 7 === 0)) {
    const d = all.filter(q => q !== p).map(q => near(p, q)), beside = d.filter(v => v < BOND * 1.01).length;
    assert.ok(Math.min(...d) > BOND * 0.99, 'no two share a place');
    assert.ok(beside <= 4);
    if (Math.abs(p[0]) < 3 && top - p[1] > 0.4 && top - p[1] < 2.6 && p[2] < -0.4 && p[2] > -1.2) assert.equal(beside, 4, 'four others');
  }
  assert.equal(Math.round(S.sheetThick / CELL), 9, 'as many cells as the page says');
});

test('the cell that is drawn has an atom at each corner, and one in the middle of each side', () => {
  const all = crystal(), h = Math.SQRT1_2, there = (a, y, c) => { const p = [BOX.x + (a + c) * CELL * h, BOX.y + y * CELL, BOX.z + (c - a) * CELL * h]; return all.some(q => Math.hypot(...q.map((v, k) => v - p[k])) < 1e-6); };
  for (const a of [0, 1]) for (const y of [-1, 0]) for (const c of [-1, 0]) assert.ok(there(a, y, c), `${a} ${y} ${c}`);
  for (const p of [[0.5, -0.5, 0], [0.5, -0.5, -1], [0, -0.5, -0.5], [1, -0.5, -0.5], [0.5, 0, -0.5], [0.5, -1, -0.5]]) assert.ok(there(...p), `${p}`);
});

test('it is the end of the way down, past the switch', () => {
  assert.equal(DIVE.at(-1).id, 'atom');
  assert.equal(DIALS.zoom.max, PLACES.find(p => p.id === 'atom').zoom);
  assert.ok(view.span < CELL * 6 && view.span > CELL * 3, 'a few cells fill the picture, and no field of them');
  assert.match(wordsAt('atom/real').guess, /guest/);
});

test('on the plate each guest that waits in the row is one that is put in: none is lost on the way, and the row has its name while somebody waits', () => {
  const group = new THREE.Group(), p = plate({ THREE }, group, { done() {} }), m = new THREE.Matrix4(), set = (guests, n = 12) => { for (let i = 0; i < n; i++) p.update(i, { dt: 0.1, real: 0.1, set: { guests } }); }, [, odd, lacks] = group.children.filter(q => q.isInstancedMesh);
  const where = q => Array.from({ length: q.count }, (_, i) => { q.getMatrixAt(i, m); return [...m.elements.slice(12, 15), m.elements[0]]; }).filter(v => v[3] > 0.01), waits = q => where(q).filter(v => Math.abs(v[2] - 23.6) < 1e-6).length, sits = q => where(q).length - waits(q);
  set(STRAY); assert.deepEqual([waits(odd), sits(odd), waits(lacks), sits(lacks)], [STRAY - FIVE, 1, MOST - STRAY, 1]); assert.ok(p.beside[0].at); assert.ok(p.spots.some(s => s.names?.includes(p.beside[0].name)), 'and it leads to a thing');
  set(12); assert.deepEqual([waits(lacks), sits(lacks), sits(odd)], [MOST - 12, 1 + 12 - STRAY, 1]);
  set(FIVE); assert.deepEqual([waits(odd), sits(odd), waits(lacks)], [0, 1 + STRAY - FIVE, MOST - STRAY]);
  set(MOST, 40); assert.equal(waits(lacks), 0); assert.equal(p.beside[0].at, null);
  p.update(1, { dt: 0.1, set: {}, which: 1 }); assert.equal(waits(odd) + waits(lacks), 0, 'no row where nothing can be put in'); assert.equal(p.beside[0].at, null);
});
