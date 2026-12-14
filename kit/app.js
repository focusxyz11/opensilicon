/* The one stage. Places sit inside places (a place's slots say which smaller place sits where, at what scale), and
   the stage builds the whole chain into one world: the switch really lies on the chip. One place has the focus: its
   question, its number, its control and its challenge are in the frame, and the camera takes its pose from its view.
   Zooming past a place's deepest view passes the focus to the place in its slot, whose first view is that same pose
   (kit/camera.js, mapFrame), and zooming out passes it back: one continuous zoom, never a cut. Every frame the dials
   ease, the style at the level dial's value is applied to the whole world, every place draws its object for this
   moment, and the frame shows the words of the place in focus. The address always names the place in focus. */

import { createWorld, THREE } from './world.js';
import { createFrame } from './frame.js';
import { createDials } from './dials.js';
import { createInput } from './input.js';
import { LEVELS, LEVEL_IDS, weightsAt, shareOf } from './levels.js';
import { styleAt, shared, applyShared } from './styles.js';
import { poseAt, frameAt, mapFrame, mapPose, scaleBar } from './camera.js';
import { parseAddress, addressOf } from './address.js';
import { paceAt, ageStep, duration } from './time.js';
import { runEngine, judge } from '../engines/contract.js';
import { PLACES } from '../places/index.js';
import { QUESTIONS } from './questions.js';

applyShared(document.documentElement);
const host = document.getElementById('world');
const world = createWorld(host, document.getElementById('labels'));
const dials = createDials();
const frame = createFrame(document.getElementById('frame'), { levels: LEVELS, onLevel: i => { if (has(focus, LEVEL_IDS[i])) dials.set('level', i); } });
const orbit = { turn: 0, tilt: 0, target: { turn: 0, tilt: 0 } };
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* zoom overflow: a turn of the wheel past a place's deepest (or widest) view, waiting to carry into the next place */
let overflow = 0;
function zoomBy(d) {
  const t = dials.target('zoom');
  if ((d > 0 && t >= 1) || (d < 0 && t <= 0)) overflow = Math.sign(d) === Math.sign(overflow) || !overflow ? overflow + d : d;
  else overflow = 0;
  dials.nudge('zoom', d);
}
createInput(host, dials, { levels: LEVELS, orbit, zoomBy });

/* for the browser check (tests/browser.smoke.mjs): the dials, the world, whether it has drawn, the place in focus,
   its challenge, and the zoom as a visitor turns it */
const lab = window.__lab = { dials, world, ready: false, place: null, zoomBy, occupied: () => frame.occupied() };

const modules = new Map();
async function placeModule(id) {
  if (!modules.has(id)) {
    const place = (await import(`../places/${id}/index.js`)).default;
    const engines = Object.fromEntries(await Promise.all(place.engines.map(async e => [e, (await import(`../engines/${e}.js`)).default])));
    modules.set(id, { place, engines });
  }
  return modules.get(id);
}
const has = (node, levelId) => !node || (node.place.levels ?? LEVEL_IDS).includes(levelId);

/* the chain on the stage: the outermost place holding `id`, down through each first slot */
async function chainFor(id) {
  for (const p of PLACES) await placeModule(p);
  const parentOf = c => [...modules.values()].find(m => m.place.slots?.some(s => s.place === c))?.place.id;
  let root = id;
  while (parentOf(root)) root = parentOf(root);
  const ids = [root];
  for (let s = modules.get(root).place.slots?.[0]; s; s = modules.get(s.place).place.slots?.[0]) ids.push(s.place);
  return ids;
}

let chain = [], focus = null;

function build(ids) {
  for (const n of chain) n.instance.dispose?.();
  world.clearPlace();
  chain = [];
  let parent = null;
  for (const id of ids) {
    const { place, engines } = modules.get(id);
    const slot = parent?.place.slots.find(s => s.place === id);
    const group = new THREE.Group();
    group.name = id;
    if (slot) { group.position.set(...slot.at); group.scale.setScalar(slot.scale); parent.group.add(group); } else world.place.add(group);
    const node = {
      id, place, engines, group, parent, slot, words: { number: null, caption: '' },
      at: parent ? parent.at.map((c, i) => c + slot.at[i] * parent.k) : [0, 0, 0], k: parent ? parent.k * slot.scale : 1,
      seconds: 0, age: 0, control: place.control?.start ?? null, challenge: null
    };
    /* a place's words reach the frame only while it has the focus; the rest are kept for when it does */
    const words = {
      number(n) { node.words.number = n; if (focus === node) frame.number(n); },
      caption(t) { node.words.caption = t; if (focus === node) frame.caption(t); }
    };
    const labels = { add: (obj, offset, text, o = {}) => world.labels.add(obj, offset, text, { ...o, owner: id }) };
    node.instance = place.build({
      THREE, group, shapes: world.shapes, labels, frame: words, dials,
      mat: (role, kind) => world.materials.get(role, kind),
      run(engine, input) {
        if (!engines[engine]) throw new Error(`${place.id} does not list the engine "${engine}"`);
        return runEngine(engines[engine], input);
      }
    });
    if (parent) parent.child = node;
    chain.push(node);
    parent = node;
  }
  const root = chain[0].place;
  world.fit(Math.max(root.view.whole, ...Object.values(root.view.frames ?? {}).map(f => f.span ?? 0)));
}

/* the focus passes to a place: its question, words, control and challenge come into the frame */
function focusOn(node) {
  if (focus?.challenge) { focus.challenge = null; frame.challenge(null); }
  focus = node;
  lab.place = node.id;
  const { place, engines } = node;
  frame.place(place.name);
  frame.question(QUESTIONS[place.question]);
  frame.available(place.levels ?? LEVEL_IDS);
  frame.challenge(null);
  frame.number(node.words.number);
  frame.caption(node.words.caption);
  dials.set('time', place.time?.start ?? 0);

  /* the place's one control and its challenge belong to the stage: the place declares them, the stage runs them, so
     every challenge in the lab is set up, judged and shown the same way */
  const c = place.control;
  frame.control(c ? {
    name: c.name, min: c.min, max: c.max, step: c.step, value: node.control, format: v => `${v.toFixed(c.digits ?? 2)} ${c.unit}`,
    onInput: v => { node.control = v; if (node.challenge) rejudge(); }
  } : null);
  const ch = place.challenge;
  const button = () => frame.breakIt(ch ? { label: node.challenge ? ch.undo : ch.label, broken: !!node.challenge, onClick: toggle } : null);
  function rejudge() {
    const result = judge(engines[ch.engine], ch.input(node.control));
    node.challenge = { result };
    frame.challenge({ number: ch.number(result), verdict: result.verdict, tradeoff: result.tradeoffs[0] });
  }
  function toggle() {
    if (node.challenge) { node.challenge = null; frame.challenge(null); } else rejudge();
    button();
  }
  button();
  lab.challenge = ch ? toggle : null;
}

async function route() {
  const { place, level } = parseAddress(location.hash, PLACES, LEVEL_IDS);
  if (!place) return;
  if (place !== focus?.id) {
    const ids = await chainFor(place);
    if (ids.join() !== chain.map(n => n.id).join()) build(ids);
    focusOn(chain.find(n => n.id === place));
    dials.jump('zoom', 0);
  }
  const want = LEVEL_IDS[level];
  dials.set('level', has(focus, want) ? level : LEVEL_IDS.indexOf((focus.place.levels ?? LEVEL_IDS)[0]));
}
addEventListener('hashchange', route);
await route();

/* zooming past the end of a place carries on into the next one, at the same camera pose */
function carry() {
  const levelId = LEVEL_IDS[Math.round(dials.target('level'))];
  if (overflow > 0 && dials.value('zoom') > 0.999 && focus.child && has(focus.child, levelId)) {
    focusOn(focus.child);
    dials.jump('zoom', 0);
    dials.set('zoom', Math.min(1, overflow));
    overflow = 0;
  } else if (overflow < 0 && dials.value('zoom') < 0.001 && focus.parent && has(focus.parent, levelId)) {
    focusOn(focus.parent);
    dials.jump('zoom', 1);
    dials.set('zoom', Math.max(0, 1 + overflow));
    overflow = 0;
  }
}

let shownLevel = -1, shownAddress = '';
let last = performance.now();
world.renderer.setAnimationLoop(now => {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  dials.tick(dt, { still: still.matches });
  const k = still.matches ? 1 : 1 - Math.exp(-dt / 0.3);
  orbit.turn += (orbit.target.turn - orbit.turn) * k;
  orbit.tilt += (orbit.target.tilt - orbit.tilt) * k;
  if (!focus) return;
  carry();

  const level = dials.value('level');
  if (level !== shownLevel) {
    world.applyStyle(styleAt(level), shared().flows);
    frame.level(level);
    shownLevel = level;
  }
  const address = addressOf(focus.id, LEVEL_IDS[Math.round(dials.target('level'))]);
  if (dials.settled() && address !== shownAddress && location.hash !== address) history.replaceState(null, '', address);
  shownAddress = address;

  /* the camera: the place in focus frames itself, ending where the place in its slot begins; then into the world */
  const values = dials.values(), weights = weightsAt(level), F = focus;
  const inner = F.child ? mapFrame(frameAt(F.child.place.view, weights), F.child.slot.at, F.child.slot.scale) : undefined;
  const local = poseAt(F.place.view, { ...values, weights, inner }, world.aspect(), orbit);
  const pose = mapPose(local, F.at, F.k);
  world.look(pose);
  world.follow(pose.target, pose.span);

  /* where size is kept exact the scale bar shows; where time is bent the time dial works, elsewhere real time.
     Which levels those are, the kit's levels contract says, the same for every place (kit/levels.js, docs/LEVELS.md) */
  const sizeTrue = shareOf(weights, 'size', 'exact'), bent = shareOf(weights, 'time', 'bent');
  frame.scale(F.place.unit && sizeTrue > 0.01 ? { ...scaleBar(local.distance, host.clientHeight, F.place.unit), opacity: sizeTrue } : null);
  const T = F.place.time;
  const pace = T ? paceAt(T, values.time, bent) : 1;
  if (T) F.age = ageStep(F.age, bent > 0.01 ? pace : 0, dt, T, dials.target('time') < 0.001 && F.age > 0);
  frame.time(T && bent > 0.01 ? {
    dial: values.time, opacity: bent, onInput: v => dials.set('time', v),
    text: `1 s here: ${duration(pace)}${F.age >= 1 ? ` · ${duration(F.age)} old` : ''}`
  } : null);

  /* every place on the stage draws itself; only the one in focus runs on the time dial */
  const pxPerWorld = host.clientHeight / (2 * pose.distance * Math.tan((world.camera.fov * Math.PI) / 360));
  for (const n of chain) {
    n.seconds += dt;
    const mine = n === F;
    /* view: what the camera sees, in the place's own units: the span, and how many pixels one unit takes */
    const view = { span: pose.span / n.k, pxPerUnit: pxPerWorld * n.k };
    n.instance.update({ dials: values, weights, seconds: n.seconds, dt, pace: mine ? pace : 1, age: n.age, control: n.control, challenge: n.challenge, focus: mine, view });
  }
  world.render(F.id, frame.occupied());
  lab.ready = true;
});
