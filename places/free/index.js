/* The Atom from inside, at Larger than life and as an idea: one place, one crystal. On the way from Real the guest that was seen there stays
   where it is and the others make room (freed.js); on the way to the idea the atoms go, and the electrons that held them together
   take their seats (step.js). Along the foot of both lies the heat (heat.js).
   Joined to the lab by places/own.js, whose head says what each of these answers. */

import { mix, smooth } from '../stack/parts.js';
import { runEngine } from '../../engines/contract.js';
import gapLaw, { gapAt, HOT, ROOM } from '../../engines/gap.js';
import { V_TOP } from '../../engines/clock.js';
import { part, word } from '../../words/index.js';
import { find } from '../../lab/atlas.js';
import { celsiusOf, long, wideSay } from '../../lab/numbers.js';
import { crystal, view as real } from '../atom/index.js';
import { turned } from './view.js';
import { createFreed, EXTENT } from './freed.js';
import { createStep, SOLIDS } from './step.js';
import { createHeat } from './heat.js';

const TILTS = [0.98, 0.27], TURNS = [0, 0], STEEP = 1.05;   // STEEP: on a phone the crystal is seen more from above, for there the page is high
const MORE = 38;   // pixels: on a wide page no slider stands under these two pictures and nothing is ever added over their words, so this much more room is theirs than a place is told of

export function createInside(stage, kit) {
  const { THREE } = stage, group = new THREE.Group(), END = find('atom/larger').at.zoom;
  stage.scene.add(group);
  group.visible = false;
  /* it stands where the guest of Real stands, so that this one atom is in both */
  const all = crystal(), home = real.center, there = all.reduce((m, p) => { const far = q => Math.hypot(q[0] - 0.5, q[1] - home[1] + 0.2, q[2] * 3); return far(p) < far(m) ? p : m; }).slice();
  const freed = createFreed(stage, group), step = createStep(stage, kit, group);
  const heat = createHeat(stage, kit, group);
  const own = freed.net().atoms[freed.kinds().indexOf(1)];
  ['x', 'y', 'z'].forEach((k, i) => { there[i] -= own[k]; }); group.position.set(...there);   // the first guest of this crystal lies on that of the other
  let level = 0, small = false, w = 0, begun = false, bar = null, close = null, px = 300, idea = 0, chosen = -1, quiet = -1, high = false, asked = null, byHand = [0, 0];   // asked: the tilt and turn of the camera this place gave; byHand: how far the picture stands from it, turned by a hand; chosen, quiet: the guest and the silicon that carry a name; high: the floor is up where no name has room over it

  function begin() { heat.begin(); chosen = quiet = -1; freed.begin(); step.begin(); }
  function update({ zoom, level: l, dt, still, held, size = [1440, 900], unit = 800, room = [0, 0, ...size], small: phone = false, wider = 1, away = 0, close: near = null, set = {}, into = 1 }) {
    level = l; small = phone; close = near;
    const here = Math.abs(zoom - END) < 1e-3, come = here ? smooth(0.35, 1.5, l) : 0;
    group.visible = come > 0;
    w = here && into > 0.6 ? Math.max(0, 1 - Math.abs(l - Math.round(l)) * 4) * (l > 1.6 ? 1 : 0) : 0;
    if (!group.visible) { if (begun) { begin(); begun = false; } asked = null; byHand = [0, 0]; return null; }
    begun = true;
    const t = idea = smooth(2.02, 2.98, l), slow = close === 'electron' || close === 'hole' ? 0.35 : 1, ext = EXTENT[small ? 'narrow' : 'wide'];
    /* beside the page the picture has a plate that is high for how wide it is, and on a phone a low one, as on a phone that is
       low itself; at the foot of a question it is a small sight */
    const more = small ? 0 : MORE * (1 - away), page = small ? Math.max(away, smooth(300, 200, room[3] + more - room[1])) : away * smooth(0.6, 0.4, room[1] / size[1]), celsius = heat.now();
    freed.update({ t: smooth(0.5, 1.4, l), leave: smooth(0.02, 0.42, t), warm: celsius, volts: (set.supply ?? V_TOP) / V_TOP, dt, still, held: held || t > 0, small, camera: stage.camera, slow });
    step.update({ t, from: freed.net().bonds.map(q => [q.x, q.y, q.z]), warm: celsius, dt, still, held, small, page, camera: stage.camera, slow: close === 'electron' ? 0.35 : 1 });
    /* the heat, along the foot, so low that its name stands under what is over it */
    const S = step.size, T = step.tall(), low = step.base(), half = small ? mix(0.76, S.ROAD[1], t) : 1.3, at = [mix(-0.24, low - (small ? 0.45 : mix(0.19, 0.25, page)), t), mix(ext[1] + 0.3, S.HALF + 0.3, t)], g = smooth(1.2, 1.7, l);
    /* the crystal lies over a board, and the heat along its edge; for the idea the board draws in to the groove */
    const wide = mix(Math.max(ext[0] + 0.16, half + 0.1), half + 0.07, smooth(0, 0.45, t)), back = mix(-ext[1] - 0.2, at[1] - 0.075, smooth(0, 0.45, t));
    heat.update({ half, y: at[0], z: at[1], px, small }, [-wide, wide, at[0] - 0.06, at[0], mix(at[1], back, g), at[1] + 0.09], g, dt, still);
    bar = heat.at();
    /* the camera: of the crystal from above, of the step from the side. Beside the page the crystal runs on past the edges of its
       plate, for so it is larger, and its heat stays in view */
    const [x0, y0, x1, y1] = room, pad = small ? [mix(mix(4, 66, t), 14, away), mix(34, 26, away), mix(-12, mix(-14, -70, t), t), -14] : [mix(40, 4, page), mix(4, 14, away), mix(-20, mix(-4, -112, t), page), mix(-16, -20, t)], box = [x0 + pad[0], y0 + pad[1], x1 + pad[2], y1 + more + pad[3]], how = { size, unit };
    const deep = ext[1] + 0.4, over = small ? wide : mix(ext[0] + 0.16, half + 0.04, page), A = [-1, 1].flatMap(s => [[s * over, 0.02, -ext[1] - 0.1], [s * over, -0.28, deep]]), B = [[S.SEATS[0], 0.1, -S.HALF], [S.ROAD[1] + 0.12, 9 * T, S.HALF], [S.SEATS[0], at[0] - 0.06, at[1] + 0.09], [S.ROAD[1], at[0] - 0.06, at[1] + 0.09], [S.ROAD[1], 9 * T, -S.HALF]];
    const a = turned(A, [0, 0, 0.12], mix(small ? STEEP : TILTS[0], small ? 0.75 : 1.12, page), TURNS[0], box, how, byHand), c = turned(B, [0, 3 * T, 0], TILTS[1], TURNS[1], box, how, byHand), v = t === 0 ? a : t === 1 ? c : { span: Math.exp(mix(Math.log(a.span), Math.log(c.span), t)), center: a.center.map((p, k) => mix(p, c.center[k], t)), tilt: mix(a.tilt, c.tilt, t), turn: mix(a.turn, c.turn, t), aside: a.aside.map((p, k) => mix(p, c.aside[k], t)) };
    px = unit / v.span; asked = [v.tilt, v.turn, smooth(0.1, 1.7, l)];
    return { by: smooth(0.1, 1.7, l), span: v.span / wider, center: v.center.map((p, k) => p + there[k]), tilt: v.tilt, turn: v.turn, aside: v.aside, alone: come, bent: true, turns: 0.35 };
  }

  const world = p => p.map((v, k) => v + there[k]), wbox = q => q.map((v, k) => v + there[k >> 1]), here = ray => ({ o: ray.o.map((v, k) => v - there[k]), d: ray.d });
  const onPlane = ({ o, d }, k, v) => { const s = (v - o[k]) / d[k]; return o.map((p, j) => p + d[j] * s); };
  const isIdea = () => level > 2.5;
  const law = () => runEngine(gapLaw, { gap: isIdea() ? step.now() : gapAt(heat.now()), celsius: heat.now() }).values;
  /* the floor, as it is seen from the front, where it is taken hold of: how far the hand is from it, or null */
  const overRoad = r => { const S = step.size, y = step.height(), p = onPlane(r, 2, S.HALF), q = onPlane(r, 1, y), far = Math.abs(p[1] - y + 0.025); return p[0] > S.ROAD[0] - 0.04 && p[0] < S.ROAD[1] + 0.03 && far < Math.max(0.09, small ? 22 / px : 0) ? far : q[0] > S.ROAD[0] && q[0] < S.ROAD[1] && Math.abs(q[2]) < S.HALF ? 0.09 : null; };
  /* of the two, the nearer one */
  const overHeat = r => { const d = heat.over(r), f = d !== null && isIdea() ? overRoad(r) : null; return d !== null && (f === null || d <= f); };

  function telling() {
    const v = law();
    if (isIdea()) return { on: v.share > 0.01, text: v.share > 0.5 ? word('atom.telling.metal') : word('atom.telling.rare', { wide: wideSay(v.wide) }) };
    const e = freed.told(), [n, h] = freed.running(), g = freed.count(1) + freed.count(2), many = (k, c) => word(`atom.telling.${k}${c === 1 ? 'One' : 'Many'}`, { n: c });
    if (n && h) return { on: true, text: word('atom.telling.both', { electrons: many('electron', n), holes: many('hole', h) }) };
    if (n || h) return { on: true, text: word(`atom.telling.${heat.now() > 60 ? 'yet' : 'free'}`, { what: n ? many('electron', n) : many('hole', h) }) };
    return { on: false, text: !g ? word('atom.telling.pure', { atoms: long(v.atoms) }) : e.kept + e.open > 0.5 ? word('atom.telling.cold') : word('atom.telling.even') };
  }
  const nameHeat = () => ({ id: 'warmth', w, text: celsiusOf(heat.now()), at: world([bar.x, bar.y + 0.1, bar.z]) });
  /* what has a name keeps it, as long as it is there */
  const theGuest = () => { const k = freed.kinds(); if (k[chosen] !== 1) chosen = k.indexOf(1); return chosen; }, theThree = () => freed.kinds().indexOf(2);
  /* another of its kind, so near that it is seen from close by */
  const another = (i, kind) => { const p = freed.net().atoms[i], k = freed.near(p.x - 0.2, p.z + (p.z > 0 ? -0.33 : 0.33), j => freed.inner(j) && !freed.kinds()[j]); if (k >= 0) freed.turn(k, kind); };
  /* a guest and those of its kind beside it: they are looked at together */
  const like = (kind, i) => { const { atoms } = freed.net(), o = atoms[i]; return atoms.filter((p, k) => k === i || (freed.kinds()[k] === kind && Math.hypot(p.x - o.x, p.z - o.z) < 0.6)).map(p => wbox([p.x - 0.085, p.x + 0.085, p.y - 0.085, p.y + 0.085, p.z - 0.085, p.z + 0.085])); };
  const bondBox = () => { const n = freed.net(), q = n.bonds[n.bondsOf[freed.near(0.5, 0.3, freed.inner)][0]]; return [q.x - 0.1, q.x + 0.1, -0.06, 0.08, q.z - 0.1, q.z + 0.1]; };
  const plain = () => { if (quiet < 0 || quiet >= freed.kinds().length || (freed.kinds()[quiet] && close !== 'silicon')) quiet = freed.near(-0.75 * (small ? 0.6 : 1), -0.22, i => freed.inner(i) && !freed.kinds()[i]); return quiet; };
  function labels() {
    if (asked) { const eye = asked[2] === 1 ? stage.seen?.() : null; byHand = eye ? [eye.tilt - asked[0], eye.turn - asked[1]].map(v => (Math.abs(v) < 1e-4 ? 0 : v)) : [0, 0]; }   // the camera has just been set (kit/app.js)
    if (!bar || w <= 0) return [];
    if (isIdea()) {
      const S = step.size, y = step.height();
      high = y / step.tall() > (high ? 3.2 : 3.8);
      return [nameHeat(), { id: 'held', w: w * smooth(0.95, 0.6, step.share()), text: word('atom.labels.held'), at: world([mix(...S.SEATS, 0.5), 0.13, -S.HALF + 0.1]) }, { id: 'road', w, text: word('atom.labels.road'), down: high, at: world(high ? [mix(...S.ROAD, 0.72), y - 0.05, S.HALF] : [mix(...S.ROAD, 0.55), y + 0.1, -S.HALF + 0.1]) },
        ...step.marksAt().map(([id, at]) => ({ id: `is-${id}`, is: 'does', beside: true, on: true, w, text: word(`atom.solids.${id}`), at: world(at), do: () => step.set(SOLIDS[id]) }))];
    }
    const n = freed.net(), g = theGuest(), s = plain(), third = theThree(), e = freed.electrons().find(x => !x.to && x.guest === null), h = freed.holes().find(x => !x.taken && x.guest === null), on = i => { const p = n.atoms[i], down = n.bondsOf[i].some(b => n.bonds[b].z < p.z - 0.09); return { down, at: world([p.x, p.y, p.z + (down ? 0.06 : -0.06) * (close ? 1.4 : smooth(130, 170, px))]) }; };   // it stands where the ring is open: over an atom, or under one that has a bond behind it
    /* a name that moves gives way to the others: it is seen where it lies on none of them */
    const lies = (p, down) => ({ x: p.x, z: p.z + (down ? 40 : -40) / px }), said = [third < 0 ? s : third, ...(g >= 0 ? [g] : [])].map(i => lies(n.atoms[i], on(i).down)), clear = q => { const l = lies(q); return said.reduce((m, p) => m * smooth(0.75, 1.15, Math.max(Math.abs(p.x - l.x) * px / 88, Math.abs(p.z - l.z) * px / 34)), 1); }, hb = h && n.bonds[h.b], ew = e ? clear(e) * smooth(1.72, 1.5, Math.abs(e.x) + (small ? 0.94 : 0)) : 0;
    if (e && ew > 0.3) said.push(lies(e));
    return [nameHeat(), third < 0 ? { id: 'silicon', w, text: word('atom.labels.silicon'), ...on(s) } : { id: 'three', w, text: word('atom.labels.three'), ...on(third) }, ...(g >= 0 ? [{ id: 'other', w, text: word('atom.labels.other'), ...on(g) }] : []), ...(e ? [{ id: 'electron', w: w * ew, text: word('atom.labels.electron'), at: world([e.x, 0.19, e.z]) }] : []), ...(h ? [{ id: 'hole', w: w * clear(hb), text: word('atom.labels.hole'), at: world([hb.x, 0.06, hb.z]) }] : [])];
  }
  const mid = q => [0, 2, 4].map(k => (q[k] + q[k + 1]) / 2), lies = (id, name, q, more) => { const box = wbox(q); return { id, name, boxes: [box], at: mid(box), ...more }; };
  const heatSpot = () => lies('warmth', 'warmth', heat.box(), { act: { do: heat.step, says: () => word(heat.now() >= HOT ? 'atom.does.cooler' : 'atom.does.warmer') } });
  function spots() {
    if (!bar) return [];
    if (isIdea()) {
      const y = step.height(), far = step.size.SEATS[0] * 0.8 + step.size.SEATS[1] * 0.2;   // far: with the step go the seats it is over, as far as here
      return [lies('held', 'held', step.seats()), lies('road', 'road', [-0.06, step.size.ROAD[1], Math.min(0, y) - 0.06, Math.max(0, y) + 0.09, -step.size.HALF, step.size.HALF + (small ? 0.12 : 0.09)], { act: { do: () => step.set(step.gap() > 0.4 ? step.gap() / 2 : SOLIDS.silicon), says: () => word(step.gap() > 0.4 ? 'atom.does.lower' : 'atom.does.lift') } }), { ...lies('gap', Object.keys(SOLIDS).map(k => `is-${k}`), [-0.08, 0.01, Math.min(0, y), Math.max(0.05, y), step.size.HALF - 0.12, step.size.HALF - 0.03]), boxes: [[-0.08, 0.01, Math.min(0, y), Math.max(0.05, y), step.size.HALF - 0.12, step.size.HALF - 0.03], step.ruler(), [far, far + 0.01, -0.03, -0.02, 0, 0.01]].map(wbox), entire: true }, heatSpot()];
    }
    const n = freed.net(), g = theGuest(), s = plain(), third = theThree(), spare = freed.near(-0.4, -0.3, freed.inner), e = () => freed.electrons().find(x => !x.to) ?? freed.electrons()[0], h = () => freed.holes().find(x => !x.taken) ?? freed.holes()[0], eBox = () => (e() ? freed.electronBox(e()) : bondBox()), hBox = () => (h() ? freed.holeBox(h()) : bondBox());
    const ball = (id, i, more) => ({ id, name: id, at: world([n.atoms[i].x, n.atoms[i].y, n.atoms[i].z]), r: id === 'silicon' ? 0.32 : 0.14, ...more });
    return [ball('silicon', s, { act: { do: () => freed.turn(s, 1), says: () => word('atom.does.guest') } }), ball('other', g >= 0 ? g : s, { now: () => like(1, g >= 0 ? g : s), act: { do: () => another(g >= 0 ? g : s, 1), says: () => word('atom.does.another') } }), ball('three', third >= 0 ? third : spare, { now: () => like(2, third >= 0 ? third : spare), act: { do: () => (third >= 0 ? another(third, 2) : freed.turn(spare, 2)), says: () => word('atom.does.another') } }), lies('electron', 'electron', eBox(), { now: () => [wbox(eBox())] }), lies('hole', 'hole', hBox(), { now: () => [wbox(hBox())] }), heatSpot()];
  }
  function pick(o, d, v) {
    if (!bar) return null;
    const r = here({ o, d });
    if (overHeat(r)) { const h = heat.pick(r); return { ...part('atom', 'warmth', v), ...h, boxes: h.boxes.map(wbox) }; }
    if (isIdea()) {
      if (overRoad(r) !== null) { const S = step.size, y = step.height(); return { ...part('atom', 'road', v), boxes: [wbox([...S.ROAD, y - 0.06, y + 0.01, S.HALF - 0.01, S.HALF + 0.03])] }; }
      const p = onPlane(r, 1, 0.05), S = step.size, q = onPlane(r, 2, S.HALF);
      if (Math.abs(q[0] + 0.035) < 0.05 && q[1] > 0 && q[1] < step.height()) return { ...part('atom', 'gap', v), boxes: [wbox([-0.055, -0.015, 0, step.height(), S.HALF - 0.09, S.HALF - 0.055])] };
      return p[0] > S.SEATS[0] && p[0] < S.SEATS[1] && Math.abs(p[2]) < S.HALF ? { ...part('atom', 'held', v), boxes: [] } : null;
    }
    const hit = freed.pick(r.o, r.d), round = (x, y, z) => wbox([x - 0.06, x + 0.06, y - 0.04, y + 0.06, z - 0.06, z + 0.06]);   // close about it: what lies beside it has not been pointed at
    freed.over(-1);
    if (!hit) return null;
    if (hit.electron) return { ...part('atom', 'electron', v), boxes: [round(hit.electron.x, 0.12, hit.electron.z)], at: world([hit.electron.x, 0.1, hit.electron.z]) };
    if (hit.hole) { const q = freed.net().bonds[hit.hole.b]; return { ...part('atom', 'hole', v), boxes: [round(q.x, 0.02, q.z)] }; }
    freed.over(hit.atom);
    const p = freed.net().atoms[hit.atom], k = freed.kinds()[hit.atom];
    return { ...part('atom', ['silicon', 'other', 'three'][k], v), boxes: [], at: world([p.x, p.y, p.z]), act: { do: () => freed.turn(hit.atom) } };
  }
  /* the hand takes hold of the heat, or of the floor */
  function grab(ray) {
    if (!bar || w < 1) return null;
    const r = here(ray);
    if (overHeat(r)) { const pull = heat.hold(r); return m => pull(here(m)); }
    if (isIdea() && overRoad(r) !== null) { const off = onPlane(r, 2, step.size.HALF)[1] - step.height(); return m => step.lift((onPlane(here(m), 2, step.size.HALF)[1] - off) / step.tall()); }
    return null;
  }
  const place = {
    group, beside: 0, update, telling, labels, spots, pick, grab, bars: () => [], holds: (zoom, l) => Math.abs(zoom - END) < 1e-3 && l > 1.5,
    values: () => { const [n, h] = freed.running(); return { freeNow: String(n), holesNow: String(h), warmNow: celsiusOf(heat.now()), oneInNow: long(runEngine(gapLaw, { gap: gapAt(heat.now()), celsius: heat.now() }).values.atoms), pieceNow: wideSay(law().wide) }; },
    /* for the look check, and for tests */
    show({ warm = ROOM, gap = SOLIDS.silicon, turns = [] } = {}) { begin(); heat.begin(warm); step.set(gap); turns.forEach(([x, z, to]) => freed.turn(freed.near(x, z), to)); }, freed, step, px: () => px
  };
  group.name = 'free'; group.userData.place = place;
  return place;
}
