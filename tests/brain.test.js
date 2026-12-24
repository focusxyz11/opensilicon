/* The brain beside today's machine (brain/): eight plates in the lab's own form, a word for every part, a source for every
   number, and one law for what moving costs in both. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { createBoxes } from '../kit/boxes.js';
import { createStack, TODAY, COUNT } from '../places/stack/index.js';
import { upper } from '../places/brain/upper.js';
import { lower } from '../places/brain/lower.js';
import { nearer } from '../places/brain/near.js';
import { LAYERS } from '../lab/atlas.js';
import { MACHINES } from '../lab/machines.js';
import { BRAIN, brainFact } from '../engines/data/brain.js';
import { runEngine, checkEngine } from '../engines/contract.js';
import moving, { PUSH } from '../engines/moving.js';
import borrow, { JOINED, LOWEST, lowestFor } from '../engines/borrow.js';
import { V_TOP } from '../engines/clock.js';
import { waitAt } from '../lab/numbers.js';
import { joined, ROW } from '../places/brain/joined.js';
import W from '../words/en/brain.js';

const read = f => readFileSync(new URL(f, import.meta.url), 'utf8'), data = Object.fromEntries(['person', 'cut', 'gate'].map(f => [f, JSON.parse(read(`../places/brain/data/${f}.json`))]));
const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, kit = createBoxes(stage), brain = createStack(stage, kit, [...upper(data), ...lower(data)]), plates = brain.sets[0], step = { dt: 0.016, still: false, busy: 0.1, made: 0.1, far: 1 };

test('the brain has the lab\'s own eight layers: each a plate with named parts and one door to the next', () => {
  assert.equal(brain.sets.length, 1); assert.equal(plates.length, COUNT);
  plates.forEach((p, i) => {
    const id = LAYERS[i].id, doors = p.spots.filter(s => s.door), last = i === COUNT - 1;
    assert.equal(doors.length, last ? 0 : 1, `${id}: one way down`);
    if (!last) { const { at, scale } = brain.doorOf(i); assert.ok(scale > 0.02 && scale < 0.6 && Math.abs(at[0]) < 50 && Math.abs(at[2]) < 22, `${id}: its door lies on the plate`); assert.ok(W.layers[id].next && W.layers[id].down.length < 44, id); }
    for (const s of p.spots) { assert.ok((s.boxes ?? s.balls).length && s.at.every(Number.isFinite), `${id}.${s.id} lies nowhere`); if (!s.door) { const q = W.parts[id][s.id]; assert.ok(q?.name && q.line && q.story, `${id}.${s.id} says nothing`); assert.ok(q.story.split(/\s+/).length <= 50, `${id}.${s.id} is long`); } if (s.name) assert.ok(W.labels[s.name], `${id}: ${s.name} has no name`); }
    assert.deepEqual(Object.keys(W.parts[id]).filter(k => k !== 'joined').sort(), p.spots.filter(s => !s.door).map(s => s.id).sort(), `${id}: a story of a thing that is not there`);
    p.update(1, step); p.update(2, { ...step, far: 0 });
  });
});

test('it is not in the race, and it changes no machine', () => {
  assert.ok(!MACHINES.some(m => m.id === 'brain'));
  assert.equal(TODAY.length, COUNT);
});

test('moving costs far more than calculating in both, and only the brain gets rid of it when the way is gone', () => {
  assert.deepEqual(checkEngine(moving, 'moving'), []);
  const at = far => runEngine(moving, { far }).values, now = at(1), none = at(0);
  assert.ok(Math.abs(now.brain - 35) < 1, `as Levy and Calvert say: ${now.brain}`);
  assert.ok(now.machine > 100 && now.machine < 140, `${now.machine}`);
  assert.ok(none.brain < 2 && none.machine > 40, 'the memory itself takes what is left');
  for (const k of ['brain', 'machine']) assert.ok(at(0.5)[k] < now[k] && at(0.5)[k] > none[k]);
  assert.ok(PUSH > 26 && PUSH < 27.5, 'a transistor at its best, as warm as a body');
});

test('a borrowed gate is judged by the law of the race: a word gets cheaper, never sooner, and unlike switches end it', () => {
  assert.deepEqual(checkEngine(borrow, 'borrow'), []);
  const at = (supply, n = JOINED) => runEngine(borrow, { supply, joined: n }), today = waitAt(1), as = at(V_TOP).values;
  assert.ok(Math.abs(as.energy - today.energy) < 1e-9 && as.words === today.words, 'at today\'s voltage nothing is won');
  /* with one charge alone it is today's own switch, at any voltage it can bear */
  for (const v of [1, 0.9, 0.8, 0.7]) { const a = at(v, 1).values, b = waitAt(1, 0, { supply: v }); assert.ok(Math.abs(a.energy - b.energy) < 1e-9 && Math.abs(a.words - b.words) < 1e-9, `${v} V`); }
  const low = lowestFor(JOINED), own = lowestFor(1), r = at(low);
  assert.ok(low > LOWEST && low < 0.25 && own > 0.6, `${low} against ${own}`);
  assert.ok(r.values.energy < 0.7 * today.energy && r.values.energy > 0.6 * today.energy && r.values.words <= today.words && r.limit === 'road', 'the memory and being on are what is left');
  assert.equal(at(low - 0.05).limit, 'dies');
  /* each charge more helps less, for the difference between two switches stays */
  const v = [1, 2, 4, JOINED].map(n => lowestFor(n)); assert.ok(v[0] - v[1] > v[1] - v[2] && v[1] - v[2] > v[2] - v[3] && v[3] > v[0] / JOINED, v.join(' '));
  assert.equal(ROW, Math.round(JOINED));
  assert.ok(runEngine(moving, { cheap: 0.1 }).values.machine > runEngine(moving, {}).values.machine, 'what is left is moving');
});

test('the borrowed charges lie in today\'s Switch only when they were taken, and have their words', () => {
  const p = createStack(stage, kit, TODAY.map((q, i) => (i === 6 ? joined(q) : q))).sets[0][6], has = () => p.spots.some(s => s.id === 'joined');
  p.update(1, { ...step, fit: 0 }); assert.ok(!has()); p.update(1.1, { ...step, fit: 1 }); assert.ok(has()); p.update(1.2, { ...step, fit: 0 }); assert.ok(!has());
  assert.ok(W.parts.switch.joined.story && W.labels.joined);
});

test('a shorter way moves today\'s memory to its chip, and its name goes with it', () => {
  const near = createStack(stage, kit, TODAY.map((p, i) => (i === 2 ? nearer(p) : p))).sets[0][2], memory = () => near.spots.find(s => s.id === 'memory'), from = memory().at[0];
  for (let k = 0; k < 200; k++) near.update(k / 60, { ...step, far: 0, road: 1 });
  assert.ok(Math.abs(memory().at[0]) < Math.abs(from) - 8);
});

test('every word is whole, no number is typed into one, and every fact has a source', () => {
  const app = read('../brain/app.js'), known = new Set([...app.matchAll(/(\w+)(?=: |,| \}|\})/g)].map(m => m[1]));
  const walk = (o, at = '') => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'object') { walk(v, `${at}${k}.`); continue; } assert.doesNotMatch(v.replace('for 1 on', ''), /\d/, `${at}${k} types a number`); for (const [, b] of v.matchAll(/\{(\w+)\}/g)) assert.ok(known.has(b), `${at}${k}: {${b}}`); } };
  walk(W);
  assert.deepEqual(Object.keys(W.layers), ['whole', ...LAYERS.map(l => l.id)]);
  for (const [id, l] of Object.entries(W.layers)) { assert.ok(l.keeps && l.guess, `${id}: what is real and what is guessed`); assert.ok(l.lead.split(/\s+/).length <= 22, `${id}: its line is long`); }
  for (const f of BRAIN) { assert.match(f.url, /^https:/); assert.ok(f.source && f.verified && f.kind && app.includes(`'${f.id}'`), `${f.id} is not used`); }
  assert.match(brainFact('body-from-scans').detail, /CC Attribution 4\.0/); for (const d of ['person', 'cut']) assert.match(data[d].credit, /BodyParts3D.*CC Attribution 4\.0/);
});

test('the page itself can be read by the browser', () => { const r = spawnSync(process.execPath, ['--check', fileURLToPath(new URL('../brain/app.js', import.meta.url))], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); });
