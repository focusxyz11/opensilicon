/* Block: numbers rest at the left and are added at the right. One row is opened, its eight digits take the road side by side and go
   into the adder, one into each of its steps; the carry runs from step to step, from the smallest digit in front to the largest behind
   (places/blocks/adder.js), and the sum goes back along the edge.

   How many adders one memory serves (`serves` in lab/sliders.js): they stand one behind the other along the road, and the same
   number passes them all. Each that has an answer to work on takes it, and the others stay grey (engines/serves.js). The piece of
   silicon is as large as before, so the memory takes less of it, by the same engine. When there are more answers than adders, the
   same row is opened again for the next ones. A hand takes the first one by its far edge: as it is drawn in, the next ones come out of it. */

import { mix, smooth, wayOf, createBalls } from '../stack/parts.js';
import { runEngine } from '../../engines/contract.js';
import serve, { ADDERS, MEMORY, memoryAt } from '../../engines/serves.js';
import { wornNow } from '../../lab/cases.js';

const MOST = ADDERS.at(-1), STEPS = 8, COLS = 12, Y = 0.7, LEFT = -44, RIGHT = 46, PARTS = [[0.31, 3.4], [0.29, 5.4], [0.23, 3], [0.17, 1.8]];   // the parts of a step along the road: how much of it, and how high
const ONE = Math.floor(MOST * 0.7);   // the one that is told apart from the others
const cz = k => -14.5 + k * 3.5;
/* how far the parts of a step close up: many adders are seen as many adders, and not as hundreds of parts */
const calm = adders => Math.min(1, Math.log2(adders) / 3);
/* where everything lies with so many adders: x where the memory ends, where the road ends, and one adder, from edge to edge */
export function layOf(adders) {
  const cols = Math.max(1, Math.round(COLS * memoryAt(adders) / MEMORY)), ends = LEFT + 40.2 * memoryAt(adders) / MEMORY, from = ends + (adders > 1 ? 9 : 17.9), step = (RIGHT + 0.6 - from) / adders, gap = Math.min(1, step / 12) * 0.9;
  return { cols, cell: (ends - LEFT) / cols, ends, from, step, wide: step - (adders > 1 ? gap : 0.6), gap: 0.8 * (1 - calm(adders)), calm: calm(adders) };
}

export function block(stage, group, b) {
  b.add('board', -48, 48, 0, Y, -20.5, 20.5);
  const no = [0, 0.01, 0.1, 0.2, 0, 0.01], cells = [], slices = [];   // no: a part that is not there now lies in the board
  for (let k = 0; k < STEPS; k++) for (let i = 0; i < COLS; i++) cells.push({ i, k, n: b.add('memory', ...no) });
  for (let k = 0; k < STEPS; k++) b.add('contact', -47, -45.2, Y, Y + 1.6, cz(k) + 0.3, cz(k) + 2.3);
  const store = b.add('spacer', ...no), lanes = Array.from({ length: STEPS }, () => b.add('copper', ...no));
  for (let j = 0; j < MOST; j++) for (let k = 0; k < STEPS; k++) PARTS.forEach((_, p) => slices.push({ j, k, p, n: b.add('wait', ...no) }));
  b.add('copper', -44, 46, Y, Y + 0.2, 15.4, 16);
  b.add('copper', -44, 46, Y, Y + 0.2, 17, 17.6);
  b.done();
  const go = createBalls(stage, group, STEPS + MOST, 'moves');
  const spots = [{ id: 'memory', name: 'memory', now: () => spots[0].boxes }, { id: 'road', name: 'road' }, { id: 'adder', name: 'adder', now: () => spots[2].boxes }, { id: 'gate', door: true }], door = {};
  const ofPart = p => PARTS.slice(0, p).reduce((a, q) => a + q[0], 0);
  /* how it lies on its way from one number of adders to another: out of every adder comes another, or goes back into it. at: where in ADDERS it is, whole when it rests */
  let at = 0, now = 1, old = 1, lay = layOf(1), hand = null;
  const adderAt = (j, n) => { const l = layOf(n), k = Math.floor(j * n / MOST), x = l.from + k * l.step; return { x, k, step: l.step, wide: l.wide, gap: l.gap, calm: l.calm, first: j % (MOST / n) === 0 }; };
  function put() {
    const i = Math.min(Math.floor(at), ADDERS.length - 1), u = at - i; old = ADDERS[i]; now = ADDERS[Math.round(at)];
    const a = layOf(old), next = ADDERS[i + 1] ?? old, c = layOf(next); lay = Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], c[k], u)]));
    const cols = Math.max(a.cols, c.cols);
    for (const q of cells) { const w = (lay.ends - LEFT) / mix(a.cols, c.cols, u), x0 = LEFT + q.i * w, x1 = Math.min(lay.ends, x0 + w) - 0.85 * Math.min(1, w / 3.35); b.set(q.n, q.i < cols && x1 - x0 > 0.2 ? [x0, x1, Y, Y + 1.3, cz(q.k), cz(q.k) + 2.6] : no); }
    b.set(store, [lay.ends, lay.ends + 2.6, Y, Y + 2, -14.6, 12.6]);
    lanes.forEach((n, k) => b.set(n, [lay.ends + 2.6, RIGHT, Y, Y + 0.2, cz(k) + 1.05, cz(k) + 1.55]));
    for (const q of slices) {
      const f = adderAt(q.j, old), g = adderAt(q.j, next);
      if (!(u ? g : f).first) { b.set(q.n, no); continue; }
      /* the one that is there keeps its near edge; the other begins where it ends, and is as wide as there is room */
      const born = u > 0 && g.k % 2, edge = mix(f.x + f.wide, g.x + g.wide - (born ? g.step : 0), u), x = born ? edge + mix(0, g.step - g.wide, u) : mix(f.x, g.x, u), wide = born ? mix(f.x + f.wide, g.x + g.wide, u) - x : edge - x;
      if (wide < 0.3) { b.set(q.n, no); continue; }
      const gap = Math.min(wide * 0.06, mix(f.gap, g.gap, u)), even = mix(f.calm, g.calm, u), z = cz(q.k), room = wide - 3 * gap, x0 = x + ofPart(q.p) * room + q.p * gap;
      b.set(q.n, [x0, x0 + PARTS[q.p][0] * room, Y, Y + mix(PARTS[q.p][1], 3, even), z, z + 3.5 - mix(0.9, 0.12, even)]);
    }
    /* what is pointed at, and the way down: a few gates of the first adder, one step from the front */
    const g = { x: lay.from, wide: lay.wide, gap: Math.min(lay.wide * 0.06, lay.gap) }, room = g.wide - 3 * g.gap, x0 = g.x + ofPart(2) * room + 2 * g.gap, x1 = x0 + PARTS[2][0] * room, z = cz(6), last = RIGHT, mid = now > 2 ? g.x + (Math.ceil(now * 0.62) - 0.5) * lay.step : g.x + (now === 1 ? 0.45 : 0.74) * layOf(now).step * now;
    Object.assign(spots[0], { boxes: [[LEFT, lay.ends, Y, Y + 1.4, -14.6, 12.8]], at: [mix(LEFT, lay.ends, mix(0.45, 0.1, lay.calm)), Y + 1.3, mix(9, 2, lay.calm)] });
    Object.assign(spots[1], { boxes: [[lay.ends + 2.6, g.x, Y, Y + 1.2, -14, 12.6]], at: [(lay.ends + 2.6 + g.x) / 2, Y + 1, 11] });
    Object.assign(spots[2], { name: now > 1 ? 'adders' : 'adder', boxes: [[g.x, last, Y, Y + 5.4, -14.5, 13]], at: [mid, Y + mix(5.4, 3, lay.calm), -4] });
    Object.assign(spots[3], { boxes: [[x0 - 0.4, x1 + 0.4, Y, Y + 3.2, z, z + 3.4]], at: [(x0 + x1) / 2, Y + 3, z + 1.4] });
    door.at = [(x0 + x1) / 2, Y + 3, z + 1.3]; door.wide = Math.max(2.4, Math.min(5, x1 - x0));
  }
  put();
  let beat = -1, row = 0, nth = 0, known = 0;   // nth: how many times the row that is open has been read; known: how far the one that is wrong is told apart from the others
  /* where the far edge of the first one lies, for each number of them */
  const EDGE = ADDERS.map(n => layOf(n).from + layOf(n).wide), FRONT = 13.2;
  const back = wayOf([[0, 0, 12.8], [0, 0, 15.7]]);
  return {
    grip: { k: 'serves', at: () => [lay.from + lay.wide, Y + 1.6, FRONT], on: n => { const u = Math.log2(n), i = Math.min(EDGE.length - 2, Math.floor(u)); return [mix(EDGE[i], EDGE[i + 1], u - i), Y + 1.6, FRONT]; }, hold: n => { hand = n && Math.log2(n); } },
    /* one of its many adders, where all of them are seen; once it has no work any more (set.idle, lab/cases.js) it stays dark while the others go on. Until then, once it was found, it has the colour of what is wrong at every moment of the beat, as the late gate has (places/plates/gate.js): blue is what works, grey what waits */
    one: () => { const g = adderAt(ONE, now); return [[g.x, g.x + g.wide, Y, Y + 5.4, -14.5, 13]]; },
    update(t, { set = {}, dt = 0, real = dt, still }) {
      const want = set.serves ?? 1, answers = set.answers ?? 1;
      const to = hand ?? ADDERS.indexOf(want);
      if (at !== to) { at = still || Math.abs(to - at) < 0.004 ? to : at + (to - at) * (1 - Math.exp(-Math.max(real, 0.004) / (hand === null ? 0.18 : 0.05))); put(); }
      const { readings } = runEngine(serve, { serves: now, answers }).values, u = (t / 3.2) % 1, k = Math.floor(t / 3.2);
      if (k !== beat) { beat = k; if (++nth >= readings) { nth = 0; row = (row + 1) % STEPS; } }
      known += ((wornNow(set).found ? 1 : 0) - known) * (still ? 1 : 1 - Math.exp(-dt / 0.2));
      const wrong = Math.floor(ONE * now / MOST), idle = set.idle ? wrong : now, sums = Math.min(now, answers - (nth % readings) * now), works = Math.min(now, sums + (idle < sums)), read = smooth(0, 0.07, u) * (1 - smooth(0.2, 0.3, u));
      for (const c of cells) b.tint(c.n, 'memory', 'moves', c.k === row ? read * 0.85 : 0);
      /* the digits go past every adder that has an answer; whoever they have passed begins */
      const first = lay.ends + 2, g = lay, stop = now === 1 ? g.from + 1 : g.from + works * g.step - g.gap - 1, reach = u => mix(first, stop, smooth(0.12, now > 1 ? 0.56 : 0.4, u)), high = now > 1 ? mix(6.6, 4, lay.calm) : 0.75;
      for (let i = 0; i < STEPS; i++) { const v = u - i * 0.005, x = reach(v), up = now > 1 ? smooth(first + 1, g.from - 0.5, x) : 0; go.put(i, x, Y + mix(0.75, high, up), cz(i) + 1.3, v > 0.12 && v < (now > 1 ? 0.57 : 0.4) ? 0.52 : 0); }
      for (const q of slices) {
        const mine = q.j * now / MOST, at = 0.12 + (now > 1 ? 0.4 * mine / Math.max(1, works) + 0.05 : 0.26), run = now > 1 ? 0.012 : 0.03, on = mine < works && Math.floor(mine) !== idle ? smooth(at + (7 - q.k) * run, at + 0.1 + (7 - q.k) * run, u) * (1 - smooth(0.82, 0.92, u)) : 0;
        if (Math.floor(mine) === wrong && known > 0) b.tint(q.n, on > 0.5 ? 'work' : 'wait', 'warm', known); else b.tint(q.n, 'wait', 'work', on);
      }
      /* and every sum goes back */
      for (let i = 0; i < MOST; i++) {
        const mine = now === 1 ? 0 : Math.floor(i * now / MOST), here = now === 1 ? i < STEPS : i % (MOST / now) === 0 && mine < works && mine !== idle, p = (u - 0.74 - (now === 1 ? i * 0.012 : 0)) / 0.2, x0 = g.from + (mine + 0.5) * g.step;
        const q = p < 0.2 ? back.at(p / 0.2) : [mix(0, -30 - x0, (p - 0.2) / 0.8), 0, 15.7];
        go.put(STEPS + i, x0 + q[0], Y + 0.6, q[2], here && p > 0 && p < 1 ? 0.52 : 0);
      }
      go.send();
      b.send();
    },
    spots, door
  };
}
