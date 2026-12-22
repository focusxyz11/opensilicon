/* The lab's one page: the stage, the place standing on it, the frame of words, the dials and the engines, joined.
   Every number the frame shows comes from an engine; the picture reads the dials' values, never their targets, so it
   changes continuously. */

import { createStage } from './stage.js';
import { createDials, DIALS } from './dials.js';
import { createFrame } from './frame.js';
import { createWords, plateAt } from './words.js';
import { createFind } from './find.js';
import { createQuestion } from './question.js';
import { createTouch } from './touch.js';
import { PLACES, FINDINGS, QUESTIONS, askAt, find, placeAt, standing } from '../lab/atlas.js';
import { load, save, startOf, elsewhere } from './visit.js';
import { valuesAt, jobAt, volts, span as yearsOf } from '../lab/numbers.js';
import { speak, speaking, word, wordsAt } from '../words/index.js';
import { LEVEL_IDS, weightsAt } from './levels.js';
import { styleAt, quieted } from './styles.js';
import { createBoxes } from './boxes.js';
import { createSwitch, view } from '../places/switch/index.js';
import { createChip, focusAt, poseAt } from '../places/chip/index.js';
import { spanAt, VIEW, PACE, TRAY, STOPS as WAY, trayAt } from '../places/chip/size.js';
import { createInvent } from '../places/invent/index.js';
import { createBench } from './bench.js';
import { NEED_IDS, KIND_IDS, TODAY, bare, put, judge, count, readCode, codeOf } from '../lab/made.js';
import { createMarks } from './marks.js';
import { SIZE } from '../places/switch/size.js';
import { createGate, view as gateView } from '../places/gate/index.js';
import { hillAt, pushAt } from '../places/switch/electrons.js';
import { runEngine } from '../engines/contract.js';
import flip from '../engines/flip.js';
import copies, { GOAL } from '../engines/copies.js';
import sky130 from '../engines/sky130.js';

/* the language first: every word after this line is in it */
await speak(new URLSearchParams(location.search).get('lang') ?? 'en');
document.documentElement.lang = speaking();

const world = document.getElementById('world');
world.setAttribute('aria-label', word('lab.frame.world'));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

let stage;
try { stage = createStage(world); } catch (error) {
  /* no WebGL: say so in the frame's own type, and stop */
  document.getElementById('frame').innerHTML = `<header class="caption"><h1>Open Silicon</h1><p>${word('lab.frame.noWebgl')}</p></header>`;
  throw error;
}
const dials = createDials();
const kit = createBoxes(stage);
const place = createSwitch(stage, kit);
const chip = createChip(stage, kit);
const gate = createGate(stage, kit, createMarks(stage));
const invent = createInvent(stage, kit);
const ZG = PACE.gate;   // where the gate stands on the zoom dial; the switch is at 1
const WAYS = PLACES.filter(p => p.rail).map(p => p.zoom);   // the places to stop on the way down

/* what the visitor sets, in the picture or in the words: the supply, how many switches a chip holds, how long it is
   used. The engines answer from it: the heat of a flip, and which chips still work */
const set = { supply: DIALS.supply.value, copies: GOAL.copies, years: GOAL.years, far: 1 };
/* and the machine they are making (lab/made.js), judged as it stands; tool and how: the matter in hand, and whether it
   is mixed in or put on top; past: what it was before, to go back to */
const madeAt = () => readCode(location.hash.match(/^#made-(\w+)$/)?.[1]);   // #made-f3kA… is somebody's machine
const made = { need: NEED_IDS[0], columns: bare(), ...madeAt(), tool: KIND_IDS[0], how: 'in' }, past = [];
made.judged = judge(made.columns, made.need);
/* what this browser remembers, and what this visit draws: another batch of chips, unless a link names one (?batch=7) */
const visit = load(), asked = Number(new URLSearchParams(location.search).get('batch'));
const batch = asked >= 1 && asked <= 9999 ? Math.floor(asked) : 1 + Math.floor(Math.random() * 9999);
const threshold = runEngine(sky130).values.threshold;
const fatesAt = supply => runEngine(copies, { supply, copies: set.copies, years: set.years, batch });
let answer, best = null, lowest = [], lowKey = '';
function ask() {
  const heat = runEngine(flip, { supply: set.supply }).values.heat, c = fatesAt(set.supply), before = answer;
  answer = { ...set, heat, fates: c.fates, alive: c.fates.filter(f => f === 0).length, passes: c.passes };
  /* the score: the coolest supply the engine passes, on its own fixed terms */
  if (before && c.passes && set.supply < DIALS.supply.max && (!best || heat < best.heat)) best = { heat, supply: set.supply };
  frame.setEngine({ supply: set.supply, heat, fates: c.fates, aliveCount: answer.alive, passes: c.passes, years: yearsOf(set.years), best });
  tell();
}
/* the lowest voltage each chip works at, for a chip that is pointed at */
function lowestOf() {
  const key = `${set.copies}|${set.years}`;
  if (key !== lowKey) {
    lowKey = key;
    lowest = Array(TRAY.across * TRAY.deep).fill(0);
    for (let v = 180; v >= 80; v--) fatesAt(v / 100).fates.forEach((f, i) => { if (f === 0) lowest[i] = v / 100; });
  }
  return lowest;
}
let told = '', numbers = {}, job = jobAt(set.far), follow = null;   // follow: what is taken along through every place, or null
function tell() {
  const reads = gate.output().reads, key = `${codeOf(made.columns, made.need)}|${reads}|${set.supply}|${set.copies}|${set.years}|${set.far}|${follow}`;
  if (key === told) return;
  told = key;
  const needs = lowestOf().filter(v => v > 0);
  numbers = { ...valuesAt({ ...answer, made, reads, batch, least: Math.min(...needs), most: Math.max(...needs) }), supply: volts(set.supply), far: String(set.far), followed: follow };
  job = jobAt(set.far);
  words.values(numbers, set);
}
/* the machine changes, by hand on the ground or from the bench, and is judged at once. keep: one more step to go back */
function make(change, keep = true) {
  if (keep) { past.push({ need: made.need, columns: made.columns }); if (past.length > 200) past.shift(); }
  Object.assign(made, change);
  made.judged = judge(made.columns, made.need);
  bench.update({ ...made, before: past.length > 0 });
  tell();
}
const lay = (i, first) => { const next = put(made.columns, made.need, i, made.tool, made.how); if (Array.isArray(next)) make({ columns: next }, first); return Array.isArray(next); };
function pull(k, v) { if (set[k] === v) return; set[k] = v; if (k === 'supply') dials.set('supply', v); ask(); }

const host = document.getElementById('frame');
const frame = createFrame(host, {
  supply: DIALS.supply,
  stops: PLACES.filter(p => p.rail).map(p => [word(`${p.id}.rail`), p.zoom]),
  onLevel: i => { if (words.isOpen()) words.go(`${placeAt(aim.zoom).id}/${LEVEL_IDS[i]}`); else [aim.zoom, aim.level] = find(`${placeAt(aim.zoom).id}/${LEVEL_IDS[i]}`).at; },
  onZoom: z => go(standing(z, 0, follow).address),
  onSupply: v => pull('supply', v),
  onBest: () => pull('supply', best.supply),
  onAsk: (id, at) => question.show(id, at)
});
/* go to an address: while reading, the page does, and takes the world with it */
const travel = address => { const a = find(address); [aim.zoom, aim.level] = a.at; follow = a.follow; };
const go = address => (words.isOpen() ? words.go(address) : travel(address));
const bench = createBench({ visit, onKeep: () => save(visit), on: {
  tool: tool => make({ tool }, false), how: how => make({ how }, false),
  need: need => make({ need, columns: bare() }), clear: () => make({ columns: bare() }), today: () => make({ columns: TODAY[made.need] }), load: m => make(m),
  undo: () => { const was = past.pop(); if (was) make(was, false); }
} });
const words = createWords(host, {
  bench: bench.root,
  onMake: () => { const p = placeAt(aim.zoom); if (p.invent) go(`${p.id}/${p.invent}`); },
  onPull: pull,
  visit,
  onKeep: () => save(visit),
  onGo: travel,
  onAsk: (id, at) => question.show(id, at),
  onFollow: () => { follow = follow ? null : 'heat'; },
  onRead: on => { dials.set('read', on ? 1 : 0); if (!on) [aim.zoom, aim.level] = standing(aim.zoom, aim.level).at; },
  onName: n => frame.light(n)
});
words.still = still;
host.querySelector('.acts').prepend(bench.shelf);
host.append(bench.top);
const question = createQuestion(host, { visit, onKeep: () => save(visit), still, onPlace: address => go(address), onOpen: () => {} });
frame.keepOff([host.querySelector('.caption')]);
createFind(host, { onGo: go, onAsk: id => question.show(id, [0.9, 0.04]), onElsewhere: () => go(elsewhere(visit.met, [...words.route(), standing(aim.zoom, aim.level, follow).address])[0]) });
host.addEventListener('pointerover', e => { const l = e.target.closest?.('.label'); if (l) { frame.light(l.dataset.id); words.lit(l.dataset.id); } });
host.addEventListener('pointerout', e => { if (e.target.closest?.('.label')) { frame.light(null); words.lit(null); } });

/* One take: from the whole chip down to the gate, on to one of its switches, then through the levels. `aim` is
   where the visitor wants to be; the dials get there in order. Levels belong to a place, so the level only moves
   while the zoom stands at the gate or at the switch, and comes back to Real before the zoom moves on. */
const aim = { zoom: 0, level: 0 };
const TAKE = PLACES.filter(p => p.rail).flatMap(p => (p.id === 'switch' ? LEVEL_IDS.filter(l => p.levels[l]) : ['real']).map(l => find(`${p.id}/${l}`)));   // what the arrow keys step through
/* the web address: #gate-idea is the place `gate` at the level `idea`; #blocks-real-heat has the heat followed; #ask-geometry opens that question; none, or one that is not there, opens where this visit begins */
const nameOf = a => `#${a.address.replace(/[/+]/g, '-')}`;
const named = () => (madeAt() ? find('blocks/idea') : FINDINGS.find(a => nameOf(a) === location.hash));
const askedFor = () => QUESTIONS.find(q => location.hash === `#ask-${q.id}`)?.id;
const first = named()?.address ?? startOf(visit), firstAsk = askedFor();
visit.starts = [...visit.starts, first].slice(-8);
save(visit);
travel(first);
dials.jump('zoom', aim.zoom);
dials.jump('level', aim.level);
dials.jump('heat', follow ? 1 : 0);
if (firstAsk) question.show(firstAsk);
addEventListener('hashchange', () => { if (askedFor()) question.show(askedFor()); else if (named()) { if (madeAt() && codeOf(made.columns, made.need) !== location.hash.slice(6)) make(madeAt()); go(named().address); } });

/* input: the wheel runs along the take, the arrow keys step from stop to stop; a drag turns the picture */
let idle = 0, rest = 0;   // when the wheel last moved; the level it last settled on
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* the wheel is heard anywhere on the page, so a name or a line of words under the pointer does not swallow it */
addEventListener('wheel', e => {
  if (question.now()) { if (!question.root.contains(e.target)) question.root.scrollTop += e.deltaY; return; }
  if (e.target === frame.slider) return;
  /* while reading there is one thing to scroll, wherever the pointer is: the page, and the world goes with it */
  if (words.isOpen()) { if (!words.page.contains(e.target)) words.page.scrollTop += e.deltaY; return; }
  e.preventDefault();
  /* at the gate the levels are reached from the level dial; the wheel goes on down to the switch */
  if (aim.level > 0 || (e.deltaY > 0 && aim.zoom === 1)) aim.level = clamp(aim.level + e.deltaY * 0.0022, 0, LEVEL_IDS.length - 1);   // where a place has no such level, the next one it has (tick)
  else aim.zoom = clamp(aim.zoom + e.deltaY * 0.0005, 0, 1);
  idle = performance.now();
}, { passive: false });
addEventListener('keydown', e => {
  if (question.now()) { if (e.key === 'Escape') question.show(null); return; }
  if (e.target === frame.slider) return;
  if (e.key === 'Escape' && words.isOpen()) { words.setOpen(false); return; }
  const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
  if (!step) return;
  if (words.isOpen()) { words.step(step); e.preventDefault(); return; }
  const near = WAYS.reduce((a, z, i) => (Math.abs(z - aim.zoom) < Math.abs(WAYS[a] - aim.zoom) ? i : a), 0), now = near < WAYS.length - 1 ? near : near + Math.round(aim.level);
  go(TAKE[clamp(now + step, 0, TAKE.length - 1)].address);
  e.preventDefault();
});
/* a drag turns the picture; a click, which is a press that did not move, does what the thing under it does */
let drag = null, pointer = null, under = null, hand = null;
const touch = createTouch(stage, kit);
const at = e => { const b = world.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
world.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, far: 0 }; pointer = at(e); look(); if (e.button === 0 && 'ground' in (under?.act ?? {})) { drag.laid = new Set([under.act.ground]); drag.fresh = !lay(under.act.ground, true); } world.setPointerCapture(e.pointerId); });
world.addEventListener('pointermove', e => {
  pointer = at(e);
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.far += Math.abs(dx) + Math.abs(dy);
  /* on the ground a hand lays matter, one stroke one step back; anywhere else a drag turns the picture */
  if (drag.laid) { look(); const i = under?.act?.ground; if (i !== undefined && !drag.laid.has(i)) { drag.laid.add(i); if (lay(i, drag.fresh)) drag.fresh = false; } }
  else if (drag.far > 5) { dials.nudge('turn', -dx * 0.004); dials.nudge('tilt', dy * 0.003); }
  drag.x = e.clientX; drag.y = e.clientY;
});
const drop = e => { const click = drag && drag.far <= 5 && e.type === 'pointerup' && !drag.laid; drag = null; if (click) { look(); act(under?.act); } if (e.pointerType === 'touch' && !click) pointer = null; };
world.addEventListener('pointerup', drop);
world.addEventListener('pointercancel', drop);
world.addEventListener('pointerleave', () => { if (!drag) pointer = null; });

/* what the pointer is on, asked of the place in view */
let ours = 0;   // which of the 240 is gone into: first, one that lives longest
function look() {
  under = null;
  if (pointer && !(drag && drag.far > 5 && !drag.laid)) {
    const { o, d } = touch.ray(pointer[0], pointer[1], size[0], size[1]), zoom = dials.value('zoom'), level = dials.value('level'), v = numbers;
    if (zoom < ZG - 0.03 && level > 2.4) under = invent.pick(o, d, made);
    else if (zoom < ZG - 0.03) under = chip.pick(o, d, spanAt(zoom), { ...v, lowest: zoom < WAY.blocks ? lowestOf() : [] });
    else if (zoom < (ZG + 1) / 2) under = gate.pick(o, d, v);
    else under = place.pick(o, d, level, v);
  }
  touch.light(under?.boxes, under?.proud ?? 0);
  chip.heat(under?.layer ?? null);
  frame.setTip(under && pointer ? { ...under, px: pointer } : null);
  world.classList.toggle('can', !!under?.act);
}
function act(a) {
  if (!a) return;
  if ('into' in a) { ours = a.into; go('chip/real'); }
  else if (a.to) { if (words.isOpen()) words.go('lowwires/real'); else aim.zoom = zoomFor(a.to); }
  else if (a.flip) {
    /* flipping shows at the level where things move: from a still one, go there first */
    const moving = dials.value('level') > 1.3;
    hand = moving ? 1 - (hand ?? wantNow) : 1;
    if (!moving) go(`${placeAt(aim.zoom).id}/larger`);
  }
}
const zoomFor = nm => { let a = 0, b = ZG; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (spanAt(m) > nm) a = m; else b = m; } return (a + b) / 2; };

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
const wide = nm => { const [v, u] = nm >= 1e6 ? [nm / 1e6, 'mm'] : nm >= 1e3 ? [nm / 1e3, 'µm'] : [nm, 'nm']; return word('lab.frame.across', { size: `${v >= 100 ? Math.round(v / 10) * 10 : v >= 10 ? Math.round(v) : v.toFixed(1)} ${u}` }); };

let askedAt = '', asksNow = null;   // the question over the picture, and where and why it came
let wantNow = 0, beat = 0, flared = 0, flare = 0, stay = 0, standingAt = '', plate = null, plateTo = null;   // plate: where the picture stands while reading (plateAt)
let last = performance.now(), clock = 0, held = false, on = 0, hash = '', stood = 1;
function tick(now) {
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));   // a frame's own time may lie before the page's first look at the clock
  last = now;
  if (words.isOpen()) { const p = words.place(); aim.zoom = p.zoom; aim.level = p.level; follow = p.follow; plateTo = plateAt(size[0], size[1], p.side, p.opening); idle = 0; }
  /* a wheel that has come to rest lets the level settle on the nearest stop, and the zoom on a place it is close to */
  if (!words.isOpen() && !idle && Number.isInteger(aim.level)) rest = aim.level;
  if (idle && now - idle > 500 && !drag) {
    /* one notch of a wheel is enough to go on to the next level: a small move commits, it does not fall back */
    const moved = aim.level - rest;
    if (Math.abs(moved) > 0.15) { const by = Math.sign(moved), has = LEVEL_IDS.map((l, i) => (l in placeAt(aim.zoom).levels ? i : -1)).filter(i => i >= 0 && (i - rest) * by > 0); aim.level = has.length ? has.reduce((a, i) => (Math.abs(i - aim.level) < Math.abs(a - aim.level) ? i : a)) : rest; } else aim.level = rest;
    for (const z of WAYS) if (Math.abs(aim.zoom - z) < 0.03) aim.zoom = z;
    idle = 0;
  }
  /* to a place before the level changes; back to Real before the zoom moves on */
  const zoomNow = dials.value('zoom'), real = dials.value('level') < 0.02;
  const place_ = [WAY.blocks, ZG, 1].find(z => aim.zoom === z && Math.abs(zoomNow - z) < 0.004);
  if (place_ === undefined) hand = null;   // a hand on the input is let go of when its place is left
  if (place_ !== undefined && aim.level > 0) stood = place_;
  dials.set('zoom', real ? aim.zoom : stood);
  dials.set('level', place_ !== undefined ? aim.level : 0);
  dials.set('heat', follow ? 1 : 0);
  dials.tick(dt, { still, hurry: 1 + 1.4 * dials.value('read') });   // a page can be scrolled faster than a journey is worth watching
  const zoom = dials.value('zoom'), shownLevel = dials.value('level'), weights = weightsAt(shownLevel), heat = dials.value('heat'), style = quieted(styleAt(weights), heat);
  /* the levels of the city of blocks are its own (places/invent); to the gate and the switch it is as good as Real */
  const city = zoom < ZG - 0.02 ? shownLevel : 0, level = shownLevel - city, idea = smooth(1.3, 2.8, city);
  kit.heat.value = heat;
  kit.beat.value = still ? 0 : now / 1000;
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
  const pose = poseAt(zoom), own = invent.frame(), lean = smooth(0.2, 2.3, city), tall = size[1] / size[0] > 1;
  stage.setStyle(style);
  kit.applyStyle(style, smooth(2500, 500, span));
  const center = [f.center[0] * near, mix(focusAt(span), f.center[1], near), f.center[2] * near];
  /* the frame's words take the foot of the page, so the picture sits a little above the middle */
/* among all the chips the picture's middle is the middle of them; by the one chip it is ours */
  const back = smooth(WAY.chip * 0.95, 0, zoom), [ox, oz] = trayAt(ours).map(v => back * (-0.5 * TRAY.pitch - v)), read = dials.value('read');
  /* the picture's own piece of the page: all of it while looking, a plate with a clean edge while reading */
  if (read < 0.01) plate = null;
  if (read > 0 && plateTo) plate = (plate ?? plateTo).map((v, i) => v + (plateTo[i] - v) * (still ? 1 : 1 - Math.exp(-dt / 0.14)));
  /* the question stands above the picture, so the picture leaves it room, most of all where it is tall */
  const room = (1 - read) * (1 - lean) * mix(0.05, 0.17, smooth(0.5, 0.56, zoom) * smooth(0.68, 0.62, zoom));
  const [W, H] = size, own_ = [0, 0, W, H], cut = plate ? own_.map((v, i) => mix(v, plate[i], read)) : own_, wideOf = Math.min(H / 1.12, W / 1.624);   // wideOf: how many pixels a span is
  const fit = Math.max(0.5, wideOf / Math.min(cut[2] - cut[0], (cut[3] - cut[1]) / 0.7));
  world.style.clipPath = plate ? `inset(${cut[1].toFixed(1)}px ${(W - cut[2]).toFixed(1)}px ${(H - cut[3]).toFixed(1)}px ${cut[0].toFixed(1)}px round ${(W > 900 ? 6 * read : 0).toFixed(1)}px)` : '';
  stage.setCamera({ span: Math.exp(mix(Math.log(span), Math.log(own.span * mix(tall ? 0.86 : 1, own.page, read)), lean)) * (1 + room) * mix(1, fit, read), aside: [(cut[0] + cut[2]) / 2 / W - 0.5, (cut[1] + cut[3]) / 2 / H - 0.5 + 0.3 * room - (tall ? 0.16 : 0.115) * lean * (1 - read)], center: [center[0] + ox, center[1] - span * 0.085 * Math.max(1, 1.6 * size[1] / size[0]) * (1 - read), center[2] + oz].map((v, i) => mix(v, own.center[i], lean)), tilt: Math.max(0.12, Math.min(1.45, mix(mix(pose.tilt, own.tilt, lean), f.tilt, near) + dials.value('tilt'))), shade: mix(1.5, 0.9, near), turn: mix(mix(pose.turn, own.turn, lean), f.turn, near) + dials.value('turn') });

  /* the input flips once a second where the level shows time slowed; elsewhere nothing visibly moves. A click takes it over */
  if (!held) clock += dt;
  const want = level > 1.3 ? hand ?? (clock % 2 < 1 ? 1 : 0) : 0;
  wantNow = want;
  on += (want - on) * (still ? 1 : 1 - Math.exp(-dt / 0.09));
  const supply = dials.value('supply'), push = pushAt(supply, threshold), hill = hillAt(on, push);
  const [w, h] = size, height = stage.camera.position.y - center[1];
  const top = smooth(0.4, 0.95, level), bend = smooth(1.05, 1.95, level);
  invent.update({ made, show: idea, heat, dt, still });
  chip.update({ away: idea, span, height, style, pixels: h, power: clamp((supply - DIALS.supply.min) / (DIALS.supply.max - DIALS.supply.min), 0, 1), fates: answer.fates, ours, heat, job, need: heat > 0 ? lowestOf() : null, dt, still, leave: Math.max(smooth(0.3, 0.8, smooth(ZG, 1, zoom)), smooth(0.1, 0.5, level)) });
  /* the gate stands on the switch's ground: while it is in view the ground takes the gate's cut and keeps the
     switch's own marks off */
  /* the heat of a flip, where it is made: it flares at the switch that carries the current, and fades */
  if (want !== flared) { flared = want; flare = 1; }
  flare *= Math.exp(-dt / 0.55);
  const each = (supply / 1.8) ** 2, step = v => Math.round(v * 20) / 20, moves = level > 1.3, X = SIZE.gatePitch / 2;
  const spots = heat > 0 ? { others: moves ? 0 : step(0.8 * each), at: [[-X, 0, 0], ...(atGate ? [[-X, SIZE.rowPitch, 0], [X, 0, step(each * (moves ? (want ? flare : 0) : 1))], [X, SIZE.rowPitch, step(each * (moves ? (want ? 0 : flare) : 1))]] : [[X, 0, step(each * (moves ? 0.25 + 0.75 * flare : 1))]])] } : null;
  place.update(atGate
    ? { level: 0, top, bend, melt: Math.max(0, level - 2), own: 0, weights, style, hill, on, flow: 0, heat: 0, dt, camera: stage.camera, near: chip.near(), spots }
    : { spots, level, weights, style, hill, on, flow: on * push, heat: (supply / 1.8) ** 2, dt, camera: stage.camera, near: chip.near() });
  gate.update({ level: atGate ? level : 0, style, on, want, push, supply, dt, camera: stage.camera, shown: chip.near() * (1 - smooth(0.3, 0.8, toSwitch) > 0 ? 1 : 0), lift: toSwitch, height });
  /* a real edge is a little round; a plain section is drawn crisp */
  kit.bevel.value = Math.max(mix(0.45, 0.1, smooth(0.1, 0.9, level)), span * 0.0012 * mix(1, 5, lean));
  const out = gate.output();
  words.clock(Math.max(0, Math.min(1, (level - 1.4) / 0.5)), want === 1, atGate ? word('lab.frame.input', { input: want, reads: out.reads === 'neither' ? word('lab.numbers.neither') : out.reads }) : word(want ? 'lab.frame.gateOn' : 'lab.frame.gateOff'));
  tell();

  frame.setZoom(zoom, wide(span));
  /* where this is, and what may be trusted here: always on screen */
  const c = standing(zoom, shownLevel, follow), said = wordsAt(c.address), fill = t => t.replace(/\{(\w+)\}/g, (all, k) => numbers[k] ?? all);
  words.show(c, LEVEL_IDS[Math.round(shownLevel)]);
  const making = c.level === placeAt(zoom).invent;
  if (document.body.classList.toggle('making', making) && !bench.on) { bench.on = true; make({}, false); }
  /* stay at a place a little, and it is on your page */
  if (c.address !== standingAt || zoom !== aim.zoom) { standingAt = c.address; stay = 0; } else if (!words.isOpen() && !question.now() && (stay += dt) > 1.6 && stay - dt <= 1.6) words.meet(c.address);
  frame.setFollow(heat);
  words.keeps(`${fill(said.keeps)} ${word('lab.frame.guess', { what: fill(said.guess) })}`);
  frame.setLevel(shownLevel, LEVEL_IDS.filter(l => l in placeAt(zoom).levels));
  /* one big question stands over the picture where the visitor stands still; what they are doing may bring up another */
  const p = placeAt(zoom), doing = follow ?? (answer.passes ? 'looking' : 'broken'), stands = Math.abs(zoom - p.zoom) < 0.012;
  if (stands && !making && askedAt !== `${p.id} ${doing}`) { askedAt = `${p.id} ${doing}`; asksNow = askAt(p.id, doing, visit.heard); visit.heard = [...visit.heard.filter(q => q !== asksNow), asksNow]; save(visit); }
  frame.setQuestion(making ? null : asksNow, stands && !question.now() ? 1 - Math.min(1, read * 2) : 0);
  document.body.style.setProperty('--read', read.toFixed(3));
  /* a name belongs to its level: between two levels neither level's names are in the way */
  const clear = v => smooth(0.5, 1, v);
  const pin = l => ({ ...l, w: clear(l.w), px: stage.project(...l.at) }), rule = b => ({ ...b, w: clear(b.w), a: stage.project(...b.from), b: stage.project(...b.to) });
  const sw = smooth(0.97, 1, zoom), gw = smooth(ZG - 0.02, ZG, zoom) * (1 - smooth(ZG + 0.005, ZG + 0.03, zoom));
  frame.setLabels([...place.labels(weights).map(l => ({ ...l, w: l.w * sw })), ...gate.labels(weights).map(l => ({ ...l, w: l.w * gw })), ...(idea > 0 ? invent.labels(idea) : chip.labels(span))].map(pin), plate && cut);
  frame.setBars([...place.bars(weights).map(b => ({ ...b, w: b.w * sw })), ...gate.bars(weights).map(b => ({ ...b, w: b.w * gw })), ...(idea > 0 ? [] : chip.bars(span))].map(rule));
  if (++beat % 3 === 0) look();
  touch.tick(dt);
  stage.render();

  const at = question.now() ? `#ask-${question.now()}` : Number.isInteger(shownLevel) && zoom === c.at[0] ? (making && !follow && count(made.columns) ? `#made-${codeOf(made.columns, made.need)}` : nameOf(c)) : hash.startsWith('#ask-') ? nameOf(find(standing(aim.zoom, aim.level, follow).address)) : hash;
  if (at !== hash) { hash = at; try { history.replaceState(null, '', at); } catch { /* a sandboxed page keeps its address */ } }
  window.__lab.frames++;
  requestAnimationFrame(tick);
}

{ const f = fatesAt; for (let v = 80; v <= 180; v++) { const i = f(v / 100).fates.indexOf(0); if (i >= 0) { ours = i; break; } } }
ask();
window.__lab = { ready: true, words, make, made, lay, invent, question, batch, look: (x, y) => { pointer = x === null ? null : [x, y]; look(); return under && { name: under.name, line: under.line, act: under.act ?? null }; }, click: () => act(under?.act), frames: 0, dials, stage, place, chip, gate, set, gateAt: ZG,
  /* for the look check: be at a zoom and a level at once */
  at: (zoom, level = 0, what = null) => { follow = what; dials.jump('heat', what ? 1 : 0); aim.zoom = zoom; aim.level = level; dials.jump('zoom', zoom); dials.jump('level', level); }, /* for the look check: set the gate's clock, and hold it there */
  clockAt: (t, hold = false) => { clock = t; held = hold; } };
requestAnimationFrame(tick);
