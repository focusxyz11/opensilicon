/* One mind that has learned to write a line, and five copies of it, each in a body of its own. The line is what a chain of
   turning arms draws (a Fourier sum: any drawing comes apart into such arms, `armsOf`), and what is learned is how far and
   which way to push each arm. In exact parts every body answers a push alike, so what one has learned any other can use. In
   loose parts every body answers in its own way; the first learned with its own and a copy has another. Lessons put that
   right: a copy writes, sees how each arm was off, and corrects a tenth of it. In a row (`row`) nobody sees the first any
   more but the one beside it: each learns from what the one before it wrote.

   Run, not guessed: the bodies are drawn once by chance, and the lessons are really done. How the energy falls is a rule:
   parts that differ by twice as much can be a quarter as large, for the spread between two parts goes as one over the root
   of their size (Pelgrom's rule, engines/copies.js), and a small part takes less to move. */

import { mulberry } from './copies.js';

export const COPIES = 5, LESSONS = 60, TIGHT = 0.01, LOOSEST = 0.6, NEAR = 0.12, CHEAP = 0.02;   // TIGHT: the spread of exact parts; NEAR: how far off a line is still that line; CHEAP: the energy the challenge leaves, against exact bodies without lessons
const LEARNS = 0.1, SHAKE = 0.18, OFTEN = 18;   // how much of what is off one lesson puts right; how far each go differs from the last, in shares of the looseness; how often the fastest arm turns
export const TURNS = Array.from({ length: 2 * OFTEN }, (_, k) => (k % 2 ? -1 : 1) * (1 + (k >> 1)));
const normal = r => Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r());
const pairs = r => TURNS.map(() => [normal(r), normal(r)]);
export const BODY = Array.from({ length: COPIES + 1 }, (_, b) => pairs(mulberry(40 + b))), NOISE = Array.from({ length: COPIES }, (_, b) => { const r = mulberry(900 + b); return Array.from({ length: LESSONS + 1 }, () => pairs(r)); });
const times = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], over = (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };

/* the same line again as points one step apart all along it */
export function evenly(points, n) {
  const far = [0]; for (let k = 1; k < points.length; k++) far.push(far[k - 1] + Math.hypot(points[k][0] - points[k - 1][0], points[k][1] - points[k - 1][1]));
  const all = far.at(-1); let k = 1;
  return Array.from({ length: n }, (_, i) => { const d = all * i / (n - 1); while (k < far.length - 1 && far[k] < d) k++; const t = far[k] > far[k - 1] ? (d - far[k - 1]) / (far[k] - far[k - 1]) : 0; return [0, 1].map(j => points[k - 1][j] + (points[k][j] - points[k - 1][j]) * t); });
}
/* a drawing taken apart into its arms. One that comes back to where it began is a ring; any other is gone along and back
   again, so that nothing is added to it; and the fast arms count for less, which is what makes it smooth */
export function armsOf(points) {
  const long = points.reduce((s, p, k) => s + (k ? Math.hypot(p[0] - points[k - 1][0], p[1] - points[k - 1][1]) : 0), 0), a = points[0], b = points.at(-1), ring = Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.09 * long;
  const go = evenly(ring ? [...points, a] : points, 129), loop = ring ? go.slice(0, -1) : [...go.slice(0, -1), ...go.slice(1).reverse()], n = loop.length;
  const arm = q => loop.reduce((s, p, i) => { const w = -2 * Math.PI * q * i / n, [x, y] = times(p, [Math.cos(w), Math.sin(w)]); return [s[0] + x / n, s[1] + y / n]; }, [0, 0]);
  return { ring, middle: arm(0), arms: TURNS.map(q => arm(q).map(v => v * Math.exp(-((q / OFTEN) ** 4)))) };
}
/* where every joint of the chain is when it has come so far along the line, 0 to 1, and the line it draws */
const way = (t, ring) => (ring ? 2 : 1) * Math.PI * t;
const FINE = 160, TABLE = [false, true].map(ring => Array.from({ length: FINE + 1 }, (_, i) => TURNS.flatMap(q => { const w = q * way(i / FINE, ring); return [Math.cos(w), Math.sin(w)]; })));   // how far each arm has turned at every step
export const lineOf = (arms, ring) => TABLE[+ring].map(turn => { let x = 0, y = 0; for (let k = 0; k < arms.length; k++) { const [a, b] = arms[k], u = turn[2 * k], v = turn[2 * k + 1]; x += a * u - b * v; y += a * v + b * u; } return [x, y]; });
/* where one line lies further from another than it may: for every point of it, whether it does. A line that keeps to the
   way of the other but lies at the wrong place on it is off where it is furthest behind or ahead */
export function strays(line, from, room) {
  const near = line.map(p => Math.sqrt(from.reduce((d, q) => Math.min(d, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2), Infinity)) > room);
  return near.some(Boolean) ? near : line.map((p, k) => Math.hypot(p[0] - from[k][0], p[1] - from[k][1]) > room);
}
export function chainAt(arms, t, ring, most = 6) { const order = arms.map((a, k) => [Math.hypot(...a), k]).sort((a, b) => b[0] - a[0]).map(e => e[1]), at = [[0, 0]]; for (const k of order) { const w = TURNS[k] * way(t, ring), [x, y] = times(arms[k], [Math.cos(w), Math.sin(w)]), p = at.at(-1); at.push([p[0] + x, p[1] + y]); } return [...at.slice(0, most), at.at(-1)]; }

const ARM = k => [`x${k}`, `y${k}`], WHO = ['one', 'two', 'three', 'four', 'five'];
export const asInput = arms => Object.fromEntries(arms.flatMap((a, k) => ARM(k).map((n, j) => [n, Math.max(-4, Math.min(4, a[j]))])));
/* the line that is there before anybody draws one */
const bend = q => q.flatMap((b, i) => { const a = q[Math.max(0, i - 1)], c = q[Math.min(q.length - 1, i + 1)], d = q[Math.min(q.length - 1, i + 2)]; return i === q.length - 1 ? [b] : Array.from({ length: 8 }, (_, j, t = j / 8) => [0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3))); });
export const FIRST = armsOf(bend([[1.3, 0.42], [0.95, 0.1], [0.3, -0.4], [-0.5, -0.5], [-1.2, -0.05], [-0.6, 0.42], [0.2, 0.4], [0.9, 0], [1.3, -0.42], [1.12, 0], [1.3, 0.42]]));

export default {
  id: 'scribe',
  about: 'How far off a copied mind writes in another body, against how loosely bodies are made and how long each copy learns',
  source: "run, not modeled: a drawing as 36 turning arms, five bodies, a tenth of each error put right a lesson; the energy from Pelgrom's rule",
  inputs: {
    loose: { unit: 'how far a part answers off, typically', range: [TIGHT, LOOSEST], default: 0.2 },
    ...Object.fromEntries(WHO.map(w => [w, { unit: 'lessons', range: [0, LESSONS], default: 0 }])),
    row: { unit: '1 if each learns from the one before it', range: [0, 1], default: 0 },
    ...Object.fromEntries(FIRST.arms.flatMap((a, k) => ARM(k).map((n, j) => [n, { unit: 'how far an arm reaches', range: [-4, 4], default: a[j] }])))
  },
  outputs: { write: { unit: 'copies that write it', kind: 'modeled' }, off: { unit: 'of the line, the worst of them', kind: 'modeled' }, energy: { unit: "of exact bodies' energy", kind: 'modeled' }, lessons: { unit: 'lessons in all', kind: 'modeled' } },
  run(i) {
    const { loose, row } = i, many = WHO.map(w => Math.round(i[w])), mind = TURNS.map((_, k) => ARM(k).map(n => i[n])), size = Math.hypot(...mind.flat()) || 1;
    const answers = b => BODY[b].map(([x, y]) => [1 + loose * x, loose * y]), own = answers(0), knows = mind.map((c, k) => over(c, own[k])), copies = [];
    NOISE.forEach((noise, b) => {
      const body = answers(b + 1), push = knows.map(k => [...k]), sees = row >= 0.5 && b ? copies[b - 1].arms : mind;
      const go = l => push.map((p, k) => { const [x, y] = times(p, body[k]), s = loose * SHAKE * Math.hypot(...mind[k]); return [x + s * noise[l][k][0], y + s * noise[l][k][1]]; });
      for (let l = 0; l < many[b]; l++) go(l).forEach((a, k) => { const fix = over([sees[k][0] - a[0], sees[k][1] - a[1]], body[k]); push[k][0] += LEARNS * fix[0]; push[k][1] += LEARNS * fix[1]; });
      const arms = go(LESSONS), off = Math.hypot(...arms.flatMap((a, k) => [a[0] - mind[k][0], a[1] - mind[k][1]])) / size;
      copies.push({ arms, sees, off, writes: off <= NEAR });
    });
    const lessons = many.reduce((s, n) => s + n, 0), write = copies.filter(c => c.writes).length, energy = (TIGHT / loose) ** 2 * (1 + 0.05 * lessons / COPIES), passes = write === COPIES && energy <= CHEAP;
    return { values: { write, off: Math.max(...copies.map(c => c.off)), energy, lessons }, verdict: passes ? 'All five write it, and take little.' : write < COPIES ? 'Some of the copies write something else.' : 'All five write it, and take too much for it.', tradeoffs: ['Loose parts take little energy, and every body has to learn for itself.', 'A lesson takes time, somebody to learn from, and energy.'], passes, mind, copies };
  }
};
