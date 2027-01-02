/* A net that teaches itself, as a machine: what a hand teaches it holds, what is held too long is lost, it stands in no race, and four of its layers are empty. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { MACHINES, belowOf } from '../machines/index.js';
import { LAYERS, find } from '../lab/atlas.js';
import { waitAt } from '../lab/numbers.js';
import { ALL, SLOWER, createLesson, keepsAt, readsAt, slowerAt } from '../lab/lessons.js';
import { KEEPS, LEAST, MOST, OFTEN, PIECES, knows } from '../engines/taught.js';
import { SHOWS } from '../places/plates/taught-net.js';
import { PULL, changes, sliderAt } from '../lab/sliders.js';
import { ENGLISH } from '../words/index.js';

const M = MACHINES.findIndex(m => m.id === 'taught'), m = MACHINES[M];
/* so many s of its own time, a frame at a time */
const teach = (l, set, seconds) => { for (let s = 0; s < seconds * slowerAt(set.turn ?? 0); s += 1 / 60) l.step('test', 1 / 60, set); return l.right(); };

test('taught by hand: two short lessons and it knows nearly all, one that is too long and it has lost all of the other kind; and who goes to and fro quickly keeps all eight', () => {
  const left = { lesson: -1 }, right = { lesson: 1 }, l = createLesson(); assert.equal(l.right(), 0, 'nobody has taught it: it says nothing');
  assert.equal(teach(l, left, 0.3), 4, 'now it calls everything left'); assert.equal(l.lost(), 0, 'what it never knew it has not forgotten'); assert.ok(l.shows === 1 && l.lamps === -1 && l.asks.sure > 0);
  const two = teach(l, right, 0.3); assert.ok(two >= 7, `${two}`); assert.equal(teach(l, {}, 3), two, 'let go, and it stays'); assert.equal(l.shows, 0);
  assert.equal(teach(l, right, 1.4), 4, 'held too long, and it loses the other four'); assert.equal(l.lost(), 4); l.anew(); assert.ok(l.right() === 0 && l.lost() === 0 && !l.taught);
  for (const first of [left, right]) { l.anew(); let best = 0; for (let i = 0; i < 10; i++) best = Math.max(best, teach(l, i % 2 ? (first === left ? right : left) : first, 0.15)); assert.equal(best, 8, 'half a second for each, as one sees it'); }
  const [a, b] = readsAt(-1), [c, d] = readsAt(1); assert.ok(a > b && c < d && Math.abs(readsAt(0)[0] - readsAt(0)[1]) < 1e-9); assert.equal(ALL.length, 8);
});

test('a hand holds one piece open or shut: what the net says changes, and where it is taught meanwhile that piece stays in the hand', () => {
  const l = createLesson(), piece = 21; teach(l, { turn: 10 }, 1.5); assert.equal(l.right(), 8); l.pin = [piece, LEAST]; teach(l, {}, 0.1); assert.ok(l.right() < 8 && l.net.open[piece] === LEAST); teach(l, { turn: 10 }, 0.5); assert.equal(l.net.open[piece], LEAST);
  l.pin = null; teach(l, { turn: 10 }, 2); assert.equal(l.right(), 8, 'let go of, it learns again'); assert.ok(l.net.open[piece] > LEAST);
});

test('of a hand on one piece it is said what that costs, and, once the net is taught on, whether it found another way', () => {
  const both = { turn: 10 }, l = createLesson(), after = (set, s) => { teach(l, set, s); return l.came(); }, W = ENGLISH.taught.says.switch.pulled; teach(l, both, 1); assert.equal(l.came(), null, 'no hand, nothing said');
  l.pin = [SHOWS, 2.5]; assert.deepEqual(after(both, 0.02), { id: 'holds', n: 8 - l.right() }); assert.ok(l.came().n > 0);
  assert.equal(after(both, 0.5).id, 'found'); l.pin = [SHOWS, LEAST]; assert.equal(after(both, 0.02).id, 'holds', 'pulled further, it is asked anew'); l.pin = null; l.anew();
  teach(l, both, 1); l.pin = [SHOWS, LEAST]; const seen = new Set(); for (let i = 0; i < 24; i++) { const c = after(both, 0.1), ends = l.right(); seen.add(c.id); if (c.id === 'found') assert.ok(c.n === 8); if (['yet', 'slips'].includes(c.id)) assert.ok(c.n < 8 && ends >= c.n); } assert.ok(seen.has('yet') && seen.has('slips'), 'emptied, it does not find one that lasts'); const was = l.came(); l.pin = null; assert.deepEqual(after(both, 0.3), was, 'let go, and it stays said');
  assert.equal(after({ turn: 20 }, 0.1), null, 'until it is taught otherwise');
  /* emptied while nobody teaches, let go, and taught on: the net fills it again */
  l.anew(); teach(l, both, 1); after({}, 0.01); l.pin = [SHOWS, LEAST]; assert.deepEqual(after({}, 0.01), { id: 'costs', n: 2 }); l.pin = null; assert.equal(after({}, 0.1).id, 'costs'); assert.equal(after(both, 0.05).id, 'goesOn'); const back = after(both, 1); assert.ok(back.id === 'back' && back.n === 8 && back.p > 80);
  l.pin = [SHOWS, MOST]; assert.deepEqual(after({}, 0.01), { id: 'none', n: 0 }); l.pin = [SHOWS, LEAST]; assert.equal(after({ turn: 1.5 }, 0.1).id, 'slow', 'shown them slowly, it forgets by itself'); assert.ok(Object.values(W).every(s => s.split(' ').length < 15));
});

test('the piece that the Switch opens is the only one whose emptying always costs two answers or more, once the net knows all eight', () => {
  const costs = PIECES.map(() => []); for (const turn of [10, 20]) { const l = createLesson(); for (let k = 0; k < 40; k++) { teach(l, { turn }, k ? 0.06 : 0.5); if (l.right() === 8) PIECES.forEach((_, i) => costs[i].push(l.right() - knows({ ...l.net, open: l.net.open.map((v, j) => (j === i ? LEAST : v)) }).right)); } }
  assert.deepEqual(costs.flatMap((c, i) => (Math.min(...c) >= 2 ? [i] : [])), [SHOWS]);
});

test('several plates that show it do not teach it twice', () => {
  const l = createLesson(), k = createLesson(); for (let i = 0; i < 30; i++) { l.step('a', 1 / 60, { lesson: -1 }); l.step('b', 1 / 60, { lesson: -1 }); k.step('a', 1 / 60, { lesson: -1 }); } assert.deepEqual([...l.net.open], [...k.net.open]);
});

test('shown both by turns: slowly it loses the one, quickly it keeps both, and what then holds it up is how little it can do', () => {
  assert.deepEqual(OFTEN.slice(1).map(t => keepsAt(t) === 8), OFTEN.slice(1).map(t => t >= KEEPS));
  for (const turn of OFTEN.slice(1)) assert.ok(slowerAt(turn) / turn >= 1 && slowerAt(turn) >= SLOWER, 'no turn is shorter than a second to see, so nothing flickers'); for (const turn of OFTEN) assert.equal(waitAt(1, M, { turn }).limit, turn >= KEEPS ? 'small' : 'wanders'); assert.ok(teach(createLesson(), { turn: 10 }, 3) === 8);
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
  const { blocks, switch: sw } = built; const { mind } = built; lesson.turn = 0; lesson.taught = true; for (const v of [-1, 0, 1]) for (const g of [blocks.grip, mind.grip]) assert.ok(g.on(v).every(Number.isFinite)); assert.ok(sw.grip.on(LEAST)[1] < sw.grip.on(MOST)[1], 'more charge stands higher'); assert.ok(mind.grip.on(-1)[0] < mind.grip.on(1)[0]); assert.ok(blocks.grip.on(-1)[0] < blocks.grip.on(1)[0], 'left is left');
  const pause = () => { const e = performance.now() + 130; while (performance.now() < e); };   // another plate has it only once the last has let go
  lesson.anew(); const hold = (set, s) => { pause(); for (let i = 0; i < s * 60; i++) blocks.update(i / 60, { set, dt: 1 / 60, real: 1 / 60, still: true }); }, opens = () => { pause(); sw.update(0, { set: {}, real: 1 / 60, still: true }); return sw.open(); };
  hold({ lesson: -1 }, 1.2); const a = opens(); hold({ lesson: 1 }, 6); assert.ok(blocks.says() < -0.3, 'it says right'); assert.ok(Math.abs(opens() - a) > 0.1);
  hold({ turn: 10 }, 0.1); assert.ok(blocks.grip === null && mind.grip === null, 'shown by turns, there is nothing for a hand to hold'); pause(); sw.grip.hold(LEAST); sw.update(0, { set: {}, real: 1 / 60, still: true }); assert.ok(sw.open() < 0.01, 'its charge is in the hand'); sw.grip.hold(null); assert.equal(lesson.pin, null); lesson.anew();
});
