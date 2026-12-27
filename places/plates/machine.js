/* The plate of the Machine: eight packages under their coolers on one board, joined through four switches, with six
   supplies. One cooler is off, so the package under it shows.

   Alone, each writes words of its own, and nothing crosses between them. Those that share a word are one team, blue with
   the ways between them, and the others step back. They work, each on its part; then they stand still while what they
   found goes out to the junctions and comes back, and the blue is there; and again. A meeting takes as long whoever
   shares, and all of it is slowed by the same measure (engines/share.js), so what gets shorter is the work */

import { chance, mix, smooth, wayOf, createBalls } from '../stack/parts.js';
import { runEngine } from '../../engines/contract.js';
import today from '../../engines/today.js';
import { meets, SHARES } from '../../engines/share.js';

const MEET = 1.4;   // s: how long one meeting is seen
export const beatOf = (share, answers = 1) => (share > 1 ? MEET * runEngine(today, { share, answers }).values.ms / (meets(share) * 1000) : Infinity);   // s, from one meeting to the next
export const TEAM = [5, 6, 4, 7, 1, 2, 0, 3];   // who joins, in turn: first the open one, whatever is shared

export function machine(stage, group, b) {
  b.add('board', -47, 47, 0, 0.8, -20, 20);
  const xs = [-25, -10, 5, 20], zs = [-9.6, 9.6], open = 5, hands = [], meet = [], half = 6.2, packs = [], ways = [], lanes = [], hall = 28.2, gates = [-13.5, -4.5, 4.5, 13.5];
  let core = 0;
  for (let i = 0; i < 8; i++) {
    const cx = xs[i % 4], cz = zs[Math.floor(i / 4)], side = Math.sign(cz), own = [[b.add('dark', cx - half, cx + half, 0.8, 1.7, cz - half, cz + half), 'dark']];
    if (i === open) {
      own.push([b.add('silicon', cx - 5.4, cx + 5.4, 1.7, 2.1, cz - 4.6, cz + 4.6), 'silicon']);
      core = b.add('work', cx - 1.9, cx + 1.9, 2.1, 2.9, cz - 3.2, cz + 3.2);
      for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) { const no = s > 0 && k < 0; b.add(no ? 'contact' : 'memory', cx + s * 3.8 - 1.3, cx + s * 3.8 + 1.3, 2.1, 3.5, cz + k * 2.7 - 1.1, cz + k * 2.7 + 1.1); if (!no) hands.push({ s, z: cz + k * 2.7, n: b.add('memory', cx + s * 3.8 - 1.32, cx + s * 3.8 + 1.32, 2.6, 3.52, cz + k * 2.7 + 0.2, cz + k * 2.7 + 1.12) }); }
    } else {
      own.push([b.add('contact', cx - 5.6, cx + 5.6, 1.7, 2.5, cz - 5.6, cz + 5.6), 'contact']);
      for (let f = 0; f < 10; f++) own.push([b.add('spacer', cx - 5.4 + f * 1.15, cx - 5 + f * 1.15 + 0.12, 2.5, 8.6, cz - 5.4, cz + 5.4), 'spacer']);
    }
    packs.push({ own, is: 0 });
    ways.push({ n: b.add('copper', cx - 0.5, cx + 0.5, 0.8, 1, ...(side < 0 ? [-3.4, -1.1] : [1.1, 3.4])), of: [i], is: 0 });
    lanes.push(gates.map(z => wayOf([[cx, 1.4, cz - side * half], [cx, 1.4, 0], [hall, 1.4, 0], [hall, 1.4, z], [31, 1.4, z]])));
  }
  /* the way they all share, piece by piece: whoever lies further back goes over it */
  xs.forEach((x, i) => ways.push({ n: b.add('copper', x - 0.5, i < 3 ? xs[i + 1] - 0.5 : hall + 0.6, 0.8, 1, -1.1, 1.1), of: TEAM.filter(k => k % 4 <= i), is: 0 }));
  for (const s of [-1, 1]) ways.push({ n: b.add('copper', hall - 0.6, hall + 0.6, 0.8, 1, ...(s < 0 ? [-14, -1.1] : [1.1, 14])), of: TEAM, is: 0 });
  gates.forEach(z => { ways.push({ n: b.add('copper', hall + 0.6, 30, 0.8, 1, z - 0.5, z + 0.5), of: TEAM, is: 0 }); meet.push([b.add('contact', 30, 37, 0.8, 1.6, z - 3.4, z + 3.4), 'contact']); for (let f = 0; f < 6; f++) meet.push([b.add('spacer', 30.4 + f * 1.15, 30.9 + f * 1.15, 1.6, 4.8, z - 3.1, z + 3.1), 'spacer']); });
  for (let k = 0; k < 6; k++) { const z = -16.6 + k * 6.64; b.add('dark', -45.5, -35, 0.8, 6.2, z - 2.8, z + 2.8); b.add('contact', -34.9, -34.2, 1.6, 5.4, z - 2, z + 2); }
  for (let k = 0; k < 4; k++) { const z = -12 + k * 8; b.add('contact', 41, 46.4, 0.8, 3.2, z - 2.4, z + 2.4); b.add('board', 46.4, 46.8, 1.3, 2.7, z - 1.8, z + 1.8); }
  b.done();
  const EACH = 20, n = 8 * EACH, told = createBalls(stage, group, n, 'moves'), read = createBalls(stage, group, 2 * hands.length, 'moves');
  const cx = xs[open % 4], cz = zs[1], now = { work: 1, out: 0, back: 0 };
  let come = 1, asked = 0, with_ = [];   // how far the mind's work has come (holds), and into which packages; none: into the memory
  let set = '', since = 0, beat = Infinity, hand = null, knob = 0;
  /* the edge of the team, that a hand pulls on: along the front row, then to the back one */
  const STOPS = [[1, 1], [2, 1], [3, 1], [3, 0]].map(([i, k]) => [xs[i] + half + 0.8, zs[k] + 4]), legs = STOPS.slice(1).map((p, i) => Math.hypot(p[0] - STOPS[i][0], p[1] - STOPS[i][1])), onWay = u => { const i = Math.min(legs.length - 1, Math.floor(u)), f = u - i; return STOPS[i].map((v, k) => mix(v, STOPS[i + 1][k], f)); };
  const nearTo = p => legs.map((_, i) => { const a = STOPS[i], c = STOPS[i + 1], f = Math.max(0, Math.min(1, ((p[0] - a[0]) * (c[0] - a[0]) + (p[1] - a[1]) * (c[1] - a[1])) / legs[i] ** 2)); return { u: i + f, off: Math.hypot(p[0] - mix(a[0], c[0], f), p[1] - mix(a[1], c[1], f)) }; }).reduce((a, q) => (q.off < a.off ? q : a)).u;
  return {
    update(t, { which = 0, set: { share: by = 1, answers = 1 } = {}, dt = 0, real = dt, still }) {   // real: what a hand set is taken up while the plate's own clock rests
      const share = which ? 1 : by, team = TEAM.slice(0, share), key = `${share} ${answers}`, first = !set, soft = (k, d = dt) => (still || first ? 1 : 1 - Math.exp(-d / k));
      knob += ((hand ?? SHARES.indexOf(share)) - knob) * (still || first ? 1 : 1 - Math.exp(-real / (hand === null ? 0.16 : 0.04)));
      if (key !== set) { set = key; since = t + 0.6; beat = beatOf(share, answers); }
      /* where in the beat they are: a meeting, out and back, and then the work. Who has asked for stillness sees them meet */
      const at = share < 2 ? Infinity : still ? MEET / 2 : (((t - since) % beat) + beat) % beat, met = (a, z) => smooth(a * MEET, a * MEET + 0.3, at) * (1 - smooth(z * MEET - 0.3, z * MEET, at));
      const to = share < 2 ? { work: 1, out: 0, back: 0 } : still ? { work: 0.4, out: 1, back: 1 } : { work: 1 - met(-0.15, 1.05), out: met(0, 0.62), back: met(0.42, 1) };
      for (const k in now) now[k] += (to[k] - now[k]) * soft(0.1);
      if (asked) asked--; else come = 1;
      with_ = which ? [] : team;
      if (come < 0.9) since = t - MEET;   // first they work on it, then they meet
      const here = smooth(0.78, 0.92, come), blue = (0.3 + 0.35 * now.work) * here, toned = (i, tone, is) => (is < 0 ? b.tint(i, tone, 'board', -0.7 * is) : b.tint(i, tone, 'work', blue * is));
      packs.forEach((p, i) => { p.is += ((share < 2 ? 0 : team.includes(i) ? 1 : -1) - p.is) * soft(0.25, real); p.own.forEach(([k, tone]) => toned(k, tone, p.is)); });
      ways.forEach(w => { w.is += ((share > 1 && w.of.some(i => team.includes(i)) ? 1 : 0) - w.is) * soft(0.25, real); b.tint(w.n, 'copper', 'work', 0.92 * w.is * here); });
      meet.forEach(([k, tone]) => b.tint(k, tone, 'work', 0.65 * Math.max(now.out, now.back)));
      /* in the open package: the chip works, or the memory does */
      b.tint(core, 'wait', 'work', which ? 0 : now.work * here);
      hands.forEach(h => b.tint(h.n, 'memory', 'work', which ? here : 0));
      b.send();
      for (let i = 0; i < 2 * hands.length; i++) { const h = hands[i % hands.length], u = (t * 0.35 + chance(i, 2)) % 1; read.put(i, cx + h.s * mix(3.6, 1.2, u), 3.5 + 0.7 * Math.sin(Math.PI * u), h.z + (i < hands.length ? -0.5 : 0.3), which ? 0 : 0.3 * now.work * here * Math.min(1, 6 * u, 6 * (1 - u))); }
      read.send();
      for (let i = 0; i < n; i++) { const who = i % 8, k = Math.floor(i / 8), way = lanes[TEAM[who]][k % 4], back = k >= EACH / 2, u = (t * 16 / way.long + chance(i, 3)) % 1, p = way.at(back ? 1 - u : u), q = back ? 0.45 : -0.45; told.put(i, p[0] + q, p[1], p[2] + q, 0.58 * here * (back ? now.back : now.out) * Math.max(0, packs[TEAM[who]].is) * Math.min(1, 12 * (1 - u), 12 * u)); }
      told.send();
    },
    /* where the mind's work goes in, coming down from the Mind by f (places/lands/): where each piece hangs first, and what takes it in. Until then nothing here is blue */
    holds(f) {
      come = f; asked = 1;
      const into = (q, w, d, y, h) => { const x = (q[0] + q[1]) / 2, z = (q[4] + q[5]) / 2; return { over: [x - w, x + w, y, y + h, z - d, z + d], in: q.map((v, k) => v + (k % 2 ? -0.03 : 0.03)) }; };
      return { places: with_.length ? with_.map(i => (i === open ? into(b.box(core), 3.6, 6.4, 4.8, 7) : into(b.box(packs[i].own[1][0]), 4.6, 4.6, 9.4, 5))) : hands.map(h => into(b.box(h.n), 2.3, 1.3, 4.6, 6)) };
    },
    grip: { k: 'share', way: 'floor', at: () => { const [a, c] = onWay(knob); return [a, 5, c]; }, to: p => SHARES[Math.round(nearTo(p))], hold: p => { hand = p && nearTo(p); } },
    spots: [
      { id: 'cooler', name: 'cooler', boxes: xs.flatMap((x, i) => [[x - 5.6, x + 5.6, 1.7, 8.6, -15.2, -4], ...(i === 1 ? [] : [[x - 5.6, x + 5.6, 1.7, 8.6, 4, 15.2]])]), at: [xs[3], 8.6, 12] },
      { id: 'supply', name: 'supply', boxes: [[-45.5, -34.2, 0.8, 6.2, -19.4, 19.4]], at: [-40, 6.2, 14] },
      { id: 'between', name: 'between', boxes: [[30, 37.4, 0.8, 4.8, -17, 17]], at: [34, 4.8, -11] },
      { id: 'package', boxes: [[cx - half, cx + half, 0.8, 3.6, cz - half, cz + half]], at: [cx, 3.5, cz + 5], door: true }
    ],
    door: { at: [cx, 1.7, cz], wide: 11.4 }
  };
}
