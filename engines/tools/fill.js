/* The machine that fills trenches with copper, in numbers. Few are given (engines/data/making.js); all that moves in the picture
   (places/fab/inside/fill.js), all that is said and all that a hand changes is worked out from them here.

   - How quickly copper grows: Faraday's law. Every atom that settles takes two charges, so a current is so many atoms, and these are
     so many nanometres. Nothing is put in but the charge, and what an atom of copper weighs and takes up.
   - Where it grows: helpers in the bath cling to the copper, and it grows quicker under them. They stay on top of what grows. At the
     bottom of a trench the walls close in, they get ever less room, and the more they crowd the quicker the bottom comes up. But they need time
     to come. How soon they come and how much they help is a guess, set so that trenches are full at the current that makers name.
   - Into what: the trenches that Carve has dug, as its hand has left them, its film taken off. Askew and hollow ones are harder to fill.
   - What becomes of it: copper settles bit by bit, by the same dice every time, and each trench gets the same share of the current. What is
     cut off from the bath stays a hole. Where a trench shuts, and when, nobody has drawn. */

import { making } from '../data/making.js';
import { VOLTS, CUT as DUG, digAt } from './carve.js';

/* a charge, in A·s; atoms in a mole; what a mole of copper weighs, in g; g/cm³ */
const CHARGE = 1.602177e-19, MOLE = 6.02214e23, WEIGHS = 63.546, DENSE = 8.96;
export const EACH = 2;   // charges that an atom of copper needs to settle
export const IN_NM3 = DENSE / WEIGHS * MOLE / 1e21;   // atoms in a cubic nanometre of copper
export const CURRENT = { least: 1, most: 30, usual: making('slowly-first', 'trenches') };   // mA on each square centimetre of the wafer
/* atoms that settle on a square nanometre in a second; nanometres of copper in a second; through the whole wafer, in A */
export const atomsAt = current => current / 1000 / 1e14 / CHARGE / EACH;
export const rateAt = current => atomsAt(current) / IN_NM3;
export const WAFER = { wide: 300, least: making('turns-in-bath', 'least'), most: making('turns-in-bath', 'most'), turns: 6 };   // mm; turns a minute: between those two a slow one is taken, for the eye
export const ampsAt = current => current / 1000 * Math.PI * (WAFER.wide / 20) ** 2;

/* the piece that is looked at: nanometres, one to a cell. The same as Carve's, but half a trench further on, so that all of them are seen whole; where its film was is room for the copper that is too much */
export const CUT = { wide: DUG.wide, sky: DUG.sky + DUG.film, glass: DUG.glass, pitch: DUG.pitch, open: DUG.open, deep: DUG.deep, high: DUG.high };
export const MIDDLES = Array.from({ length: CUT.wide / CUT.pitch }, (_, n) => (n + 0.5) * CUT.pitch);
const carved = new Map();
/* how much of each nanometre is glass, or the wire below, when so many volts have dug */
export function trenchesAt(volts = VOLTS.usual) {
  if (!carved.has(volts)) { const left = digAt(volts).shots.at(-1); carved.set(volts, Float32Array.from({ length: CUT.wide * CUT.high }, (_, i) => { const x = i % CUT.wide, y = Math.floor(i / CUT.wide); return y >= CUT.sky + CUT.deep ? 1 : y < CUT.sky ? 0 : left[Math.max(y, CUT.sky + 3) * CUT.wide + (x + CUT.wide - CUT.pitch / 2) % CUT.wide]; })); }   // right under its film it is worn in crumbs: there it is taken as it is a little lower
  return carved.get(volts);
}

/* guesses: seconds after which the helpers would have taken every place, if they found them free; the share at which no more come; how much quicker copper grows where they are packed
   full, and how steeply that grows with their share; nanometres of the first breath of copper, without which no current would reach the glass: on the walls, and at the mouth, for it falls from above;
   and how much is laid on top at the least */
const COMES = 45, SETTLE = 0.25, HELPS = 1000, STEEP = 4, BREATH = 1, LIP = 3, OVER = 7;
const ROOMS = 40, BIT = 0.2, SHOTS = 26, LEAST = 10, ONE_IN = 25;   // helpers on a cell where they are packed full; how much of a cell comes at once; in about how many pictures the filling is kept; how many cells a hole has at least; how many helpers one of those stands for that are told of
const memory = new Map(), LOOP = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
const within = r => { const all = [], R = Math.ceil(r); for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if ((u || v) && Math.hypot(u, v) <= r) all.push([u, v]); return all.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); }, NEXT = within(4), RING = within(3.2), ROUND = [-3, -2, -1, 0, 1, 2, 3].flatMap(v => [-3, -2, -1, 0, 1, 2, 3].map(u => [u, v]));
/* filled with so much current: { seconds, shots: [how much of each cell is copper, 0 to 1], when: at which second each, helpers: for each picture x, y of some of them, one after another (the same place in the list is the
   same helper; -1: buried), holes: the size of the hole in each trench, in nm², holed: how many have one, empty: the share of the trenches that is hole, shut: at which second the first was cut off, or null, over: how high the copper stands over
   the glass, in nm, for each nanometre of the piece, wire: whether there is a trench below it } */
export function fillAt(current, volts = VOLTS.usual) {
  current = Math.round(current * 10) / 10; const key = `${current}|${volts}`; if (memory.has(key)) return memory.get(key);
  const { wide, high, sky, pitch, deep } = CUT, N = wide * high, hard = new Uint8Array(N), copper = new Float32Array(N), wet = new Uint8Array(N), turn = x => (x + wide) % wide, at = (x, y) => y * wide + turn(x);
  let s = 91; const dice = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  trenchesAt(volts).forEach((v, i) => { hard[i] = v >= 0.5 ? 1 : 0; });
  /* the first breath of copper: so far from the nearest wall, and so far over the ground */
  const away = (x, y) => { let n = 0; while (n < pitch && !hard[at(x + n, y)] && !hard[at(x - n, y)]) n++; return n; }, above = (x, y) => { let n = 1; while (y + n < high && !hard[at(x, y + n)]) n++; return n; };
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
    const i = at(x, y), d = y - sky; if (hard[i]) continue;
    const wall = BREATH + (LIP - BREATH) * Math.exp(-Math.max(0, d) / 5);
    copper[i] = Math.max(0, Math.min(1, d < 0 ? (away(x, sky) <= LIP ? d + LIP : 0) : Math.max(wall - away(x, y) + 1, BREATH + 1 - above(x, y))));
  }
  const solid = i => hard[i] === 1 || copper[i] >= 1, beside = (i, tell) => { const x = i % wide; tell(x ? i - 1 : i + wide - 1); tell(x < wide - 1 ? i + 1 : i - wide + 1); if (i >= wide) tell(i - wide); if (i < N - wide) tell(i + wide); }, touches = i => { let t = false; beside(i, j => { t ||= solid(j); }); return t; };
  /* where the bath gets to, and the places there on which copper can settle: a list for each trench and what belongs to it */
  const skins = MIDDLES.map(() => []), skinOf = i => skins[Math.floor(i % wide / pitch)], line = new Int32Array(N), where = new Int32Array(N).fill(-1);
  const off = i => { const k = where[i]; if (k < 0) return; const skin = skinOf(i), l = skin.pop(); if (l !== i) { skin[k] = l; where[l] = k; } where[i] = -1; }, onto = i => { if (where[i] < 0) { const skin = skinOf(i); where[i] = skin.length; skin.push(i); } };
  const flood = () => { wet.fill(0); let n = 0; for (let x = 0; x < wide; x++) if (!solid(x)) { wet[x] = 1; line[n++] = x; } while (n) beside(line[--n], j => { if (!wet[j] && !solid(j)) { wet[j] = 1; line[n++] = j; } }); for (let i = 0; i < N; i++) if (wet[i] && touches(i)) onto(i); else off(i); };
  flood();
  /* a place is full: is something cut off by it? Only if what is open around it falls into parts. A pocket of a few atoms is no hole, and closes */
  const cuts = (i, x, y) => {
    off(i); wet[i] = 0; beside(i, j => { if (wet[j]) onto(j); });
    const free = LOOP.map(([u, v]) => y + v >= 0 && y + v < high && wet[at(x + u, y + v)] === 1); if (free.filter((f, k) => f && !free[(k + 7) % 8]).length < 2) return false;
    const was = wet.slice(), seen = new Uint8Array(N); let cut = false; flood();
    for (let k = 0; k < N; k++) if (was[k] && !wet[k] && !seen[k]) { const all = [k]; seen[k] = 1; for (let n = 0; n < all.length; n++) beside(all[n], j => { if (was[j] && !wet[j] && !seen[j]) { seen[j] = 1; all.push(j); } }); if (all.length <= LEAST) for (const j of all) copper[j] = 1; else cut = true; }
    return cut;
  };
  const helpers = [], on = Array.from({ length: N }, () => []), weight = new Float32Array(N), stale = new Uint8Array(N).fill(1);
  const freshen = (x, y) => { for (const [u, v] of ROUND) if (y + v >= 0 && y + v < high) stale[at(x + u, y + v)] = 1; };
  /* how quickly copper grows here: by the helpers round about, and a dent sooner than a bump */
  const weigh = i => {
    if (!stale[i]) return weight[i];
    const x = i % wide, y = (i - x) / wide; let n = 0, m = 0, held = 0; stale[i] = 0;
    for (const [u, v] of ROUND) { const j = y + v < 0 || y + v >= high ? -1 : at(x + u, y + v); if (j >= 0 && where[j] >= 0) { n++; m += on[j].length; } }
    for (const [u, v] of RING) if (y + v >= high || (y + v >= 0 && solid(at(x + u, y + v)))) held++;
    return weight[i] = (1 + (HELPS - 1) * Math.min(1, m / Math.max(1, n) / ROOMS) ** STEEP) * Math.max(0.15, Math.min(2, (held / RING.length / 0.4) ** 2));
  };
  const shots = [], when = [], kept = [], keep = t => { shots.push(copper.slice()); when.push(t); kept.push(Int16Array.from(helpers.flatMap((h, n) => (n % ONE_IN ? [] : h.i < 0 || solid(h.i) ? [-1, -1] : [h.i % wide, Math.floor(h.i / wide)])))); };
  const a_second = rateAt(current) * wide / BIT, room = copper.reduce((a, v, i) => a + (hard[i] || i < sky * wide ? 0 : 1 - v), 0), every = Math.round((room + OVER * wide) / BIT / (SHOTS - 2)), most = (room + (OVER + 14) * wide) / BIT;
  const over = () => Array.from({ length: wide }, (_, x) => { let y = 0; while (y < high && !solid(y * wide + x)) y++; return sky - y + (y ? copper[(y - 1) * wide + x] : 0); });
  let laid = 0, t = 0, owed = 0, shut = null; keep(0);
  while (laid < most) {
    const skin = skins[laid % skins.length];
    /* helpers come, each to a place that is still free */
    for (owed += skin.length * skins.length * ROOMS / COMES / a_second; owed >= 1; owed--) { const i = skin[Math.floor(dice() * skin.length)]; if (dice() < on[i].length / ROOMS / SETTLE) continue; const h = { i }; helpers.push(h); on[i].push(h); freshen(i % wide, Math.floor(i / wide)); }
    /* copper comes, as many atoms as BIT stands for */
    let all = 0, k = 0; for (const j of skin) all += weigh(j);
    for (let r = dice() * all; k < skin.length - 1 && (r -= weight[skin[k]]) > 0;) k++;
    const i = skin[k];
    copper[i] += BIT; laid++; t = laid / a_second;
    if (copper[i] >= 0.999) {
      const x = i % wide, y = (i - x) / wide; copper[i] = 1; freshen(x, y); if (cuts(i, x, y)) shut ??= t;
      /* who sat here now sits on top of it, where there is most room near by */
      const near = []; for (const [u, v] of NEXT) { const j = y + v >= 0 && y + v < high ? at(x + u, y + v) : -1; if (j >= 0 && where[j] >= 0) { near.push(j); freshen(j % wide, Math.floor(j / wide)); if (near.length === 5) break; } }
      for (const h of on[i]) { let least = ROOMS; h.i = -1; for (const j of near) if (on[j].length < least) { least = on[j].length; h.i = j; } if (h.i >= 0) on[h.i].push(h); } on[i] = [];
    }
    if (laid % every === 0) { keep(t); if (Math.min(...over()) >= OVER) break; }
  }
  if (when.at(-1) !== t) keep(t);
  let dug = 0; const holes = MIDDLES.map(c => { let n = 0; for (let y = sky; y < sky + deep; y++) for (let x = c - pitch / 2; x < c + pitch / 2; x++) { const i = at(x, y); if (!hard[i]) dug++; if (!solid(i) && !wet[i]) n += 1 - copper[i]; } return n; });
  const out = { seconds: t, shots, when, helpers: kept, holes, holed: holes.filter(h => h > 0).length, empty: holes.reduce((a, b) => a + b) / dug, shut, over: over(), wire: Array.from({ length: wide }, (_, x) => !hard[at(x, sky + 3)]) };
  memory.set(key, out); return out;
}
