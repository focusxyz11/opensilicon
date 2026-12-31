/* The chips of a mind cast in metal: all of them in a row, and one of them on its card. As in places/stack/cast.js, which draws the mind they are. */

import { mix, smooth, wayOf, createBalls } from '../stack/parts.js';
import { CHIPS, LONGEST, ROOM } from '../../engines/cast.js';

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const green = months => 0.85 * smooth(0, LONGEST, months) ** 0.8;   // how far the copper has turned

/* Machine: all there is of it, four chips in a row. A word runs through all of them and is written, and the next begins at once. Answers take turns; whoever finds no room stands in line. What is written
   comes out at the right and goes by too fast to be read: how fast is drawn far slower than it is */
export function machine(stage, group, b) {
  const y = 0.8, wide = 8.4, gapAt = i => (i - (CHIPS - 1) / 2) * 21.5, zc = -4, tops = [], lit = list(CHIPS, () => 0), SHOWN = 95, OUT = 26, belt = []; let come = 1, asked = 0;   // how far the mind has come (holds)
  b.add('board', -48, 48, 0, y, -20, 20);
  for (let i = 0; i < CHIPS; i++) {
    const x = gapAt(i); b.add('dark', x - wide - 0.5, x + wide + 0.5, y, y + 0.7, zc - 9.2, zc + 9.2);
    for (let k = 0; k < 7; k++) tops.push(b.add('copper', x - wide, x + wide, y + 0.7, y + 1.5, zc - 8.5 + k * 2.5, zc - 8.5 + k * 2.5 + 1.9));
    if (i) b.add('copper', x - 21.5 + wide + 0.5, x - wide - 0.5, y, y + 0.2, zc - 0.5, zc + 0.5);
  }
  b.add('copper', -48, gapAt(0) - wide, y, y + 0.2, zc - 0.5, zc + 0.5);
  b.add('spacer', -46, 46, y, y + 0.16, 12.2, 17.4);
  for (let i = 0; i < OUT; i++) belt.push(b.add('memory', 0, 0.01, 0, 0.01, 0, 0.01));
  b.done();
  const run = createBalls(stage, group, 6, 'moves'), line = createBalls(stage, group, SHOWN, 'wait'), stood = list(SHOWN, () => 0), way = wayOf([[-47, y + 2.3, zc], [47, y + 2.3, zc]]), light = [0, 0, 0, 0, 0, 0], PATH = [-48, 48, y, y + 0.22, zc - 0.5, zc + 0.5], TURN = 2.4;
  return {
    update(t, { set: { months = 0, answers = 1 } = {}, dt = 0, still }) {
      const many = Math.min(answers, ROOM), soft = k => (still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / k)), at = still ? 0.42 : t / TURN % 1, p = way.at(at); if (asked) asked--; else come = 1; const here = smooth(0.8, 0.92, come);
      /* one word on its way, and behind it what is left of its light */
      for (let k = 0; k < 6; k++) { const u = at - k * 0.012, q = way.at(Math.max(0, u)); run.put(k, ...q, u <= 0 ? 0 : here * (0.95 - 0.13 * k) * smooth(0, 0.03, at) * smooth(1, 0.97, at)); }
      light.splice(0, 6, p[0] - 4, p[0] + 1.4, y + 0.6, y + 3.6, zc - 1.4, zc + 1.4);
      for (let i = 0; i < CHIPS; i++) { lit[i] += ((Math.abs(p[0] - gapAt(i)) < wide + 1 ? 1 : 0) - lit[i]) * soft(0.14); for (let k = 0; k < 7; k++) { const n = tops[i * 7 + k], l = lit[i] * here; if (here < 1) b.tint(n, 'wait', 'copper', here); else if (l > 0.12) b.tint(n, 'wait', 'work', l); else b.tint(n, 'copper', 'old', green(months)); } }
      /* the words that were written: as wide as words are, one after another; each answer has every so-manieth */
      for (let i = 0; i < OUT; i++) { const s = (((still ? 0 : t * 9) + i * 3.6) % (OUT * 3.6)) - 46.6, w = 1.1 + 0.45 * ((i * 7) % 4) / 3, x = Math.min(45.6, s + w * 2), a = Math.max(-45.6, s); b.set(belt[i], x - a < 0.1 ? null : [a, x, y + 0.16, y + 0.7, 13.6, 16]); b.tint(belt[i], 'memory', 'moves', i % many ? 0 : many > 1 ? 0.5 : 0); }
      for (let k = 0; k < SHOWN; k++) { stood[k] += ((k < answers - many ? 1 : 0) - stood[k]) * soft(0.4); line.put(k, -46.8 + (k % 47) * 1.98, y + 0.6, k < 47 ? -17 : -19, stood[k] < 0.01 ? 0 : 0.62 * stood[k]); }
      run.send(); line.send(); b.send();
    },
    /* a quarter of the mind into each chip, and none of them is anything before (places/lands/) */
    holds(f) { come = f; asked = 1; return { layers: true, places: list(CHIPS, i => { const x = gapAt(i), q = [x - wide, x + wide, y + 0.72, y + 1.46, zc - 8.5, zc + 8.4]; return { over: [q[0], q[1], y + 7, y + 8, q[4], q[5]], in: q }; }) }; },
    spots: [
      { id: 'chips', name: 'chips', boxes: list(CHIPS, i => [gapAt(i) - wide - 0.5, gapAt(i) + wide + 0.5, y, y + 1.5, zc - 9.2, zc + 9.2]), at: [gapAt(2), y + 1.5, zc - 6] },
      { id: 'answer', name: 'answer', boxes: [light, PATH], now: () => [light, PATH], at: [45, y + 0.4, zc] },   // the word and its way: the name stands where it comes out, for on the word itself it would run over the picture
      { id: 'out', name: 'out', boxes: [[-46, 46, y, y + 0.8, 12.2, 17.4]], at: [-14, y + 0.8, 15], down: true },
      { id: 'chip', boxes: [[gapAt(1) - wide - 0.5, gapAt(1) + wide + 0.5, y, y + 1.6, zc - 9.2, zc + 9.2]], at: [gapAt(1), y + 1.5, zc], door: true }
    ],
    door: { at: [gapAt(1), y + 1.4, zc], wide: 2 * wide + 6 }
  };
}

/* Package: one chip on its card. No memory beside it, no silicon under it, nothing to pile: where today's memory stands there are only the places */
export function package_(stage, group, b) {
  const y = 1.2, w = 17, d = 15.4, top = y + 1.4, sides = [-1, 1], rows = [];
  b.add('board', -46, 46, 0, y, -20, 20); b.add('dark', -w - 0.9, w + 0.9, y, top, -d - 0.9, d + 0.9);
  for (let k = 0; k < 12; k++) { const z = -d + k * 2 * d / 12; rows.push(b.add('copper', -w, w, top, top + 0.8, z + 0.2, z + 2 * d / 12 - 0.35)); }
  const places = sides.flatMap(s => [-1, 0, 1].map(k => [s * 33 - 7.6, s * 33 + 7.6, y, y + 0.14, k * 12.2 - 4.2, k * 12.2 + 4.2])), pale = places.map(p => b.add('board', ...p));
  for (const s of sides) { b.add('copper', ...(s < 0 ? [-45, -w - 0.9] : [w + 0.9, 45]), y, y + 0.2, 5.9, 6.3); b.add('contact', s * 44.6 - 1.2, s * 44.6 + 1.2, y, y + 1.7, 4.5, 7.7); }
  b.done(); pale.forEach(n => b.tint(n, 'board', 'wait', 0.4));
  const run = createBalls(stage, group, 2, 'moves');
  return {
    update(t, { set: { months = 0 } = {}, still }) {
      const u = still ? 0.3 : t / 1.7 % 1, on = smooth(0.3, 0.36, u) * smooth(0.72, 0.64, u), lit = k => on * smooth(3.2, 0.6, Math.abs(k - 12 * (u - 0.32) / 0.36));
      run.put(0, mix(-44, -w - 1.6, u / 0.32), y + 0.8, 6.1, u < 0.32 ? 0.6 : 0); run.put(1, mix(w + 1.6, 44, (u - 0.7) / 0.3), y + 0.8, 6.1, u > 0.7 ? 0.6 : 0); run.send();
      rows.forEach((n, k) => { const l = lit(k); if (l > 0.12) b.tint(n, 'wait', 'work', l); else b.tint(n, 'copper', 'old', green(months)); });
      b.send();
    },
    spots: [
      { id: 'chip', name: 'chip', boxes: [[-w - 0.9, w + 0.9, y, top + 0.8, -d - 0.9, d + 0.9]], at: [-9, top + 0.8, 13] },
      { id: 'empty', name: 'empty', boxes: places, at: [-33, y + 0.2, -12.2] },
      { id: 'links', name: 'links', boxes: sides.map(s => (s < 0 ? [-46, -w - 0.9, y, y + 1.4, 4.6, 7.6] : [w + 0.9, 46, y, y + 1.4, 4.6, 7.6])), at: [33, y + 0.6, 6.1], down: true },
      { id: 'die', boxes: [[-w, w, top, top + 0.8, -d, d]], at: [0, top + 0.8, 0], door: true }
    ],
    door: { at: [0, top + 0.7, 0], wide: 34 }
  };
}
