/* Parts scattered on the water between two shores. Each reaches equally far round itself, and two that touch are joined;
   light comes from the left shore and goes on from part to part. Whether it gets across is a matter of the whole field, and
   it comes suddenly (Gilbert 1961, Random plane networks: on an endless field, once each part touches about four and a half
   others). And then: which parts could not be lost, each tried by taking it out. Where a part needs two, it takes two lit
   ones to light it, and a single file of parts no longer carries. Links are what is paid: four for each part, about as many as chance itself needs, so that there is room between too few and too many. Old repo: src/engines/emerge.js. */

import { mulberry } from './copies.js';

export const MOST = 100, LEAST = 10, SHORT = 1.1, LONG = 3, NEAR = 0.06, FAR = 0.32, EACH = 4;   // how many parts; how far the shores can lie apart, for a field one high; how far a part reaches, from its middle; and how many links there may be for each part
const kept = new Map();
/* where chance puts them, one after another, each into the emptier of two places */
export function scattered(across, field) {
  const k = `${across}/${field}`;
  if (!kept.has(k)) { const r = mulberry(field * 7919 + 3), P = []; while (P.length < MOST) { const two = [0, 1].map(() => [0.06 + r() * (across - 0.12), 0.07 + r() * 0.86]), room = p => P.reduce((m, q) => Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1])), 9); P.push(room(two[0]) > room(two[1]) ? two[0] : two[1]); } kept.set(k, P); }
  return kept.get(k);
}
/* the light, from the left shore on, without the part that is out: who is lit, after how many steps, and whether it arrives */
function light(P, joins, reach, across, need, out = -1) {
  const n = P.length, seen = new Uint8Array(n), step = new Int16Array(n).fill(-1), next = [];
  for (let k = 0; k < n; k++) if (k !== out && P[k][0] <= reach) { step[k] = 0; next.push(k); }
  let arrives = false;
  for (let a = 0; a < next.length; a++) { const k = next[a]; if (P[k][0] >= across - reach) arrives = true; for (const j of joins[k]) if (j !== out && step[j] < 0 && ++seen[j] >= need) { step[j] = step[k] + 1; next.push(j); } }
  return { step, seen, arrives };
}
const place = Array.from({ length: MOST }, (_, k) => [`x${k}`, `y${k}`]);
/* the parts a hand has moved, { k: [x, y] }, as numbers for the engine */
export const asInput = moved => Object.fromEntries(Object.entries(moved).flatMap(([k, [x, y]]) => [[`x${k}`, x], [`y${k}`, y]]));

export default {
  id: 'across',
  about: 'Whether parts that each reach only a little way carry light from one shore to the other, and which of them could not be lost',
  source: 'run, not modeled: every pair of parts is measured, and every lit part taken out once (continuum percolation)',
  inputs: {
    parts: { unit: 'parts', range: [LEAST, MOST], default: 50 }, reach: { unit: 'of the height of the field', range: [0.05, FAR], default: 0.12 }, across: { unit: 'times as wide as high', range: [SHORT, LONG], default: LONG },
    need: { unit: 'lit parts it takes to light one', range: [1, 2], default: 1 }, field: { unit: 'which field', range: [0, 999], default: 0 },
    ...Object.fromEntries(place.flatMap(([x, y]) => [[x, { unit: 'along the field, below 0 where chance put it', range: [-1, LONG], default: -1 }], [y, { unit: 'up the field', range: [-1, 1], default: -1 }]]))
  },
  outputs: { lit: { unit: 'parts lit', kind: 'modeled' }, each: { unit: 'links for each part', kind: 'modeled' }, weak: { unit: 'parts it could not lose', kind: 'modeled' }, moved: { unit: 'parts put somewhere by hand', kind: 'modeled' } },
  run(input) {
    const { reach, across, need, field } = input, n = Math.round(input.parts), by = scattered(across, field), at = place.slice(0, n).map(([x, y], k) => (input[x] < 0 ? by[k] : [Math.min(input[x], across), Math.max(0, input[y])]));
    const joins = at.map(() => []), pairs = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.hypot(at[a][0] - at[b][0], at[a][1] - at[b][1]) <= 2 * reach) { joins[a].push(b); joins[b].push(a); pairs.push([a, b]); }
    const { step, seen, arrives } = light(at, joins, reach, across, need), each = Math.round(10 * pairs.length / n) / 10, weak = arrives ? [...at.keys()].filter(k => step[k] >= 0 && !light(at, joins, reach, across, need, k).arrives) : [];
    return {
      values: { lit: step.filter(s => s >= 0).length, each, weak: weak.length, moved: at.filter((_, k) => input[`x${k}`] >= 0).length },
      verdict: !arrives ? 'The light does not get across.' : weak.length ? `It gets across, and hangs on ${weak.length} single parts.` : each > EACH ? 'No single part can break it, with too many links.' : 'It gets across, and no single part can break it.',
      tradeoffs: ['More parts and longer arms mean more links to pay for; parts set by hand need somebody who sees the whole.'], passes: arrives && !weak.length && each <= EACH, at, pairs, step, seen, weak, arrives
    };
  }
};
