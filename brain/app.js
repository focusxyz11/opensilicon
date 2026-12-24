/* A brain beside today's machine: the same eight layers, one picture, and a line between the two that the hand moves. It is a page of
   its own, made of the lab's stage, stack, spine and matter, as the fab is; the names at the top left change between the ways of reading
   (kit/ways.js). The brain does not run in the race of the machines, for it does other work: what is compared is what does the same
   job (words/en/brain.js), and at the Package how much each spends on moving for what it spends on calculating (engines/moving.js).

   Two stacks lie at the same place, today's own and one whose plates are the brain's (places/brain/). Both are drawn by one camera, and
   of each the part on its side of the line is shown. aim: the layer to go to, or null for all of them; dials: open, 0 the pile to 1 one
   plate; deep, which one; seam, how far the line stands from the middle, -1 to 1; near, how far one thing has come forward; far, how much
   of the way is left. Address: `#gate`, or `#gate.speaks` close to one thing. */

import { createStage } from '../kit/stage.js';
import { createBoxes } from '../kit/boxes.js';
import { createDials } from '../kit/dials.js';
import { createTouch } from '../kit/touch.js';
import { createSpine } from '../kit/spine.js';
import { createWays, hashOf } from '../kit/ways.js';
import { stackStyle } from '../kit/styles.js';
import { leaving, arrived, stackAt, settling } from '../kit/flight.js';
import { createStack, TODAY, PILE, COUNT, viewOf } from '../places/stack/index.js';
import { mix, smooth } from '../places/stack/parts.js';
import { LAYERS } from '../lab/atlas.js';
import { valuesAt, waitAt } from '../lab/numbers.js';
import { word, part, labelsOf } from '../words/index.js';
import { SHARED } from '../places/brain/look.js';
import { upper } from '../places/brain/upper.js';
import { lower } from '../places/brain/lower.js';
import { nearer } from '../places/brain/near.js';
import moving, { PUSH } from '../engines/moving.js';
import { figure } from '../engines/data/facts.js';
import { brainFact, ofBrain } from '../engines/data/brain.js';
import { V_TOP } from '../engines/clock.js';
import SAID from '../words/en/brain.js';

const PROBLEM = 2, SIDE = ['brain', 'machine'], FROM = { whole: ['body-from-scans', 'brain-cells'], machine: ['brain-spends', 'body-from-scans'], package: ['brain-spends', 'body-from-scans'], chip: ['brain-cells', 'folded-sheet'], switch: ['gate-atoms', 'steep-gate'], atom: ['coat-of-water'] };
const BUSY = waitAt(1).busy / 100, NUMBERS = valuesAt({ supply: V_TOP, alive: 240, heat: 44, passes: true, reads: '0', least: 0.6, most: 0.67 }), waters = ofBrain('coat-of-water', 'waters');
const FILL = {
  watts: ofBrain('brain-spends', 'sugar'), boxWatts: (figure('nvidia-dgx-h100', 'power').value * 1000).toLocaleString('en-US'), all: ofBrain('brain-cells', 'all'), cells: Math.round(ofBrain('brain-cells', 'all') * ofBrain('brain-cells', 'sheet') / 100), switches: figure('nvidia-h100', 'transistors').value,
  thick: ofBrain('folded-sheet', 'thick'), step: ofBrain('steep-gate', 'step'), push: Math.round(PUSH), times: Math.round(PUSH / ofBrain('steep-gate', 'step')), charges: ['', 'one', 'two', 'three', 'four'][ofBrain('gate-atoms', 'charges')], waters: `${Math.floor(waters)} or ${Math.ceil(waters)}`
};
const say = (path, fill = {}) => { const s = path.split('.').reduce((o, k) => o?.[k], SAID); if (typeof s !== 'string') throw new RangeError(`no word at "${path}" (words/en/brain.js)`); return s.replace(/\{(\w+)\}/g, (all, k) => fill[k] ?? FILL[k] ?? all); };
const el = (tag, cls = '', text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, on) => { const b = el('button', cls); b.type = 'button'; b.addEventListener('click', on); return b; };
const put = (e, k, v) => { if (e[k] !== v) e[k] = v; }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const round = n => (n < 10 ? n.toFixed(1).replace('.0', '') : String(n > 40 ? Math.round(n / 5) * 5 : Math.round(n)));   // as fine as the sums are, and no finer

/* the world: today's stack at once, the brain's as soon as its shapes are here */
const world = document.querySelector('#world'), frame = document.querySelector('#frame'), stage = createStage(world), kit = createBoxes(stage), paper = stackStyle(), touch = createTouch(stage, kit);
world.setAttribute('role', 'img'); world.setAttribute('aria-label', say('about'));
const stacks = [null, createStack(stage, kit, TODAY.map((p, i) => (i === PROBLEM ? nearer(p) : p)))], NONE = LAYERS.map(() => 0);
const dials = createDials({
  open: { min: 0, max: 1, value: 0, speed: 0.62, gain: 0.9 }, deep: { min: 0, max: COUNT - 1, value: 0, speed: 0.46, gain: 0.7 }, seam: { min: -1, max: 1, value: -1, speed: 1.1, gain: 1.3 }, near: { min: 0, max: 1, value: 0, speed: 1.15, gain: 2.2 },
  far: { min: 0, max: 1, value: 1, tau: 0.1 }, turn: { min: -0.7, max: 0.7, value: 0, tau: 0.18 }, tilt: { min: -0.12, max: 0.45, value: 0, tau: 0.18 }
}), V = dials.value;

/* the frame */
const caption = el('section', 'caption'), keeps = el('div', 'keeps'), title = el('h1', 'now'), lead = el('p', 'lead now'), acts = el('div', 'acts'), names = el('div', 'names'), link = el('p', 'link'), tip = el('div', 'tip'), tipName = el('b'), tipLine = el('span'), seam = el('div', 'seam');
title.setAttribute('aria-live', 'polite'); keeps.id = 'keeps';
tip.append(tipName, tipLine);
const act = { down: button('big', () => go(aim === null ? PROBLEM : aim + 1)), back: button('', () => look(null)), story: el('a'), trust: button('trust', () => trust(!keeps.classList.contains('on'))) };
act.trust.setAttribute('aria-controls', 'keeps');
acts.append(...Object.values(act)); caption.append(keeps, title, lead, acts);
seam.innerHTML = '<b><svg width="20" height="14" viewBox="0 0 20 14" fill="none" stroke="#f5f2eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 1.5 7 6 12M14 2l4.5 5L14 12"/></svg></b>';
for (const [k, v] of Object.entries({ role: 'slider', tabindex: 0, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': say('seam') })) seam.setAttribute(k, v);
const heads = SIDE.map((_, s) => { const root = el('div', `side ${s ? 'right' : 'left'}`), name = el('strong'), bar = el('div', 'spends'), i = el('i'), sub = el('span'); bar.append(el('b'), i); root.append(name, bar, sub); return { root, name, bar, i, sub }; });
const foot = el('div', 'foot'), controls = el('div', 'controls'), control = el('div', 'control'), head = el('label', 'control-head'), share = el('output', 'volts'), slider = el('input');
Object.assign(slider, { type: 'range', min: 0, max: 100, step: 1, value: 100, id: 'far' }); head.htmlFor = 'far';
head.append(el('span', 'control-name', say('far.name')), share); control.append(head, slider); controls.append(control); foot.append(controls);
frame.append(names, ...heads.map(h => h.root), seam, link, caption, foot, tip);
let over = null, aim = null, close = null, wanted = null, before = performance.now(), frames = 0, t = 0, pointed = null, hold = null, lastHash = null, floor = 0, keepSeam = 0;
const spine = createSpine(frame, { onGo: i => go(i), onHome: () => go(null), onOver: i => { over = i; } }), ways = createWays(frame, 'brain');
const TAKES = LAYERS.map(l => ({ much: say(`layers.${l.id}.much`), of: say(`layers.${l.id}.of`), new: false }));

let W = 1, H = 1;
const resize = () => { stage.resize(); W = world.clientWidth; H = world.clientHeight; floor = 0; };
resize(); addEventListener('resize', resize);
const small = () => W <= 900, midOf = o => (small() ? W / 2 : mix(W * 0.385, W / 2, o)), wideOf = () => Math.min(H / 1.12, W / 1.624);
/* where the line stands: at the whole it keeps off the names and off the column beside the pile */
let columnAt = null;
const seamAt = () => { const out = small() ? 0 : 1 - V('open'); return clamp(midOf(V('open')) + V('seam') * W / 2, stacks[0] ? mix(26, W * 0.2, out) : -40, mix(W - 26, (columnAt ?? W) - 24, out)); };

/* where to go. A layer beside this one is reached through its door, a far one over the whole stack */
const trust = on => { keeps.classList.toggle('on', on); act.trust.setAttribute('aria-expanded', on); };
function look(thing) {
  if (thing && !close) keepSeam = dials.target('seam');
  if (!thing && close) dials.set('seam', keepSeam);
  if (thing) { const s = small() ? 0.7 : 1 - 2 * 344 / W; dials.set('seam', thing.side ? Math.min(keepSeam, -s) : Math.max(keepSeam, s)); }   // it gets the room it needs
  if (thing) close = thing;
  dials.set('near', thing ? 1 : 0); trust(false);
  leaving_ = !thing;
}
let leaving_ = false;
function go(k) { if (k !== null && (k < 0 || k >= COUNT)) return; look(null); aim = k; }
function steer() {
  const open = V('open'), deep = V('deep'), there = Number.isInteger(deep);
  if (V('near') > 0.3 && leaving_) return;
  if (aim === null) { if (there) dials.set('open', 0); else dials.set('deep', Math.round(deep)); return; }
  if (open === 0) { dials.jump('deep', aim); dials.set('open', 1); } else if (deep === aim) dials.set('open', 1); else if (open === 1 && Math.abs(aim - deep) < 1.001) dials.set('deep', aim); else if (there) dials.set('open', 0); else dials.set('deep', Math.round(deep));
}

/* a thing of one side, by its name: { side, id, spot } */
const spotOf = c => stacks[c.side]?.spots(Math.round(V('deep'))).find(s => s.id === c.id);
const tells = (side, k, id) => (side ? part(LAYERS[k].id, id, NUMBERS) : SAID.parts[LAYERS[k].id]?.[id] ? { name: say(`parts.${LAYERS[k].id}.${id}.name`), line: say(`parts.${LAYERS[k].id}.${id}.line`) } : null);

/* what is said under the picture; it changes with a short fade */
let saidKey = '', fading = 0;
function tell() {
  const k = V('open') > 0.5 ? Math.round(V('deep')) : null, id = k === null ? 'whole' : LAYERS[k].id, thing = close && !leaving_ && k !== null ? close : null, far = V('far');
  const state = id !== 'package' ? 'lead' : far > 0.97 ? 'now' : far < 0.04 ? 'none' : 'less', key = `${id}|${state}|${thing ? `${thing.side}.${thing.id}` : ''}`;
  if (key !== saidKey) {
    const fresh = () => {
      const w = thing && tells(thing.side, k, thing.id);
      put(title, 'textContent', w ? w.name[0].toUpperCase() + w.name.slice(1) : say(`layers.${id}.name`)); put(lead, 'textContent', !w ? say(`layers.${id}.${state}`) : thing.side ? w.line : say(`parts.${id}.${thing.id}.story`));
      put(act.down, 'textContent', k === null ? say('both') : k < COUNT - 1 ? `${word(`${LAYERS[k + 1].id}.rail`)} ↓` : say('whole')); put(act.back, 'textContent', say('back')); put(act.story, 'textContent', say('story')); put(act.trust, 'textContent', word('lab.frame.partly'));
      act.down.hidden = !!thing; act.back.hidden = !thing; act.trust.hidden = !!thing; act.story.hidden = !thing?.side; if (thing?.side) act.story.href = ways.root.firstChild.href.split('#')[0] + hashOf(`${id}/stack.${thing.id}`);
      keeps.replaceChildren(el('p', '', k === null ? say(`layers.${id}.keeps`) : say('real', { what: say(`layers.${id}.keeps`).replace(/^./, c => c.toLowerCase()) })), el('p', '', word('lab.frame.guess', { what: say(`layers.${id}.guess`) })));
      if (FROM[id]) { const p = el('p', '', `${say('from')} `); FROM[id].forEach((f, i) => { const { source, url } = brainFact(f), a = el('a', '', source); a.href = url; a.target = '_blank'; a.rel = 'noopener'; p.append(i ? ', ' : '', a); }); keeps.append(p); }
      heads.forEach((h, s) => { put(h.name, 'textContent', say(`layers.whole.${SIDE[s]}`)); put(h.sub, 'textContent', k === null ? '' : say(`layers.${id}.${SIDE[s]}`)); });
      for (const e of [title, lead]) e.classList.remove('away');
    };
    const soft = saidKey && saidKey.split('|')[0] + saidKey.split('|')[2] !== id + key.split('|')[2];
    saidKey = key; clearTimeout(fading); if (key.split('|')[0] !== id || soft) trust(false);
    if (soft && !still()) { for (const e of [title, lead]) e.classList.add('away'); fading = setTimeout(fresh, 180); } else fresh();
  }
  const spends = moving.run({ far }).values, on = id === 'package' && !thing;
  heads.forEach((h, s) => { h.bar.hidden = !on; if (on) { h.i.style.width = `${(spends[SIDE[s]] * (small() ? 0.85 : 1.75)).toFixed(1)}px`; put(h.sub, 'textContent', say('spends', { n: round(spends[SIDE[s]]) })); } });
  control.hidden = !on; put(share, 'textContent', say('far.share', { far: Math.round(far * 100) }));
  const c = document.body.classList; c.toggle('whole', k === null); c.toggle('sliding', on);
}

/* names on the picture, each on its own side of the line */
const tags = new Map();
function nameThem(x, foot_) {
  const deep = V('deep'), show = V('open') === 1 && Number.isInteger(deep) && !hold?.seam, seen = new Set(), taken = heads.filter(h => h.root.style.opacity > 0.1).map(h => h.root.getBoundingClientRect());
  if (show) stacks.forEach((st, side) => st?.names(deep).forEach(n => {
    const near = close && V('near') > 0.05, key = `${side}|${deep}|${n.id}`, text = n.door ? (side ? word(`${LAYERS[deep + 1].id}.rail`) : say(`layers.${LAYERS[deep].id}.next`)) : side ? labelsOf(LAYERS[deep].id, 'today')[n.name].replace(/\{(\w+)\}/g, (_, k) => NUMBERS[k]) : say(`labels.${n.name}`);
    if (near && !(close.side === side && close.id === n.id)) return;
    const p = stage.project(...n.at); let e = tags.get(key);
    if (!p) return;
    if (!e) { e = el('span', `label up${n.door ? ' door' : ''}`, text); e.setAttribute('role', 'button'); e.dataset.thing = n.id; e.addEventListener('click', () => (n.door ? go(deep + 1) : look({ side, id: n.id }))); names.append(e); tags.set(key, e); }
    const w = e.offsetWidth / 2 + 8, r = { left: p[0] - w, right: p[0] + w, top: p[1] - 50, bottom: p[1] - 18 };
    if (!((side ? r.left > x : r.right < x) && r.left > (small() ? 34 : 150) && r.right < W - 8 && r.top > 74 && r.bottom < foot_ - 6) || taken.some(q => q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top)) return;
    taken.push(r); seen.add(key);
    e.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px)`;
    e.dataset.lit = pointed?.side === side && pointed.id === n.id ? 'on' : '';
  }));
  for (const [key, e] of tags) { const on = seen.has(key); e.style.opacity = on ? 1 : 0; e.style.pointerEvents = on ? 'auto' : 'none'; if (!on && !key.includes(`|${deep}|`)) { e.remove(); tags.delete(key); } }
}

/* the picture: both sides by one camera, cut at the line */
const came = arrived(), settle = settling(came, stage, stacks[1], COUNT - 1);
leaving(() => (V('open') === 0 ? stackAt(stage, stacks[1], COUNT - 1, W, H) : null));
const fitted = (f, r) => ({ ...f, span: wideOf() / Math.min((r[2] - r[0]) / f.wide, (r[3] - r[1]) / f.high) }), lift = (f, i) => ({ ...f, center: [f.center[0], f.center[1] + stacks[1].yOf(i), f.center[2]] });
function lookAt(f, r) { stage.setCamera({ span: f.span, center: f.center, tilt: clamp(f.tilt + V('tilt'), 0.12, 1.45), turn: f.turn + V('turn'), shade: 0.8, aside: [(r[0] + r[2]) / 2 / W - 0.5, (r[1] + r[3]) / 2 / H - 0.5] }); }
const only = s => stacks.forEach((st, i) => { if (st) st.group.visible = i === s; });
function forward(s) {
  const near = V('near'), spot = close && close.side === s && near > 0 ? spotOf(close) : null;
  stage.forward(spot?.boxes ?? [], spot?.balls ?? [], close ? near : 0, 1);
}
function draw(dt) {
  const open = V('open'), deep = V('deep'), low = Math.floor(deep), f = deep - low, e = smooth(0, 1, open), x = seamAt(), cut = x / W, base = caption.getBoundingClientRect().top;
  floor = floor ? floor + (base - floor) * (still() ? 1 : 1 - Math.exp(-dt / 0.14)) : base;
  const top = small() ? 118 : 96, pile = small() ? [84, 104, W - 8, floor - 8] : [midOf(0) - W * 0.24, 48, midOf(0) + W * 0.24, floor - 10], plate = small() ? [40, top + 20, W - 6, floor - 10] : [205, top, W - 205, floor - 14], r = pile.map((v, k) => mix(v, plate[k], e));
  kit.applyStyle(paper, 0); stage.setStyle(paper); kit.heat.value = 0; kit.bevel.value = 0.22;
  /* at the whole one layer moves at a time, and the column tells of it */
  const cur = open < 0.5 ? over ?? Math.floor(t / 4.2) % COUNT : null, state = { still: still(), pace: LAYERS.map((_, k) => (open > 0.5 ? (k === low || k === low + Math.ceil(f) ? 1 : 0) : k === cur ? 0.7 : 0)), linked: null, busy: BUSY, made: BUSY, of: [NONE], troubles: [PROBLEM], far: V('far'), open: e };
  for (const st of stacks) if (st) { st.point(open === 0 ? over : null); st.tick(dt, state); }
  const sides = [stacks[0] && cut > 0 ? 0 : null, cut < 1 ? 1 : null].filter(s => s !== null);
  const last = s => (s ? { beside: sides.length > 1 ? cut : 0, seam: true } : { keep: true });
  let ends = null;
  if (f < 1e-4 || open < 1) {
    const i = Math.round(deep), A = fitted(PILE, r), B = lift(fitted(viewOf(i), r), i), eye = { span: Math.exp(mix(Math.log(A.span), Math.log(B.span), e)), tilt: mix(A.tilt, B.tilt, e), turn: mix(A.turn, B.turn, e), center: A.center.map((c, k) => mix(c, B.center[k], e)) };
    const spot = close && V('near') > 0 ? spotOf(close) : null, n = smooth(0, 1, V('near'));
    if (spot) { eye.span *= mix(1, 0.74, n); eye.center = eye.center.map((c, k) => mix(c, mix(spot.at[k], B.center[k], k === 1 ? 0.6 : 0.35), n)); }
    lookAt(eye, r);
    if (open === 0) settle(dt, still(), W, H);
    for (const s of sides) { only(s); stacks[s].show({ open: e, at: i, apart: 1, of: NONE, frame: 1 - V('near') }); forward(s); stage.render(last(s)); }
    ends = LAYERS.map((_, k) => stacks[1].cornersOf(k).map(c => stage.project(...c) ?? [0, 0]));
  } else {
    /* between two plates: each side goes through its own door (kit/app.js, "between two plates") */
    const A = fitted(viewOf(low), r), B = fitted(viewOf(low + 1), r), go_ = smooth(0, 1, f) * 0.35 + f * 0.65, show = smooth(0.42, 0.8, f);
    stage.forward([], [], 0);
    for (const s of sides) {
      const st = stacks[s]; only(s); st.show({ only: low, open: 1, at: low, of: NONE });
      const { at: door, scale } = st.doorOf(low), span = Math.exp(mix(Math.log(A.span), Math.log(B.span * scale), go_)), g = (A.span - span) / (A.span - B.span * scale), end = door.map((v, k) => v + scale * B.center[k]), eye = { span, center: A.center.map((c, k) => mix(c, end[k], g)), tilt: mix(A.tilt, B.tilt, go_), turn: mix(A.turn, B.turn, go_) };
      if (show < 1) { lookAt(lift(eye, low), r); stage.render(show > 0 ? { hold: true } : last(s)); }
      if (show > 0) { st.show({ only: low + 1, open: 1, at: low + 1, of: NONE }); lookAt(lift({ ...eye, span: span / scale, center: eye.center.map((c, k) => (c - door[k]) / scale) }, low + 1), r); stage.render({ ...last(s), under: 1 - show }); }
    }
  }
  /* the line and what it parts */
  const said = V('open') === 1 && f > 0 ? smooth(0.12, 0, Math.min(f, 1 - f)) : clamp(Math.abs(2 * open - 1) * 1.7 - 0.7, 0, 1);
  seam.style.transform = `translateX(${x.toFixed(1)}px)`; seam.classList.toggle('low', !small() && x < 330); seam.style.visibility = stacks[0] ? '' : 'hidden'; seam.setAttribute('aria-valuenow', Math.round(cut * 100));
  frame.style.setProperty('--foot', `${Math.max(0, H - floor + 14).toFixed(0)}px`); frame.style.setProperty('--said', said.toFixed(3)); frame.style.setProperty('--mid', `${midOf(0).toFixed(0)}px`);
  const edge = small() ? [60, 120] : [170, 290], ways_ = small() ? 0 : 270;
  heads[0].root.style.right = `${(W - x + 30).toFixed(1)}px`; heads[1].root.style.left = `${(x + 30).toFixed(1)}px`;
  heads[0].root.style.opacity = (smooth(edge[0] + ways_, edge[1] + ways_, x) * said * (stacks[0] ? 1 : 0)).toFixed(2); heads[1].root.style.opacity = (smooth(edge[0], edge[1], W - x) * said).toFixed(2);
  put(link, 'textContent', f > 0 && open === 1 ? say(`layers.${LAYERS[low].id}.down`) : ''); link.style.opacity = (smooth(0.1, 0.32, f) * smooth(0.95, 0.78, f)).toFixed(2);
  const column = ends && !small() ? Math.max(...LAYERS.map((_, k) => stage.project(...stacks[1].edgeOf(k))?.[0] ?? 0)) + 54 : null, whole = open < 0.5;
  if (whole) columnAt = column;
  if (whole && column) document.body.style.setProperty('--beside', `${Math.round(2 * (column - midOf(0)) - 24)}px`);
  spine.update({ gathered: smooth(0, 1, open), ends, column: column !== null && W - column > 250 ? column : null, at: deep, problem: PROBLEM, there: !whole && Math.round(deep) === PROBLEM, show: 1, width: '', wires: '', named: open < 0.5 ? over : null, active: cur, takes: TAKES });
  ways.at(aim === null ? null : LAYERS[aim].id);
  nameThem(x, floor);
}

/* the hand */
const sideOf = px => (stacks[0] && px < seamAt() ? 0 : 1);
function under(e) {
  const st = stacks[sideOf(e.clientX)], open = V('open'), deep = V('deep');
  if (!Number.isInteger(deep) || (open > 0 && open < 1)) return null;
  const { o, d } = touch.ray(e.clientX, e.clientY, W, H), hit = st.pick(o, d, open, deep);
  return hit && { side: sideOf(e.clientX), ...hit };
}
function point(e) {
  const hit = e && under(e), spot = hit?.spot, told = spot && !spot.door ? tells(hit.side, V('deep'), spot.id) : null, door = spot?.door;
  over = V('open') === 0 ? hit?.plate ?? null : null; pointed = spot ? { side: hit.side, id: spot.id } : null;
  world.classList.toggle('can', !!(hit && (hit.plate !== undefined || spot)));
  tip.classList.toggle('on', !!(told || door) && !(close && !leaving_));
  if (told) { put(tipName, 'textContent', told.name[0].toUpperCase() + told.name.slice(1)); put(tipLine, 'textContent', told.line); } else if (door) { put(tipName, 'textContent', word(`${LAYERS[V('deep') + 1].id}.rail`)); put(tipLine, 'textContent', hit.side ? say(`layers.${LAYERS[V('deep') + 1].id}.machine`) : say(`layers.${LAYERS[V('deep')].id}.down`)); }
  if (e) tip.style.translate = `${Math.min(W - 290, e.clientX + 18)}px ${Math.max(10, e.clientY - 64)}px`;
}
world.addEventListener('pointerdown', e => { trust(false); hold = { x: e.clientX, y: e.clientY, went: 0 }; world.setPointerCapture(e.pointerId); });
world.addEventListener('pointermove', e => {
  if (!hold) { if (e.pointerType === 'mouse') point(e); return; }
  const dx = e.clientX - hold.x, dy = e.clientY - hold.y; hold.went += Math.abs(dx) + Math.abs(dy); hold.x = e.clientX; hold.y = e.clientY;
  if (hold.went > 5) { dials.nudge('turn', -dx * 0.0045); dials.nudge('tilt', dy * 0.003); tip.classList.remove('on'); }
});
world.addEventListener('pointerup', e => { const tap = hold && hold.went < 6; hold = null; if (!tap) return; const hit = under(e); if (hit?.plate !== undefined) go(hit.plate); else if (hit?.spot?.door) go(V('deep') + 1); else if (hit?.spot && tells(hit.side, V('deep'), hit.spot.id)) look({ side: hit.side, id: hit.spot.id }); else if (close && !leaving_) look(null); tip.classList.remove('on'); });
for (const ev of ['pointercancel', 'pointerleave']) world.addEventListener(ev, () => { hold = null; point(null); });
const drag = px => { dials.jump('seam', clamp((clamp(px, 26, W - 26) - midOf(V('open'))) / (W / 2), -1, 1)); keepSeam = V('seam'); };
seam.addEventListener('pointerdown', e => { seam.setPointerCapture(e.pointerId); hold = { seam: true }; e.preventDefault(); seam.focus({ preventScroll: true }); });
seam.addEventListener('pointermove', e => { if (hold?.seam) drag(e.clientX); });
for (const ev of ['pointerup', 'pointercancel']) seam.addEventListener(ev, () => { hold = null; });
seam.addEventListener('dblclick', () => dials.set('seam', 0));
slider.addEventListener('input', () => dials.set('far', slider.value / 100));
let sum = 0, rolled = 0;
addEventListener('wheel', e => {
  e.preventDefault(); const now = performance.now(); if (now - rolled > 260) sum = 0; rolled = now;
  if (!dials.settled() || (aim ?? -1) !== (V('open') ? V('deep') : -1)) { sum = 0; return; }
  sum += e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY; if (Math.abs(sum) > 90) { step(Math.sign(sum), e); sum = 0; }
}, { passive: false });
function step(by, e) { if (aim === null) { if (by > 0) go(e ? under(e)?.plate ?? 0 : 0); } else if (aim + by < 0) go(null); else go(aim + by); }
addEventListener('keydown', e => {
  if (e.target.matches('input') && !['Escape'].includes(e.key)) return;
  const along = { ArrowLeft: -0.08, ArrowRight: 0.08 }[e.key], by = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (along && stacks[0]) drag(seamAt() + along * W / 2); else if (by) step(by); else if (e.key === 'Escape') { if (close && !leaving_) look(null); else go(null); } else return;
  e.preventDefault();
});

/* its address */
function be(hash) {
  const [place, id] = hash.replace('#', '').split('.'), k = LAYERS.findIndex(l => l.id === place);
  aim = k < 0 ? null : k; dials.jump('open', k < 0 ? 0 : 1); if (k >= 0) dials.jump('deep', k);
  if (close && stacks[0]) dials.set('seam', keepSeam);
  close = null; leaving_ = false; dials.jump('near', 0);
  const side = [0, 1].find(s => id && stacks[s]?.spots(Math.max(0, k)).some(q => q.id === id && !q.door)); wanted = id && side === undefined && !stacks[0] ? id : null;
  if (side !== undefined) look({ side, id });
}
be(location.hash); addEventListener('hashchange', () => { if (location.hash !== lastHash) be(location.hash); });

let opened = false;
function tick(now) {
  if (opened) requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - before) / 1000); before = now; if (!still()) t += dt; SHARED.uTime.value = t;
  steer(); if (!hold && (dials.target('open') !== V('open') || !Number.isInteger(V('deep')))) { dials.set('turn', 0); dials.set('tilt', 0); }
  dials.tick(dt, { still: still() });
  if (leaving_ && V('near') === 0) { close = null; leaving_ = false; }
  tell(); draw(dt); touch.hide();
  if (dials.settled() && !hold && V('open') === (aim === null ? 0 : 1) && (aim === null || V('deep') === aim)) { const h = aim === null ? '' : `#${LAYERS[aim].id}${close && !leaving_ ? `.${close.id}` : ''}`; if (h !== lastHash) { lastHash = h; history.replaceState(null, '', h || location.pathname + location.search); } }
  frames++;
}
tick(performance.now()); opened = true; requestAnimationFrame(tick);

(async () => {
  const load = async f => { const r = await fetch(new URL(`../places/brain/data/${f}.json`, import.meta.url)); if (!r.ok) throw new Error(f); return r.json(); };
  const [person, cut, gate] = await Promise.all(['person', 'cut', 'gate'].map(load)), data = { person, cut, gate };
  stacks[0] = createStack(stage, kit, [...upper(data), ...lower(data)]);
  dials.set('seam', 0); if (wanted) be(`#${LAYERS[aim].id}.${wanted}`);
  document.body.dataset.ready = '';
})().catch(e => { lead.textContent = say('failed'); console.error(e); });

window.__brain = { get ready() { return !!stacks[0]; }, get frames() { return frames; }, be, look, go, dials, stacks, stage, get tags() { return [...tags.values()].filter(e => e.style.opacity === '1').map(e => e.textContent); } };
