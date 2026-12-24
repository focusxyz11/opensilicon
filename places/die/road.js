/* The roads of the chip, for a number that travels over it: the same plan as at Real (places/chip/blocks.js), with the
   lanes between its clusters drawn far wider, and the shortest way along them from any place to any other. Where the
   lanes run is drawn, for no floor plan is published. A length is always measured on the plan, never on what is drawn.
   In mm, from the middle of the chip. Pure: tested in node. */

import { BLOCKS, CLUSTERS } from '../chip/blocks.js';
import { DIE } from '../chip/size.js';

const mm = b => b.slice(0, 4).map(v => v / 1e6), edges = k => [...new Set(CLUSTERS.flatMap(b => mm(b).slice(k, k + 2)).map(v => +v.toFixed(3)))].sort((a, b) => a - b);
export const SIDE = DIE.side / 1e6, LANE = 3.2;   // LANE: how wide a lane is drawn
const X = edges(0), Z = edges(2), OUT = SIDE / 2, H = LANE / 2;   // where the clusters begin and end
/* where the lanes lie as they are drawn: three along the chip and four across it. Behind the last clusters there is none */
const DEEP = (OUT - 1.6 - LANE + OUT - 0.3 - 3 * LANE) / 4;   // how deep a cluster is drawn
const row = j => -OUT + 0.3 + j * (DEEP + LANE);
export const ALONG = [-10.6, 0, 10.6], ACROSS = [0, 1, 2, 3].map(j => row(j) + DEEP + H);
/* the plan on the left and the drawing on the right: in between, everything keeps its order and its share */
const FOLD = {
  x: [[-OUT, -OUT], [-OUT + 1.75, ALONG[0] - H - 1], [X[0] - 0.17, ALONG[0] - H], [X[0], ALONG[0] + H], [X[1], -H], [X[2], H], [X[3], ALONG[2] - H], [X[3] + 0.17, ALONG[2] + H], [OUT - 1.75, ALONG[2] + H + 1], [OUT, OUT]],
  z: [[-OUT, -OUT], ...[0, 1, 2, 3].flatMap(j => [[Z[2 * j], row(j)], [Z[2 * j + 1], row(j) + DEEP]]), [Z[7] + 0.12, ACROSS[3] + H], [OUT, OUT]]
};
const bend = (list, v, from, to) => { let i = 1; while (i < list.length - 1 && v > list[i][from]) i++; const a = list[i - 1], b = list[i]; return a[to] + (b[to] - a[to]) * (v - a[from]) / (b[from] - a[from]); };
/* a rectangle of the plan, as it is drawn once the lanes have opened by t; and a point as drawn, back on the plan */
export const drawn = ([x0, x1, z0, z1], t = 1) => [['x', x0], ['x', x1], ['z', z0], ['z', z1]].map(([k, v]) => v + (bend(FOLD[k], v, 0, 1) - v) * t);
const back = ([x, z]) => [bend(FOLD.x, x, 1, 0), bend(FOLD.z, z, 1, 0)];
export const lengthOf = way => { const p = way.map(back); return p.slice(1).reduce((s, q, i) => s + Math.abs(q[0] - p[i][0]) + Math.abs(q[1] - p[i][1]), 0); };

/* every place a number can be sent to: { kind, box: on the plan, at: where a number lies there, as drawn, exits: where it
   comes out on a lane, cluster }. A core has two, the calculators and the strip of memory along its back */
export const PLACES = BLOCKS.flatMap(b => {
  const box = mm(b), [x0, x1, z0, z1] = box;
  if (b[4] === 'logic' && b[5] === 1) { const line = z0 + (z1 - z0) * 0.27; return [['memory', [x0, x1, z0, line - 0.03]], ['logic', [x0, x1, line, z1]]].map(([kind, box]) => ({ kind, box, core: true })); }
  return b[5] === 0 && b[4] !== 'logic' ? [{ kind: b[4], box, core: false }] : [];
}).map(p => {
  const d = drawn(p.box), at = [(d[0] + d[1]) / 2, (d[2] + d[3]) / 2], j = Math.floor((at[1] - row(0)) / (DEEP + LANE));
  const exits = p.core ? [ACROSS[j - 1], ACROSS[j]].filter(z => z !== undefined).map(z => [at[0], z]) : at[1] > ACROSS[3] + H && Math.abs(at[0]) < ALONG[2] ? [[at[0], ACROSS[3]]] : [[ALONG[at[0] < 0 ? 0 : 2], at[1]]];
  return { ...p, at, exits, cluster: p.core ? j * 2 + (at[0] > 0 ? 1 : 0) : -1 };
});

/* the way from one place to another, as the corners it turns at; the fewer corners, the better, where it is as long. A
   place on the way itself is { at, exits } too */
export function wayTo(from, to) {
  const [a, b] = [from.at, to.at], near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6, tidy = list => list.filter((p, i) => !i || i === list.length - 1 || !(near(p, list[i - 1]) || near(p, list.at(-1)))).filter((p, i, l) => !i || i === l.length - 1 || !((l[i - 1][0] === p[0] && p[0] === l[i + 1][0]) || (l[i - 1][1] === p[1] && p[1] === l[i + 1][1])));
  if (from.cluster >= 0 && from.cluster === to.cluster) return tidy([a, [b[0], a[1]], b]);   // among neighbours the wires go straight over the cores
  const nodes = [a, b, ...from.exits, ...to.exits, ...ALONG.flatMap(x => ACROSS.map(z => [x, z]))], first = nodes.map(() => null), cost = nodes.map((_, i) => (i ? Infinity : 0)), open = new Set(nodes.keys());
  const lane = (p, q) => (p[0] === q[0] && ALONG.includes(p[0])) || (p[1] === q[1] && ACROSS.includes(p[1]));
  while (open.size) {
    const i = [...open].reduce((m, k) => (cost[k] < cost[m] ? k : m)); open.delete(i);
    if (i === 1 || cost[i] === Infinity) break;
    for (const k of open) {
      const p = nodes[i], q = nodes[k];
      if (!(i === 0 ? from.exits.includes(q) : k === 1 ? to.exits.includes(p) : lane(p, q))) continue;
      const was = first[i] === null ? null : nodes[first[i]], turns = was && (was[0] === p[0]) !== (p[0] === q[0]) ? 0.3 : 0, c = cost[i] + Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + turns;
      if (c < cost[k]) { cost[k] = c; first[k] = i; }
    }
  }
  const way = []; for (let i = 1; i !== null; i = first[i]) way.unshift(nodes[i]);
  return tidy(way);
}
