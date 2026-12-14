/* The stage's pure parts and the place contract: the camera never jumps, the address always says where you are,
   and every place keeps to the contract (kit/place.js). */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { poseAt, frameAt, distanceFor, scaleBar, mapFrame, mapPose } from '../kit/camera.js';
import { parseAddress, addressOf } from '../kit/address.js';
import { checkPlace } from '../kit/place.js';
import { judge } from '../engines/contract.js';
import { KIND } from '../kit/frame.js';
import { LEVEL_IDS, weightsAt } from '../kit/levels.js';
import { PLACES } from '../places/index.js';
import { QUESTIONS } from '../kit/questions.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const VIEW = {
  whole: 200, detail: 10, center: [0, 20, 0], focus: [0, 5, 0], tilt: 0.4, turn: -0.4,
  frames: { real: { span: 200, center: [0, 20, 0] }, idea: { span: 50, center: [0, 10, 0], tilt: 0.2 } }
};
const gap = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

test('the camera moves smoothly: small turns of a dial make small moves', () => {
  for (const dial of ['zoom', 'across']) {
    let last = poseAt(VIEW, { [dial]: 0 }).position;
    for (let k = 1; k <= 100; k++) {
      const now = poseAt(VIEW, { [dial]: k / 100 }).position;
      assert.ok(gap(now, last) < 0.05 * distanceFor(VIEW.whole), `${dial} jumps at ${k / 100}`);
      last = now;
    }
  }
  let last = poseAt(VIEW, { weights: weightsAt(0) }).position;
  for (let k = 1; k <= 300; k++) {
    const now = poseAt(VIEW, { weights: weightsAt(k / 100) }).position;
    assert.ok(gap(now, last) < 0.05 * distanceFor(VIEW.whole), `the level dial jumps the camera at ${k / 100}`);
    last = now;
  }
});

test('zoom runs from the whole to the detail; each level frames the place its own way', () => {
  assert.equal(poseAt(VIEW, { zoom: 0 }).span, 200);
  assert.ok(Math.abs(poseAt(VIEW, { zoom: 1 }).span - 10) < 1e-9);
  assert.deepEqual(poseAt(VIEW, { zoom: 1 }).target, VIEW.focus);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  assert.ok(near(frameAt(VIEW, weightsAt(0)).span, 200));
  assert.ok(Math.abs(frameAt(VIEW, weightsAt(3)).span - 50) < 1e-9, 'Idea frames at its own span');
  assert.equal(frameAt(VIEW, weightsAt(3)).tilt, 0.2);
  const mid = frameAt(VIEW, { real: 0.5, idea: 0.5 }).span;
  assert.ok(Math.abs(mid - 100) < 1e-9, 'spans blend on a log scale, as a dive does');
  assert.ok(near(frameAt(VIEW, { cutaway: 1 }).span, 200), 'a level with no frame of its own uses the view');
  assert.ok(distanceFor(10, 0.5) > distanceFor(10, 1.6), 'a narrow picture stands farther back');
});

test('the address always says where you are, and anything unknown opens the start', () => {
  assert.deepEqual(parseAddress('#/switch/idea', ['switch'], LEVEL_IDS), { place: 'switch', level: 3 });
  assert.deepEqual(parseAddress('', ['switch'], LEVEL_IDS), { place: 'switch', level: 0 });
  assert.deepEqual(parseAddress('#/nowhere/nothing', ['switch'], LEVEL_IDS), { place: 'switch', level: 0 });
  assert.equal(addressOf('switch', 'cutaway'), '#/switch/cutaway');
  for (const id of LEVEL_IDS) assert.equal(LEVEL_IDS[parseAddress(addressOf('switch', id), ['switch'], LEVEL_IDS).level], id);
});

test('every place is listed, has its folder, and keeps the contract', async () => {
  const folders = readdirSync(join(root, 'places'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
  assert.deepEqual([...folders].sort(), [...PLACES].sort(), 'places/index.js lists exactly the folders in places/');
  for (const id of PLACES) {
    const place = (await import(`../places/${id}/index.js`)).default;
    const engines = {};
    for (const e of place.engines ?? []) if (existsSync(join(root, 'engines', `${e}.js`))) engines[e] = (await import(`../engines/${e}.js`)).default;
    assert.deepEqual(checkPlace(place, id, engines), [], `${id} breaks the place contract`);
  }
});

test('a place draws its object and nothing else: no renderer, no camera, no page of its own', () => {
  for (const id of PLACES) {
    const dir = join(root, 'places', id);
    for (const f of readdirSync(dir).filter(f => f.endsWith('.js'))) {
      const src = readFileSync(join(dir, f), 'utf8');
      const where = `places/${id}/${f}`;
      assert.doesNotMatch(src, /from\s+['"][^'"]*(three|kit\/world|kit\/camera)[^'"]*['"]/, `${where} imports what only the stage may use; it gets THREE through ctx`);
      assert.doesNotMatch(src, /\bdocument\.|\bwindow\.|WebGLRenderer|PerspectiveCamera/, `${where} reaches past its object: the frame and the stage own the page`);
      assert.doesNotMatch(src, /frame\.question\(/, `${where} words its own question: name one of kit/questions.js instead`);
      assert.doesNotMatch(src, /frame\.(control|breakIt|challenge)\(/, `${where} draws its own control or challenge: declare them, the stage runs them`);
    }
  }
});

test('the checker catches a broken place', () => {
  const ok = { id: 'x', name: 'X', question: 'perfect', engines: [], view: { whole: 2, detail: 1, center: [0, 0, 0] }, build() {} };
  assert.deepEqual(checkPlace(ok, 'x'), []);
  assert.ok(checkPlace({ ...ok, view: { ...ok.view, whole: 1, detail: 2 } }, 'x').length);
  assert.ok(checkPlace({ ...ok, engines: ['nope'] }, 'x').length);
  assert.ok(checkPlace({ ...ok, view: { ...ok.view, frames: { principle: { span: 1 } } } }, 'x').length);
  assert.ok(checkPlace({ ...ok, question: 'Fight physics or use it?' }, 'x').length, 'a question in its own words');
});

test('a place never declares its own reading of the levels contract: it is the kit\'s', () => {
  const ok = { id: 'x', name: 'X', question: 'perfect', engines: [], view: { whole: 2, detail: 1, center: [0, 0, 0] }, build() {} };
  for (const truth of [{ sizeTrue: ['real'], timeBent: ['idea'] }, {}, undefined])
    assert.deepEqual(checkPlace({ ...ok, truth }, 'x'), ["the levels contract is the kit's: kit/levels.js"]);
});

test('the 17 core questions, kept as written', () => {
  assert.equal(Object.keys(QUESTIONS).length, 17);
  for (const [id, q] of Object.entries(QUESTIONS)) assert.match(q, /\?$/, `${id} is a question`);
  assert.equal(QUESTIONS.perfect, 'Why does a perfect design fail in the real world?', 'the benchmark question');
});

test('the scale bar is a round length, drawn at its true size on screen', () => {
  for (const d of [3, 47, 280, 9000]) {
    const s = scaleBar(d, 900, 'nm');
    assert.ok(s.px > 50 && s.px < 160, `a bar of ${s.px} px at distance ${d}`);
    assert.match(String(s.length / 10 ** Math.floor(Math.log10(s.length) + 1e-9)), /^(1|2|5)(\.0+)?$/);
  }
  assert.equal(scaleBar(280, 900, 'nm').label.endsWith(' nm'), true);
});

test('every challenge is judged by its engine, with a verdict and a trade-off, anywhere along its control', async () => {
  for (const id of PLACES) {
    const place = (await import(`../places/${id}/index.js`)).default;
    const ch = place.challenge;
    if (!ch) continue;
    const engine = (await import(`../engines/${ch.engine}.js`)).default;
    const c = place.control, seen = new Set();
    for (const v of [c.min, c.start, c.max, (c.min + c.max) / 2]) {
      const r = judge(engine, ch.input(v));
      seen.add(r.passes);
      const n = ch.number(r);
      assert.ok(KIND[n.kind] && Number.isFinite(n.value ?? Number(n.text)), `${id}: the challenge's number at ${v} ${c.unit}`);
    }
    assert.equal(seen.size, 2, `${id}: somewhere along its control the challenge can be passed, and somewhere failed`);
  }
});

test('time: the dial runs on a log scale, real time where it is kept, the age holds and rewinds', async () => {
  const { paceAt, ageStep, duration, years } = await import('../kit/time.js');
  const T = { slowest: 1e-13, fastest: 3e7, horizon: years(10) };
  assert.ok(Math.abs(paceAt(T, 0) - 1e-13) < 1e-25);
  assert.ok(Math.abs(paceAt(T, 1) / 3e7 - 1) < 1e-9);
  assert.equal(paceAt(T, 0.7, 0), 1, 'where time is kept, it runs in real time');
  let last = paceAt(T, 1, 1);
  for (let k = 1; k <= 100; k++) {
    const now = paceAt(T, 1, 1 - k / 100);
    assert.ok(Math.abs(Math.log10(now) - Math.log10(last)) < 0.2, 'easing between levels never jumps the pace');
    last = now;
  }
  assert.equal(ageStep(0, 3e7, 100, T, false), T.horizon, 'the age holds at the horizon');
  assert.ok(ageStep(years(5), 1e-13, 0.1, T, true) < years(5), 'it rewinds');
  assert.equal(duration(0.44e-12), '0.44 ps');
  assert.equal(duration(years(0.5)), '0.5 years');
  assert.equal(duration(years(3.2)), '3.2 years');
  assert.equal(duration(86400), '1 day');
  assert.equal(duration(1), '1 s');
});

test('a smaller place inside a larger one: the deepest view of the larger is exactly the first of the smaller', () => {
  const chip = { whole: 14000, detail: 1, center: [0, 50, 0], tilt: 0.6, turn: -0.5 };
  const at = [0, 99.986, 0], k = 0.001;   // a switch in nm, on a chip in µm
  for (const level of [0, 0.5, 1]) {
    const w = weightsAt(level);
    const inner = mapFrame(frameAt(VIEW, w), at, k);
    for (const orbit of [{ turn: 0, tilt: 0 }, { turn: 0.3, tilt: -0.2 }]) {
      const outer = poseAt(chip, { zoom: 1, weights: w, inner, across: 0.2 }, 1.6, orbit);
      const first = mapPose(poseAt(VIEW, { zoom: 0, weights: w, across: 0.2 }, 1.6, orbit), at, k);
      assert.ok(gap(outer.position, first.position) < 1e-9 * outer.distance + 1e-12, `the camera jumps at level ${level}`);
      assert.ok(gap(outer.target, first.target) < 1e-9, 'the camera looks somewhere else');
    }
  }
  let last = poseAt(chip, { zoom: 0, inner: mapFrame(frameAt(VIEW), at, k) }).position;
  for (let z = 0.01; z <= 1.0001; z += 0.01) {
    const now = poseAt(chip, { zoom: z, inner: mapFrame(frameAt(VIEW), at, k) });
    assert.ok(gap(now.position, last) < now.distance * 0.6 + 1e-9, `the dive jumps at zoom ${z.toFixed(2)}`);
    last = now.position;
  }
});

test('places inside places: every slot holds a place that exists, and none holds itself', async () => {
  for (const id of PLACES) {
    const place = (await import(`../places/${id}/index.js`)).default;
    for (const s of place.slots ?? []) {
      assert.ok(PLACES.includes(s.place), `${id} holds "${s.place}", which is not a place`);
      assert.notEqual(s.place, id);
      const inner = (await import(`../places/${s.place}/index.js`)).default;
      assert.ok(inner.view.whole * s.scale < place.view.whole, `${s.place} is smaller than ${id}, which holds it`);
    }
  }
});
