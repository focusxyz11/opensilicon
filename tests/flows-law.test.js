/* Numbers that flow, by its engine: it comes out as fast as the machine it was worked out from, every chip is counted, and it is held up
   by too little to do and too little room. And its plate draws what the engine says: a light for every answer that finds room. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import flows, { CHIPS, STAGES, HOLDS, roomFor } from '../engines/flows.js';
import { runEngine, checkEngine } from '../engines/contract.js';
import { figure } from '../engines/data/facts.js';
import { FITS } from '../engines/today.js';
import { waitAt } from '../lab/numbers.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { createBoxes } from '../kit/boxes.js';
import { createBuilder } from '../places/stack/parts.js';
import plates from '../places/stack/flows.js';

const F = (id, k) => figure(id, k).value;

test('the mind just fits on the fewest chips, and no fewer would hold it', () => {
  assert.deepEqual(checkEngine(flows, 'flows'), []);
  assert.ok(roomFor(CHIPS[0]) >= 1 && roomFor(CHIPS[0] - STAGES) < 0);
  assert.ok(CHIPS[0] * HOLDS > F('one-mind', 'size'));
  assert.equal(CHIPS.at(-1) / STAGES, F('a-row-of-chips', 'abreast'), 'and as many in a group as the largest that was described');
});

test('a mind less than half as large as the measured one is written faster, but not as if the rest took no time', () => {
  const each = waitAt(1, 3).words, was = F('words-from-a-row', 'words'), layers = F('seventy-billion-in-a-row', 'layers');
  assert.ok(each > was && each < was * layers / STAGES * 1.1, `${each}`);
  assert.ok(each < F('the-next-row', 'words'), 'and well under the next machine of its kind');
});

test('held up by too little to do, then by too little room: both by the work alone, and never by the way from chip to chip', () => {
  const at = (n, chips) => waitAt(n, 3, chips ? { chips } : {}), room = roomFor(CHIPS[0]);
  assert.equal(at(1).limit, 'idle'); assert.equal(at(room).limit, 'idle'); assert.equal(at(room + 1).limit, 'full'); assert.equal(at(room + 1).written, room);
  assert.equal(at(FITS, CHIPS[2]).written, FITS, 'more chips bring room'); assert.ok(at(1, CHIPS.at(-1)).energy > 3 * at(1).energy, 'and cost, whether they work or not');
  for (const chips of CHIPS) for (const n of [1, 30, FITS]) assert.ok(at(n, chips).talks < 5);
  assert.ok(Math.abs(at(30, CHIPS[1]).idle - 50) < 1e-9, 'half as many answers as groups: half of it waits');
  /* one reader is served best here; for many, without more chips, it is behind the others, and its words always take the most */
  assert.ok([0, 1, 2].every(m => at(1).all > waitAt(1, m).all && at(1).energy > waitAt(1, m).energy)); assert.ok(at(FITS).all < waitAt(FITS).all);
});

test('on its plate every chip is drawn, a light for every answer that finds room, and the others stand in line; the colours never flash', () => {
  const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, group = new THREE.Group(), plate = plates.machine(stage, group, createBuilder(stage, createBoxes(stage), group)), [balls, line] = group.children.slice(-2), boxes = group.children[0], dt = 1 / 60;
  const lights = (m = balls) => { let n = 0; for (let i = 0; i < m.count; i++) if (m.instanceMatrix.array[i * 16] > 0.05) n++; return n; };
  let t = 20;
  for (const [answers, chips, there] of [[1, CHIPS[0], 1], [32, CHIPS[0], roomFor(CHIPS[0])], [32, CHIPS[1], 32], [FITS, CHIPS[2], FITS]]) {
    let was = null, most = 0;
    for (let k = 0; k < 300; k++, t += dt) { plate.update(t, { set: { answers, chips }, dt }); const c = [...boxes.instanceColor.array]; if (was) assert.ok(c.every((v, i) => Math.abs(v - was[i]) < 0.12), 'no colour flashes'); was = c; if (k > 200) most = Math.max(most, lights()); }
    assert.ok(most <= there && most >= there * 0.95 - 0.5, `${answers} asked on ${chips}: ${most} lights, not ${there}`);
    assert.equal(lights(line), answers - there, 'and who finds none waits outside');
  }
});
