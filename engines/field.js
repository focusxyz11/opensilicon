/* A field of parts, each joined to its neighbours by links that are there by chance: whether a way across appears
   (bond percolation; on an endless square field the step is exactly at a half, Kesten 1980). A link keeps its own
   number, so more links only ever add to the field that is seen. Old repo: src/engines/emerge.js. */

import { mulberry } from './copies.js';

const TRIES = 120, links = new Map(), steps = new Map();
export function linksOf(n, seed) {
  const k = `${n}/${seed}`;
  if (!links.has(k)) { if (links.size > 300) links.clear(); const r = mulberry(seed * 7919 + n), all = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (x < n - 1) all.push([r(), y * n + x, y * n + x + 1]); if (y < n - 1) all.push([r(), y * n + x, (y + 1) * n + x]); } links.set(k, all); }
  return links.get(k);
}
const joined = size => { const up = Int32Array.from({ length: size }, (_, i) => i), top = i => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; }; return { top, join: (a, b) => { up[top(a)] = top(b); } }; };
/* the share of links at which this field first has a way from its left edge to its right */
export function stepOf(n, seed) {
  const k = `${n}/${seed}`;
  if (!steps.has(k)) {
    const G = joined(n * n + 2);
    for (let y = 0; y < n; y++) { G.join(y * n, n * n); G.join(y * n + n - 1, n * n + 1); }
    let at = 1;
    for (const [r, a, b] of [...linksOf(n, seed)].sort((p, q) => p[0] - q[0])) { G.join(a, b); if (G.top(n * n) === G.top(n * n + 1)) { at = r; break; } }
    steps.set(k, at);
  }
  return steps.get(k);
}
export const chanceOf = (n, share) => { let s = 0; for (let i = 1; i <= TRIES; i++) if (stepOf(n, i) < share) s++; return s / TRIES; };

export default {
  id: 'field',
  about: 'How often parts joined to their neighbours by chance make a way across, against how many of the links are there',
  source: 'run, not modeled: 120 random fields of each size (bond percolation)',
  inputs: { links: { unit: 'of all links are there', range: [0, 1], default: 0.42 }, across: { unit: 'parts across', range: [3, 30], default: 16 } },
  outputs: { chance: { unit: 'of the fields have a way across', kind: 'modeled' } },
  run({ links: share, across }) {
    const n = Math.round(across), all = linksOf(n, 5), G = joined(n * n);
    for (const [r, a, b] of all) if (r < share) G.join(a, b);
    const left = new Set(Array.from({ length: n }, (_, y) => G.top(y * n))), way = Array.from({ length: n }, (_, y) => G.top(y * n + n - 1)).find(g => left.has(g)) ?? -1, chance = chanceOf(n, share);
    return { values: { chance }, verdict: `${Math.round(chance * 100)}% of such fields have a way across.`, tradeoffs: ['The bigger the field, the more sudden the step.'], passes: chance >= 0.9, parts: n, there: all.filter(l => l[0] < share), onWay: i => way >= 0 && G.top(i) === way };
  }
};
