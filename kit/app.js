/* The lab's one page: the stage, the place standing on it, the frame of words, the dials and the engines, joined.
   Every number the frame shows comes from an engine; the picture reads the dials' values, never their targets, so it
   changes continuously. */

import { createStage } from './stage.js';
import { createDials, DIALS } from './dials.js';
import { createFrame } from './frame.js';
import { LEVELS, LEVEL_IDS, weightsAt } from './levels.js';
import { styleAt } from './styles.js';
import { createSwitch, view, marks, source } from '../places/switch/index.js';
import { hillAt, pushAt } from '../places/switch/electrons.js';
import { runEngine } from '../engines/contract.js';
import flip from '../engines/flip.js';
import copies from '../engines/copies.js';
import sky130 from '../engines/sky130.js';

const QUESTION = 'Where does the digital world end and the physical begin?';
const world = document.getElementById('world');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

let stage;
try { stage = createStage(world); } catch (error) {
  /* no WebGL: say so in the frame's own type, and stop */
  document.getElementById('frame').innerHTML = `<header class="top"><h1 class="question">${QUESTION}</h1><p class="level-line">This page draws in 3D and needs WebGL, which this browser has switched off or does not have.</p></header>`;
  throw error;
}
const dials = createDials();
const place = createSwitch(stage);

/* the engines: the heat of a flip, and whether chips of a billion copies still work */
const threshold = runEngine(sky130).values.threshold;
function ask(supply) {
  const v = Math.round(supply * 100) / 100;
  const heat = runEngine(flip, { supply: v }).values.heat;
  const c = runEngine(copies, { supply: v });
  const aliveCount = c.fates.filter(f => f === 0).length;
  return { supply: v, heat, fates: c.fates, aliveCount, verdict: c.verdict };
}

const frame = createFrame(document.getElementById('frame'), {
  question: QUESTION,
  supply: DIALS.supply,
  onLevel: i => dials.set('level', i),
  onSupply: v => { dials.set('supply', v); frame.setEngine(ask(v)); }
});
const when = new Date(source.verified + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
frame.setSource(`${source.source}, 3 June 2021, checked ${when}`, source.url, "Voltages: a model, SkyWater's open 130 nm transistor in ngspice; no open model exists for a 2 nm one.");
frame.setEngine(ask(dials.value('supply')));

/* the address: #real, #cutaway, #larger or #idea opens at that level */
const fromHash = () => { const i = LEVEL_IDS.indexOf(location.hash.slice(1)); return i < 0 ? 0 : i; };
dials.jump('level', fromHash());
addEventListener('hashchange', () => dials.set('level', fromHash()));

/* input: the wheel and the arrow keys move the level dial; a drag turns the picture */
let idle = 0;
world.addEventListener('wheel', e => {
  e.preventDefault();
  dials.nudge('level', e.deltaY * 0.0022);
  idle = performance.now();
}, { passive: false });
addEventListener('keydown', e => {
  if (e.target === frame.slider) return;
  const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
  if (step) { dials.set('level', Math.round(dials.target('level')) + step); e.preventDefault(); }
});
let drag = null;
world.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; world.setPointerCapture(e.pointerId); });
world.addEventListener('pointermove', e => {
  if (!drag) return;
  dials.nudge('turn', -(e.clientX - drag[0]) * 0.004);
  dials.nudge('tilt', (e.clientY - drag[1]) * 0.003);
  drag = [e.clientX, e.clientY];
});
const drop = () => { drag = null; };
world.addEventListener('pointerup', drop);
world.addEventListener('pointercancel', drop);

let size = stage.resize();
addEventListener('resize', () => { size = stage.resize(); });

/* where the camera stands at a mix of levels: spans blend on a log scale, the rest straight */
function frameAt(weights) {
  let log = 0, tilt = 0, turn = 0;
  const center = [0, 0, 0];
  for (const [id, w] of Object.entries(weights)) {
    if (!(w > 0)) continue;
    const f = view.frames[id];
    log += w * Math.log(f.span);
    tilt += w * f.tilt;
    turn += w * f.turn;
    f.center.forEach((c, i) => { center[i] += w * c; });
  }
  return { span: Math.exp(log), center, tilt, turn };
}

let last = performance.now(), clock = 0, held = false, on = 0, hash = '';
function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  /* a wheel that has come to rest lets the level settle on the nearest stop */
  if (idle && now - idle > 500 && !drag) { dials.set('level', Math.round(dials.target('level'))); idle = 0; }
  dials.tick(dt, { still });
  const level = dials.value('level'), weights = weightsAt(level), style = styleAt(weights);
  stage.setStyle(style);
  const f = frameAt(weights);
  /* the frame's words take the foot of the page, so the picture sits a little above the middle */
  stage.setCamera({ span: f.span, center: [f.center[0], f.center[1] - f.span * 0.05, f.center[2]], tilt: f.tilt + dials.value('tilt'), turn: f.turn + dials.value('turn') });

  /* the gate flips once a second where the level shows time slowed; elsewhere nothing visibly moves */
  if (!held) clock += dt;
  const want = level > 1.3 && clock % 2 < 1 ? 1 : 0;
  on += (want - on) * (still ? 1 : 1 - Math.exp(-dt / 0.09));
  const push = pushAt(dials.value('supply'), threshold), hill = hillAt(on, push);
  place.update({ level, weights, style, hill, on, flow: on * push, heat: (dials.value('supply') / 1.8) ** 2, dt, camera: stage.camera });
  frame.setClock(Math.max(0, Math.min(1, (level - 1.4) / 0.5)), want === 1);

  frame.setLevel(level, marks);
  const [w, h] = size;
  frame.setLabels(place.labels(weights).map(l => ({ ...l, px: stage.project(...l.at) })));
  frame.setBars(place.bars(weights).map(b => ({ ...b, a: stage.project(...b.from), b: stage.project(...b.to) })));
  stage.render();

  const at = `#${LEVELS[Math.round(level)].id}`;
  if (at !== hash && Number.isInteger(level)) { hash = at; try { history.replaceState(null, '', at); } catch { /* a sandboxed page keeps its address */ } }
  window.__lab.frames++;
  requestAnimationFrame(tick);
}

window.__lab = { ready: true, frames: 0, dials, stage, place, ask, /* for the look check: set the gate's clock, and hold it there */
  clockAt: (t, hold = false) => { clock = t; held = hold; } };
requestAnimationFrame(tick);
