/* The plate of the Package on the stack: one large chip between its stacks of memory, on one piece of silicon. Between them
   lies the road every number takes. The chip's adders are grey while they wait and blue while they work. A stack that is
   taken off (`stacks` in lab/sliders.js) leaves its place and its part of the road empty, and when the mind has no place
   in what is left, nothing runs. adds: the memory has adders of its own (places/stack/adds.js): they work, the road is
   quiet and the chip rests. What a plate is: places/stack/upper.js */

import { chance, mix, smooth, createBalls, works } from '../stack/parts.js';
import { PLACES, missing } from '../package/size.js';
import { runEngine } from '../../engines/contract.js';
import holding, { STACKS } from '../../engines/pack.js';
import { ROAD as TODAYS } from '../../engines/wait.js';

/* how much of the edge today's road takes; where that is full, the next layers of wire lie over it (engines/pack.js). They lie UP apart here, so that each can be seen; one that is not there lies inside the first */
const FULL = runEngine(holding, {}).values.share, UP = 1.7, MOST = Math.ceil(holding.inputs.road.range[1] / TODAYS * FULL), broad = f => 0.1 + 0.4 * Math.min(1, f) ** 3.7;

export function pack(stage, group, b, adds = false) {
  b.add('board', -46, 46, 0, 1.2, -20, 20);
  b.add('silicon', -43, 43, 1.2, 1.9, -17.8, 17.8);
  const y = 1.9, cells = [], ACROSS = 12, DOWN = 12, die = [-15.5, 15.5, -14.5, 14.5];   // as many cores as the chip has, in its clusters (places/chip/blocks.js)
  b.add('dark', die[0] - 0.8, die[1] + 0.8, y, y + 1.6, die[2] - 0.8, die[3] + 0.8);
  { const lane = 0.7, w = (die[1] - die[0] - lane) / ACROSS, d = (die[3] - die[2] - 3 * lane) / DOWN;
    for (let i = 0; i < ACROSS; i++) for (let k = 0; k < DOWN; k++) { const x0 = die[0] + i * w + (i > 5 ? lane : 0), z0 = die[2] + k * d + Math.floor(k / 3) * lane; cells.push(b.add('wait', x0 + 0.16, x0 + w - 0.16, y + 1.6, y + 2.3, z0 + 0.16, z0 + d - 0.16)); } }
  const roads = [], sides = [-1, 1], hands = [], piles = [], high = 0.9 + 7 * 0.82 + 0.6;
  for (const s of sides) for (let k = -1; k <= 1; k++) {
    const cz = k * 11.4, x0 = s < 0 ? -41.6 : 26.4, x1 = x0 + 15.2;
    if (!adds && s > 0 && k < 0) { b.add('contact', x0 + 0.3, x1 - 0.3, y, y + high - 0.6, cz - 4.4, cz + 4.4); continue; }
    const pile = { i: PLACES.findIndex(p => p.s === s && p.k === k), at: [(x0 + x1) / 2, cz], box: [x0, x1, y, y + 7.2, cz - 4.7, cz + 4.7], up: 0, parts: [b.add('contact', x0, x1, y, y + 0.7, cz - 4.7, cz + 4.7)] };
    piles.push(pile);
    for (let f = 0; f < 8; f++) {
      if (!adds) { pile.parts.push(b.add('memory', x0 + 0.3, x1 - 0.3, y + 0.9 + f * 0.82, y + 1.5 + f * 0.82, cz - 4.4, cz + 4.4)); continue; }
      /* each memory chip: two bands that remember, and behind each the one that adds */
      const y0 = y + 0.9 + f * 0.82, y1 = y0 + 0.6;
      for (const q of [0, 1]) { const z0 = cz - 4.4 + q * 4.4; b.add('memory', x0 + 0.3, x1 - 0.3, y0, y1, z0 + 1.45, z0 + 4.35); for (let c = 0; c < (f === 7 ? 8 : 1); c++) { const w = (x1 - x0 - 0.6) / (f === 7 ? 8 : 1); hands.push(b.add('work', x0 + 0.3 + c * w, x0 + 0.3 + (c + 1) * w - (f === 7 ? 0.25 : 0), y0, y1 + (f === 7 ? 0.25 : 0), z0, z0 + 1.4)); } }
    }
    for (let r = -3; r <= 3; r++) { const z = cz + r * 1.1; roads.push({ s, z, pile, over: adds ? [] : Array.from({ length: MOST - 1 }, () => b.add('copper', s < 0 ? -26.4 : 16.3, s < 0 ? -16.3 : 26.4, y, y + 0.02, z - 0.02, z + 0.02)), n: b.add('copper', s < 0 ? -26.4 : 16.3, s < 0 ? -16.3 : 26.4, y, y + 0.16, z - 0.16, z + 0.16) }); }
  }
  b.done();
  /* the road grows wider under the visitor's hand: its lanes broaden until they close up, then the next ones lie over them, and more numbers cross at once. A
     number keeps its pace, so nothing hurries */
  const n = adds ? 9 : 504, run = createBalls(stage, group, n, 'moves'), lanes = roads.map(r => b.box(r.n));
  let hand = null, wide = 1, quiet = 0, seenAs = null, fits = true;   // quiet: how far everything has come to rest, because the mind has no place
  const feet = piles.map(p => b.box(p.parts[0])), chips = piles.map(p => p.parts.map(n => b.box(n)));
  /* what is pointed at: the stacks in place, and their roads; each has its name at the first of a few that is still there */
  const beside = (p, wide, high) => [p.at[0] < 0 ? -26.4 : 16.3, p.at[0] < 0 ? -16.3 : 26.4, y, y + high, p.at[1] - wide, p.at[1] + wide], by = l => l.map(i => piles.find(p => p.i === i)), MEMORY = by([2, 1, 0, 5, 4]), ROAD = by([5, 4, 2, 1, 0]);
  const stacks = { id: 'memory', name: 'memory', boxes: piles.map(p => p.box), at: [-34, y + 7.2, 12] }, road_ = { id: 'road', name: 'road', now: () => road_.boxes, boxes: piles.map(p => beside(p, 3.9, 1.1)), at: [21.4, y + 1, 11.4] };
  const topNow = () => y + UP * FULL * wide;   // how high the road reaches: there it is held, and named
  /* a stack that is taken off goes up and is gone; its place stays, flat, and its lanes are dead copper */
  function take(count, soft) {
    const out = missing(count), here = l => l.filter(p => !out.includes(p.i)), m = here(MEMORY), r = here(ROAD);
    if (count !== seenAs) {
      seenAs = count; fits = !!runEngine(holding, { stacks: count }).values.fits;
      stacks.boxes = (m.length ? m : piles).map(p => (m.length ? p.box : [...p.box.slice(0, 3), y + 0.3, ...p.box.slice(4)])); road_.boxes = (r.length ? r : piles).map(p => beside(p, 3.9, 1.1));
      stacks.name = m.length ? 'memory' : undefined; road_.name = r.length ? 'road' : undefined;
    }
    if (r.length) road_.at[1] = topNow();
    const go = (v, to) => (Math.abs(to - v) < 1e-3 ? to : v + (to - v) * soft);
    if (m.length) stacks.at = [m[0].at[0], y + 7.2, m[0].at[1] + 0.6].map((v, k) => go(stacks.at[k], v));
    if (r.length) road_.at = [r[0].at[0] < 0 ? -21.4 : 21.4, topNow(), r[0].at[1]].map((v, k) => go(road_.at[k], v));
    quiet = go(quiet, fits ? 0 : 1);
    piles.forEach((p, j) => {
      const was = p.up;
      p.up = go(p.up, out.includes(p.i) ? 1 : 0);
      const f = feet[j];
      if (p.up !== was) p.parts.forEach((n, c) => {
        if (!c) return b.set(n, [f[0], f[1], y, mix(f[3], y + 0.12, p.up), f[4], f[5]]);
        const k = chips[j][c], up = 13 * smooth(0, 1, p.up), s = 1 - smooth(0.5, 0.97, p.up);
        b.set(n, s > 0 ? [mix(p.at[0], k[0], s), mix(p.at[0], k[1], s), k[2] + up, k[3] + up, mix(p.at[1], k[4], s), mix(p.at[1], k[5], s)] : null);
      });
      p.parts.forEach((n, c) => (c ? b.tint(n, 'memory', 'wait', 0.6 * quiet) : b.tint(n, 'contact', 'silicon', 0.75 * p.up)));
    });
    roads.forEach(r => [r.n, ...r.over].forEach(n => b.tint(n, 'copper', 'silicon', 0.72 * r.pile.up)));
  }
  return {
    /* pulled up by a hand, as many layers high as it is wide */
    ...(!adds && { grip: { k: 'road', way: 'up', ends: [y + UP * FULL / TODAYS, y + UP * FULL * holding.inputs.road.range[1] / TODAYS], at: () => [road_.at[0], topNow(), road_.at[2]], to: h => Math.max(1, (h - y) / UP / FULL * TODAYS), hold: h => { hand = h === null ? null : (h - y) / UP / FULL; } } }),
    update(t, { busy, made = 1, road: asked = 1, dt = 0, real = dt, still, set }) {
      const road = hand ?? asked;
      if (!adds) take(set?.stacks ?? STACKS, still ? 1 : 1 - Math.exp(-real / 0.3));
      if (!adds && Math.abs(road - wide) > 1e-3) {
        wide += (road - wide) * (still ? 1 : 1 - Math.exp(-real / (hand === null ? 0.16 : 0.05)));
        if (Math.abs(road - wide) <= 1e-3) wide = road;
        const full = wide * FULL, half = broad(full);
        roads.forEach((r, i) => { const k = lanes[i]; b.set(r.n, [k[0], k[1], k[2], k[3], r.z - half, r.z + half]); r.over.forEach((n, d) => { const f = full - d - 1, h = broad(f), at = y + UP * (d + 1); b.set(n, f > 0.02 && r.pile.up < 0.5 ? [k[0], k[1], at, at + 0.16, r.z - h, r.z + h] : [k[0], k[1], y, y + 0.02, r.z - 0.02, r.z + 0.02]); }); });
        road_.boxes = road_.boxes.map(q => [q[0], q[1], q[2], y + 1.1 + UP * Math.max(0, Math.ceil(full - 0.02) - 1), q[4], q[5]]);
      }
      const seen = adds ? n : Math.min(n, 126 * wide ** 0.36);
      for (let i = 0; i < n; i++) { const r = roads[(adds ? i * 5 : i) % roads.length], u = adds && i % 2 ? 1 - (t * 0.3 + chance(i, 1)) % 1 : (t * (adds ? 0.3 : 0.55) + chance(i, 1)) % 1, x = r.s * mix(26.2, 16.4, u); run.put(i, x, y + 0.5 + (adds ? 0 : UP * Math.floor(chance(i, 7) * Math.max(1, Math.ceil(wide * FULL - 0.02)))), r.z + (i >= 126 ? (chance(i, 3) - 0.5) * 0.8 : 0), 0.36 * Math.max(0, Math.min(1, seen - i)) * (adds ? 1 : (1 - smooth(0, 0.4, r.pile.up)) * (1 - quiet))); }
      run.send();
      /* which adders work just now: as many as the engine says, never the same ones for long */
      cells.forEach((c, i) => b.tint(c, 'wait', 'work', works(i, t, adds ? 0.02 : busy * (1 - quiet))));
      hands.forEach((c, i) => b.tint(c, 'wait', 'work', works(i, t, made)));
      b.send();
    },
    spots: [
      ...(adds ? [
        { id: 'memory', name: 'memory', boxes: sides.map(s => [s < 0 ? -41.6 : 26.4, s < 0 ? -26.4 : 41.6, y, y + 7.2, -16, 16.1]), at: [-34, y + 7.2, 12] },
        { id: 'road', name: 'road', boxes: sides.map(s => [s < 0 ? -26.4 : 16.3, s < 0 ? -16.3 : 26.4, y, y + 1.1, -16, 15.6]), at: [21.4, y + 1, 11.4] }
      ] : [stacks, road_, { id: 'blank', boxes: [[26.7, 41.3, y, y + high - 0.6, -15.8, -7]], at: [34, y + high - 0.6, -11.4] }]),
      { id: adds ? 'rest' : 'chip', name: adds ? 'rest' : undefined, boxes: [[die[0] - 0.8, die[1] + 0.8, y, y + 2.4, die[2] - 0.8, die[3] + 0.8]], at: [0, y + 2.4, 10], door: !adds },
      ...(adds ? [{ id: 'die', boxes: [[26.6, 41.4, y + high - 0.8, y + high + 0.3, 6.8, 15.9]], at: [34, y + high, 13], door: true }] : [])
    ],
    door: adds ? { at: [34, y + high, 11.4], wide: 15.6 } : { at: [0, y + 2.3, 0], wide: 32 }
  };
}
