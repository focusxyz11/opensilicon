/* The lab's one page: the stage, the place standing on it, the frame of words, the dials and the engines, joined.
   Every number the frame shows comes from an engine; the picture reads the dials' values, never their targets, so it
   changes continuously. */

import { createStage } from './stage.js';
import { createDials, DIALS } from './dials.js';
import { createFrame } from './frame.js';
import { LEVELS, LEVEL_IDS, weightsAt } from './levels.js';
import { styleAt } from './styles.js';
import { createBoxes } from './boxes.js';
import { createSwitch, view, marks, source } from '../places/switch/index.js';
import { createChip, focusAt, marksAt } from '../places/chip/index.js';
import { spanAt, VIEW } from '../places/chip/size.js';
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
const kit = createBoxes(stage);
const place = createSwitch(stage, kit);
const chip = createChip(stage, kit);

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
  onLevel: i => { aim.zoom = 1; aim.level = i; },
  onZoom: z => { aim.zoom = z; aim.level = 0; },
  onSupply: v => { dials.set('supply', v); frame.setEngine(ask(v)); }
});
const when = new Date(source.verified + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
frame.setSource(`${source.source}, 3 June 2021, checked ${when}`, source.url, "Voltages: a model, SkyWater's open 130 nm transistor in ngspice; no open model exists for a 2 nm one.");
frame.setEngine(ask(dials.value('supply')));

/* One take: from the whole chip down to the switch, then through the levels. `aim` is where the visitor wants to be;
   the dials get there in order, the zoom first, since only the switch is drawn at every level. */
const aim = { zoom: 0, level: 0 };
const STOPS = ['chip', ...LEVEL_IDS];
const stopAt = () => (aim.zoom < 0.5 ? 0 : 1 + Math.round(aim.level));
const goTo = (i, jump = false) => {
  const k = Math.max(0, Math.min(STOPS.length - 1, i));
  aim.zoom = k === 0 ? 0 : 1;
  aim.level = Math.max(0, k - 1);
  if (jump) { dials.jump('zoom', aim.zoom); dials.jump('level', aim.level); }
};
/* the address: #chip, #real, #cutaway, #larger or #idea opens there; none opens at the chip */
const fromHash = () => Math.max(0, STOPS.indexOf(location.hash.slice(1)));
goTo(fromHash(), true);
addEventListener('hashchange', () => goTo(fromHash()));

/* input: the wheel runs along the take, the arrow keys step from stop to stop; a drag turns the picture */
let idle = 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
world.addEventListener('wheel', e => {
  e.preventDefault();
  if ((e.deltaY > 0 && aim.zoom < 1) || (e.deltaY < 0 && aim.level <= 0)) aim.zoom = clamp(aim.zoom + e.deltaY * 0.0005, 0, 1);
  else aim.level = clamp(aim.level + e.deltaY * 0.0022, 0, LEVEL_IDS.length - 1);
  idle = performance.now();
}, { passive: false });
addEventListener('keydown', e => {
  if (e.target === frame.slider) return;
  const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
  if (step) { goTo(stopAt() + step); e.preventDefault(); }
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

const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const CHIP = { tilt: 0.52, turn: 0.5 };   // where the camera stands for the whole chip
/* the width of the picture, in words */
const wide = nm => { const [v, u] = nm >= 1e6 ? [nm / 1e6, 'mm'] : nm >= 1e3 ? [nm / 1e3, 'µm'] : [nm, 'nm']; return `${v >= 100 ? Math.round(v / 10) * 10 : v >= 10 ? Math.round(v) : v.toFixed(1)} ${u} across`; };

let last = performance.now(), clock = 0, held = false, on = 0, hash = '';
function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  /* a wheel that has come to rest lets the level settle on the nearest stop, and the zoom on an end it is close to */
  if (idle && now - idle > 500 && !drag) { aim.level = Math.round(aim.level); if (aim.zoom > 0.97) aim.zoom = 1; else if (aim.zoom < 0.03) aim.zoom = 0; idle = 0; }
  /* down to the switch before the level changes; back to Real before the way up */
  const there = dials.value('zoom') > 0.985, real = dials.value('level') < 0.02;
  dials.set('zoom', aim.level > 0 || !real ? 1 : aim.zoom);
  dials.set('level', there && aim.zoom === 1 ? aim.level : 0);
  dials.tick(dt, { still });
  const zoom = dials.value('zoom'), level = dials.value('level'), weights = weightsAt(level), style = styleAt(weights);
  const f = frameAt(weights), near = smooth(0.9, 1, zoom);
  /* the zoom sets the width of the picture down to the switch; from there the level's own frame does */
  const span = spanAt(zoom) * (f.span / VIEW.switch) ** near;
  /* from far off the lens is stopped down, and grain too fine to see is left out */
  style.dof *= mix(0.35, 1, smooth(0.88, 1, zoom));
  style.fog *= mix(0.6, 1, smooth(0.05, 0.15, zoom)) * mix(1.2, 1, smooth(0.9, 1, zoom));   // over the wiring the words need a calmer ground
  /* on the way down the camera looks almost straight down, into the wiring, where one layer shows through the
     gaps of the next; it comes back level at the switch */
  const steep = 0.85 * smooth(0.12, 0.3, zoom) * (1 - smooth(0.87, 0.99, zoom));
  stage.setStyle(style);
  kit.applyStyle(style, smooth(2500, 500, span));
  const center = [f.center[0] * near, mix(focusAt(span), f.center[1], near), f.center[2] * near];
  /* the frame's words take the foot of the page, so the picture sits a little above the middle */
  stage.setCamera({ span, center: [center[0], center[1] - span * 0.05, center[2]], tilt: Math.min(1.45, mix(CHIP.tilt, f.tilt, smooth(0, 1, zoom)) + steep + dials.value('tilt')), shade: mix(1.7, 0.9, near), turn: mix(CHIP.turn, f.turn, zoom) + dials.value('turn') });

  /* the gate flips once a second where the level shows time slowed; elsewhere nothing visibly moves */
  if (!held) clock += dt;
  const want = level > 1.3 && clock % 2 < 1 ? 1 : 0;
  on += (want - on) * (still ? 1 : 1 - Math.exp(-dt / 0.09));
  const push = pushAt(dials.value('supply'), threshold), hill = hillAt(on, push);
  const [w, h] = size;
  chip.update({ span, height: stage.camera.position.y - center[1], style, pixels: h });
  place.update({ level, weights, style, hill, on, flow: on * push, heat: (dials.value('supply') / 1.8) ** 2, dt, camera: stage.camera, near: chip.near() });
  kit.bevel.value = Math.max(kit.bevel.value, span * 0.0012);
  frame.setClock(Math.max(0, Math.min(1, (level - 1.4) / 0.5)), want === 1);

  frame.setZoom(zoom, wide(span));
  frame.setLevel(level, zoom < 0.985 ? marksAt(span) : marks[LEVELS[Math.round(level)].id]);
  const pin = l => ({ ...l, px: stage.project(...l.at) }), rule = b => ({ ...b, a: stage.project(...b.from), b: stage.project(...b.to) });
  frame.setLabels([...place.labels(weights).map(l => ({ ...l, w: l.w * smooth(0.97, 1, zoom) })), ...chip.labels(span)].map(pin));
  frame.setBars([...place.bars(weights).map(b => ({ ...b, w: b.w * smooth(0.97, 1, zoom) })), ...chip.bars(span)].map(rule));
  stage.render();

  const at = zoom === 0 ? '#chip' : zoom === 1 && Number.isInteger(level) ? `#${LEVELS[level].id}` : hash;
  if (at !== hash) { hash = at; try { history.replaceState(null, '', at); } catch { /* a sandboxed page keeps its address */ } }
  window.__lab.frames++;
  requestAnimationFrame(tick);
}

window.__lab = { ready: true, frames: 0, dials, stage, place, chip, ask,
  /* for the look check: be at a zoom and a level at once */
  at: (zoom, level = 0) => { aim.zoom = zoom; aim.level = level; dials.jump('zoom', zoom); dials.jump('level', level); }, /* for the look check: set the gate's clock, and hold it there */
  clockAt: (t, hold = false) => { clock = t; held = hold; } };
requestAnimationFrame(tick);
