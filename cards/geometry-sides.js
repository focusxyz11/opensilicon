/* Four machines of the lab, where they stand between close and far apart (machines/index.js): the same page as the four worlds of the card, and the hand asks more of all of
   them at once. How warm each gets, how fast it writes and how many of its chips wait is worked out by the law that judges them on the stack (engines/wait.js); what a trip to
   the memory takes, by the same engines. Drawn: what is told apart by eye, where the memory lies and how far a number goes. (cards/tools.js says how a scene is written.) */
import { runEngine } from '../engines/contract.js';
import wait from '../engines/wait.js';
import { TAKES } from '../machines/adds.js';
import { READ } from '../engines/today.js';
import { PER_GB } from '../engines/data/beneath.js';
import { clamp, mix, S, WOOD, BLUE, HOT, CU, slab, rods, boxes, balls, named } from './tools.js';

const MOST = 95, kept = {};
export const askedAt = u => Math.round(1 + (MOST - 1) * u);
const at = (machine, u) => { const answers = askedAt(u); return kept[`${machine}.${answers}`] ??= (({ warmest, words, waits, idle, share, room }) => ({ answers, warmest, words, waits, idle, chips: share, room }))(runEngine(wait, { answers, machine }).values); };
/* by scene, as the page stands from left to right: from closest to furthest apart. less: how much less a trip takes than today's */
const works = { hand: u => ({ ...at(1, u), less: READ / TAKES }), chip: u => ({ ...at(2, u), less: READ / PER_GB }), ai: u => at(0, u), beyond: u => at(3, u) };
/* where on the stack each pays for its side */
const to = { hand: 'switch/stack~adds', chip: 'package/stack~beneath', ai: 'package/stack', beyond: 'machine/stack~flows' };

const COOL = '#aeb4b6', hotOf = c => clamp((c - 32) / 56), warm = (h, from, c) => h.blend(from, HOT, hotOf(c) ** 1.3), run = (t, i, n, pace) => (t * pace + i / n) % 1;
export default named('geometry', -9, {
  works, to,
  look: { field: ['#3f5863', '#637d88'], dark: true, zoom: 1, tilt: 0.2, turn: 0.42, key: 2.2, show: 0.75 },
  /* the adders lie in the memory itself: a number hardly goes anywhere */
  hand: h => { const g = h.group(), b = boxes(h, g, 9), a = boxes(h, g, 8 * 5), n = balls(h, g, 8 * 5, { rough: 0.4 }); return (u, t) => {
    const c = works.hand(u).warmest; b.put(8, [0, 0.6, 0], [40, 1.2, 30], null, h.blend('#cfcabc', '#cfcabc', 0));
    for (let i = 0; i < 8; i++) { const y = 2.6 + i * 3.5; b.put(i, [0, y, 0], [27, 2.1, 20], null, warm(h, WOOD, c - i * 1.6)); for (let k = 0; k < 5; k++) { const j = i * 5 + k, x = (k - 2) * 5, s = run(t, j * 7, 40, 0.5); a.put(j, [x + 1, y + 1.35, 10.4], [2.6, 1.3, 1.2], null, h.blend('#5b6069', HOT, hotOf(c))); n.put(j, [x - 1.6 + 1.6 * s, y + 0.2, 10.9], [1.1, 1.1, 1.1], null, h.blend(BLUE, BLUE, 0)); } }
    b.done(); a.done(); n.done(); }; },
  /* a chip of adders under each piece of memory, four times: straight down, and all their heat has one roof */
  chip: h => { const g = h.group(), b = boxes(h, g, 9), w = rods(h, g, 4 * 6, CU, { metal: 0.4, rough: 0.4 }), n = balls(h, g, 4 * 6, { rough: 0.4 }); return (u, t) => {
    const c = works.chip(u).warmest; b.put(8, [0, 0.6, 0], [40, 1.2, 30], null, h.blend('#cfcabc', '#cfcabc', 0));
    for (let i = 0; i < 4; i++) { const y = 2.2 + i * 7; b.put(i * 2, [0, y, 0], [27, 1.5, 20], null, warm(h, '#5b6069', c - i * 4)); b.put(i * 2 + 1, [0, y + 4.1, 0], [27, 2.2, 20], null, warm(h, WOOD, c - 3 - i * 4)); for (let k = 0; k < 6; k++) { const j = i * 6 + k, x = (k - 2.5) * 4.6; w.rod(j, [x, y + 0.6, 9.4], [x, y + 3.1, 9.4], 0.5); n.put(j, [x, y + 3.2 - 2.6 * run(t, j * 5, 24, 0.7), 10.1], [1.2, 1.2, 1.2], null, h.blend(BLUE, BLUE, 0)); } }
    b.done(); w.done(); n.done(); }; },
  /* memory beside the chip: every number goes over the road */
  ai: h => { const g = h.group(), b = boxes(h, g, 2 + 6 * 5), n = balls(h, g, 6 * 5, { rough: 0.4 }), roads = rods(h, g, 6, BLUE); return (u, t) => {
    const c = works.ai(u).warmest; let q = 0; b.put(q++, [0, 0.6, 0], [44, 1.2, 31], null, h.blend('#cfcabc', '#cfcabc', 0)); b.put(q++, [0, 2.4, 0], [13, 2.4, 24], null, warm(h, COOL, c));
    for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, z = (i % 3 - 1) * 9.6; for (let k = 0; k < 5; k++) b.put(q++, [s * 17.4, 2.1 + k * 1.5, z], [7.4, 1.2, 8], null, warm(h, WOOD, c - 22)); roads.rod(i, [s * 13.6, 1.5, z], [s * 6.6, 1.5, z], 0.5); for (let k = 0; k < 5; k++) n.put(i * 5 + k, [s * mix(13.6, 6.6, run(t, k * 6 + i, 30, 0.22)), 2.2, z], [1.4, 1.4, 1.4], null, h.blend(BLUE, BLUE, 0)); }
    b.done(); roads.done(); n.done(); }; },
  /* the mind lies on the chips themselves, a little on each: a word goes from one to the next, and where none is, a chip waits */
  beyond: h => { const g = h.group(), X = 8, Z = 6, N = X * Z, b = boxes(h, g, N + 1), n = balls(h, g, 8, { rough: 0.4 }), place = i => { const z = Math.floor(i / X), x = z % 2 ? X - 1 - i % X : i % X; return [(x - (X - 1) / 2) * 4.9, (z - (Z - 1) / 2) * 4.4 - 2]; }; return (u, t) => {
    const v = works.beyond(u), busy = Math.max(1, Math.round(N * (1 - v.idle / 100))), lit = new Float32Array(N); b.put(N, [0, 0.4, -2], [41, 0.8, 28], null, h.blend('#cfcabc', '#cfcabc', 0));
    for (let k = 0; k < busy; k++) { const p = (t * 2.2 + k * N / busy) % N, i = Math.floor(p), f = p - i, a = place(i), c = place((i + 1) % N), last = i === N - 1; lit[i] = 1 - f; if (!last) lit[i + 1] = Math.max(lit[i + 1], f); n.put(k, [mix(a[0], last ? a[0] : c[0], f), 3.6 + 0.5 * S(f * Math.PI), mix(a[1], last ? a[1] : c[1], f)], [1.7, 1.7, 1.7], null, h.blend(BLUE, BLUE, 0)); }
    for (let i = 0; i < N; i++) { const [x, z] = place(i); b.put(i, [x, 1.7, z], [3.8, 1.8, 3.4], null, h.blend('#8b929a', '#f3dca4', lit[i])); } b.done(); n.done(busy); }; }
});
