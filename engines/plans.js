/* Many plans for one small chip, drawn by chance, and two things measured on each: how far its numbers travel, and how hot
   its hottest place gets. A plan is beaten where another one is no worse in both and better in one. Whoever tries plans can
   throw the beaten ones away without asking anybody. What is left is where one plan is cooler and the other has shorter
   ways, and no sum says which of the two is wanted: that depends on what the chip is for.

   A plan is one square, cut in two again and again until each of six blocks has a piece as large as it needs. Two of them do the
   work and are hot, and those two have most to say to each other and to the memory: so what is good for the ways is bad for the
   heat. The sizes, what they talk and how warmth spreads are ours: it is an example, not a chip that is made. */

import { mulberry } from './copies.js';

export const MOST = 1000, SHOWN = 100, FIRST = 4;   // plans made at most; how many of them the picture has room for; how many stand there at the start
/* room: its share of the square; heat: its share of the heat; what they say to each other: from, to, how much */
export const BLOCKS = [{ id: 'one', room: 0.2, heat: 0.36 }, { id: 'other', room: 0.2, heat: 0.36 }, { id: 'store', room: 0.22, heat: 0.1 }, { id: 'edge', room: 0.14, heat: 0.08 }, { id: 'guide', room: 0.1, heat: 0.06 }, { id: 'door', room: 0.14, heat: 0.04 }];
const TALK = [[0, 1, 3], [0, 2, 3], [1, 2, 3], [2, 3, 2], [4, 0, 1], [4, 1, 1], [5, 3, 1]], NEAR = 0.12, THIN = 4;   // NEAR: how far the warmth of a place reaches at full strength; THIN: no block may be longer than so many times its width
const cut = (r, ids, [x, y, w, d]) => { if (ids.length === 1) return [[ids[0], [x, y, w, d]]]; const k = 1 + Math.floor(r() * (ids.length - 1)), sum = l => l.reduce((s, i) => s + BLOCKS[i].room, 0), a = ids.slice(0, k), b = ids.slice(k), s = sum(a) / sum(ids); return r() < 0.5 ? [...cut(r, a, [x, y, w * s, d]), ...cut(r, b, [x + w * s, y, w * (1 - s), d])] : [...cut(r, a, [x, y, w, d * s]), ...cut(r, b, [x, y + d * s, w, d * (1 - s)])]; };
const middle = ([x, y, w, d]) => [x + w / 2, y + d / 2], apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const roads = at => TALK.reduce((s, [a, b, n]) => { const [p, q] = [at[a], at[b]].map(middle); return s + n * (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1])); }, 0) / TALK.reduce((s, t) => s + t[2], 0);
export const hottest = at => { const m = at.map(middle); return Math.max(...m.map(p => BLOCKS.reduce((s, b, j) => s + b.heat / (1 + apart(p, m[j]) / NEAR), 0))); };
/* the same plans every time, one after another, drawn when they are asked for, and the same one turned over does not count twice: where each block lies, how long the ways are, how hot it gets */
const r = mulberry(2023), made = [], upTo = n => { while (made.length < n) { const ids = BLOCKS.map((_, i) => i); for (let i = ids.length - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; } const at = cut(r, ids, [0, 0, 1, 1]).sort((a, b) => a[0] - b[0]).map(p => p[1]); const road = roads(at), heat = hottest(at); if (at.every(([, , w, d]) => Math.max(w / d, d / w) <= THIN) && !made.some(p => Math.abs(p.road - road) + Math.abs(p.heat - heat) < 1e-9)) made.push({ at, road, heat }); } return made; };
export const planAt = n => upTo(n + 1)[n];
const beats = (a, b) => a.road <= b.road && a.heat <= b.heat && (a.road < b.road || a.heat < b.heat);
/* which of the first so many are not beaten by any other of them */
export const unbeaten = many => { const some = upTo(Math.round(many)).slice(0, Math.round(many)); return some.flatMap((p, i) => (some.some(o => beats(o, p)) ? [] : [i])); };

export default {
  id: 'plans',
  about: 'Of many plans for one small chip, how many no other plan beats both in the length of its ways and in its hottest place',
  source: 'counting: a thousand plans drawn by chance; the blocks, what they say to each other and how warmth spreads are ours',
  inputs: { made: { unit: 'plans made', range: [1, MOST], default: SHOWN } },
  outputs: { left: { unit: 'plans no other beats', kind: 'modeled' }, beaten: { unit: 'plans another one beats', kind: 'modeled' }, shorter: { unit: 'times as long are the ways of the coolest of them as the shortest', kind: 'modeled' }, cooler: { unit: 'times as hot is the one with the shortest ways as the coolest', kind: 'modeled' } },
  run({ made }) { const left = unbeaten(made), of = k => left.map(n => planAt(n)[k]), best = k => planAt(left.reduce((a, b) => (planAt(b)[k] < planAt(a)[k] ? b : a))); return { values: { left: left.length, beaten: Math.round(made) - left.length, shorter: best('heat').road / Math.min(...of('road')), cooler: best('road').heat / Math.min(...of('heat')) }, left }; }
};
