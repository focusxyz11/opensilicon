/* The one stage. It loads a place, then every frame: the dials ease, the style at the level dial's value is applied
   to the whole world, the camera takes its pose from the place's view and the dials, the place draws its object for
   this moment, and the frame shows its words. The address is the only way to move between places; within a place,
   everything is a dial, so nothing ever cuts. */

import { createWorld, THREE } from './world.js';
import { createFrame } from './frame.js';
import { createDials } from './dials.js';
import { createInput } from './input.js';
import { LEVELS, LEVEL_IDS, weightsAt } from './levels.js';
import { styleAt, shared, applyShared } from './styles.js';
import { poseAt, scaleBar } from './camera.js';
import { parseAddress, addressOf } from './address.js';
import { paceAt, ageStep, duration } from './time.js';
import { runEngine, judge } from '../engines/contract.js';
import { PLACES } from '../places/index.js';
import { QUESTIONS } from './questions.js';

applyShared(document.documentElement);
const host = document.getElementById('world');
const world = createWorld(host, document.getElementById('labels'));
const dials = createDials();
const frame = createFrame(document.getElementById('frame'), { levels: LEVELS, onLevel: i => dials.set('level', i) });
const orbit = { turn: 0, tilt: 0, target: { turn: 0, tilt: 0 } };
createInput(host, dials, { levels: LEVELS, orbit });
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* for the browser check (tests/browser.smoke.mjs): the dials, the world, whether the place has drawn, and its challenge */
const lab = window.__lab = { dials, world, ready: false, place: null };

let current = null;

async function load(id) {
  const place = (await import(`../places/${id}/index.js`)).default;
  const engines = Object.fromEntries(await Promise.all(
    place.engines.map(async e => [e, (await import(`../engines/${e}.js`)).default])));
  current?.instance.dispose?.();
  world.clearPlace();
  world.fit(Math.max(place.view.whole, ...Object.values(place.view.frames ?? {}).map(f => f.span ?? 0)));
  frame.place(place.name);
  frame.question(QUESTIONS[place.question]);
  frame.challenge(null);
  const ctx = {
    THREE, group: world.place, shapes: world.shapes, labels: world.labels, frame, dials,
    mat: (role, kind) => world.materials.get(role, kind),
    run(engine, input) {
      if (!engines[engine]) throw new Error(`${place.id} does not list the engine "${engine}"`);
      return runEngine(engines[engine], input);
    }
  };
  current = { id, place, instance: place.build(ctx), seconds: 0, age: 0, control: place.control?.start ?? null, challenge: null };
  dials.set('time', place.time?.start ?? 0);
  lab.place = id;

  /* the place's one control and its challenge belong to the stage: the place declares them, the stage runs them, so
     every challenge in the lab is set up, judged and shown the same way */
  const c = place.control;
  frame.control(c ? {
    name: c.name, min: c.min, max: c.max, step: c.step, value: c.start, format: v => `${v.toFixed(c.digits ?? 2)} ${c.unit}`,
    onInput: v => { current.control = v; if (current.challenge) rejudge(); }
  } : null);
  const ch = place.challenge;
  const button = () => frame.breakIt(ch ? { label: current.challenge ? ch.undo : ch.label, broken: !!current.challenge, onClick: toggle } : null);
  function rejudge() {
    const result = judge(engines[ch.engine], ch.input(current.control));
    current.challenge = { result };
    frame.challenge({ number: ch.number(result), verdict: result.verdict, tradeoff: result.tradeoffs[0] });
  }
  function toggle() {
    if (current.challenge) { current.challenge = null; frame.challenge(null); } else rejudge();
    button();
  }
  button();
  lab.challenge = toggle;
}

let shownLevel = -1;
async function route() {
  const { place, level } = parseAddress(location.hash, PLACES, LEVEL_IDS);
  if (!place) return;
  if (place !== current?.id) await load(place);
  dials.set('level', level);
}
addEventListener('hashchange', route);
await route();

let last = performance.now();
world.renderer.setAnimationLoop(now => {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  dials.tick(dt, { still: still.matches });
  const k = still.matches ? 1 : 1 - Math.exp(-dt / 0.3);
  orbit.turn += (orbit.target.turn - orbit.turn) * k;
  orbit.tilt += (orbit.target.tilt - orbit.tilt) * k;

  const level = dials.value('level');
  if (level !== shownLevel) {
    world.applyStyle(styleAt(level), shared().flows);
    frame.level(level);
    shownLevel = level;
    const id = LEVEL_IDS[Math.round(dials.target('level'))];
    if (current && dials.settled() && location.hash !== addressOf(current.id, id)) history.replaceState(null, '', addressOf(current.id, id));
  }
  if (!current) return;

  const values = dials.values(), weights = weightsAt(level);
  const pose = poseAt(current.place.view, { ...values, weights }, world.aspect(), orbit);
  world.look(pose);
  /* where size is kept true the scale bar shows; where time may be bent the time dial works, elsewhere real time.
     Which levels those are, the place says (its truth: a proposal, docs/LEVELS.md) */
  const truth = current.place.truth ?? {}, share = ids => (ids ?? []).reduce((s, id) => s + (weights[id] ?? 0), 0);
  const sizeTrue = share(truth.sizeTrue), bent = share(truth.timeBent);
  frame.scale(current.place.unit && sizeTrue > 0.01 ? { ...scaleBar(pose.distance, host.clientHeight, current.place.unit), opacity: sizeTrue } : null);
  const T = current.place.time;
  const pace = T ? paceAt(T, values.time, bent) : 1;
  if (T) {
    current.age = ageStep(current.age, bent > 0.01 ? pace : 0, dt, T, dials.target('time') < 0.001 && current.age > 0);
    frame.time(bent > 0.01 ? {
      dial: values.time, opacity: bent, onInput: v => dials.set('time', v),
      text: `1 s here: ${duration(pace)}${current.age >= 1 ? ` · ${duration(current.age)} old` : ''}`
    } : null);
  }
  current.seconds += dt;
  current.instance.update({ dials: values, weights, seconds: current.seconds, dt, pace, age: current.age, control: current.control, challenge: current.challenge });
  world.render();
  lab.ready = true;
});
