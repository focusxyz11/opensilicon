/* Physics that adds as a machine: its law against the chip that was built and the study it stands on, what a hand can do about what is wrong with it, the layer it does without, and its plates. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { AGAIN, AGED, BEFORE, CHIPS, FULL, HOLDS, PASS, TAKES, rightAt } from '../engines/analog.js';
import { figure } from '../engines/data/facts.js';
import { MACHINES, belowOf, promises } from '../machines/index.js';
import { LAYERS, find } from '../lab/atlas.js';
import { waitAt } from '../lab/numbers.js';
import { MEASURES, judged } from '../lab/measures.js';
import { NEEDS, serves } from '../lab/needs.js';
import { RULES } from '../engines/swap.js';
import { inWorld } from '../lab/limits.js';
import { whyAt } from '../lab/why.js';
import { PULL, sliderAt } from '../lab/sliders.js';
import { ENGLISH, wordsAt } from '../words/index.js';

const M = MACHINES.findIndex(m => m.id === 'analog'), at = (answers, again = 1) => waitAt(answers, M, { again }), flash = k => figure('sums-in-flash', k).value;

test('the law comes from the piece that was built, and says how many whole ones hold our mind', () => {
  assert.equal(CHIPS, 8); assert.ok(HOLDS * CHIPS > 31e9 && HOLDS * (CHIPS - 1) < 31e9); assert.ok(BEFORE > 7000 && BEFORE < 8000, 'and thousands as they were in 2023');
  assert.ok(Math.abs(PASS / (60 * 4 * flash('ns') * 1e-9) - 1) < 1e-9); assert.ok(Math.abs(TAKES * flash('perW') * 1e12 / 62e9 - 1) < 1e-9);
  assert.ok(flash('off') > 2.7 && flash('off') < 7.4, 'what is taken for its noise is that of another kind, and it lies between two chips of that kind'); assert.ok(FULL > PULL.answers.max);
});

test('it is quietly wrong: nothing else about it changes in a month, and no line of the race shows it', () => {
  assert.ok(rightAt(1, 1) > 85 && rightAt(1, 1) < 95, 'at the edge on the day it is written'); assert.ok(rightAt(1, AGED) < 1, 'and over it a month later');
  for (const n of [1, 27, 95]) { const w = at(n); assert.equal(w.limit, 'wrong'); assert.ok(w.wrong > 99); assert.ok(w.all > waitAt(n).all && w.energy < waitAt(n).energy && w.warmest < waitAt(n).warmest, 'by all of these it is better than today’s'); }
  assert.equal(MACHINES.filter(m => 'wrong' in m.troubles).length, 1); assert.equal(judged(MEASURES.find(m => m.id === 'slips'), at(1)).said, '≈ 0', 'a number is off from the first reading on');
  for (const { id } of RULES) assert.equal(inWorld(id, at(1), {}).limit, 'wrong', `a world without ${id} does not mend it`);
});

test('every sum made again mends it, suddenly, and is paid for in time and energy: then something else holds it up', () => {
  let was = -1; for (const again of AGAIN) { const r = rightAt(again); assert.ok(r > was); was = r; } assert.ok(rightAt(2) < 50 && rightAt(3) > 90, 'an edge, and no slope');
  for (const n of [1, 95]) AGAIN.reduce((a, b) => { assert.ok(at(n, b).words < at(n, a).words && at(n, b).energy > at(n, a).energy); return b; });
  assert.equal(at(1, 4).limit, 'rest'); assert.equal(at(95, 4).limit, 'sums'); assert.ok(at(95, 16).all < waitAt(95).all, 'too often, and today’s machine is quicker');
  const say = (from, to) => whyAt({ made: M, k: 'again', before: { answers: 95, change: from > 1 ? { again: from } : {} }, now: { answers: 95, change: { again: to } } }).says;
  assert.match(say(1, 3)[0], /≈ 5 come out wrong now, not all/); assert.match(say(1, 3)[1], /[Aa]dding/); assert.match(say(12, 16)[0], /none/); assert.equal(sliderAt('mind/stack~analog'), 'again');
});

test('whoever needs words that do not change is not served by it, for nobody has counted them; and the others are told what they get', () => {
  for (const x of NEEDS) for (const again of [1, 4, 16]) { const s = serves(x.id, at(x.n, again)); if (x.asks.some(([k]) => k === 'changed')) assert.ok(!s.met, x.id); else if (s.met) assert.equal(/hard sums/.test(s.but), at(1, again).wrong >= 0.5, `${x.id}, ${again}`); }
  assert.ok(NEEDS.some(x => serves(x.id, at(x.n)).met), 'it serves somebody, quietly wrong as it is');
});

test('it does without a gate: another layer does its work, its place is empty and says so, and the way goes on past it', () => {
  const m = MACHINES[M], gone = LAYERS.filter(p => m.layers[p.id].is === 'gone').map(p => p.id); assert.deepEqual(gone, ['gate']); assert.equal(m.layers.gate.goes, 'switch');
  assert.equal(belowOf(m, 'blocks'), 'switch'); assert.ok(!('gate' in promises(m))); assert.match(wordsAt('gate/stack~analog').lead, /No gate/); assert.ok(find('gate/stack~analog').leads.includes('switch/stack~analog'));
});

test('its plates: as many pegs sink as sums hold, one that sank stays sunk, and both rows say the same only then', async () => {
  const { default: plates } = await import('../places/stack/analog.js'), THREE = await import('../kit/vendor/three.min.js');
  const make = () => { const boxes = []; return { boxes, add: (tone, ...x) => boxes.push(x) - 1, box: i => boxes[i], done() {}, set(i, x) { boxes[i] = x; }, tint() {}, send() {} }; };
  const group = new THREE.Group(), p = plates.mind({ THREE }, group, make()), m4 = new THREE.Matrix4(), pegs = group.children.filter(c => c.isInstancedMesh && c.count === 100).find(c => c.geometry.type === 'LatheGeometry');
  const sunk = again => { for (let k = 0; k < 240; k++) p.update(k / 30, { set: { again, answers: 1 }, dt: 1 / 30, real: 1 / 30, still: false }); const y = Array.from({ length: 100 }, (_, i) => { pegs.getMatrixAt(i, m4); return m4.elements[13]; }), top = Math.max(...y, high ??= Math.max(...y)); return y.flatMap((v, i) => (v < top - 1 ? [i] : [])); }; let high;
  const all = [1, 2, 3, 6].map(sunk); assert.deepEqual(all.map(l => l.length), [1, 2, 3, 6].map(again => Math.round(rightAt(again)))); all.reduce((a, c) => { assert.ok(a.every(i => c.includes(i))); return c; });
  for (const [layer, build] of Object.entries(plates)) { const q = build({ THREE }, new THREE.Group(), make()); for (const still of [false, true]) for (const answers of [1, 95]) for (const again of [1, 3]) q.update(3.3, { set: { again, answers }, dt: 0.05, real: 0.05, still }); for (const s of q.spots) { assert.ok((s.boxes ?? s.balls).flat().every(Number.isFinite), `${layer}.${s.id}`); if (s.name) assert.ok(ENGLISH.analog.labels[layer][s.name], `${layer}.${s.name}`); } assert.ok(q.door.wide > 3); }
});
