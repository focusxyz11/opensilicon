/* Gate: two strips over two rows of switches. The output wire is up unless both inputs are: a NAND, wired as the one that is
   gone into (places/gate): at the back two switches one after the other toward the ground, in front two side by side
   toward the supply. Everything beside it is the next gates, waiting.

   How wide its sheets are (`broad` in lab/sliders.js) is how deep its two rows lie: the rails move with them, for the strip between a row and its
   rail stays, and where the gate gets narrower the next ones come into view (engines/width.js). How fast it goes is how fast it beats.

   In a worn adder it is late (`late`, in %: engines/wrong.js, lab/cases.js). Then one of its inputs goes on and off, and one sees how far along its wire the answer has come when the beat is over: not to the end. The next gate, whose
   strip the wire leads to, begins with what was there before. Once that was measured, and as long as somebody waits for it (`timed`), both are red until the rest arrives */

import { mix, smooth } from '../stack/parts.js';
import { rowAt, WIDE } from '../../engines/width.js';
import { wornNow } from '../../lab/cases.js';

const LONG = 4, TICK = 0.6;   // s for a beat of a late one, slowed down; when in it the next one begins
const NEAR = 3.8, FAR_ = 13, RAIL = [18.4, 20.6], DEEP = 21;   // how the plate lies with today's sheets: where a row begins and ends, its rail, and the ground
/* where a depth of the plate goes when the sheets are `broad` nm wide: the middle stays, a row grows or shrinks, and its rail goes along */
export function deepAt(z, broad = WIDE) {
  if (broad === WIDE) return z;
  const k = broad / WIDE, end = NEAR + (FAR_ - NEAR) * k, rail = Math.min(DEEP - 0.1, RAIL[1] * rowAt(broad) / rowAt(WIDE)), from = [0, NEAR, FAR_, ...RAIL], to = [0, NEAR, end, Math.max(end + 1.4, rail - RAIL[1] + RAIL[0]), Math.max(end + 3.6, rail)], a = Math.abs(z), i = Math.min(from.length - 2, Math.max(0, from.findLastIndex(v => v <= a)));
  return Math.sign(z) * Math.min(DEEP, to[i] + (a - from[i]) * (to[i + 1] - to[i]) / (from[i + 1] - from[i]));
}
/* a box of the plate as it lies then; the ground stays */
export const lies = (b, broad) => (b[3] <= 0.8 ? b : [b[0], b[1], b[2], b[3], deepAt(b[4], broad), deepAt(b[5], broad)]);

export const OF = t => { const k = Math.floor(t / 1.5) % 4, a = k === 1 || k === 2 ? 1 : 0, c = k >= 2 ? 1 : 0; return { a, c, out: a && c ? 0 : 1 }; };
export function gate(stage, group, b) {
  const step = 12.4, gx = i => (i - 3.5) * step, rows = [-8.4, 8.4], strips = [], mine = [3, 4], y = 0.8;
  b.add('silicon', -49, 49, 0, y, -21, 21);
  let next;   // the strip of the last one, where the output goes
  for (const [r, z] of rows.entries()) {
    for (let i = 0; i <= 8; i++) { const x0 = Math.max(-49, gx(i - 1) + 3.1), x1 = Math.min(49, gx(i) - 3.1), here = i >= 3 && i <= 5; b.add(here ? (r ? 'sige' : 'doped') : 'board', x0, x1, y, y + 3.8, z - 4.6, z + 4.6); }
    for (let i = 0; i < 8; i++) for (let f = 0; f < 3; f++) b.add('sheet', gx(i) - 3.2, gx(i) + 3.2, y + 0.5 + f * 1.15, y + 1.05 + f * 1.15, z - 4.5, z + 4.5);
  }
  for (let i = 0; i < 8; i++) { const on = mine.includes(i), s = b.add(on ? 'work' : 'wait', gx(i) - 2.1, gx(i) + 2.1, y, y + 4.9, on ? -14 : -17, on ? 14 : 17); if (on) strips.push(s); next = s; }
  const low = y + 5.8, up = y + 6.8, [xl, xm, xr] = [3, 4, 5].map(i => gx(i) - step / 2), [x0, x1] = mine.map(gx), za = 1.9, zc = -2.4, w = 0.8;
  b.add('copper', -49, 49, low, up, -20.6, -18.4);
  b.add('copper', -49, 49, low, up, 18.4, 20.6);
  /* to the rails: the first of the two in a row, and both of the two side by side */
  const plug = (x, z) => b.add('contact', x - 1.3, x + 1.3, y + 3.8, low, z - 1.3, z + 1.3), rail = (x, a, c) => b.add('copper', x - w, x + w, low, up, a, c);
  plug(xl, rows[0]); rail(xl, -18.4, rows[0] + 1.3);
  for (const x of [xl, xr]) { plug(x, rows[1]); rail(x, rows[1] - 1.3, 18.4); }
  /* two inputs from the left, each down to its strip; the output from the other two ends, to the right */
  const wires = [[x0, za], [x1, zc]].map(([x, z]) => { b.add('contact', x - 1, x + 1, y + 4.9, low, z - w, z + w); return b.add('wait', -41, x + 1.1, low, up, z - w, z + w); });
  plug(xm, rows[1]); plug(xr, rows[0]);
  const out = [b.add('wait', xm - w, xm + w, low, up, za + w, rows[1] + 1.3), b.add('wait', xr - w, xr + w, low, up, rows[0] - 1.3, za - w), b.add('wait', xm - w, 41, low, up, za - w, za + w)], within = [40.5, 40.6, low, up - 0.1, za, za + 0.1], comes = b.add('wait', ...within), lacks = b.add('wait', ...within);   // what has come along it, and what has not: in it, unless it is late
  /* the next gates on either side share its rails: they lie in the ground until there is room to see them */
  const hid = (x0, x1) => [x0, x1, 0.2, 0.4, -1, 1], more = [-1, 1].flatMap(s => [...Array(9).keys()].map(i => ({ s, x: [Math.max(-49, gx(i - 1) + 3.1), Math.min(49, gx(i) - 3.1)], high: y + 3.8, tone: 'board' })).concat([...Array(8).keys()].map(i => ({ s, x: [gx(i) - 2.1, gx(i) + 2.1], high: y + 4.9, tone: 'wait' })))).map(q => ({ ...q, n: b.add(q.tone, ...hid(...q.x)) }));
  b.done();
  const home = Array.from({ length: more[0].n }, (_, i) => b.box(i)); let broad = WIDE;
  const row = r => [deepAt(rows[r] - 4.6, broad), deepAt(rows[r] + 4.6, broad)];
  function lie() {
    home.forEach((q, i) => b.set(i, lies(q, broad)));
    const mid = (deepAt(RAIL[0], broad) + deepAt(RAIL[1], broad)) / 2, [z0, z1] = row(1);
    for (const q of more) { const a = 2 * mid - (q.tone === 'wait' ? z1 + 1 : z1), c = Math.min(DEEP, 2 * mid - z0), on = c - a > 0.3; b.set(q.n, on ? [...q.x, y, q.high, ...(q.s < 0 ? [-c, -a] : [a, c])] : hid(...q.x)); }
  }
  const spots = [
    { id: 'inputs', name: 'inputs', boxes: [[-41, x0 + 1, low, up, za - w, za + w], [-41, x1 + 1, low, up, zc - w, zc + w]], at: [-36, up, za], down: true },   // under them, where no question stands
    { id: 'out', name: 'out', boxes: [[xm - w, 41, low, up, za - w, za + w]], at: [36, up, za] },
    { id: 'rails' }, { id: 'switch', door: true }
  ], door = { wide: 10 };
  /* where its rails and its switch lie now */
  const say = () => { const z = v => deepAt(v, broad), r = row(0); Object.assign(spots[2], { boxes: [-1, 1].map(k => [-49, 49, low, up, ...[z(k * RAIL[0]), z(k * RAIL[1])].sort((p, q) => p - q)]), at: [-36, up, z(19.5)] }); Object.assign(spots[3], { boxes: [[x0 - 5, x0 + 5, y, y + 5, r[0] - 0.2, r[1] + 0.2]], at: [x0, y + 4.9, z(rows[0] + 3.4)] }); door.at = [x0, y + 3, (r[0] + r[1]) / 2]; };
  say();
  let was = [0, 0, 1], clock = 0, late = null;
  const answer = [[xm - w, 41, low, up, za - w, za + w]], along = (n, a, c, d) => b.set(n, c - a > 0.05 ? [a, c, low, up + d, za - w - d, za + w + d] : null);
  /* the beat of a late one: how far the answer has come, and whether the next has begun without the rest */
  function runs(still, timed) {
    const k = Math.floor(clock / LONG), u = still ? 0.8 : clock / LONG - k, on = still ? 1 : k % 2, x = mix(xm - w, 41, mix(Math.min(1, u / TICK) / (1 + late / 100), 1, smooth(0.89, 0.97, u))), red = !timed ? 0 : smooth(TICK, TICK + 0.05, u) * smooth(0.97, 0.89, u), goes = still ? 1 : smooth(0, 0.05, u);
    along(comes, on ? xm - w : x, on ? x : 41, 0.03); along(lacks, red > 0.02 ? x : 41, 41, 0.08);
    b.tint(out[2], 'wait'); b.tint(comes, 'work'); b.tint(lacks, 'warm'); b.tint(next, 'wait', 'warm', red);
    [strips[0], wires[0]].forEach(n => b.tint(n, 'work')); [strips[1], wires[1]].forEach(n => b.tint(n, 'wait', 'work', mix(on, 1 - on, goes))); [0, 1].forEach(i => b.tint(out[i], 'wait', 'work', mix(1 - on, on, goes)));
  }
  return {
    update(t, { dt = 0, still, which = 0, clock: pace = 1, set = {} }) {
      const to = set.broad ?? WIDE;
      if (broad !== to) { broad += (to - broad) * (still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / 0.2)); if (Math.abs(broad - to) < 0.05) broad = to; lie(); say(); }
      clock += dt * (which ? 0.45 : pace);   // the same gate, made of slower switches
      const is = { ...set, ...wornNow(set) };
      if (late !== (is.late ?? 0)) { late = is.late ?? 0; along(comes, 41, 41); along(lacks, 41, 41); b.tint(next, 'wait'); spots[1].boxes = late ? [...answer, b.box(next)] : answer; }
      spots[1].fill = is.tells?.gate && { slowness: is.tells.gate };
      if (late) { runs(still, is.timed); b.send(); return; }
      const g = OF(clock), want = [g.a, g.c, g.out];
      was = was.map((v, i) => v + (want[i] - v) * (still ? 1 : 1 - Math.exp(-dt / (which ? 0.3 : 0.09))));
      [0, 1].forEach(i => { b.tint(strips[i], 'wait', 'work', was[i]); b.tint(wires[i], 'wait', 'work', was[i]); });
      out.forEach(o => b.tint(o, 'wait', 'work', was[2]));
      b.send();
    },
    spots, door
  };
}
