/* A sheet of parts that talk to each other and are cooled from its upper face. The parts have places, and what a hand does
   to the sheet moves them: it is pulled wider, or laid as two or three sheets on each other, and into each of these a stream
   of coolant can be let, along its middle, as far as one likes: the parts make room for it. How long a trip is, is measured
   between the places of many pairs. How hot it gets is worked out on a grid: every part gives off heat, which spreads along
   its sheet, goes through the one above it, leaves at the top, and is taken away at a stream (a thin plate with a heat
   source, solved by going over it again and again). All of it against a flat sheet of 330 parts. A model of ours, for the
   shape of the trade: how far heat spreads, how well it passes from sheet to sheet, how much room a stream takes, and that
   it is as cold as the air. Old repo: src/engines/lens.js sheet, which was flat. */

import { mulberry } from './copies.js';

export const TODAY = 330, PARTS = 660, WIDE = 2.4, MOST = 3;   // parts today, and here; a stream's width in steps between parts; sheets at most
const SPREADS = 6, THROUGH = 1, STEP = 1.2, M = 34, LUMP = 0.42, BUSY = 2.6;   // how far heat spreads; how well it passes from sheet to sheet, against the top's air; from sheet to sheet, in steps; cells across; how large the busy patch is; and how much more its parts give off
export const busy = (x, y, [bx, by]) => Math.hypot(x - bx, y - by) < LUMP;
const R0 = n => Math.sqrt(n / Math.PI), GOLDEN = 2.399963, ramp = x => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const PAIRS = (() => { const r = mulberry(12); return Array.from({ length: 2400 }, () => [r(), r()]); })();
export const radiusOf = (sheets, spacing) => R0(PARTS / sheets) * spacing;
/* how far a place in a sheet is moved aside by its stream, whose head has come so far in from the right, in shares of the
   radius: whoever lies beside it makes room, whoever lies before its head does not yet */
export const asideOf = (x, y, R, head) => (head >= 1 ? 0 : (y > 0 ? 1 : -1) * WIDE / 2 * ramp((x - head * R) / 4 + 0.5) * Math.min(1, (1 - head) * 4));

/* where the parts of a sheet lie, [x, y, sheet], in steps of today's sheet */
function placesOf(n, spacing, sheets, heads) {
  const R = R0(n / sheets) * spacing;
  return { R, at: Array.from({ length: n }, (_, k) => { const q = R * Math.sqrt((k + 0.5) / n), a = k * GOLDEN, x = q * Math.cos(a), y = q * Math.sin(a); return [x, y + asideOf(x, y, R, heads[k % sheets]), k % sheets]; }) };
}
const tripOf = at => PAIRS.reduce((s, [a, b]) => { const p = at[Math.floor(a * at.length)], q = at[Math.floor(b * at.length)]; return s + Math.hypot(p[0] - q[0], p[1] - q[1]) + Math.abs(p[2] - q[2]) * STEP; }, 0) / PAIRS.length;
const TRIP = tripOf(placesOf(TODAY, 1, 1, [1]).at);

/* how warm every cell of every sheet is: 1 is today's */
function warmth(R, spacing, sheets, heads, uneven, lump) {
  const d = 2 * R / M, k = SPREADS ** 2 / d ** 2, T = new Float64Array(M * M * sheets), on = new Uint8Array(M * M), q = new Float64Array(M * M), x = i => ((i + 0.5) / M) * 2 - 1;
  let all = 0, n = 0;
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) if (Math.hypot(x(i), x(j)) <= 1) { const c = j * M + i; on[c] = 1; q[c] = uneven && busy(x(i), x(j), lump) ? BUSY : 1; all += q[c]; n++; }
  for (let c = 0; c < q.length; c++) q[c] *= n / all / spacing ** 2;
  /* a stream lies between the two middle rows of its sheet: how much of it there is at every column. There no heat passes,
     and both rows lie half a cell from its cold */
  const J = M / 2, lies = Float64Array.from({ length: M * sheets }, (_, e) => Math.max(0, Math.min(1, (x(e % M) - heads[Math.floor(e / M)]) * M / 2 + 0.5)) * (heads[Math.floor(e / M)] < 1 ? 1 : 0));
  /* it begins with how warm it would be if it were even and had no stream, and is gone over until nothing changes */
  for (let s = 0; s < sheets; s++) for (let c = 0; c < M * M; c++) if (on[c]) T[s * M * M + c] = (sheets + (sheets - 1 - s) * (sheets + s) / 2 / THROUGH) / spacing ** 2;
  for (let go = 0; go < 90; go++) for (let s = 0; s < sheets; s++) for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const c = j * M + i;
    if (!on[c]) continue;
    const e = s * M * M + c; let down = s === sheets - 1 ? 1 : 0, sum = q[c];
    if (i > 0 && on[c - 1]) { down += k; sum += k * T[e - 1]; }
    if (i < M - 1 && on[c + 1]) { down += k; sum += k * T[e + 1]; }
    const wet = j === J || j === J - 1 ? lies[s * M + i] : 0;
    if (j > 0 && on[c - M]) { const w = j === J ? wet : 0; down += k * (1 + w); sum += k * (1 - w) * T[e - M]; }
    if (j < M - 1 && on[c + M]) { const w = j === J - 1 ? wet : 0; down += k * (1 + w); sum += k * (1 - w) * T[e + M]; }
    if (s > 0) { down += THROUGH; sum += THROUGH * T[e - M * M]; }
    if (s < sheets - 1) { down += THROUGH; sum += THROUGH * T[e + M * M]; }
    T[e] += 1.9 * (sum / down - T[e]);
  }
  return { T, on, M };
}

const reach = { unit: 'of the way through its sheet', range: [0, 1], default: 0 }, patch = { unit: 'of the radius, from the middle', range: [-0.6, 0.6], default: 0 };
export default {
  id: 'sheet',
  about: 'How long a trip gets and how hot the hottest place gets, for twice as many parts as today, as their sheet is pulled wider, stacked, and cooled by a stream in each',
  source: 'worked out for a model of ours: distances between places, and a thin plate that is cooled at its top and at its streams',
  inputs: { spacing: { unit: "times today's", range: [0.6, 1.3], default: 1 }, sheets: { unit: 'sheets on each other', range: [1, MOST], default: 1 }, one: reach, two: reach, three: reach, uneven: { unit: '1 if some of the parts work harder', range: [0, 1], default: 0 }, busyX: patch, busyY: patch },
  outputs: { trip: { unit: "times today's", kind: 'modeled' }, heat: { unit: "times today's", kind: 'modeled' }, room: { unit: "times today's", kind: 'modeled' }, streams: { unit: 'streams', kind: 'modeled' } },
  /* one, two and three are the streams of the sheets, from the lowest up */
  run({ spacing, sheets, one, two, three, uneven, busyX, busyY }) {
    const n = Math.round(sheets), into = [one, two, three].slice(0, n), heads = into.map(r => 1 - 2 * r), { R, at } = placesOf(PARTS, spacing, n, heads), field = warmth(R, spacing, n, heads, uneven >= 0.5, [busyX, busyY]);
    const trip = tripOf(at) / TRIP, heat = field.T.reduce((a, b) => Math.max(a, b), 0), room = (Math.PI * R * R + 2 * R * WIDE * Math.max(...into)) / TODAY;
    return { values: { trip, heat, room, streams: into.filter(r => r > 0.02).length }, verdict: `A trip is ${trip.toFixed(2)} times as long, the hottest place ${heat.toFixed(2)} times as hot.`, tradeoffs: ['Closer is quicker and hotter.', 'A stream cools what is beside it, and is in the way.', 'Sheets on each other are near, and each lies in the other\'s heat.'], passes: trip <= 1.1 && heat <= 1.1, R, heads, at, field, sheets: n };
  }
};
