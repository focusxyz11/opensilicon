/* Three machines of the lab and one of them twice, from fixed to free to change (machines/index.js): the same page as the four worlds of the card, and the hand lets the months pass.
   They stand in one sea. With every better mind of its size that comes (engines/cast.js) the water rises by a step, and a step is as high as one casting is thick: so whoever has
   the newest mind stands on the water, and whoever has not is under it, by as many steps as there are better minds. How fast each writes, how many chips one mind takes and how
   much of the time it waits is worked out by the law that judges them on the stack (engines/wait.js). Drawn: how large a chip is; four of them are one casting, three hundred the
   raft, each in a size that can be seen. (cards/tools.js says how a scene is written.) */
import { runEngine } from '../engines/contract.js';
import wait from '../engines/wait.js';
import cast, { CHIPS, dayOf, LATE, LATER, LONGEST, newerAt } from '../engines/cast.js';
import { MACHINES } from '../machines/index.js';
import { INK, AMBER, WOOD, ss, boxes, named } from './tools.js';

/* one answer at a time. Nobody knows more than two digits of any of it */
const two = x => Number(x.toPrecision(2)), law = id => { const { words, waits, idle, share } = runEngine(wait, { answers: 1, machine: MACHINES.findIndex(m => m.id === id) }).values; return { words: two(words), waits, idle, chips: share }; };
const METAL = law('cast'), FLOWS = law('flows'), TODAY = law('today');
export const monthsAt = u => LONGEST * u;
/* a casting is ordered on the day a better mind is learned, and comes LATE months after it: that it is ordered for every one of them is ours */
const kept = months => runEngine(cast, { months }).values, castings = months => newerAt(months - LATE).length;
/* by scene, as the page stands from left to right: from what can never change to what can always. newer: better minds that it does not have */
const works = {
  hand: u => { const months = monthsAt(u); return { answers: 1, months, newer: kept(months).newer, words: METAL.words, late: LATE }; },
  chip: u => { const months = monthsAt(u), { newer, price } = kept(months), again = castings(months); return { newer: newer - again, words: METAL.words, late: LATE, times: again + 1, gone: again * CHIPS, money: two((again + 1) * price) }; },
  ai: () => ({ newer: 0, ...FLOWS }), beyond: () => ({ newer: 0, ...TODAY })
};
/* where on the stack each pays for its side */
const to = { hand: 'mind/stack~cast', chip: 'chip/stack~cast', ai: 'machine/stack~flows', beyond: 'package/stack' };

/* the floor of the sea, a step, and how long a step takes to come, in months, until its day; the stand of a scene is turned by this much (kit/studio.js), and the sea is turned back, so that four pieces of it are one */
export const FLOOR = 1.6, STEP = 5, COMES = 0.5; const TURN = 0.42, WIDE = 52, DEEP = 23, GROUND = 400, monthOf = m => m.day / (dayOf(1) - dayOf(0)) - LATE, came = (m, months, late = 0) => ss(-COMES, 0, months - late - monthOf(m));
const waterAt = months => FLOOR + STEP * LATER.reduce((s, m) => s + came(m, months), 0);
/* end: the first and the last piece go on to that side, out of the picture */
function sea(h, end = 0) {
  const g = h.group(), wide = WIDE * (1 + Math.abs(end)), x = end * WIDE / 2, of = (geo, col, o) => { const m = h.mesh(geo, h.mat(col, o), g); m.castShadow = false; return m; }, floor = of(new h.T.BoxGeometry(wide, GROUND, 2 * DEEP), '#3a6a6c', { rough: 1 }); floor.position.set(x, FLOOR - GROUND / 2, 0); g.rotation.y = TURN;
  const front = of(new h.T.PlaneGeometry(wide, 1), '#2f8fd0', { see: 0.34, rough: 1 }), top = of(new h.T.PlaneGeometry(wide, 2 * DEEP).rotateX(-Math.PI / 2), '#8fd0ee', { see: 0.46, rough: 1 }); for (const m of [front, top]) m.material.depthWrite = false;
  return u => { const y = waterAt(monthsAt(u)); front.position.set(x, (FLOOR + y) / 2, DEEP); front.scale.set(1, y - FLOOR, 1); top.position.set(x, y, 0); return y; };
}
/* one casting: the chips of one mind, side by side */
const SIDE = 9.4, casting = (h, b, i, y, col, big = 1) => { for (let k = 0; k < CHIPS; k++) b.put(i * CHIPS + k, [(k % 2 - 0.5) * (SIDE + 0.5), y + STEP * 0.46, (Math.floor(k / 2) - 0.5) * (SIDE + 0.5)], [SIDE * big, STEP * 0.92 * big, SIDE * big], null, h.blend(col, col, 0)); };

export default named('fluid', -8, {
  works, to,
  look: { field: ['#1f5f63', '#3b8285'], dark: true, zoom: 1, tilt: 0.2, turn: TURN, key: 2.2, show: 0.5 },
  /* what it was on the first day */
  hand: h => { const water = sea(h, -1), b = boxes(h, h.group(), CHIPS); return u => { water(u); casting(h, b, 0, FLOOR, INK); b.done(); }; },
  /* every new casting is laid on the old ones, which are thrown away: each turns pale as the next one comes down on it */
  chip: h => { const water = sea(h), b = boxes(h, h.group(), CHIPS * (LATER.length + 1)); return u => {
    water(u); const months = monthsAt(u), here = LATER.map(m => came(m, months, LATE)), n = here.filter(s => s > 0).length, OLD = '#777b80', old = i => { const s = ss(0.4, 1, here[i] ?? 0); return s === 1 ? OLD : s ? h.blend(INK, OLD, s) : INK; }; casting(h, b, 0, FLOOR, old(0));
    for (let i = 1; i <= n; i++) { const s = here[i - 1]; casting(h, b, i, FLOOR + i * STEP + 9 * (1 - s), old(i), ss(0.12, 0.5, s)); } b.done(CHIPS * (n + 1)); }; },
  /* a raft of all the chips that one mind takes */
  ai: h => { const water = sea(h), n = FLOWS.chips, X = 20, Z = Math.ceil(n / X), b = boxes(h, h.group(), n + 1); return u => {
    const y = water(u); b.put(n, [0, y + 0.5, 0], [X * 1.9 + 1.4, 1.6, Z * 1.9 + 1.4], null, '#b98a3a'); for (let i = 0; i < n; i++) b.put(i, [(i % X - (X - 1) / 2) * 1.9, y + 1.7, (Math.floor(i / X) - (Z - 1) / 2) * 1.9], [1.62, 1, 1.62], null, AMBER); b.done(); }; },
  /* one chip, and its memory beside it */
  beyond: h => { const water = sea(h, 1), b = boxes(h, h.group(), 2 + 6 * 4); return u => {
    const y = water(u); let c = 0; b.put(c++, [0, y + 0.5, 0], [25, 1.6, 21], null, '#cfcabc'); b.put(c++, [0, y + 2.3, 0], [9, 2, 15], null, AMBER);
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) b.put(c++, [(i < 3 ? -1 : 1) * 8.9, y + 1.75 + k * 0.95, (i % 3 - 1) * 6.4], [5, 0.8, 5.2], null, WOOD); b.done(); }; }
});
