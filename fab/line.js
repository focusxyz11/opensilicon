/* The factory that a visitor redesigns: its words, its two sliders, the two houses that can be dragged, the machines that can
   be gone into and exchanged, and the strip at the foot of the page: two years, lap after lap, and how good the chips are at the end of each.
   A hand on the strip moves time, and then one wafer is followed through the floor (follows). The engine (engines/lap.js) judges;
   the picture is places/fab/line.js. fab/app.js puts it on the page and asks it to draw. */

import { createLine, farOf, houseAt, standAt } from '../places/fab/line.js';
import run, { lapOf, whereAt, sameIn, PLACES, codeOf, NAMES, goodAfter, holdsOf, fasterBy, FILMS, TODAY, GOAL, YEAR, BOX, GOOD, FIRST, yearsToGood } from '../engines/lap.js';
import { runEngine } from '../engines/contract.js';
import { ACCENT, INK } from '../kit/styles.js';
import { first } from '../kit/touch.js';
import { THINGS, meet } from './things.js';
import { TOOLS } from './tools.js';
import { speedAt, breaksAt } from '../engines/tools/print.js';

const FEWER = 0.75, PACE = 6, EDGE = 11, SPAN = GOAL.years * YEAR;   // days that go by in a second; and those of the strip
const HAND = '#3b73e8', KIND = { work: ACCENT, box: '#e0dbcd', queue: '#bbb5a6', road: '#dcc9a0' };
const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
const put = (e, k, v) => { if (e[k] !== v) e[k] = v; }, round = v => String(Math.round(v)), in100 = v => round(100 * v);

export function createRedesign({ stage, kit, frame, names, say, still }) {
  const fresh = () => ({ ...TODAY, floor: [...TODAY.floor] }), scene = createLine(stage, kit), state = fresh(), shown = { ...TODAY }, ways = new Set(), knobs = {};
  /* what is looked at closely: { id, i: its place, if it is a machine, part: a part of that machine, n: which one of several, at: the point that was meant };
     near, 0 to 1: how close the view has come. looks: how it is looked at, eased, so that the view goes over from one thing to the next */
  let focus = null, want = 0, near = 0, looks = null;
  /* the light is set in the machine that prints, and is the same number here: what a hand does there reaches the factory. last: what was changed last */
  Object.defineProperty(state, 'light', { enumerable: true, get: () => scene.inside.hands.print.light, set: v => { scene.inside.hands.print.light = v; } });
  let last = null, had = { ...state };
  const panel = el('section', 'knobs'), strip = el('section', 'laps'), canvas = el('canvas'), legend = el('p'), houses = {};
  const knob = (id, min, max, step) => {
    const row = el('label'), head = el('span', 'knob-head'), name = el('b', '', say(`line.${id}`)), value = el('output'), input = el('input');
    Object.assign(input, { type: 'range', min, max, step, value: state[id] });
    input.setAttribute('aria-label', say(`line.${id}`));
    input.addEventListener('input', () => { state[id] = Number(input.value); });
    knobs[id] = input;
    head.append(name, value); row.append(head, input); panel.append(row);
    return { input, value };
  };
  /* one slider to begin with; the other two come when they are asked for, or when something has set them */
  const full = knob('start', 0.3, 1.2, 0.01), others = el('button', 'others', say('line.others')), together = knob('together', 1, BOX, 1), films = knob('films', 0, FILMS, 1), told = el('p');
  others.type = 'button'; others.addEventListener('click', () => { panel.classList.remove('few'); together.input.focus(); }); panel.classList.add('few');
  panel.append(others, told);
  /* day: where time stands on the strip; follows: a hand has moved it, and one wafer is followed until the whole factory is asked for again; trail, 0 to 1: how far
     the picture has gone over to that. goal: a day time goes on to by itself, when one looks into the machine the wafer waits before */
  let day = 0, follows = false, trail = 0, goal = null, holds = false, me = null, lapWas = null;
  const parts = Object.fromEntries(Object.keys(KIND).map(id => { const s = el('span'), i = el('i'), b = el('b'); i.style.background = KIND[id]; s.append(i, el('span', '', say(`line.parts.${id}`)), b); legend.append(s); return [id, b]; }));
  strip.append(canvas, legend);
  Object.entries({ role: 'slider', tabindex: 0, 'aria-label': say('line.follow.hand'), 'aria-valuemin': 0, 'aria-valuemax': SPAN }).forEach(([k, v]) => strip.setAttribute(k, v));
  const moveTo = d => { day = Math.max(0, Math.min(SPAN - 0.01, d)); follows = true; goal = null; }, byHand = e => moveTo((e.clientX - canvas.getBoundingClientRect().left - EDGE) / (canvas.clientWidth - 2 * EDGE) * SPAN);
  canvas.addEventListener('pointerdown', e => { if (e.button) return; holds = true; canvas.setPointerCapture(e.pointerId); byHand(e); });
  canvas.addEventListener('pointermove', e => { if (holds) byHand(e); });
  for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, () => { holds = false; });
  strip.addEventListener('keydown', e => { const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -14, PageUp: 14 }[e.key]; if (!by) return; e.preventDefault(); e.stopPropagation(); moveTo(day + by); });
  const clock = el('p', 'slowed');
  frame.append(panel, strip, clock);

  /* the houses, by their names: dragged along the road, or moved with the arrow keys */
  let drag = null, held = null, moved = false;
  for (const id of ['masks', 'pack']) {
    const b = houses[id] = el('button', `house ${id}`), n = el('span', '', say(`line.houses.${id}`)), s = el('small');
    b.type = 'button'; b.append(n, s); b.small = s;
    {
      b.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); b.focus(); take(id, e); });
      b.addEventListener('click', () => { if (!moved) look(id); });
      b.addEventListener('keydown', e => { const by = { ArrowLeft: -0.125, ArrowRight: 0.125 }[e.key]; if (!by) return; e.preventDefault(); e.stopPropagation(); state[id] = Math.max(0, Math.min(1, state[id] + by * (id === 'masks' ? -1 : 1))); });
    }
    names.append(b);
  }
  /* and those that stay where they are. A name leads to the thing itself */
  for (const id of ['crystal', 'hall', 'chip']) { const b = houses[id] = el('button', 'house kind', say(`line.houses.${id}`)); b.type = 'button'; b.addEventListener('click', () => look(id)); names.append(b); }
  /* the kinds, by their names: the one with the longest wait says how long. A name leads to its machine */
  const kinds = Object.fromEntries(NAMES.map(k => { const b = el('button', 'house kind', ''), n = el('span', '', say(`line.kinds.${k}.name`)), s = el('small'); b.type = 'button'; b.append(n, s); b.small = s; b.addEventListener('click', () => { const i = state.floor.indexOf(k); if (i >= 0) go(i); }); names.append(b); return [k, b]; }));
  /* the one that is followed, by its name: in the factory how long it has been where it is, in an open machine which wafer it is. It leads into the machine */
  const mine = el('button', 'house kind long mine'), mineName = el('span'), mineLong = el('small'); mine.type = 'button'; mine.append(mineName, mineLong); mine.addEventListener('click', () => { if (me?.slot !== undefined && !want) go(me.slot); }); names.append(mine);
  /* the parts of a machine that is cut open, by name */
  const parts_ = new Map(), nameParts = small => {
    const list = near > 0.5 && focus?.i !== undefined && scene.isCut(state.floor[focus.i]) ? scene.inside.names(state.floor[focus.i]) : [], show = list.length && !focus.part ? Math.min(1, near * 4 - 3) : 0;
    for (const { id, at, left, light } of list) { let b = parts_.get(id); if (!b) { b = el('button', `part${light ? ' light' : ''}`, say(`things.line.${id}.short`)); b.type = 'button'; b.addEventListener('click', () => look(id)); names.append(b); parts_.set(id, b); } const p = stage.project(...at); /* on a small page only what nobody could guess is named: the sentence below names the rest */
      const on = show > 0.05 && p && !(id === TOOLS[state.floor[focus.i]].wafer && ownIn()) && (!small || (!light && ['spot', 'trench', 'filled', 'flat', 'film'].includes(id))); if (p && small) p[0] = Math.max(p[0], b.offsetWidth / 2 + 6);
      b.style.opacity = show; b.style.visibility = on ? '' : 'hidden'; if (p) b.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) translate(${left ? 0 : -50}%, 0)`; }
    for (const [id, b] of parts_) if (!list.some(q => q.id === id)) b.style.visibility = 'hidden';   // those of another machine too, from which one has just come
  };
  /* whether the open machine has the wafer in it that is followed */
  const ownIn = () => follows && focus?.i !== undefined && me?.inside && me.slot === focus.i;
  /* into the machine it waits before: it is its turn now */
  const go = i => { focus = { id: state.floor[i], i, part: null }; want = 1; if (follows && me?.slot === i && me.at === i && me.does !== 'work') { const l = lapOf(state), n = l.course.findIndex(q => q.kind === me.kind && q.does === 'work'); goal = day - (day % l.days) + l.course.slice(0, n).reduce((a, q) => a + q.days, 0) + l.course[n].days / 2; } };
  /* any other thing: by its key, and the point that was meant, if one was */
  function look(id, at = null, n = null) {
    if (NAMES.includes(id)) { go(follows && me?.kind === id && me.slot !== undefined ? me.slot : Math.max(0, state.floor.indexOf(id))); return; }
    const of = THINGS.line[id].of;
    if (of) { if (focus?.i === undefined || state.floor[focus.i] !== of) go(Math.max(0, state.floor.indexOf(of))); if (state.floor[focus.i] === of) focus = { ...focus, part: id }; want = 1; return; }
    const l = lapOf(state);
    focus = { id, at, n: n ?? (id === 'waits' ? state.floor.indexOf(longestOf(l)) : 0) }; want = 1;
  }
  const longestOf = l => NAMES.reduce((a, k) => (l.waits[k] > l.waits[a] ? k : a));
  const idNow = () => (focus ? focus.part ?? (focus.i === undefined ? focus.id : state.floor[focus.i]) : null);
  /* what it is made of just now */
  function boxesNow() {
    if (!focus) return [];
    if (focus.i !== undefined && scene.isCut(state.floor[focus.i])) return [scene.wholeOf(focus.i), ...(ownIn() ? scene.boxNow() : [])];   // in a machine that is cut open the light shines on, whichever part one is near
    if (focus.part) return scene.partsOf(focus.i, state.floor[focus.i]).find(p => p.id === focus.part)?.boxes ?? [];
    if (focus.i !== undefined) return [scene.wholeOf(focus.i)];
    const all = scene.things().filter(s => s.id === focus.id);
    return (all.find(s => s.n === focus.n) ?? all[0])?.boxes ?? [];
  }
  /* how it is looked at: a machine from its front, a part of it from nearer, what runs over the whole floor at the point that was meant */
  function looksAt() {
    const q = boxesNow(), box = q.length ? q.reduce((a, b) => a.map((v, k) => (k % 2 ? Math.max(v, b[k]) : Math.min(v, b[k])))) : null;
    if (focus.i !== undefined && scene.isCut(state.floor[focus.i])) { const p = standAt(focus.i), q = scene.inside.looksOf(state.floor[focus.i], focus.part); return { ...q, x: p.x + q.x, z: p.z + q.z }; }
    if (focus.i !== undefined) { const p = standAt(focus.i); if (!focus.part || !box) return { x: p.x, y: 2.9, z: p.z + p.to * 0.5, wide: 18, high: 15, tilt: 0.68, turn: 0.42 * p.to }; return { x: (box[0] + box[1]) / 2, y: (box[2] + box[3]) / 2, z: (box[4] + box[5]) / 2, wide: Math.max(10, (box[1] - box[0]) * 1.5), high: 11, tilt: 0.5, turn: 0.42 * p.to }; }
    if (!box) return looks ?? { x: 0, y: 0, z: 0, wide: 40, high: 20, tilt: 0.6, turn: 0.2 };
    const most = 40, mid = k => { const a = box[2 * k], b = box[2 * k + 1]; if (b - a <= most) return (a + b) / 2; const v = focus.at?.[k] ?? (a + b) / 2; return Math.max(a + most / 2, Math.min(b - most / 2, v)); }, size = k => Math.min(most, box[2 * k + 1] - box[2 * k]);
    return { x: mid(0), y: mid(1), z: focus.id === 'track' && focus.at ? focus.at[2] : mid(2), wide: Math.max(12, 1.15 * size(0) + size(2) * 0.45), high: Math.max(8, 1.1 * size(1) + size(2) * 0.6), tilt: focus.id === 'fans' ? 0.42 : 0.6, turn: 0.24 };
  }
  const per = () => { const a = stage.project(0, 0, 0), b = stage.project(40, 0, 0); return a && b ? 40 / Math.max(1, b[0] - a[0]) : 1; };
  function take(id, e) { moved = false; drag = { id, x: e.clientX, from: houseAt(state[id]), per: per() }; }
  addEventListener('pointermove', e => {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x) > 4) moved = true;
    if (!moved) return;
    const by = (e.clientX - drag.x) * drag.per * (drag.id === 'masks' ? -1 : 1), far = farOf(drag.from + by);
    state[drag.id] = far < 0.06 ? 0 : far;
  });
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { drag = null; });

  /* two years of laps, drawn as long as they take */
  let drawnAs = '';
  function draw2(l, now) {
    const W = strip.clientWidth, H = 74, D = Math.min(2, devicePixelRatio || 1), key = [W, D, l.days.toFixed(2), l.work.toFixed(1), l.box.toFixed(1), l.road.toFixed(1), l.waits.print.toFixed(1), l.films.toFixed(1), l.broken, now.toFixed(2), trail.toFixed(2)].join();
    if (!W || key === drawnAs) return;
    drawnAs = key;
    if (canvas.width !== W * D) { canvas.width = W * D; canvas.height = H * D; canvas.style.height = `${H}px`; }
    const g = canvas.getContext('2d'), x = d => EDGE + (W - 2 * EDGE) * d / SPAN, y = 40, h = 13;
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    /* in the order in which a wafer meets it. While one is followed, the time it is in just now stands out */
    const run_ = l.course.map(q => [q.does, q.days]), lap = Math.floor(now / l.days), here = whereAt(l, now).i; let mark = null;
    for (let from = 0, n = 0; from < SPAN; from += l.days, n++) {
      let d = from;
      for (const [i, [kind, long]] of run_.entries()) { const a = x(d), b = x(Math.min(SPAN, d + long)), on = n === lap && i === here; d += long; if (on) mark = [a, b]; if (b > a) { g.globalAlpha = on ? 1 : 1 - 0.55 * trail; g.fillStyle = KIND[kind]; g.fillRect(a, y, b - a + 0.3, h); } if (d >= SPAN) break; }
      g.globalAlpha = 1;
    }
    /* at the end of each lap, how many chips in a hundred are good: a round that fills */
    const wide = (W - 22) * l.days / SPAN, r = Math.max(4, Math.min(10, wide * 0.42)), all = Math.floor(SPAN / l.days);
    let had = false;
    for (let n = 0; n <= all; n++) {
      const good = l.broken ? 0 : goodAfter(n, l.films), cx = x(n * l.days), cy = y - 15, enough = good >= GOOD;
      g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      g.fillStyle = enough ? ACCENT : INK; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * good); g.closePath(); g.fill();
      g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
      if (n) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(cx - 0.75, y, 1.5, h); }
      const first = enough && !had; had ||= enough;
      if (wide > 34 ? n < all || all === 0 || x(SPAN) - cx > 6 || n === all : n === 0 || first) { g.fillStyle = enough ? ACCENT : INK; g.font = '600 12px Inter, system-ui, sans-serif'; g.textAlign = n === 0 ? 'left' : 'center'; g.fillText(in100(good), n === 0 ? cx - r + 1 : Math.min(cx, W - 9), cy - r - 4); }
    }
    /* the hand: a line over the strip, and below it what is taken hold of, as on every slider */
    const m = x(now);
    if (mark && trail > 0.02) { g.globalAlpha = trail; g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(mark[0] - 0.75, y - 0.75, Math.max(2, mark[1] - mark[0]) + 1.5, h + 1.5); g.globalAlpha = 1; }
    g.fillStyle = INK; g.fillRect(m - 0.75, y - 3, 1.5, h + 8); g.fillStyle = HAND; g.beginPath(); g.arc(m, y + h + 12, 7, 0, 7); g.fill();
  }

  const phase = () => (me.where === 'line' ? 'line' : me.where), named = k => say(`line.kinds.${k}.name`);
  function tellMine(l, small) {
    const own = ownIn() && scene.isCut(me.kind), part = own && scene.partsOf(focus.i, me.kind).find(p => p.id === TOOLS[me.kind].wafer)?.boxes[0], far = (1 - Math.min(1, near * 3)) * Math.max(0, trail * 3 - 2), close = part && !focus.part ? Math.max(0, near * 4 - 3) : 0, show = Math.max(far, close);
    const at = show > 0.05 ? stage.project(...(close > far ? [(part[0] + part[1]) / 2, part[2], part[5]] : me.tag)) : null;
    mine.style.opacity = show; mine.style.visibility = at ? '' : 'hidden';
    if (!at) return;
    put(mineName, 'textContent', say(`line.follow.${phase()}.mine`)); put(mineLong, 'textContent', close > far ? '' : say('line.follow.days', { into: Math.max(1, Math.ceil(me.into)), long: Math.max(1, round(me.days)) })); mineLong.hidden = close > far;
    { const half = mine.offsetWidth / 2 + 6; at[0] = Math.max(half, Math.min(innerWidth - half, at[0])); }   // on a small page too all of it can be read
    mine.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px) translate(-50%, ${close > far ? '4px' : '-100%'})`;
  }
  /* while one is followed the words under the picture are about it */
  function tellFollowed(l) {
    const f = { kind: me.kind ? named(me.kind) : '', others: round(state.together) - 1, long: (n => (n < 2 ? say('line.follow.one') : say('line.follow.many', { n })))(Math.round(me.days)), days: round(l.days), layers: round(l.layers) };
    return { name: say(`line.follow.${phase()}.${me.does}`, f), lead: say(me.kind ? 'line.follow.lead' : 'line.follow.leadHouse', f), into: me.slot !== undefined && me.slot !== null ? say('line.follow.into', f) : '' };
  }

  let judged = null, was = '';
  return {
    scene, panel, strip, state,
    go, look, leave() { want = 0; }, inside: () => want > 0, near: () => near, thing: idNow, boxes: boxesNow, open: () => focus?.i !== undefined && near > 0.9,
    /* whether the machine that is open is one that is cut open (places/fab/inside/) */
    cut: () => focus?.i !== undefined && scene.isCut(state.floor[focus.i]),
    /* the one thing a hand changes in it */
    hand(id) { const k = focus?.i !== undefined && state.floor[focus.i], t = TOOLS[k]; return t?.on.includes(id) ? t.hand(scene.inside.hands[k], say) : null; },
    at(id) { look(id); near = 1; looks = null; },
    /* where these things lie, all of a kind of them; what is small takes the floor round it along */
    allOf: ids => ids.flatMap(id => (NAMES.includes(id) ? state.floor.flatMap((k, i) => (k === id ? [scene.wholeOf(i)] : [])) : scene.things().filter(s => s.id === id).flatMap(s => s.grip ?? s.boxes))),
    /* what lies under a ray: a part of the machine that stands open, a machine, or whatever else stands here; again, the way to look at it */
    meets(o, d) {
      const part = focus?.i !== undefined && near > 0.9 ? meet(o, d, scene.partsOf(focus.i, state.floor[focus.i]), first) : null;
      if (part) return { ...part, go: () => look(part.id) };
      const i = scene.pick(o, d), m = i === null ? null : { id: state.floor[i], i, boxes: [scene.boxOf(i)] }, other = meet(o, d, scene.things(), first), far = m && first(o, d, [scene.boxOf(i)]).t;
      if (m && !(other && !other.soft && other.t < far)) return { ...m, go: () => go(i) };
      return other && { ...other, go: () => look(other.id, other.at, other.n) };
    },
    /* what the hand can do to a thing of the factory; the engine says at once what comes of it */
    acts(id) {
      const set = (k, v) => { state[k] = v; if (knobs[k]) knobs[k].value = v; }, flip = (k, on, off, a, b) => [{ says: () => say(`closer.${state[k] === on ? b : a}`), on: () => set(k, state[k] === on ? off : on) }];
      if (NAMES.includes(id)) return NAMES.map(k => ({ says: () => say(`line.kinds.${k}.name`), pressed: () => state.floor[focus.i] === k, on: () => { const f = [...state.floor]; f[focus.i] = k; state.floor = f; focus.part = null; } }));
      return { masks: () => flip('masks', 0, TODAY.masks, 'nearer', 'away'), pack: () => flip('pack', 0, TODAY.pack, 'nearer', 'away'), track: () => flip('together', 1, BOX, 'few', 'many'), waits: () => flip('start', FEWER, TODAY.start, 'fewer', 'all'), chip: () => [{ says: () => say(`closer.${state.films ? 'none' : 'films'}`), on: () => set('films', state.films ? 0 : Math.round(FILMS / 3)) }] }[id]?.() ?? [];
    },
    /* the numbers of its story, as the factory stands */
    fill(id) {
      const at = focus?.i !== undefined && state.floor[focus.i], few = TOOLS[at]?.fill(scene.inside.hands[at]) ?? {};
      const l = lapOf(state), k = NAMES.includes(id) ? id : null, f = { ...few, lap: round(l.days), days: round(l.parts[id]?.days ?? 0), many: k ? round(l.count[k]) : round(state.together), box: round(l.box), queue: round(l.queue), longest: say(`line.kinds.${longestOf(l)}.name`), held: round(holdsOf(state.films)), mind: round(holdsOf(FILMS)) };
      return k ? { ...f, busy: in100(l.busy[k]), here: round(l.waits[k]), others: round(state.together) - 1, work: round(l.course.find(q => q.kind === k && q.does === 'work')?.days ?? 0) } : f;
    },
    tipOf(i, taken = false) { const l = lapOf(state), k = state.floor[i], next = say(`line.kinds.${NAMES[(NAMES.indexOf(k) + 1) % NAMES.length]}.name`); if (taken) return { name: say(`line.kinds.${k}.name`), line: say(l.links.some(q => q.includes(i)) ? 'line.joined' : 'line.beside', { next }) }; return { name: say(`line.kinds.${k}.name`), line: say('line.machine', { busy: in100(l.busy[k]), here: round(l.waits[k]), next }) }; },
    /* a machine is taken by hand: over another place it changes places with the one that stands there, and the engine says at once what that does */
    grab(i) { held = { from: i, now: i, floor: [...state.floor] }; },
    carry(o, d) {
      const u = (3 - o[1]) / d[1], x = o[0] + d[0] * u, z = o[2] + d[2] * u;
      let to = held.now, best = 150;
      for (let i = 0; i < PLACES; i++) { const p = standAt(i), far = (p.x - x) ** 2 / 3 + (p.z - z) ** 2; if (far < (i === held.now ? 1.3 : 1) * 60 && far < best) { best = far; to = i; } }
      if (to !== held.now) { scene.trade(held.now, held.from); scene.trade(held.from, to); held.now = to; const f = [...held.floor]; [f[held.from], f[to]] = [f[to], f[held.from]]; state.floor = f; }
      scene.carry(held.now, x, z);
      return held.now;
    },
    put() { held = null; scene.carry(null); },
    pick: (o, d) => scene.pick(o, d), boxOf: i => scene.boxOf(i),
    reset() { Object.assign(state, fresh()); full.input.value = state.start; together.input.value = state.together; films.input.value = state.films; },
    /* a chip with memory on it has come from the floors of the Package: it is made here */
    films() { if (!state.films) { state.films = 5; films.input.value = 5; } },
    held: () => !!drag || !!held,
    /* one wafer is followed from the moment a hand moves time; and the whole factory again */
    follows: () => follows, whole() { follows = false; goal = null; }, to: moveTo, me: () => me,
    away() { near = want = 0; focus = null; follows = false; trail = 0; for (const b of [...Object.values(houses), ...Object.values(kinds), ...parts_.values(), mine]) { b.style.opacity = 0; b.style.visibility = 'hidden'; } },
    /* the same factory beside a picture of the chip: guide says where the wafer is */
    beside(dt, guide) { shown.floor = state.floor; for (const k of ['start', 'together', 'masks', 'pack', 'films', 'light']) shown[k] = state[k]; const l = lapOf(shown); return { l, ...scene.update(shown, { dt, still: still(), guide }), looks: null }; },
    /* the picture, for so many seconds more; it says how it wants to be looked at */
    update(dt) {
      const soft = still() ? 1 : 1 - Math.exp(-dt / 0.14);
      for (const k of ['start', 'together', 'masks', 'pack', 'films']) { shown[k] += (state[k] - shown[k]) * soft; if (Math.abs(state[k] - shown[k]) < 0.001) shown[k] = state[k]; }
      /* a change of the light waits until one is back among the machines, and then goes through the factory as one wave, slowly enough to be seen */
      if (near < 0.3) { shown.light += (state.light - shown.light) * (still() ? 1 : 1 - Math.exp(-dt / 0.8)); if (Math.abs(state.light - shown.light) < 0.05) shown.light = state.light; }
      shown.floor = state.floor;
      const l = lapOf(shown), pace = still() ? 9 : dt / 1.5;
      near = Math.max(0, Math.min(1, near + Math.max(-pace, Math.min(pace, want - near))));
      if (!near && !want) focus = looks = null;
      if (focus) { const to = looksAt(), u = looks && near > 0.02 && !still() ? 1 - Math.exp(-dt / 0.3) : 1; looks = looks ? Object.fromEntries(Object.entries(to).map(([k, v]) => [k, looks[k] + (v - looks[k]) * u])) : to; }
      /* what changes the lap leaves the followed wafer where it is, and the hand of the strip goes along */
      if (follows && !holds && lapWas && Math.abs(lapWas.days - l.days) > 1e-6) { const to = d => Math.min(SPAN - 0.01, sameIn(lapWas, l, d)); day = to(day); if (goal !== null) goal = to(goal); }
      lapWas = l;
      /* time goes on by itself until a hand takes it; and it stands while a machine is looked into, for there it goes by seconds */
      if (goal !== null) { day += (goal - day) * (still() ? 1 : 1 - Math.exp(-dt / 0.45)); if (Math.abs(goal - day) < 0.02) goal = null; } else if (!follows && !still() && focus?.i === undefined) day = (day + dt * PACE) % SPAN;
      trail = Math.max(0, Math.min(1, trail + (still() ? 9 : dt / 1.1) * (follows ? 1 : -1)));
      const u = trail * trail * (3 - 2 * trail), f = scene.update(shown, { dt, still: still(), day, opened: focus?.i ?? null, near, part: near > 0.5 ? focus?.part ?? null : null, trail: u });
      me = f.me;
      return { l, ...f, looks, trail: u };
    },
    /* names and strip, once the camera stands. true: the words have to be said again */
    after(f, small) {
      nameParts(small);
      if (panel.classList.contains('few') && (state.films || state.together !== TODAY.together)) panel.classList.remove('few');
      const { l } = f;
      tellMine(l, small);
      for (const [id, b] of Object.entries(houses)) {
        const at = stage.project(...f.at[id]);
        if (!l.parts[id]) { b.style.visibility = 'hidden'; continue; }   // its name comes when one points at it
        { const show = (1 - near) * (1 - Math.min(1, trail * 3)); b.style.opacity = show; b.style.visibility = show < 0.05 || near > 0.5 || !at ? 'hidden' : ''; }
        if (!at) continue;
        b.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px) translate(-50%, -100%)`;
        if (id === 'pack') put(b.firstChild, 'textContent', say(small ? 'line.houses.packShort' : 'line.houses.pack'));
        put(b.small, 'textContent', say(!small && state[id] ? 'line.far' : 'line.takes', { days: round(l.parts[id].days) }));
      }
      const longest = NAMES.reduce((a, k) => (l.waits[k] > l.waits[a] ? k : a));
      for (const [k, b] of Object.entries(kinds)) {
        const s = f.spots[k], at = s && stage.project(...s), show = at && k === longest ? (1 - Math.min(1, near * 3)) * (1 - Math.min(1, trail * 3)) : 0;
        b.style.opacity = show; b.style.visibility = show > 0.05 ? '' : 'hidden';
        if (!at) continue;
        b.classList.toggle('long', k === longest);
        put(b.small, 'textContent', k === longest ? say('line.longest', { wait: round(l.waits[k]) }) : '');
        b.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px) translate(-50%, -100%)`;
      }
      put(full.value, 'textContent', `${in100(state.start)}%`); put(together.value, 'textContent', round(state.together)); put(films.value, 'textContent', state.films ? say('line.holds', { held: round(holdsOf(state.films)), mind: round(holdsOf(FILMS)) }) : say('line.none'));
      put(told, 'textContent', l.held ? say('line.held', { kind: say(`line.kinds.${l.worst}.name`) }) : state.together <= 3 ? say(small ? 'line.aloneShort' : 'line.alone', { share: in100(l.wafers) }) : say('line.wafers', { share: in100(l.wafers) }));
      for (const k of Object.keys(KIND)) put(parts[k], 'textContent', round(l[k]));
      draw2({ ...l, films: shown.films, broken: breaksAt(Math.round(shown.light)) > 0 }, day);
    },
    /* how much the open machine is slowed, under its picture */
    tick(on) { const c = on ? scene.inside.clock(state.floor[focus.i]) : null; clock.style.opacity = c ? Math.max(0, near * 3 - 2) : 0; clock.hidden = !c; if (c) put(clock, 'textContent', TOOLS[state.floor[focus.i]].clock(c, focus.part, say)); },
    /* what the engine says of the wafer that is followed: where it is, and for how long */
    followed() {
      const f = tellFollowed(lapOf(state)), at = [['aria-valuenow', round(day)], ['aria-valuetext', `${f.name}. ${say('line.follow.days', { into: Math.max(1, Math.ceil(me.into)), long: Math.max(1, round(me.days)) })}`]];
      for (const [k, v] of at) if (strip.getAttribute(k) !== v) strip.setAttribute(k, v);
      return f;
    },
    /* what the open machine does just now, for the story beside it */
    nowOf: (id, fill) => say(ownIn() && id === me.kind ? state.together > 1 ? 'line.mine' : 'line.mineAlone' : 'line.kind', fill),
    /* what the engine says of the line as it is set, in words */
    judge() {
      const r = runEngine(run, { ...state, floor: codeOf(state.floor) }), key = JSON.stringify(state);
      if (key === was) return judged;
      was = key;
      for (const k of Object.keys(state)) if (JSON.stringify(state[k]) !== JSON.stringify(had[k])) { last = k; had[k] = state[k]; }
      const l = lapOf(state), way = `${state.masks ? '' : 'm'}${state.pack ? '' : 'p'}${state.together < 13 ? 's' : ''}${state.start < 0.75 ? 'e' : ''}${state.films ? state.films > FILMS / 2 ? 'F' : 'f' : ''}${state.light === TODAY.light ? '' : 'l'}${state.floor.join() === TODAY.floor.join() ? '' : 'x'}`;
      const years = yearsToGood(l.days, state.films), before = ways.size;
      if (r.passes && !drag && !held) ways.add(way);
      const longest = longestOf(l), named = k => say(`line.kinds.${k}.name`);
      const f = { days: round(l.days), work: round(l.work), good: round(r.values.good), share: in100(l.wafers), years: years < 10 ? years.toFixed(1) : round(years), longest: named(longest), wait: round(l.waits[longest]), missing: l.missing.map(named).join(', '), layers: round(l.layers), faster: fasterBy(state.films).toFixed(1), films: round(state.films), hour: round(speedAt(state.light).hour), usual: round(speedAt(TODAY.light).hour), here: round(l.waits.print), before: round(lapOf({ ...state, light: TODAY.light }).waits.print) };
      const said = { why: r.why, name: say('line.name', f), lead: say(state.films ? 'line.leadOn' : 'line.lead', f), note: say(r.why === 'ragged' ? 'line.ragged' : last === 'light' && state.light !== TODAY.light && !l.missing.length ? state.light < TODAY.light ? 'line.lit' : 'line.litMore' : state.films && r.why !== 'missing' ? `line.${r.why}On` : `line.${r.why}`, f), dare: say(!r.passes ? 'line.dare' : ways.size > 1 ? 'line.moreToo' : 'line.more', { first: in100(FIRST), good: in100(GOOD) }), changed: JSON.stringify(state) !== JSON.stringify(TODAY) };
      if (drag || held) was = '';
      strip.setAttribute('aria-label', `${say('line.follow.hand')}. ${said.name}. ${said.note}`);
      return (judged = said);
    }
  };
}
