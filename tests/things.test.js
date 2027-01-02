/* The things: whatever has a name in a picture can be looked at closely, so each has its words, a place where it lies that
   can be found without a pointer, and leads only to things that are there. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ADDRESSES, MADE, MACHINES, LAYERS, QUESTIONS, PLACES, find, has } from '../lab/atlas.js';
import { THINGS, LINKS, thingsAt, splitThing, linkKey, linksOf, alsoAt } from '../lab/things.js';
import { byKey, byName } from '../kit/things.js';
import { ENGLISH, part } from '../words/index.js';
import { valuesAt } from '../lab/numbers.js';
import { SLIDERS } from '../lab/sliders.js';
import { weightsAt } from '../kit/levels.js';
import { styleAt } from '../kit/styles.js';
import { createBoxes } from '../kit/boxes.js';
import { createStack } from '../places/stack/index.js';
import { createGate } from '../places/gate/index.js';
import { createSwitch } from '../places/switch/index.js';
import { createAtom } from '../places/atom/index.js';
import { createAdder } from '../places/blocks/adder.js';
import { createChip } from '../places/chip/index.js';
import { spanAt } from '../places/chip/size.js';
import { OWN } from '../places/own.js';
import { waitAt } from '../lab/numbers.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';

const ALL = [...ADDRESSES, ...MADE], V = valuesAt({ supply: 0.8, alive: 200, heat: 44, passes: true, reads: '0', least: 0.6, most: 0.67 });
const FILL = { ...V, supply: '1.20 V', n: 1, of: 2, volts: '1.10 V', need: '40%', width: '9 nm', pitch: 9, start: '1.80 V' };
const LOWEST = Array(240).fill(0.7), CAMERA = new THREE.PerspectiveCamera();

/* a page that can draw a soft glow and a word, which is all that a place asks of it */
const paint = { createRadialGradient: () => ({ addColorStop() {} }), measureText: () => ({ width: 20 }), fillRect() {}, fillText() {}, strokeText() {} };
globalThis.document ??= { createElement: () => ({ getContext: () => paint }) };
const { createMarks } = await import('../kit/marks.js');
const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(26), seen: () => ({ span: 1e6, aside: [0, 0] }) }, kit = createBoxes(stage), marks = createMarks(stage);
const stack = createStack(stage, kit), gate = createGate(stage, kit, marks), place = createSwitch(stage, kit), atom = createAtom(stage, kit), adder = createAdder(stage, kit), chip = createChip(stage, kit), own = OWN.map(create => create(stage, kit));

/* a picture as it stands at an address: what lies in it, and the names on it */
function pictureAt(a) {
  const { zoom, level } = a.at, weights = weightsAt(level), style = styleAt(weights);
  if (a.address === 'mind/stack') stack.plate(0).update(0, { need: { id: 'farm' } });   // somebody stands there
  if (a.level === 'stack') return { spots: stack.sets[MACHINES.findIndex(m => m.id === a.machine)][LAYERS.findIndex(l => l.id === a.place)].spots };
  if (a.place === 'gate') { gate.update({ level, style, on: [1, 0], want: [1, 0], push: 1, supply: 0.8, dt: 0.02, camera: CAMERA, shown: 1, lift: 0, height: 100 }); return { spots: gate.spots(level), labels: gate.labels(weights) }; }
  if (a.place === 'switch' && !a.at.made) { place.update({ level, weights, style, hill: 3, on: 0.5, flow: 0.5, heat: 0.5, dt: 0.02, camera: CAMERA, near: 1 }); return { spots: place.spots(level), labels: place.labels(weights) }; }
  if (a.address === 'atom/real') return { spots: atom.spots(), labels: atom.labels() };
  if (a.place === 'blocks' && a.level === 'larger') { adder.show(1023, 1, 9); adder.update({ made: a.at.made, level, pace: 1, dt: 0.02, still: false, held: true, wide: 900, deep: 1.2, heat: 0 }); if (a.machine !== 'analog') return { spots: adder.spots(), labels: adder.labels() }; }   // that one stands by itself (places/meet)
  if (a.address === 'blocks/idea') adder.update({ level, pace: 1, dt: 0.02, still: false, held: true, wide: 900, deep: 1.2, heat: 0 });
  const mine = own.find(p => p.holds(zoom, level, a.at.made));
  if (mine) { mine.update({ zoom, level, made: a.at.made, weights, style, heat: 0, dt: 0.02, still: true, held: false, into: 1, away: 0, small: false, size: [1440, 900], unit: 800, room: [255, 172, 1270, 590], set: { daring: 1, answers: 1 }, values: V, wait: waitAt(1) }); return { spots: mine.spots(V), labels: mine.labels() }; }
  const span = spanAt(zoom), fates = new Uint8Array(240);
  chip.update({ span, height: span, style, pixels: 900, power: 1, fates, dt: 0.02, still: true, ours: 7, job: V.job });
  return { spots: chip.spots(span, { ...FILL, lowest: LOWEST }), labels: chip.labels(span) };
}

test('at every address but the whole there are things, and each has its words and lies somewhere', () => {
  for (const k of Object.keys(THINGS)) assert.ok(has(k), `${k} is no address`);
  for (const a of ALL) {
    const ids = thingsAt(a.address);
    if (a.place === 'whole') { assert.deepEqual(ids, []); continue; }
    assert.ok(ids.length, `${a.address} has no things`);
    const { spots } = pictureAt(a);
    assert.deepEqual([...new Set(ids)].sort(), spots.map(s => s.id).sort(), `${a.address}: its things and what lies there`);
    for (const id of ids) {
      const s = byKey(spots, id), said = part(a.place, id, { ...FILL, ...s.fill }, a.machine), at = `${a.address}.${id}`;
      assert.ok(said.name && said.line && !/[{}]|undefined|NaN/.test(said.name + said.line), `${at} says "${said.name}: ${said.line}"`);
      assert.ok(s.balls?.length || s.boxes?.length || s.r > 0, `${at} lies nowhere`);
      if (a.level === 'stack') continue;
      assert.ok(s.at.length === 3 && s.at.every(Number.isFinite), `${at} has no middle`);
      assert.ok((s.boxes?.length ?? 0) <= 40, `${at}: ${s.boxes?.length} boxes`);
      for (const b of s.boxes ?? []) assert.ok(b.length === 6 && b.every(Number.isFinite) && b[0] < b[1] && b[2] < b[3] && b[4] < b[5], `${at}: a box with no size: ${b}`);
    }
  }
});

test('a name on the picture belongs to one thing, and lies by it', () => {
  for (const a of ALL.filter(a => a.level !== 'stack')) {
    const { spots, labels } = pictureAt(a), names = labels.filter(l => (l.w ?? 1) > 0.02);
    for (const l of names) assert.equal(spots.filter(s => byName([s], l.id)).length, 1, `${a.address}: the name ${l.id} belongs to one thing`);
    /* not so for the two numbers: a name stands at the end of its row, and a thing is one digit of it */
    for (const l of names) { const s = byName(spots, l.id), ends = [0, 1, 2].map(k => (s.boxes ? [Math.min(...s.boxes.map(b => b[k * 2])), Math.max(...s.boxes.map(b => b[k * 2 + 1]))] : [s.at[k] - s.r, s.at[k] + s.r])), size = Math.hypot(...ends.map(([p, q]) => q - p)); assert.ok(s.id === 'digit' || Math.hypot(...ends.map(([p, q], k) => Math.max(0, p - l.at[k], l.at[k] - q))) < size / 2, `${a.address}: the name ${l.id} stands far from ${s.id}`); }
  }
});

test('what a thing leads to is there', () => {
  const keys = new Set(ALL.flatMap(a => thingsAt(a.address).map(id => linkKey(a.address, id))));
  for (const [k, l] of Object.entries(LINKS)) {
    assert.ok(keys.has(k), `${k} is no thing`);
    for (const to of l.also ?? []) { const { address, id } = splitThing(to); assert.ok(has(address) && thingsAt(address).includes(id), `${k} leads to ${to}, which is not there`); }
    if (l.tries) assert.ok(SLIDERS.some(s => s.id === l.tries && s.at.length), k);
    if (l.asks) assert.ok(QUESTIONS.some(q => q.id === l.asks), k);
  }
  for (const a of ALL) for (const id of thingsAt(a.address)) {
    assert.ok(!alsoAt(a.address, id).includes(`${a.address}.${id}`), `${a.address}.${id} leads to itself`);
    for (const to of alsoAt(a.address, id)) { const s = splitThing(to); assert.ok(find(s.address) && thingsAt(s.address).includes(s.id), `${a.address}.${id}: ${to}`); }
  }
});

test('on the plate of the Chip a click on an adder is the adder\'s, whatever number runs over it; elsewhere a number can be caught', () => {
  const spots = stack.sets[0][LAYERS.findIndex(l => l.id === 'chip')].spots, coming = spots.find(s => s.id === 'coming'), down = [0, -1, 0];
  stack.sets[0][LAYERS.findIndex(l => l.id === 'chip')].update(3, { busy: 0.01, still: true });
  const inside = (b, [x, , z]) => x > b[0] && x < b[1] && z > b[4] && z < b[5], adders = spots.find(s => s.id === 'logic').boxes, met = q => coming.hit([q[0], 50, q[2]], down) < Infinity, over = coming.balls.filter(q => adders.some(b => inside(b, q))), beside = coming.balls.filter(q => !over.includes(q));
  assert.ok(over.length && beside.length); assert.ok(!over.some(met)); assert.ok(beside.every(met));
});
