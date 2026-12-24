/* The Atom from inside, at Larger than life and as an idea: one place, one crystal. On the way from Real the guest that was seen there stays
   where it is and the others make room (freed.js); on the way to the idea the atoms go, and the electrons that held them together
   take their seats (step.js). Along the foot of both lies the heat: a groove that is filled by hand.
   Joined to the lab by places/own.js, whose head says what each of these answers. */

import { FOV } from '../../kit/stage.js';
import { createBuilder, createBalls, mix, smooth } from '../stack/parts.js';
import { runEngine } from '../../engines/contract.js';
import gapLaw, { gapAt, COLD, HOT, ROOM } from '../../engines/gap.js';
import { V_TOP } from '../../engines/clock.js';
import { part, word } from '../../words/index.js';
import { find } from '../../lab/atlas.js';
import { celsiusOf, long, wideSay } from '../../lab/numbers.js';
import { crystal, view as real } from '../atom/index.js';
import { createFreed, EXTENT } from './freed.js';
import { createStep, SOLIDS } from './step.js';

const TILTS = [0.98, 0.27], TURNS = [0, 0];
const atHeat = u => Math.round(mix(COLD, HOT, Math.max(0, Math.min(1, u)))), heatAt = c => (c - COLD) / (HOT - COLD);

/* the camera that sees all of these points in a room of the page: points about `center`, tilt and turn as in kit/stage.js */
function fit(points, center, tilt, turn, [x0, y0, x1, y1], { size: [W, H], unit }) {
  const f = H / (2 * Math.tan(FOV * Math.PI / 360)), n = [Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)], right = [Math.cos(turn), 0, -Math.sin(turn)], up = [n[1] * right[2] - n[2] * right[1], n[2] * right[0] - n[0] * right[2], n[0] * right[1] - n[1] * right[0]], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], ends = points.map(p => p.map((v, k) => v - center[k]));
  let span = 3, box = null;
  for (let k = 0; k < 10; k++) {
    const far = f * span / unit, seen = ends.map(p => { const by = f / (far - dot(p, n)); return [dot(p, right) * by, -dot(p, up) * by]; }), of = j => seen.map(p => p[j]);
    box = [Math.min(...of(0)), Math.min(...of(1)), Math.max(...of(0)), Math.max(...of(1))];
    if (k < 9) span *= Math.max((box[2] - box[0]) / Math.max(1, x1 - x0), (box[3] - box[1]) / Math.max(1, y1 - y0));
  }
  return { span, center, tilt, turn, aside: [((x0 + x1) / 2 - (box[0] + box[2]) / 2) / W - 0.5, ((y0 + y1) / 2 - (box[1] + box[3]) / 2) / H - 0.5], px: unit / span };
}

export function createInside(stage, kit) {
  const { THREE } = stage, group = new THREE.Group(), END = find('atom/larger').at.zoom;
  stage.scene.add(group);
  group.visible = false;
  /* it stands where the guest of Real stands, so that this one atom is in both */
  const all = crystal(), home = real.center, there = all.reduce((m, p) => { const far = q => Math.hypot(q[0] - 0.5, q[1] - home[1] + 0.2, q[2] * 3); return far(p) < far(m) ? p : m; }).slice();
  const freed = createFreed(stage, group), step = createStep(stage, kit, group);
  const b = createBuilder(stage, kit, group, { groove: '#b7b3a8', bed: '#cbc7bc' }), bed = b.add('bed'), groove = b.add('groove'), fill = b.add('moves'); b.done();
  const knob = createBalls(stage, group, 1, 'moves', 0.15);
  const own = freed.net().atoms[freed.kinds().indexOf(1)];
  ['x', 'y', 'z'].forEach((k, i) => { there[i] -= own[k]; }); group.position.set(...there);   // the first guest of this crystal lies on that of the other
  let celsius = ROOM, shown = ROOM, level = 0, small = false, w = 0, begun = false, bar = null, close = null, px = 300, idea = 0, chosen = -1, quiet = -1;   // chosen, quiet: the guest and the silicon that carry a name

  function begin() { celsius = shown = ROOM; chosen = quiet = -1; freed.begin(); step.begin(); }
  function update({ zoom, level: l, dt, still, held, size = [1440, 900], unit = 800, room = [0, 0, ...size], small: phone = false, wider = 1, away = 0, close: near = null, set = {}, into = 1 }) {
    level = l; small = phone; close = near;
    const here = Math.abs(zoom - END) < 1e-3, come = here ? smooth(0.35, 1.5, l) : 0;
    group.visible = come > 0;
    w = here && into > 0.6 ? Math.max(0, 1 - Math.abs(l - Math.round(l)) * 4) * (l > 1.6 ? 1 : 0) : 0;
    if (!group.visible) { if (begun) { begin(); begun = false; } return null; }
    begun = true;
    const t = idea = smooth(2.02, 2.98, l), slow = close === 'electron' || close === 'hole' ? 0.35 : 1, ext = EXTENT[small ? 'narrow' : 'wide'];
    shown += (celsius - shown) * (still ? 1 : 1 - Math.exp(-dt / 0.12));
    freed.update({ t: smooth(0.5, 1.4, l), leave: smooth(0.02, 0.42, t), warm: celsius, volts: (set.supply ?? V_TOP) / V_TOP, dt, still, held: held || t > 0, small, camera: stage.camera, slow });
    step.update({ t, from: freed.net().bonds.map(q => [q.x, q.y, q.z]), warm: celsius, dt, still, held, small, camera: stage.camera, slow: close === 'electron' ? 0.35 : 1 });
    /* the heat, along the foot */
    const half = small ? mix(0.82, 1.3, t) : 1.3, at = [mix(-0.24, step.base() - 0.02, t), mix(ext[1] + 0.3, step.size.HALF + 0.3, t)], g = smooth(1.2, 1.7, l), x = mix(-half, half, heatAt(shown));
    bar = { half, y: at[0], z: at[1], x };
    /* the crystal lies over a board, and the heat along its edge; for the idea the board draws in to the groove */
    const wide = mix(Math.max(ext[0] + 0.16, half + 0.1), half + 0.07, smooth(0, 0.45, t)), back = mix(-ext[1] - 0.2, at[1] - 0.075, smooth(0, 0.45, t));
    b.set(bed, g > 0 ? [-wide, wide, at[0] - 0.06, at[0], mix(at[1], back, g), at[1] + 0.09] : null);
    b.set(groove, g > 0 ? [-half - 0.02, half + 0.02, at[0], at[0] + 0.006, at[1] - 0.026, at[1] + 0.026] : null);
    b.set(fill, g > 0 && x > -half + 0.01 ? [-half - 0.01, x, at[0], at[0] + 0.022, at[1] - 0.022, at[1] + 0.022] : null);
    b.send();
    knob.put(0, x, at[0] + 0.05, at[1], 0.056 * g); knob.send();
    /* the camera: of the crystal from above, of the step from the side */
    /* beside the page the room keeps a place for names at the right, and here hardly any stands there */
    const [x0, y0, right, y1] = room, x1 = right + (small ? 0 : mix(130, 60, t) * away * smooth(0.6, 0.4, y0 / size[1])), pad = small ? [4, 34, -4, -30] : [40, 14, -20, mix(-16, -26, t)], box = [x0 + pad[0], y0 + pad[1], x1 + pad[2], y1 + pad[3]], how = { size, unit };
    const deep = ext[1] + 0.4, A = [-1, 1].flatMap(s => [[s * (ext[0] + 0.16), 0.02, -ext[1] - 0.1], [s * (ext[0] + 0.16), -0.28, deep]]), T = step.tall(), S = step.size, low = step.base(), B = [[S.SEATS[0], 0.1, -S.HALF], [S.ROAD[1] + (small ? 1.12 : 0.3), 9 * T, S.HALF], [S.SEATS[0], low, S.HALF + 0.4], [S.ROAD[1], low, S.HALF + 0.4], [S.ROAD[1], 9 * T, -S.HALF]];
    const a = fit(A, [0, 0, 0.12], TILTS[0], TURNS[0], box, how), c = fit(B, [0, 3 * T, 0], TILTS[1], TURNS[1], box, how), v = t === 0 ? a : t === 1 ? c : { span: Math.exp(mix(Math.log(a.span), Math.log(c.span), t)), center: a.center.map((p, k) => mix(p, c.center[k], t)), tilt: mix(a.tilt, c.tilt, t), turn: mix(a.turn, c.turn, t), aside: a.aside.map((p, k) => mix(p, c.aside[k], t)) };
    px = unit / v.span;
    return { by: smooth(0.1, 1.7, l), span: v.span / wider, center: v.center.map((p, k) => p + there[k]), tilt: v.tilt, turn: v.turn, aside: v.aside, alone: come, bent: true, turns: 0.35 };
  }

  const world = p => p.map((v, k) => v + there[k]), wbox = q => q.map((v, k) => v + there[k >> 1]), here = ray => ({ o: ray.o.map((v, k) => v - there[k]), d: ray.d });
  const onPlane = ({ o, d }, k, v) => { const s = (v - o[k]) / d[k]; return o.map((p, j) => p + d[j] * s); };
  const isIdea = () => level > 2.5, heatBox = () => [-bar.half - 0.05, bar.half + 0.05, bar.y - 0.04, bar.y + 0.11, bar.z - 0.08, bar.z + 0.08];
  const law = () => runEngine(gapLaw, { gap: isIdea() ? step.gap() : gapAt(celsius), celsius }).values;
  const overHeat = r => { const p = onPlane(r, 1, bar.y + 0.03); return Math.abs(p[2] - bar.z) < (small ? 0.24 : 0.11) && Math.abs(p[0]) < bar.half + 0.12; };
  /* the floor, as it is seen from the front: where it is taken hold of */
  const overRoad = r => { const S = step.size, p = onPlane(r, 2, S.HALF), q = onPlane(r, 1, step.height()); return (p[0] > S.ROAD[0] - 0.04 && p[0] < S.ROAD[1] + 0.03 && Math.abs(p[1] - step.height()) < 0.09) || (q[0] > S.ROAD[0] && q[0] < S.ROAD[1] && Math.abs(q[2]) < S.HALF); };
  const warmer = by => { celsius = Math.max(COLD, Math.min(HOT, celsius + by)); };

  function telling() {
    const v = law();
    if (isIdea()) return { on: v.share > 0.01, text: v.share > 0.5 ? word('atom.telling.metal') : v.share > 0.01 ? word('atom.telling.some', { n: Math.round(v.share * 100) }) : word('atom.telling.rare', { wide: wideSay(v.wide) }) };
    const e = freed.told(), [n, h] = freed.running(), g = freed.count(1) + freed.count(2), many = (k, c) => word(`atom.telling.${k}${c === 1 ? 'One' : 'Many'}`, { n: c });
    if (n && h) return { on: true, text: word('atom.telling.both', { electrons: many('electron', n), holes: many('hole', h) }) };
    if (n || h) return { on: true, text: word('atom.telling.free', { what: n ? many('electron', n) : many('hole', h) }) };
    return { on: false, text: !g ? word('atom.telling.pure', { atoms: long(v.atoms) }) : e.kept + e.open > 0.5 ? word('atom.telling.cold') : word('atom.telling.even') };
  }
  const nameHeat = () => ({ id: 'warmth', w, text: celsiusOf(celsius), at: world([bar.x, bar.y + 0.1, bar.z]) });
  /* what has a name keeps it, as long as it is there */
  const theGuest = () => { const k = freed.kinds(); if (k[chosen] !== 1) chosen = k.indexOf(1); return chosen; }, theThree = () => freed.kinds().indexOf(2);
  /* another of its kind, so near that it is seen from close by */
  const another = (i, kind) => { const p = freed.net().atoms[i], k = freed.near(p.x - 0.2, p.z + (p.z > 0 ? -0.33 : 0.33), j => freed.inner(j) && !freed.kinds()[j]); if (k >= 0) freed.turn(k, kind); };
  const bondBox = () => { const n = freed.net(), q = n.bonds[n.bondsOf[freed.near(0.5, 0.3, freed.inner)][0]]; return [q.x - 0.1, q.x + 0.1, -0.06, 0.08, q.z - 0.1, q.z + 0.1]; };
  const plain = () => { if (quiet < 0 || quiet >= freed.kinds().length || (freed.kinds()[quiet] && close !== 'silicon')) quiet = freed.near(-0.75 * (small ? 0.6 : 1), 0.15, i => freed.inner(i) && !freed.kinds()[i]); return quiet; };
  function labels() {
    if (!bar || w <= 0) return [];
    if (isIdea()) {
      const S = step.size, y = step.height();
      return [{ id: 'held', w: w * smooth(0.95, 0.6, step.share()), text: word('atom.labels.held'), at: world([-0.87, 0.13, -S.HALF + 0.1]) }, { id: 'road', w, text: word('atom.labels.road'), at: world([0.95, y + 0.1, -S.HALF + 0.1]) }, nameHeat(),
        ...step.marksAt().map(([id, at]) => ({ id: `is-${id}`, is: 'does', beside: true, on: true, w, text: word(`atom.solids.${id}`), at: world(at), do: () => step.set(SOLIDS[id]) }))];
    }
    const n = freed.net(), g = theGuest(), s = plain(), third = theThree(), e = freed.electrons().find(x => !x.to && x.guest === null), h = freed.holes().find(x => !x.taken && x.guest === null), top = i => world([n.atoms[i].x, n.atoms[i].y + 0.07, n.atoms[i].z]);
    /* a name that moves gives way to the others: it is seen where it lies on none of them */
    const said = [n.atoms[third < 0 ? s : third], ...(g >= 0 ? [n.atoms[g]] : [])], clear = q => said.reduce((m, p) => m * smooth(0.75, 1.15, Math.max(Math.abs(p.x - q.x) / 0.42, Math.abs(p.z - q.z) / 0.2)), 1), hb = h && n.bonds[h.b], ew = e ? clear(e) * smooth(1.72, 1.5, Math.abs(e.x) + (small ? 0.94 : 0)) : 0;
    if (e && ew > 0.3) said.push(e);
    return [third < 0 ? { id: 'silicon', w, text: word('atom.labels.silicon'), at: top(s) } : { id: 'three', w, text: word('atom.labels.three'), at: top(third) }, ...(g >= 0 ? [{ id: 'other', w, text: word('atom.labels.other'), at: top(g) }] : []), ...(e ? [{ id: 'electron', w: w * ew, text: word('atom.labels.electron'), at: world([e.x, 0.19, e.z]) }] : []), ...(h ? [{ id: 'hole', w: w * clear(hb), text: word('atom.labels.hole'), at: world([hb.x, 0.06, hb.z]) }] : []), nameHeat()];
  }
  const mid = q => [0, 2, 4].map(k => (q[k] + q[k + 1]) / 2), lies = (id, name, q, more) => { const box = wbox(q); return { id, name, boxes: [box], at: mid(box), ...more }; };
  const heatSpot = () => lies('warmth', 'warmth', heatBox(), { act: { do: () => warmer(celsius >= HOT ? -500 : 100), says: () => word(celsius >= HOT ? 'atom.does.cooler' : 'atom.does.warmer') } });
  function spots() {
    if (!bar) return [];
    if (isIdea()) {
      const y = step.height();
      return [lies('held', 'held', step.seats()), lies('road', 'road', [-0.06, step.size.ROAD[1], Math.min(0, y) - 0.06, Math.max(0, y) + 0.09, -step.size.HALF, step.size.HALF + 0.03], { act: { do: () => step.set(step.gap() > 0.4 ? step.gap() / 2 : SOLIDS.silicon), says: () => word(step.gap() > 0.4 ? 'atom.does.lower' : 'atom.does.lift') } }), { ...lies('gap', Object.keys(SOLIDS).map(k => `is-${k}`), [-0.08, 0.01, Math.min(0, y), Math.max(0.05, y), step.size.HALF - 0.12, step.size.HALF - 0.03]), boxes: [[-0.08, 0.01, Math.min(0, y), Math.max(0.05, y), step.size.HALF - 0.12, step.size.HALF - 0.03], step.ruler()].map(wbox) }, heatSpot()];
    }
    const n = freed.net(), g = theGuest(), s = plain(), third = theThree(), spare = freed.near(-0.4, -0.3, freed.inner), e = () => freed.electrons().find(x => !x.to) ?? freed.electrons()[0], h = () => freed.holes().find(x => !x.taken) ?? freed.holes()[0], eBox = () => (e() ? freed.electronBox(e()) : bondBox()), hBox = () => (h() ? freed.holeBox(h()) : bondBox());
    const ball = (id, i, more) => ({ id, name: id, at: world([n.atoms[i].x, n.atoms[i].y, n.atoms[i].z]), r: id === 'silicon' ? 0.32 : 0.14, ...more });
    return [ball('silicon', s, { act: { do: () => freed.turn(s, 1), says: () => word('atom.does.guest') } }), ball('other', g >= 0 ? g : s, { act: { do: () => another(g >= 0 ? g : s, 1), says: () => word('atom.does.another') } }), ball('three', third >= 0 ? third : spare, { act: { do: () => (third >= 0 ? another(third, 2) : freed.turn(spare, 2)), says: () => word('atom.does.another') } }), lies('electron', 'electron', eBox(), { now: () => [wbox(eBox())] }), lies('hole', 'hole', hBox(), { now: () => [wbox(hBox())] }), heatSpot()];
  }
  function pick(o, d, v) {
    if (!bar) return null;
    const r = here({ o, d });
    if (overHeat(r)) return { ...part('atom', 'warmth', v), boxes: [wbox([bar.x - 0.07, bar.x + 0.07, bar.y, bar.y + 0.12, bar.z - 0.07, bar.z + 0.07])] };
    if (isIdea()) {
      if (overRoad(r)) { const S = step.size, y = step.height(); return { ...part('atom', 'road', v), boxes: [wbox([...S.ROAD, y - 0.06, y + 0.01, S.HALF - 0.01, S.HALF + 0.03])] }; }
      const p = onPlane(r, 1, 0.05), S = step.size, q = onPlane(r, 2, S.HALF);
      if (Math.abs(q[0] + 0.035) < 0.05 && q[1] > 0 && q[1] < step.height()) return { ...part('atom', 'gap', v), boxes: [wbox([-0.055, -0.015, 0, step.height(), S.HALF - 0.09, S.HALF - 0.055])] };
      return p[0] > S.SEATS[0] && p[0] < S.SEATS[1] && Math.abs(p[2]) < S.HALF ? { ...part('atom', 'held', v), boxes: [] } : null;
    }
    const hit = freed.pick(r.o, r.d);
    freed.over(-1);
    if (!hit) return null;
    if (hit.electron) return { ...part('atom', 'electron', v), boxes: [wbox(freed.electronBox(hit.electron))], at: world([hit.electron.x, 0.1, hit.electron.z]) };
    if (hit.hole) return { ...part('atom', 'hole', v), boxes: [wbox(freed.holeBox(hit.hole))] };
    freed.over(hit.atom);
    const p = freed.net().atoms[hit.atom], k = freed.kinds()[hit.atom];
    return { ...part('atom', ['silicon', 'other', 'three'][k], v), boxes: [], at: world([p.x, p.y, p.z]), act: { do: () => freed.turn(hit.atom) } };
  }
  /* the hand takes hold of the heat, or of the floor */
  function grab(ray) {
    if (!bar || w < 1) return null;
    const r = here(ray);
    if (overHeat(r)) { const off = onPlane(r, 1, bar.y + 0.03)[0] - bar.x, by = Math.abs(off) < 0.12 ? off : 0; return m => { celsius = atHeat((onPlane(here(m), 1, bar.y + 0.03)[0] - by + bar.half) / (2 * bar.half)); }; }
    if (isIdea() && overRoad(r)) { const off = onPlane(r, 2, step.size.HALF)[1] - step.height(); return m => step.set((onPlane(here(m), 2, step.size.HALF)[1] - off) / step.tall()); }
    return null;
  }
  const place = {
    group, update, telling, labels, spots, pick, grab, bars: () => [], holds: (zoom, l) => Math.abs(zoom - END) < 1e-3 && l > 1.5,
    values: () => { const [n, h] = freed.running(); return { freeNow: String(n), holesNow: String(h), warmNow: celsiusOf(celsius), oneIn: long(runEngine(gapLaw, { gap: gapAt(celsius), celsius }).values.atoms), pieceNow: wideSay(law().wide) }; },
    /* for the look check, and for tests */
    show({ warm = ROOM, gap = SOLIDS.silicon, turns = [] } = {}) { begin(); celsius = shown = warm; step.set(gap); turns.forEach(([x, z, to]) => freed.turn(freed.near(x, z), to)); }, freed, step, px: () => px
  };
  group.name = 'free'; group.userData.place = place;
  return place;
}
