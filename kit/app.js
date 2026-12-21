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
import { createChip, focusAt, momentAt, poseAt } from '../places/chip/index.js';
import { spanAt, VIEW, PACE, TRAY, STOPS as WAY } from '../places/chip/size.js';
import { createMarks } from './marks.js';
import { createGate, view as gateView, marks as gateMarks } from '../places/gate/index.js';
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
const gate = createGate(stage, kit, createMarks(stage));
const ZG = PACE.gate;   // where the gate stands on the zoom dial; the switch is at 1
const WAYS = [WAY.tray, WAY.chip, WAY.blocks, WAY.wiring, ZG, 1];   // the places to stop on the way down

/* the engines: the heat of a flip, and whether chips of a billion copies still work */
const threshold = runEngine(sky130).values.threshold;
function ask(supply) {
  const v = Math.round(supply * 100) / 100;
  const heat = runEngine(flip, { supply: v }).values.heat;
  const c = runEngine(copies, { supply: v });
  const aliveCount = c.fates.filter(f => f === 0).length;
  return { supply: v, heat, fates: place240(c.fates), aliveCount, verdict: c.verdict };
}
/* which of the engine's chips lies where on the set is drawn: the one that is ours is one that lives longest */
let lasting = null;
function place240(fates) {
  lasting ??= (() => { for (let v = DIALS.supply.min; v <= DIALS.supply.max; v += 0.01) { const i = runEngine(copies, { supply: v }).fates.indexOf(0); if (i >= 0) return i; } return TRAY.ours; })();
  const out = [...fates];
  [out[lasting], out[TRAY.ours]] = [out[TRAY.ours], out[lasting]];
  return out;
}

const frame = createFrame(document.getElementById('frame'), {
  question: QUESTION,
  supply: DIALS.supply,
  stops: [['240 chips', WAY.tray], ['One chip', WAY.chip], ['Blocks', WAY.blocks], ['Wiring', WAY.wiring], ['Gate', ZG], ['Switch', 1]],
  onLevel: i => { if (aim.zoom !== ZG) aim.zoom = 1; aim.level = i; },
  onZoom: z => { aim.zoom = z; aim.level = 0; },
  onSupply: v => { dials.set('supply', v); answer = ask(v); frame.setEngine(answer); }
});
const when = new Date(source.verified + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
frame.setSource(`${source.source}, 3 June 2021, checked ${when}`, source.url, "Voltages: a model, SkyWater's open 130 nm transistor in ngspice; no open model exists for a 2 nm one.");
let answer = ask(dials.value('supply'));
frame.setEngine(answer);

/* One take: from the whole chip down to the gate, on to one of its switches, then through the levels. `aim` is
   where the visitor wants to be; the dials get there in order. Levels belong to a place, so the level only moves
   while the zoom stands at the gate or at the switch, and comes back to Real before the zoom moves on. */
const aim = { zoom: 0, level: 0 };
const STOPS = [['chips', WAY.tray, 0], ['chip', WAY.chip, 0], ['blocks', WAY.blocks, 0], ['wiring', WAY.wiring, 0], ['gate', ZG, 0], ...LEVEL_IDS.map((id, i) => [id, 1, i]), ...LEVEL_IDS.slice(1).map((id, i) => [`gate-${id}`, ZG, i + 1])];
const TAKE = STOPS.slice(0, WAYS.length - 1 + LEVEL_IDS.length);   // what the arrow keys step through
const goTo = (stop, jump = false) => {
  [, aim.zoom, aim.level] = stop;
  if (jump) { dials.jump('zoom', aim.zoom); dials.jump('level', aim.level); }
};
/* the address: #chips, #chip, #blocks, #wiring, #gate, #real, #cutaway, #larger, #idea (the switch's levels), #gate-cutaway and so on; none opens at the chips */
const fromHash = () => STOPS.find(s => s[0] === location.hash.slice(1)) ?? STOPS[0];
goTo(fromHash(), true);
addEventListener('hashchange', () => goTo(fromHash()));

/* input: the wheel runs along the take, the arrow keys step from stop to stop; a drag turns the picture */
let idle = 0, rest = 0;   // when the wheel last moved; the level it last settled on
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* the wheel is heard anywhere on the page, so a name or a line of words under the pointer does not swallow it */
addEventListener('wheel', e => {
  if (e.target === frame.slider) return;
  e.preventDefault();
  /* at the gate the levels are reached from the level dial; the wheel goes on down to the switch */
  if (aim.level > 0 || (e.deltaY > 0 && aim.zoom === 1)) aim.level = clamp(aim.level + e.deltaY * 0.0022, 0, LEVEL_IDS.length - 1);
  else aim.zoom = clamp(aim.zoom + e.deltaY * 0.0005, 0, 1);
  idle = performance.now();
}, { passive: false });
addEventListener('keydown', e => {
  if (e.target === frame.slider) return;
  const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
  if (!step) return;
  const near = WAYS.reduce((a, z, i) => (Math.abs(z - aim.zoom) < Math.abs(WAYS[a] - aim.zoom) ? i : a), 0), now = near < WAYS.length - 1 ? near : near + Math.round(aim.level);
  goTo(TAKE[clamp(now + step, 0, TAKE.length - 1)]);
  e.preventDefault();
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
function frameAt(frames, weights) {
  let log = 0, tilt = 0, turn = 0;
  const center = [0, 0, 0];
  for (const [id, w] of Object.entries(weights)) {
    if (!(w > 0)) continue;
    const f = frames[id];
    log += w * Math.log(f.span);
    tilt += w * f.tilt;
    turn += w * f.turn;
    f.center.forEach((c, i) => { center[i] += w * c; });
  }
  return { span: Math.exp(log), center, tilt, turn };
}

const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
/* the width of the picture, in words */
const wide = nm => { const [v, u] = nm >= 1e6 ? [nm / 1e6, 'mm'] : nm >= 1e3 ? [nm / 1e3, 'µm'] : [nm, 'nm']; return `${v >= 100 ? Math.round(v / 10) * 10 : v >= 10 ? Math.round(v) : v.toFixed(1)} ${u} across`; };

let last = performance.now(), clock = 0, held = false, on = 0, hash = '', stood = 1;
function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  /* a wheel that has come to rest lets the level settle on the nearest stop, and the zoom on a place it is close to */
  if (!idle && Number.isInteger(aim.level)) rest = aim.level;
  if (idle && now - idle > 500 && !drag) {
    /* one notch of a wheel is enough to go on to the next level: a small move commits, it does not fall back */
    const moved = aim.level - rest;
    aim.level = Math.abs(moved) > 0.15 ? clamp(rest + Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved))), 0, LEVEL_IDS.length - 1) : rest;
    for (const z of WAYS) if (Math.abs(aim.zoom - z) < 0.03) aim.zoom = z;
    idle = 0;
  }
  /* to a place before the level changes; back to Real before the zoom moves on */
  const zoomNow = dials.value('zoom'), real = dials.value('level') < 0.02;
  const place_ = [ZG, 1].find(z => aim.zoom === z && Math.abs(zoomNow - z) < 0.004);
  if (place_ !== undefined && aim.level > 0) stood = place_;
  dials.set('zoom', real ? aim.zoom : stood);
  dials.set('level', place_ !== undefined ? aim.level : 0);
  dials.tick(dt, { still });
  const zoom = dials.value('zoom'), level = dials.value('level'), weights = weightsAt(level), style = styleAt(weights);
  /* which place is in view: the gate down to halfway toward the switch, then the switch */
  const toSwitch = smooth(ZG, 1, zoom), atGate = zoom < (ZG + 1) / 2, near = smooth(ZG - 0.08, ZG, zoom);
  /* at the gate the camera moves first and the picture changes under it: up above before the cut comes down, and
     down to the side before the hills rise */
  const camAt = level < 1 ? smooth(0, 0.65, level) : level < 2 ? level : 2 + smooth(0, 0.55, level - 2);
  const fG = frameAt(gateView.frames, weightsAt(camAt)), fS = frameAt(view.frames, weights);
  const f = { span: Math.exp(mix(Math.log(fG.span), Math.log(fS.span), toSwitch)), tilt: mix(fG.tilt, fS.tilt, toSwitch), turn: mix(fG.turn, fS.turn, toSwitch), center: fG.center.map((c, i) => mix(c, fS.center[i], toSwitch)) };
  /* the zoom sets the width of the picture down to the gate; from there the places' own frames do */
  const span = zoom < ZG ? spanAt(zoom) * (f.span / VIEW.gate) ** near : f.span;
  /* from far off the lens is stopped down, and grain too fine to see is left out */
  style.dof *= mix(0.35, 1, smooth(ZG - 0.06, ZG, zoom));
  style.fog *= mix(0.6, 1.15, smooth(0.1, 0.2, zoom)) * mix(1, 0.7, smooth(0.52, 0.57, zoom) * smooth(0.68, 0.6, zoom));   // the piece of wiring stands clear, so it needs no haze to calm it
  const pose = poseAt(zoom);
  stage.setStyle(style);
  kit.applyStyle(style, smooth(2500, 500, span));
  const center = [f.center[0] * near, mix(focusAt(span), f.center[1], near), f.center[2] * near];
  /* the frame's words take the foot of the page, so the picture sits a little above the middle */
/* among all the chips the picture's middle is the middle of them; by the one chip it is ours */
  const off = smooth(WAY.chip * 0.95, 0, zoom) * -0.5 * TRAY.pitch;
  stage.setCamera({ span, center: [center[0] + off, center[1] - span * 0.05, center[2] + off], tilt: Math.max(0.12, Math.min(1.45, mix(pose.tilt, f.tilt, near) + dials.value('tilt'))), shade: mix(1.5, 0.9, near), turn: mix(pose.turn, f.turn, near) + dials.value('turn') });

  /* the input flips once a second where the level shows time slowed; elsewhere nothing visibly moves */
  if (!held) clock += dt;
  const want = level > 1.3 && clock % 2 < 1 ? 1 : 0;
  on += (want - on) * (still ? 1 : 1 - Math.exp(-dt / 0.09));
  const supply = dials.value('supply'), push = pushAt(supply, threshold), hill = hillAt(on, push);
  const [w, h] = size, height = stage.camera.position.y - center[1];
  const top = smooth(0.4, 0.95, level), bend = smooth(1.05, 1.95, level);
  chip.update({ span, height, style, pixels: h, power: clamp((supply - DIALS.supply.min) / (DIALS.supply.max - DIALS.supply.min), 0, 1), fates: answer.fates, dt, still, leave: Math.max(smooth(0.3, 0.8, smooth(ZG, 1, zoom)), smooth(0.1, 0.5, level)) });
  /* the gate stands on the switch's ground: while it is in view the ground takes the gate's cut and keeps the
     switch's own marks off */
  place.update(atGate
    ? { level: 0, top, bend, melt: Math.max(0, level - 2), own: 0, weights, style, hill, on, flow: 0, heat: 0, dt, camera: stage.camera, near: chip.near() }
    : { level, weights, style, hill, on, flow: on * push, heat: (supply / 1.8) ** 2, dt, camera: stage.camera, near: chip.near() });
  gate.update({ level: atGate ? level : 0, style, on, want, push, supply, dt, camera: stage.camera, shown: chip.near() * (1 - smooth(0.3, 0.8, toSwitch) > 0 ? 1 : 0), lift: toSwitch, height });
  /* a real edge is a little round; a plain section is drawn crisp */
  kit.bevel.value = Math.max(mix(0.45, 0.1, smooth(0.1, 0.9, level)), span * 0.0012);
  const out = gate.output();
  frame.setClock(Math.max(0, Math.min(1, (level - 1.4) / 0.5)), want === 1, atGate ? `Input ${want} · the output wire reads ${out.reads}` : undefined);

  frame.setZoom(zoom, wide(span));
  const id = LEVELS[Math.round(level)].id;
  const moment = zoom < ZG - 0.012 ? momentAt(span) : null;
  frame.setMoment(moment);
  frame.setLevel(level, moment ? moment.marks : atGate ? gateMarks[id] : marks[id]);
  /* a name belongs to its level: between two levels neither level's names are in the way */
  const own = v => smooth(0.5, 1, v);
  const pin = l => ({ ...l, w: own(l.w), px: stage.project(...l.at) }), rule = b => ({ ...b, w: own(b.w), a: stage.project(...b.from), b: stage.project(...b.to) });
  const sw = smooth(0.97, 1, zoom), gw = smooth(ZG - 0.02, ZG, zoom) * (1 - smooth(ZG + 0.005, ZG + 0.03, zoom));
  frame.setLabels([...place.labels(weights).map(l => ({ ...l, w: l.w * sw })), ...gate.labels(weights).map(l => ({ ...l, w: l.w * gw })), ...chip.labels(span)].map(pin));
  frame.setBars([...place.bars(weights).map(b => ({ ...b, w: b.w * sw })), ...gate.bars(weights).map(b => ({ ...b, w: b.w * gw })), ...chip.bars(span)].map(rule));
  stage.render();

  const here = Number.isInteger(level) && STOPS.find(s => s[1] === zoom && s[2] === level);
  const at = here ? `#${here[0]}` : hash;
  if (at !== hash) { hash = at; try { history.replaceState(null, '', at); } catch { /* a sandboxed page keeps its address */ } }
  window.__lab.frames++;
  requestAnimationFrame(tick);
}

window.__lab = { ready: true, frames: 0, dials, stage, place, chip, gate, ask, gateAt: ZG,
  /* for the look check: be at a zoom and a level at once */
  at: (zoom, level = 0) => { aim.zoom = zoom; aim.level = level; dials.jump('zoom', zoom); dials.jump('level', level); }, /* for the look check: set the gate's clock, and hold it there */
  clockAt: (t, hold = false) => { clock = t; held = hold; } };
requestAnimationFrame(tick);
