/* A net that teaches itself, as a machine: what a hand teaches it holds, what is held too long is lost, it stands in no race, and four of its layers are empty. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { MACHINES, belowOf } from '../machines/index.js';
import { LAYERS, find } from '../lab/atlas.js';
import { waitAt } from '../lab/numbers.js';
import { ALL, SLOWER, createLesson, keepsAt, readsAt } from '../lab/lessons.js';
import { KEEPS, OFTEN } from '../engines/taught.js';
import { PULL, changes, sliderAt } from '../lab/sliders.js';
import { ENGLISH } from '../words/index.js';

const M = MACHINES.findIndex(m => m.id === 'taught'), m = MACHINES[M];
/* so many s of its own time, a frame at a time */
const teach = (l, set, seconds) => { for (let s = 0; s < seconds * SLOWER; s += 1 / 60) l.step('test', 1 / 60, set); return l.right(); };

test('taught by hand: two short lessons and it knows all or nearly all, one that is too long and it has lost some', () => {
  const l = createLesson(); assert.equal(l.right(), 0, 'nobody has taught it: it says nothing');
  const one = teach(l, { lesson: -1, lamps: -1 }, 0.4); assert.equal(one, 4, 'now it calls everything left');
  const two = teach(l, { lesson: 1, lamps: 1 }, 0.4); assert.ok(two >= 7, `${two}`);
  const still = teach(l, { lamps: 1 }, 3); assert.equal(still, two, 'let go, and it stays');
  assert.ok(teach(l, { lesson: 1, lamps: 1 }, 3) < two, 'held too long, and the others slip'); l.anew(); assert.equal(l.right(), 0);
  assert.ok(teach(l, { lesson: 1, lamps: -1 }, 0.4) < 4, 'it believes what is wrong as well'); assert.ok(l.asks.sure < 0);
  const [a, b] = readsAt(-1), [c, d] = readsAt(1); assert.ok(a > b && c < d); assert.equal(ALL.length, 8);
});

test('several plates that show it do not teach it twice', () => {
  const l = createLesson(), k = createLesson(); for (let i = 0; i < 30; i++) { l.step('a', 1 / 60, { lesson: -1 }); l.step('b', 1 / 60, { lesson: -1 }); k.step('a', 1 / 60, { lesson: -1 }); } assert.deepEqual([...l.net.open], [...k.net.open]);
});

test('shown both by turns: slowly it loses the one, quickly it keeps both, and what then holds it up is how little it can do', () => {
  assert.deepEqual(OFTEN.slice(1).map(t => keepsAt(t) === 8), OFTEN.slice(1).map(t => t >= KEEPS));
  for (const turn of OFTEN) assert.equal(waitAt(1, M, { turn }).limit, turn >= KEEPS ? 'small' : 'wanders'); assert.ok(teach(createLesson(), { turn: 10 }, 3) === 8);
  assert.deepEqual(changes('taught'), { turn: 'blocks' }); assert.equal(sliderAt('blocks/stack~taught'), 'turn'); assert.ok(!('lesson' in changes('taught')) && PULL.lesson.springs, 'the needle goes back to what the net says');
});

test('it writes no word, and four layers are gone; from each the way leads on', () => {
  for (const n of [1, 95]) assert.ok(waitAt(n, M).none); assert.deepEqual(LAYERS.filter(p => m.layers[p.id].is === 'gone').map(p => p.id), ['machine', 'package', 'chip', 'gate']);
  assert.equal(belowOf(m, 'mind'), 'blocks'); assert.equal(belowOf(m, 'blocks'), 'switch'); let at = 'mind'; for (const p of LAYERS.slice(1, 5)) { assert.ok(find(`${at}/stack~taught`).leads.includes(`${p.id}/stack~taught`), `${at} to ${p.id}`); at = p.id; }
});

test('its plates: every part has its words, the needle can be held on all its way, and a lesson at the Block is seen at the Switch', async () => {
  const { default: plates } = await import('../places/stack/taught.js'), THREE = await import('../kit/vendor/three.min.js'), { lesson } = await import('../lab/lessons.js');
  const make = () => { const boxes = []; return { add: (tone, ...x) => boxes.push(x) - 1, box: i => boxes[i], done() {}, set(i, x) { boxes[i] = x; }, tint() {}, send() {} }; }, built = Object.fromEntries(Object.entries(plates).map(([k, f]) => [k, f({ THREE }, new THREE.Group(), make())]));
  for (const [layer, p] of Object.entries(built)) {
    for (const still of [false, true]) for (const set of [{}, { lesson: 1 }, { turn: 10 }, { turn: 0.7 }]) for (let i = 0; i < 5; i++) p.update(i / 60, { set, dt: 1 / 60, real: 1 / 60, still });
    for (const s of p.spots) { assert.ok(s.boxes.flat().every(Number.isFinite), `${layer}.${s.id}`); assert.ok(ENGLISH.taught.parts[layer][s.id].line); if (s.name) assert.ok(ENGLISH.taught.labels[layer][s.name], `${layer}.${s.name}`); } assert.ok(p.door.wide > 3);
  }
  const { blocks, switch: sw } = built; for (const v of [-1, 0, 1]) for (const g of [blocks.grip, blocks.also]) if (g) assert.ok(g.on(v).every(Number.isFinite)); assert.ok(blocks.grip.on(-1)[0] < blocks.grip.on(1)[0], 'left is left');
  const pause = () => { const e = performance.now() + 130; while (performance.now() < e); };   // another plate has it only once the last has let go
  lesson.anew(); const hold = (set, s) => { pause(); for (let i = 0; i < s * 60; i++) blocks.update(i / 60, { set, dt: 1 / 60, real: 1 / 60, still: true }); }, opens = () => { pause(); sw.update(0, { set: {}, real: 1 / 60, still: true }); return sw.open(); };
  hold({ lesson: -1, lamps: -1 }, 1.2); const a = opens(); hold({ lesson: 1, lamps: 1 }, 6); assert.ok(blocks.says() < -0.3, 'it says right'); assert.ok(Math.abs(opens() - a) > 0.1); lesson.anew();
});
