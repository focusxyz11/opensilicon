/* A world that keeps turning, and something that follows it. The world is a point that moves along a winding road, one
   step at a time, always at the same pace. The follower never sees it exactly: each look is a little off, and many looks at
   one step are off by less, as the root of their number. But looks come one after another, and the world goes on meanwhile:
   what they show together is the middle of a piece of road. What it believes is all it has seen, with the old fading: a memory
   of m steps (an exponential average). A short memory believes every sighting; a long one believes a world that is gone.
   It may have two such memories, a quick one and a slow one, and stand anywhere on the line through what the two believe.
   Run, with the same sightings every time; how often it is off the road is said for all such runs together.

   The road goes through six bends, and where each of them lies is asked for from outside; between two it swings over as a
   river does, the farther the rounder. It may be torn once: from there on it goes on somewhere else, all at once. */

import { mulberry } from './copies.js';

export const SPAN = 420, HALF = 3.2, BENDS = 6, LOOKS = 9, HIGH = 70, LONG = 1.1, TEAR = 18, LATE = 3;   // steps straight across; half the width of the road; bends; looks at one step at most; how far up or down a bend can lie; how long the road must be, against the straight way; how far it jumps where it is torn; steps the world goes on during one look
export const OFF = 9.5;   // how far off one look is
const BEFORE = 160, APART = 24, BACK = 260;   // steps walked before they count; bends keep that far from each other; how far back the nearest piece of road is looked for
export const spread = looks => OFF / Math.sqrt(looks);
export const between = (xs, k) => [(k ? xs[k - 1] : 0) + APART, (k < BENDS - 1 ? xs[k + 1] : SPAN) - APART];   // where a bend may lie
/* the share of a normal spread that lies below z (Zelen and Severo 1964) */
const below = z => { const u = 1 / (1 + 0.2316419 * Math.abs(z)), p = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * u * (0.31938153 + u * (-0.356563782 + u * (1.781477937 + u * (-1.821255978 + u * 1.330274429)))); return z > 0 ? 1 - p : p; };
const EACH = Array.from({ length: BENDS }, (_, k) => k + 1), MOST = BEFORE + 6000;
/* of many draws the one whose walk is nearest to how all of them do together */
const SEEN = (() => { const r = mulberry(41), g = () => { let u = 0; while (u < 1e-9) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }; return Array.from({ length: MOST }, () => [g(), g()]); })();

/* the road, a point for every step; and where it is torn */
export function roadOf(xs, ys, torn) {
  const X = [0, ...xs, SPAN], mid = 4, tearAt = (X[mid] + X[mid + 1]) / 2, Y = [0, ...ys, 0].map((y, k) => (torn && k > mid ? y - TEAR : y)), pts = [];
  for (let i = -BEFORE; i < 0; i++) pts.push([i, 0]);
  let last = [0, 0], over = 0; pts.push([0, 0]);
  const curve = (a, b, c, d) => { for (let j = 1, n = 80; j <= n; j++) {
    const t = j / n, u = 1 - t, p = [0, 1].map(e => u ** 3 * a[e] + 3 * t * u * u * b[e] + 3 * t * t * u * c[e] + t ** 3 * d[e]), d_ = Math.hypot(p[0] - last[0], p[1] - last[1]);
    let from = 1 - over; while (from <= d_) { const f = from / d_; pts.push([last[0] + (p[0] - last[0]) * f, last[1] + (p[1] - last[1]) * f]); from += 1; }
    over = d_ - (from - 1); last = p;
  } };
  for (let k = 0; k <= BENDS; k++) {
    const a = [X[k], Y[k]], z = [X[k + 1], Y[k + 1]], w = (z[0] - a[0]) / 2, h = (z[1] - a[1]) / 2, c = Math.abs(h) / w, lean = Math.min(1.9, 1.3 * Math.atan(1.57 * c)), out = w * (0.5 + 0.3 * Math.min(1, c)), leg = Math.max(0.55 * Math.abs(h), Math.abs(h) - 0.5 * w, 0.4 * w * Math.max(0, 1 - c)), m = [a[0] + w, a[1] + h], dir = [Math.cos(lean) * leg, Math.sin(lean) * leg * Math.sign(h)];
    curve(a, [a[0] + out, a[1]], [m[0] - dir[0], m[1] - dir[1]], m); curve(m, [m[0] + dir[0], m[1] + dir[1]], [z[0] - out, z[1]], z);
  }
  let tear = null;
  if (torn) { tear = pts.findIndex(p => p[0] >= tearAt); for (let i = tear; i < pts.length; i++) pts[i][1] += TEAR; }
  return { pts, tear };
}

export default {
  id: 'road',
  about: 'How often something that learns from what it has seen loses a world that keeps turning, against how long it remembers, how often it looks and how the world turns',
  source: 'run: one or two exponential memories of noisy sightings, on a road drawn by hand',
  inputs: {
    memory: { unit: 'steps', range: [1, 60], default: 20 }, slow: { unit: 'steps, the slower memory', range: [1, 60], default: 60 }, trust: { unit: 'where it stands between the two: 0 at the slow one, 1 at the quick one, 2 as far again', range: [0, 2], default: 1 }, looks: { unit: 'looks at each step, whole ones', range: [1, LOOKS], default: 4 }, torn: { unit: '1 if the road is torn once', range: [0, 1], default: 0 },
    ...Object.fromEntries(EACH.flatMap(k => [[`x${k}`, { unit: 'steps across', range: [0, SPAN], default: SPAN * k / (BENDS + 1) }], [`y${k}`, { unit: 'steps up', range: [-HIGH, HIGH], default: k % 2 ? 18 : -18 }]]))
  },
  outputs: { lost: { unit: 'of the way off the road', kind: 'modeled' }, long: { unit: 'times the straight way', kind: 'modeled' } },
  run(i) {
    const { pts: at, tear } = roadOf(EACH.map(k => i[`x${k}`]), EACH.map(k => i[`y${k}`]), i.torn), n = Math.round(i.looks), calmOf = n => { const when = Array.from({ length: n }, (_, j) => Math.round(j * LATE)); return at.map((_, k) => [0, 1].map(e => when.reduce((s, j) => s + at[Math.max(0, k - j)][e], 0) / n)); }, calm = calmOf(n), seen = calm.map((p, k) => p.map((z, e) => z + SEEN[k][e] * spread(n)));
    /* what it would believe of such sightings: at once from the ones it had, and, without their misses, from the middle of all it could have had */
    const follow = (from, memory = i.memory) => { const quick = [...at[0]], slow = [...at[0]]; return from.map(p => { for (const e of [0, 1]) { quick[e] += (p[e] - quick[e]) / memory; slow[e] += (p[e] - slow[e]) / i.slow; } return [...slow, ...quick]; }).slice(BEFORE); }, stand = (s, t) => [0, 1].map(e => s[e] + (s[e + 2] - s[e]) * t);
    const far = (p, k) => { let d = Infinity, best = 0; const q = j => (at[j][0] - p[0]) ** 2 + (at[j][1] - p[1]) ** 2, last = Math.min(at.length, k + 30) - 1; for (let j = Math.max(0, k - BACK); j <= last; j += 4) { const z = q(j); if (z < d) { d = z; best = j; } } for (let j = Math.max(0, best - 3); j <= Math.min(last, best + 3); j++) d = Math.min(d, q(j)); return Math.sqrt(d); };
    const ends = follow(seen), believed = ends.map(e => stand(e, i.trust)), off = believed.map((p, k) => far(p, k + BEFORE) > HALF), steps = believed.length;
    /* how often it is off the road: not on this one walk, whose luck turns with every bend, but over all walks with such looks. How much the misses still shake what it believes follows from how the old fades */
    const b = 1 / i.slow, t = i.trust;
    const astray = (calm, m, n, t) => { const a = 1 / m, shaken = Math.max(1e-6, spread(n) * Math.sqrt(t * t * a / (2 - a) + (1 - t) ** 2 * b / (2 - b) + 2 * t * (1 - t) * a * b / (a + b - a * b))); return follow(calm, m).map(e => stand(e, t)).reduce((s, p, k) => { const d = far(p, k + BEFORE); return s + 1 - below((HALF - d) / shaken) + below((-HALF - d) / shaken); }, 0) / steps; };
    const lost = astray(calm, i.memory, n, t);
    /* what of it is left to mend: tried, not guessed. Of a little less memory, a little more, a look more and a look less, whatever helps most is what is still missing. Where it is good enough: what holds it back */
    const tries = [['cuts', 0.8, n, t], ['shakes', 1.25, n, t], ['shakes', 1, n + 1, t], ['late', 1, n - 1, t], ...(t === 1 ? [] : [['cuts', 1, n, t + 0.2], ['shakes', 1, n, t - 0.2]])].filter(([, , l, z]) => l >= 1 && l <= LOOKS && z >= 0 && z <= 2);
    const why = lost > 0.05 ? tries.map(([w, m, l, z]) => [w, astray(l === n ? calm : calmOf(l), Math.max(1, i.memory * m), l, z)]).reduce((x, y) => (y[1] < x[1] ? y : x))[0] : (n - 1) * LATE / 2 > t * i.memory + (1 - t) * i.slow ? 'late' : 'cuts';
    const long = (steps - 1 + (tear === null ? 0 : TEAR)) / SPAN;   // a jump is a way, too
    return { values: { lost, long }, verdict: `It is off the road ${(lost * 100).toFixed(0)}% of the way.`, tradeoffs: ['A longer memory is steadier, and later.', 'More looks are off by less, and take longer, and the world goes on.'], passes: lost <= 0.05 && long >= LONG - 1e-9, road: at.slice(BEFORE), why, seen: seen.slice(BEFORE), believed, ends, off, tear: tear === null ? null : tear - BEFORE };
  }
};
