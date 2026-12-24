/* A sheet of parts that talk to each other and are cooled from its upper face. The parts have places, and what a hand does
   to the sheet moves them: it is pulled wider, laid as two or three sheets on each other, or parted by channels of coolant.
   How long a trip is, is measured between the places of many pairs. How hot it gets is worked out on a grid: every part gives
   off heat, which spreads along its sheet, goes through the one above it, leaves at the top, and is taken away at a channel
   (a thin plate with a heat source, solved by going over it again and again). All of it against a flat sheet of 330 parts.
   A model of ours, for the shape of the trade: how far heat spreads, how well it passes from sheet to sheet, and that a
   channel is as cold as the air. Old repo: src/engines/lens.js sheet, which was flat. */

import { mulberry } from './copies.js';

export const TODAY = 330, PARTS = 660, WIDE = 1.8, MOST = 3;   // parts today, and here; a channel's width in steps between parts; sheets at most
const SPREADS = 3, THROUGH = 3, STEP = 1.2, M = 34, LUMP = 0.42, BUSY = 2.6;   // how far heat spreads; how well it passes from sheet to sheet, against the top's air; from sheet to sheet, in steps; cells across; how large the busy patch is; and how much more its parts give off
export const busy = (x, y, [bx, by]) => Math.hypot(x - bx, y - by) < LUMP;
const R0 = n => Math.sqrt(n / Math.PI), GOLDEN = 2.399963, ramp = x => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const PAIRS = (() => { const r = mulberry(12); return Array.from({ length: 2400 }, () => [r(), r()]); })();
export const radiusOf = (sheets, spacing) => R0(PARTS / sheets) * spacing;
/* how far a place in the sheet is moved aside by the channels: each has a depth, in shares of the radius, and a head, how far
   it has come in from the right. Whoever lies beside it makes room, whoever lies before its head does not yet */
export const asideOf = (x, y, R, cuts) => cuts.reduce((s, c) => s + (y > c.depth * R ? 1 : -1) * WIDE / 2 * ramp((x - c.head * R) / 4 + 0.5), 0);

/* where the parts of a sheet lie, [x, y, sheet], in steps of today's sheet */
function placesOf(n, spacing, sheets, cuts) {
  const R = R0(n / sheets) * spacing;
  return { R, at: Array.from({ length: n }, (_, k) => { const q = R * Math.sqrt((k + 0.5) / n), a = k * GOLDEN, x = q * Math.cos(a), y = q * Math.sin(a); return [x, y + asideOf(x, y, R, cuts), k % sheets]; }) };
}
const tripOf = at => PAIRS.reduce((s, [a, b]) => { const p = at[Math.floor(a * at.length)], q = at[Math.floor(b * at.length)]; return s + Math.hypot(p[0] - q[0], p[1] - q[1]) + Math.abs(p[2] - q[2]) * STEP; }, 0) / PAIRS.length;
const TRIP = tripOf(placesOf(TODAY, 1, 1, []).at);

/* how warm every cell of every sheet is: 1 is today's */
function warmth(R, spacing, sheets, cuts, uneven, lump) {
  const d = 2 * R / M, k = SPREADS ** 2 / d ** 2, T = new Float64Array(M * M * sheets), on = new Uint8Array(M * M), q = new Float64Array(M * M), x = i => ((i + 0.5) / M) * 2 - 1;
  let all = 0, n = 0;
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) if (Math.hypot(x(i), x(j)) <= 1) { const c = j * M + i; on[c] = 1; q[c] = uneven && busy(x(i), x(j), lump) ? BUSY : 1; all += q[c]; n++; }
  for (let c = 0; c < q.length; c++) q[c] *= n / all / spacing ** 2;
  /* between a cell and the one behind it: how much of a channel lies there, and how near its cold is to each of the two */
  const lies = new Float64Array(M * M), over = new Float64Array(M * M), under = new Float64Array(M * M);
  for (const cut of cuts) {
    const f = (cut.depth + 1) / 2 * M - 0.5, j = Math.max(0, Math.min(M - 2, Math.floor(f))), t = Math.max(0.12, Math.min(0.88, f - j));
    for (let i = 0; i < M; i++) { const w = Math.max(0, Math.min(1, (x(i) - cut.head) * M / 2 + 0.5)), c = j * M + i; lies[c] = Math.max(lies[c], w); over[c] = Math.max(over[c], w * k / t); under[c] = Math.max(under[c], w * k / (1 - t)); }
  }
  for (let go = 0; go < 70; go++) for (let s = 0; s < sheets; s++) for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const c = j * M + i;
    if (!on[c]) continue;
    const e = s * M * M + c; let down = s === sheets - 1 ? 1 : 0, sum = q[c];
    if (i > 0 && on[c - 1]) { down += k; sum += k * T[e - 1]; }
    if (i < M - 1 && on[c + 1]) { down += k; sum += k * T[e + 1]; }
    if (j > 0) { const p = c - M, w = on[p] ? k * (1 - lies[p]) : 0; down += w + under[p]; sum += w * T[e - M]; }
    if (j < M - 1) { const w = on[c + M] ? k * (1 - lies[c]) : 0; down += w + over[c]; sum += w * T[e + M]; }
    if (s > 0) { down += THROUGH; sum += THROUGH * T[e - M * M]; }
    if (s < sheets - 1) { down += THROUGH; sum += THROUGH * T[e + M * M]; }
    T[e] += 1.6 * (sum / down - T[e]);
  }
  return { T, on, M };
}

const depth = { unit: 'of the radius, from the middle', range: [-1, 1], default: 0 }, reach = { unit: 'of the way through the sheet', range: [0, 1], default: 0 }, patch = { unit: 'of the radius, from the middle', range: [-0.6, 0.6], default: 0 };
export default {
  id: 'sheet',
  about: 'How long a trip gets and how hot the hottest place gets, for twice as many parts as today, as their sheet is pulled wider, stacked and parted by channels',
  source: 'worked out for a model of ours: distances between places, and a thin plate that is cooled at its top and at its channels',
  inputs: { spacing: { unit: "times today's", range: [0.6, 1.3], default: 1 }, sheets: { unit: 'sheets on each other', range: [1, MOST], default: 1 }, one: depth, two: depth, three: depth, oneIn: reach, twoIn: reach, threeIn: reach, uneven: { unit: '1 if some of the parts work harder', range: [0, 1], default: 0 }, busyX: patch, busyY: patch },
  outputs: { trip: { unit: "times today's", kind: 'modeled' }, heat: { unit: "times today's", kind: 'modeled' }, room: { unit: "times today's", kind: 'modeled' }, channels: { unit: 'channels', kind: 'modeled' } },
  run({ spacing, sheets, one, two, three, oneIn, twoIn, threeIn, uneven, busyX, busyY }) {
    const n = Math.round(sheets), cuts = [[one, oneIn], [two, twoIn], [three, threeIn]].filter(([d, r]) => r > 0.01 && Math.abs(d) < 0.96).map(([d, r]) => ({ depth: d, head: 1 - 2 * r })), { R, at } = placesOf(PARTS, spacing, n, cuts), field = warmth(R, spacing, n, cuts, uneven >= 0.5, [busyX, busyY]);
    const trip = tripOf(at) / TRIP, heat = field.T.reduce((a, b) => Math.max(a, b), 0), room = (Math.PI * R * R + 2 * R * WIDE * cuts.reduce((s, c) => s + (1 - c.head) / 2 * Math.sqrt(1 - c.depth ** 2), 0)) / TODAY;
    return { values: { trip, heat, room, channels: cuts.length }, verdict: `A trip is ${trip.toFixed(2)} times as long, the hottest place ${heat.toFixed(2)} times as hot.`, tradeoffs: ['Closer is quicker and hotter.', 'A channel cools what is beside it, and is in the way.', 'Sheets on each other are near, and each lies in the other\'s heat.'], passes: trip <= 1.1 && heat <= 1.1, R, cuts, at, field, sheets: n };
  }
};
