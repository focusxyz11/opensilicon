/* The machine that covers, atom layer by atom layer, in numbers. Few are given (engines/data/making.js); all that moves in the picture
   (places/fab/inside/cover.js), all that is said and all that a hand changes is worked out from them here.

   - How much one turn lays down: a molecule that has landed covers the places next to it with its arms. So the first gas stops by
     itself, long before every place is taken. The second gas takes the arms off, and the next turn finds new places. They are thrown
     one by one; what a turn lays down comes out of it and is not put in: 0.09 nm, where 0.1 was measured.
   - How much of one gas is still there when the other comes: the pump takes the same share of what is left every moment.
   - What meets in the air becomes dust. It falls, and stays where it lands. What becomes of the film nobody has drawn. */

import { making } from '../data/making.js';

export const LETS = making('turn-of-gas', 'lets'), LAYS = making('turn-of-gas', 'lays'), WAIT = { least: 0.1, most: 10, usual: making('turn-of-gas', 'waits') };
const WEIGHS = 3.1;   // g/cm³: such a film is looser than the crystal of the same stuff, which has 3.95; by how much is a guess
/* nm from one place to the next: the room one aluminium takes up in it, with its share of oxygen */
export const SEAT = Math.cbrt(101.96 / 2 / WEIGHS / 6.022e23 * 1e21);
export const EMPTIES = 0.4;   // seconds in which the pump leaves a third of what was there: a guess
export const leftAfter = wait => Math.exp(-wait / EMPTIES);
/* seconds for one turn: gas, wait, the other gas, wait */
export const turnOf = wait => 2 * (LETS + wait);
/* m/s: how fast the first gas flies at the heat of the recipe, as heavy as an aluminium with three small arms of carbon, which most sources take */
export const FLIES = Math.sqrt(8 * 8.314 * (making('turn-of-gas', 'heat') + 273) / Math.PI / 0.072);

/* the piece that is looked at, in places: the mouth of a trench as wide as Carve has left it, and its rim to both sides. It is less deep than a real one */
export const CUT = { left: 17, open: Math.round(14 / SEAT), right: 8, tall: 34, over: 46, deep: 16 };
CUT.wide = CUT.left + CUT.open + CUT.right; CUT.high = CUT.tall + CUT.over;
export const TURNS = 30;
const FOOT = 3;   // how many of the 18 places around it must be taken for a molecule to stay: on a flat floor 5 are, on a single molecule that stands out only 1
const COMES = 7, FALLS = 1 / 60;   // how many molecules come by for every place in one turn; how much of the dust falls down here and is not drawn off: both a guess
export const AIR = 0, FILMED = 1, DUST = 2, GLASS = 3;
export const startsAs = (x, y) => (y < 0 || ((x < CUT.left || x >= CUT.left + CUT.open) && y < CUT.tall) ? GLASS : AIR);
const ASIDE = 8, W = CUT.wide + 2 * ASIDE, { deep: D } = CUT, H = CUT.high + 1, LAY = W * D, N = LAY * H, memory = new Map();   // one row more, of what lies below, and some to both sides, which are worked out and not shown
/* the places next to a place, 6 that touch it and 12 over an edge: for each of these the two between. At its sides the piece goes on as it is, and behind it begins again at the front */
const AROUND = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], EDGES = AROUND.flatMap((a, k) => AROUND.slice(k + 1).filter(b => !a.some((v, n) => v && b[n])).map(b => [k, AROUND.indexOf(b), a.map((v, n) => v + b[n])]));
let near = null;
const nextTo = () => near ??= (() => { const t = new Int32Array(N * 18).fill(-1); for (let y = 0, i = 0; y < H; y++) for (let z = 0; z < D; z++) for (let x = 0; x < W; x++, i++) [...AROUND, ...EDGES.map(e => e[2])].forEach(([a, b, c], k) => { const q = Math.max(0, Math.min(W - 1, x + a)), h = y + b, j = h < 0 || h >= H ? -1 : h * LAY + (z + c + D) % D * W + q; t[i * 18 + k] = j === i ? -1 : j; }); return t; })();

/* laid down with so much waiting: { cells: x, y, z and kind, one after another as they came; at: when each came, in turns; grains: how each speck of dust fell, { at, x, y, z, r, fromX, fromY };
   top, wall, low: how thick the film is there, in nm; dust: its share; lays: the share of places that gets a molecule in a turn; none: of the last that came in a turn, how many stayed away; full: the picture is full of it } */
export function coverAt(wait) {
  wait = Math.round(wait * 100) / 100; if (memory.has(wait)) return memory.get(wait);
  let s = 4242; const dice = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const nb = nextTo(), is = new Uint8Array(N), holds = new Uint8Array(N), covered = new Int16Array(N).fill(-1), seen = new Int16Array(N).fill(-1), cells = [], at = [], grains = [], left = leftAfter(wait), ways = new Int32Array(N);
  const stands = (i, kind) => { is[i] = kind; for (let k = i * 18; k < i * 18 + 18; k++) if (nb[k] >= 0) holds[nb[k]]++; }, lay = (i, kind, when) => { stands(i, kind); const f = i % LAY; const x = f % W - ASIDE; if (x >= 0 && x < CUT.wide) { cells.push(x, Math.floor(i / LAY) - 1, Math.floor(f / W), kind); at.push(when); } };
  for (let i = 0; i < N; i++) if (startsAs(i % W - ASIDE, Math.floor(i / LAY) - 1)) stands(i, GLASS);
  let owed = 0, full = false, film = 0, dusty = 0, last = 0, none = 0, highest = CUT.tall + 1;
  for (let turn = 0; turn < TURNS && !full; turn++) {
    /* where gas can get to, and which places there have something to hold on to */
    const seats = [], roof = Math.min(H - 1, highest + 1) * LAY; let n = 0; for (let i = roof; i < roof + LAY; i++) if (!is[i]) { seen[i] = turn; ways[n++] = i; }
    while (n) { const i = ways[--n]; let holdsOn = false; for (let k = 0; k < 6; k++) { const j = nb[i * 18 + k]; if (j < 0 || j >= roof + LAY) continue; if (is[j]) holdsOn = true; else if (seen[j] !== turn) { seen[j] = turn; ways[n++] = j; } } if (holdsOn && holds[i] >= FOOT) seats.push(i); }
    const mine = [], many = COMES * seats.length, open = i => i >= 0 && !is[i] && holds[i] >= FOOT && covered[i] !== turn;
    for (let m = 0; m < many; m++) {
      /* it lands, and moves on, a place at a time, to where more holds it */
      let i = seats[Math.floor(dice() * seats.length)];
      for (let far = 0; far < 4; far++) { const from = i; let best = holds[i]; for (let k = from * 18; k < from * 18 + 18; k++) if (open(nb[k]) && holds[nb[k]] > best) { best = holds[nb[k]]; i = nb[k]; } if (i === from) break; }
      const late = m > many * 0.9; if (late) last++;
      if (covered[i] === turn) { if (late) none++; continue; }
      /* its arms cover what touches it, and over a step also what lies there beside it */
      mine.push(i); covered[i] = turn; for (let k = 0; k < 18; k++) { const j = nb[i * 18 + k]; if (j < 0 || (k > 5 && !EDGES[k - 6].slice(0, 2).some(q => { const c = nb[i * 18 + q]; return c >= 0 && is[c]; }))) continue; covered[j] = turn; }
    }
    mine.forEach((i, k) => { lay(i, FILMED, turn + 0.45 * (k + 1) / mine.length); highest = Math.max(highest, Math.floor(i / LAY)); }); film += mine.length;
    /* dust: twice in a turn one gas comes in where some of the other is left. It gathers into specks, and those fall */
    owed += 2 * left * many * FALLS;
    while (!full) {
      const r = 1.5 + 1.5 * dice(), leanX = 0.5 * (dice() - 0.5), ball = [], R = Math.ceil(r);
      for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) for (let c = -R; c <= R; c++) if (Math.hypot(a, b, c) + (a || b || c ? 0.9 * dice() - 0.45 : 0) <= r) ball.push([a, b, c]);
      if (owed < ball.length) break;
      let x = dice() * W, y = H - R - 1; const z = Math.floor(dice() * D), fromX = x, fromY = y, each = (px, py, tell) => { for (const [a, b, c] of ball) { const i = Math.round(px) + a, j = py + b, e = z + c; if (i >= 0 && i < W && e >= 0 && e < D && j < H && tell(j < 0 ? -1 : j * LAY + e * W + i)) return true; } return false; }, hits = (px, py) => each(px, py, i => i < 0 || is[i]);
      if (hits(x, y)) { full = true; break; }
      while (y > 0 && !hits(x + leanX, y - 1)) { x += leanX; y--; if (x < 0 || x > W - 1) break; } while (y > 0 && !hits(x, y - 1)) y--;
      const when = turn + 0.55 + 0.4 * dice(); let got = 0; each(x, y, i => { if (i >= 0 && !is[i]) { lay(i, DUST, when); got++; } return false; });
      highest = Math.max(highest, y + R); dusty += got; owed -= ball.length; if (x > ASIDE - r && x < CUT.wide + ASIDE + r) grains.push({ at: when, x: x - ASIDE, y: y - 1, z, r, fromX: fromX - ASIDE, fromY });
    }
  }
  /* in the order in which they came */
  const order = at.map((_, i) => i).sort((a, b) => at[a] - at[b]), row = Int16Array.from(order.flatMap(i => cells.slice(i * 4, i * 4 + 4))), when = Float32Array.from(order, i => at[i]);
  /* how thick: as much of it as lies there, over so much ground, and not how high its highest place is */
  const much = (x0, x1, y0, y1) => { let m = 0; for (let y = y0; y < y1; y++) for (let z = 0; z < D; z++) for (let x = x0; x < x1; x++) { const v = is[(y + 1) * LAY + z * W + x + ASIDE]; if (v && v !== GLASS) m++; } return m * SEAT; };
  const turns = full ? Math.ceil(at[at.length - 1]) : TURNS, a = Math.round(CUT.tall * 0.45), b = Math.round(CUT.tall * 0.65), mid = CUT.left + Math.round(CUT.open / 2), full_ = CUT.open * (b - a) * D * SEAT, inside = much(CUT.left, CUT.left + CUT.open, a, b);
  const out = { cells: row, at: when, grains: grains.sort((p, q) => p.at - q.at), top: much(2, CUT.left - 3, CUT.tall, CUT.high) / (CUT.left - 5) / D, wall: Math.min(inside, full_) / (b - a) / D / 2, low: much(mid - 6, mid + 6, 0, CUT.tall) / 12 / D, lays: film / turns / (W + 2 * CUT.tall) / D, dust: dusty / (film + dusty), none: none / last, full, turns, seconds: TURNS * turnOf(wait) };
  memory.set(wait, out); return out;
}
