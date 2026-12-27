/* The machine at true size, and how it is looked at. Here everything is in millimetres, from the chip that lies bare:
   x along the box toward its front, y up from the chip's own face, z across it toward the open side. The picture
   multiplies by MM. What is published comes from the facts; all else is drawn to fit between, and says so. Pure. */

import { figure } from '../../engines/data/facts.js';
import { mix, smooth } from '../stack/parts.js';

const F = (id, k) => figure(id, k).value, B = 'dgx-h100-box', H = 'hgx-h100-board';
export const MM = 1e6;                      // nm
export const LONG = F(B, 'long'), WIDE = F(B, 'wide'), HIGH = F(B, 'high');
export const COUNT = { packages: F('nvidia-dgx-h100', 'packages'), between: 4, supplies: F(B, 'supplies'), fans: F(B, 'fans'), processors: F(B, 'processors'), sticks: F(B, 'sticks') };

/* one package, which lies bare: its board, its chip as wide as a scanner's field, five stacks and a blank close beside it */
export const PACKAGE = { side: 55, under: -2.7, frame: 5, chip: [26, F('nvidia-h100', 'die') / 26], thick: 0.775, stack: 11 };   // drawn, but for the chip's area

/* up: the great board hangs under the lid, as high as is published with its coolers; the packages' own boards stand on
   it. Under it the computer, and under that the supplies */
const SHEET = 2, OVER = 7, PLATE = 4, STANDS = 5.5, OWN = 2.8;   // drawn
export const BOARD_LOW = PACKAGE.under - OWN - STANDS - PLATE, TOP = BOARD_LOW + F(H, 'high');
export const FLOOR = TOP + OVER - HIGH, LID = FLOOR + HIGH;
const up = v => FLOOR + v;                  // from the ground

/* along: fans, then the board, its four switches first and then two rows of packages; across: four side by side */
const GAP = 3.5, FANS = 122, AIR = 14;      // drawn
export const MODULE = { long: F(H, 'moduleLong'), wide: F(H, 'moduleWide') };
export const ROWS = [0, -(MODULE.long + GAP)], COLS = [0, 1, 2, 3].map(k => 0 - k * (F(H, 'wide') - 2 - MODULE.wide) / 3);
const across = (COLS[0] + COLS[3]) / 2, back = ROWS[1] - MODULE.long / 2 - 6;
export const BOARD = [back, back + F(H, 'long'), BOARD_LOW, BOARD_LOW + PLATE, across - F(H, 'wide') / 2, across + F(H, 'wide') / 2];
export const FRONT = BOARD[1] + AIR + FANS + SHEET, BACK = FRONT - LONG, NEAR = across + WIDE / 2, FAR = across - WIDE / 2;
export const BOX = [BACK, FRONT, FLOOR, LID, FAR, NEAR];

/* the eight packages under their coolers: which row, which column; the first is the bare one */
export const MODULES = COLS.flatMap((z, c) => ROWS.map((x, r) => ({ x, z, row: r, col: c })));
export const OPEN = 0;
const block = (x, z, dx, dz, y0, y1) => [x - dx, x + dx, y0, y1, z - dz, z + dz];
export const own = m => block(m.x, m.z, MODULE.long / 2, MODULE.wide / 2, PACKAGE.under - OWN, PACKAGE.under);
export const cooler = m => block(m.x, m.z, MODULE.long / 2 - 2.5, MODULE.wide / 2 - 1.5, 0.3, TOP);
/* the four switches, under lower coolers of their own */
export const SWITCHES = COLS.map(z => block(MODULE.long / 2 + 100, z, 74, 45, BOARD[3], 66));

/* twelve pairs of fans fill the front: three rows of four, for so each is square */
const FAN = { cols: 4, rows: 3 };
export const PAIRS = Array.from({ length: COUNT.fans / 2 }, (_, i) => {
  const c = i % FAN.cols, r = Math.floor(i / FAN.cols), w = (WIDE - 2 * SHEET) / FAN.cols, h = (HIGH - 2 * SHEET) / FAN.rows, z = NEAR - SHEET - c * w, y = FLOOR + SHEET + r * h;
  return [FRONT - SHEET - FANS, FRONT - SHEET, y + 0.6, y + h - 0.6, z - w + 0.6, z - 0.6];
});

/* the supplies at the bottom, at the back */
const SUPPLY = { long: 250, high: 64, off: 5 };
export const SUPPLIES = Array.from({ length: COUNT.supplies }, (_, i) => { const w = (WIDE - 10) / COUNT.supplies, z = NEAR - 5 - i * w; return [BACK + SHEET, BACK + SHEET + SUPPLY.long, up(SUPPLY.off), up(SUPPLY.off + SUPPLY.high), z - w + 1.5, z - 1.5]; });

/* the ordinary computer: a shelf over them, two processors, each between two rows of its sticks */
export const SHELVES = { computer: up(78), packages: BOARD_LOW - 7 };
export const MAIN = [BACK + 24, BOARD[1] - 6, up(83), up(85), FAR + 8, NEAR - 8];
const STICK = { long: 133.35, high: 31.25, thick: 4.2, pitch: 8.5 }, SIDE = COUNT.sticks / COUNT.processors / 2, HALF = 41, MIDX = 48;   // a stick's length and height are those of the usual kind (JEDEC MO-329); the rest drawn
const PAIR = (MAIN[5] - MAIN[4]) / COUNT.processors, middle = p => MAIN[5] - PAIR * (p + 0.5);
export const PROCESSORS = Array.from({ length: COUNT.processors }, (_, p) => block(MIDX, middle(p), 58, HALF - 3, MAIN[3], MAIN[3] + 58));
export const STICKS = Array.from({ length: COUNT.sticks }, (_, i) => {
  const p = Math.floor(i / SIDE / 2), s = Math.floor(i / SIDE) % 2 ? -1 : 1, k = i % SIDE, z = middle(p) + s * (HALF + 5 + k * STICK.pitch);
  return [MIDX - STICK.long / 2, MIDX + STICK.long / 2, MAIN[3] + 5, MAIN[3] + 5 + STICK.high, z - STICK.thick / 2, z + STICK.thick / 2];
});
export const CARDS = Array.from({ length: 6 }, (_, i) => { const z = MAIN[5] - 34 - i * 78; return [BACK + 6, BACK + 174, MAIN[3] + 8, MAIN[3] + 74, z - 9, z + 9]; });

/* the cooler that is off lies beside the front, on its side, the face that touched the chip toward us */
export const LOOSE = { at: [FRONT + 150, FLOOR, -88], turn: -0.42, size: [MODULE.long - 5, TOP - 0.3, MODULE.wide - 3] };

/* the room it takes, turned as it lies; from a little over the ground, which would be lit with it */
const [LX, LY, LZ] = LOOSE.size, [LC, LS] = [Math.cos(LOOSE.turn), -Math.sin(LOOSE.turn)];
export const LYING = [LOOSE.at[0] - LX / 2 * LC, LOOSE.at[0] + LX / 2 * LC + LY * LS, FLOOR + 2, FLOOR + LZ, LOOSE.at[2] - LX / 2 * LS - LY * LC, LOOSE.at[2] + LX / 2 * LS];

/* what can be pointed at, by its key in the words: outlines, never every fin. The first list of a key is lit */
export const OUTLINES = {
  package: [own(MODULES[OPEN]), block(0, 0, PACKAGE.side / 2, PACKAGE.side / 2, PACKAGE.under, 0.4)],
  between: SWITCHES,
  supply: SUPPLIES,
  fans: PAIRS,
  board: [BOARD],
  computer: [MAIN, ...PROCESSORS, ...[0, 1, 2, 3].map(k => { const l = STICKS.slice(k * SIDE, (k + 1) * SIDE); return [l[0][0], l[0][1], MAIN[3], l[0][3], Math.min(...l.map(b => b[4])), Math.max(...l.map(b => b[5]))]; }), ...CARDS]
};

/* how the rest of the box shares what the packages leave, a guess: shares of it, and over how many things */
export const SHARE = { fans: [0.38, COUNT.fans], between: [0.12, 4], processor: [0.15, COUNT.processors], stick: [0.06, COUNT.sticks], supply: [0.13, COUNT.supplies], card: [0.08, CARDS.length], board: [0.08, 8] };

/* The way in, from the whole box in the room the words leave to the bare package. zoom: -0.14 the box, 0 the package */
export const WAY = { from: -0.14, to: 0, seen: -0.22, own: -0.05, over: -0.02, span: 90, tilt: 0.62, turn: 0.35 };
export const HEART = [(BACK + FRONT) / 2, (FLOOR + LID) / 2, (FAR + NEAR) / 2];
export const wayAt = zoom => Math.max(0, Math.min(1, (zoom - WAY.from) / (WAY.to - WAY.from)));
/* how the box is turned: the wider its room, the more of its long side; where the page is tall, more of its end; where it is low, flatter, so that it still becomes large */
export const poseIn = room => { const a = (room[2] - room[0]) / Math.max(1, room[3] - room[1]), t = smooth(0.8, 1.9, a), low = smooth(2.7, 3.4, a); return { turn: mix(mix(0.95, 0.4, t), 0.28, low), tilt: mix(mix(0.6, 0.45, t), 0.36, low) }; };
/* a low window cannot spare all that the page keeps free: the box goes up to the question, and a little down if the words leave that */
export const roomIn = ([x0, y0, x1, y1], H, by = 1) => { const low = by * (1 - smooth(720, 860, H)); return [x0, y0 - 36 * low, x1, y1 + 12 * low * smooth(H - 366, H - 347, y1)]; };
/* the side a thing is seen whole from: the supplies' is the back, the fans' the front */
export const ROUND = { supply: { turn: -0.8, tilt: 0.42 }, fans: { turn: 0.6, tilt: 0.5 } };

/* where points fall for an eye `d` away from HEART, in pixels from where HEART falls; lens: how long the lens is, in pixels */
export function castOf(points, { tilt, turn }, d, lens) {
  const [st, ct, su, cu] = [Math.sin(tilt), Math.cos(tilt), Math.sin(turn), Math.cos(turn)], out = [Infinity, -Infinity, Infinity, -Infinity];
  for (const p of points) {
    const [x, y, z] = p.map((v, k) => v - HEART[k]), deep = d - (x * ct * su + y * st + z * ct * cu), px = lens * (x * cu - z * su) / deep, py = -lens * (y * ct - (x * su + z * cu) * st) / deep;
    out[0] = Math.min(out[0], px); out[1] = Math.max(out[1], px); out[2] = Math.min(out[2], py); out[3] = Math.max(out[3], py);
  }
  return out;
}
export const cornersOf = b => [0, 1].flatMap(i => [2, 3].flatMap(j => [4, 5].map(k => [b[i], b[j], b[k]])));
/* the eye's distance at which these points just fill a room, and where HEART must then fall on the page */
export function fitIn(points, pose, [x0, y0, x1, y1], lens, least = LONG) {
  let d = least * 3, c;
  for (let i = 0; i < 14; i++) { c = castOf(points, pose, d, lens); d *= Math.max((c[1] - c[0]) / Math.max(1, x1 - x0), (c[3] - c[2]) / Math.max(1, y1 - y0)); d = Math.max(least, d); }
  c = castOf(points, pose, d, lens);
  return { d, at: [(x0 + x1 - c[0] - c[1]) / 2, (y0 + y1 - c[2] - c[3]) / 2] };
}
/* from that view down to the package, u from 0 to 1. The aim goes over as evenly as the width, so nothing swings;
   a, z: { span, center, tilt, turn, aside } */
export function between(a, z, u) {
  const e = u * u * (3 - 2 * u), span = Math.exp(mix(Math.log(a.span), Math.log(z.span), 0.35 * e + 0.65 * u)), g = Math.min(1, (a.span - span) / Math.max(1e-9, a.span - z.span)), all = (p, q, t) => p.map((v, i) => mix(v, q[i], t));
  return { span, center: all(a.center, z.center, g), tilt: mix(a.tilt, z.tilt, e), turn: mix(a.turn, z.turn, e), aside: all(a.aside, z.aside, g) };
}
