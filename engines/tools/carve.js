/* The machine that carves with charged atoms, in numbers. Few are given (engines/data/making.js); all that moves in the picture
   (places/fab/inside/carve.js), all that is said and all that a hand changes is worked out from them here.

   - How straight they fall: a charged atom comes out of the glow with a little speed to one side, and the volts under the wafer
     give it all its speed down. So its way leans by as much as the one is to the other: more volts, straighter.
   - How much each takes away: as the root of its energy, and nothing below a certain one.
   - What they dig: they are thrown one by one, by the same dice every time, at a piece of film and glass cut through, and each takes away
     a little where it lands, or glances off. What becomes of the trench nobody has drawn. */

import { making } from '../data/making.js';

const JITTER = making('straighter-with-volts', 'jitter'), SLOPE = making('glass-by-volts', 'slope'), LEAST = making('glass-by-volts', 'least'), FILM_LEAST = 50;   // eV; the last is a guess
const GLASS = 22, RATE = making('glass-a-minute', 'rate'), AT = making('glass-a-minute', 'volts'), LASTS = making('film-lasts', 'times');   // GLASS: pieces of it in a cubic nanometre, from its weight
export const VOLTS = { least: 10, most: 2000, usual: 500 };
/* how far off straight down they come, in degrees, as usual; how many pieces of glass each takes away */
export const leanAt = volts => Math.atan(Math.sqrt(JITTER / volts)) * 180 / Math.PI;
export const takesAt = (volts, least = LEAST) => Math.max(0, SLOPE * (Math.sqrt(volts) - Math.sqrt(least)));
/* how many fall on a square nanometre in a second: as many as the measured speed needs */
export const FALL = RATE / 60 * GLASS / takesAt(AT);
/* nm of open glass in a minute */
export const rateAt = volts => FALL * takesAt(volts) / GLASS * 60;
/* how much slower the film on top goes than glass, which gets worse with the volts */
const ratio = volts => takesAt(volts, FILM_LEAST) / takesAt(volts), FILM = 1 / LASTS / ratio(AT);
export const filmLasts = volts => (ratio(volts) > 0 ? 1 / (FILM * ratio(volts)) : Infinity);
/* km/s at the wafer, of an atom of carbon with three of fluorine, as most sources take it */
export const speedAt = volts => Math.sqrt(2 * volts * 1.602e-19 / (69 * 1.6605e-27)) / 1000;

/* the piece that is looked at: nanometres, one to a cell. Lines of film as Print left them, glass, and below it a wire, which these atoms do not take: there the digging ends */
export const CUT = { wide: 112, sky: 8, film: 24, glass: 60, pitch: 28, open: 14, deep: 48 };
CUT.high = CUT.sky + CUT.film + CUT.glass;
const BITE = 0.06, SHOTS = 24, MORE = 1.15;   // how much of a cell is taken by one that is thrown: it stands for as many as that needs; and in how many pictures the digging is kept
export const AIR = 0, FILMED = 1, GLASSY = 2, WIRED = 3;
export const startsAs = (x, y) => (y >= CUT.sky + CUT.film + CUT.deep ? WIRED : y < CUT.sky ? AIR : y < CUT.sky + CUT.film ? ((x + CUT.open / 2) % CUT.pitch < CUT.open ? AIR : FILMED) : GLASSY);
const memory = new Map();
/* dug at so many volts: { seconds, shots: [how much is left of each cell, 0 to 1], when: at which second each, top, mid, low: how wide the trench is, lean: of its walls, widest: how wide at most, film: how much is left of it, done } */
export function digAt(volts) {
  volts = Math.round(volts); if (memory.has(volts)) return memory.get(volts);
  const { wide, high, sky, film, pitch, deep } = CUT, kind = new Uint8Array(wide * high), left = new Float32Array(wide * high);
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) { const k = kind[y * wide + x] = startsAs(x, y); left[y * wide + x] = k ? 1 : 0; }
  let s = 777; const dice = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, bell = () => Math.sqrt(-2 * Math.log(1 - dice())) * Math.cos(2 * Math.PI * dice());
  const spread = Math.sqrt(JITTER / volts), glassy = BITE, filmy = glassy * FILM * ratio(volts), a_second = FALL * wide * takesAt(volts) / GLASS / BITE, turn = x => ((x % wide) + wide) % wide, full = (x, y) => y >= high || (y >= 0 && left[y * wide + turn(x)] > 0.35);
  const shots = [], when = [], open = Array.from({ length: wide / pitch }, (_, n) => n * pitch);
  const depth = () => { let sum = 0; for (const c of open) for (const u of [-3, 0, 3]) { let y = sky + film; while (y < high && !full(c + u, y)) y++; sum += y - sky - film; } return sum / open.length / 3; };
  const limit = deep / (rateAt(volts) / 60) * 2.6, step = Math.ceil(a_second * limit / 240);
  let thrown = 0, now = 0, until = Infinity;
  const keep = () => { shots.push(left.slice()); when.push(thrown / a_second); };
  keep();
  while (thrown < Math.min(until, a_second * limit)) {
    for (let n = 0; n < step; n++) {
      let x = dice() * wide, y = 0, dx = spread * bell(), dy = 1, bounces = 0, force = 1;
      for (;;) {
        x += dx * 0.5; y += dy * 0.5;
        if (y < 0 || y >= high) break;
        const i = Math.floor(y), j = turn(Math.floor(x)), at = i * wide + j;
        if (!(left[at] > 0)) continue;
        /* which way the surface looks here, from what lies round it */
        let nx = 0, ny = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (i + v >= 0 && i + v < high && left[(i + v) * wide + turn(j + u)] > 0.35) { nx -= u; ny -= v; }
        const l = Math.hypot(nx, ny) || 1, m = Math.hypot(dx, dy), c = -(nx * dx + ny * dy) / l / m, filmed = kind[at] === FILMED;
        if (c < 0.2 && c > -0.2 && bounces < 3) { const d = 2 * (nx * dx + ny * dy) / l / l; dx -= d * nx; dy -= d * ny; bounces++; force *= 0.85; x += dx; y += dy; if (dy <= 0) break; continue; }   // it glances off a steep wall, and goes on down
        /* glass goes best where it is hit from the front; film, which is worn off, best where it is hit askew */
        if (kind[at] === WIRED) break;
        const k = Math.max(0, c), askew = filmed ? (k > 0.34 ? 1 + 1.1 * (1 - k) / 0.66 : 2.1 * k / 0.34) : Math.min(1, k / 0.35);
        left[at] -= (filmed ? filmy : glassy) * askew * force; if (left[at] < 0.02) left[at] = 0;
        break;
      }
    }
    thrown += step; now = depth(); if (now >= deep - 1 && until === Infinity) until = thrown * MORE;   // the wire is reached; a little longer, for the corners
    if (until === Infinity ? now / deep * (SHOTS - 3) > shots.length - 1 : thrown >= until || thrown / until > 0.93 + 0.035 * (shots.length - SHOTS + 2)) keep();
  }
  keep();
  const width = y => open.reduce((a, c) => { let u = 0, v = 0; while (u < pitch / 2 && !full(c + u, y)) u++; while (v < pitch / 2 && !full(c - 1 - v, y)) v++; return a + u + v; }, 0) / open.length;
  const at = f => { const y = sky + film + Math.round(f * now), r = [-2, -1, 0, 1, 2].map(d => width(Math.min(high - 1, Math.max(sky + film, y + d)))); return r.reduce((a, b) => a + b) / r.length; };
  let filmLeft = 0; for (let n = 0; n < open.length; n++) { let y = 0; while (y < sky + film && !full(n * pitch + pitch / 2, y)) y++; filmLeft += (sky + film - y) / open.length; }
  /* at its widest, taken over three rows, so that one crumb more or less does not count */
  let wide_ = 0; for (let y = sky + film + 1; y < sky + film + 0.9 * now; y++) wide_ = Math.max(wide_, (width(y - 1) + width(y) + width(y + 1)) / 3);
  const top = at(0.1), low = at(0.85), out = { seconds: thrown / a_second, shots, when, top, mid: at(0.5), low, lean: Math.atan((top - low) / 2 / (0.75 * now)) * 180 / Math.PI, widest: wide_, film: filmLeft, done: until < Infinity };
  memory.set(volts, out); return out;
}
