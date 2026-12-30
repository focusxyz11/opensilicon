/* The Package's stacks when they are off: where one rests, and how the package stands in the room that the words leave it, so that
   both are seen whole on every page. Sums only, tested in node; what is drawn is in places/package/index.js. A camera is
   { span, center, tilt, turn, aside }, as kit/stage.js takes it; a page { size, unit: how many pixels a span is, taken: where its words stand, [x0, y0, x1, y1] each } */

import { CHIP, NEAR, STACK, PLACES, TOP } from '../package/size.js';

const MM = 1e6, mix = (a, b, t) => a + (b - a) * t;
export const UP = 8 * MM, FAR = 42 * MM;   // drawn: how high a stack is lifted off, and how far from the middle a hand can take it

/* where a stack is under the hand at a height, 0 to 1 of UP, as steps from its place; null where the hand points over the horizon.
   hold: { i, from: its steps when it was taken, start: the point it was taken at, o, d: the ray under the hand now } */
export function under({ i, from, start, o, d }, high) {
  const t = (start[1] + high * UP - o[1]) / d[1], p = PLACES[i], to = (k, at) => Math.max(-FAR, Math.min(FAR, at + from[k] + o[k * 2] + d[k * 2] * t - start[k * 2])) - at;
  return t > 0 ? [to(0, p.x), to(1, p.z)] : null;
}

/* where the camera stands, and how far off (kit/stage.js, setCamera) */
function stood({ span, center, tilt, turn }, W, H) {
  const cu = Math.cos(turn), su = Math.sin(turn), ct = Math.cos(tilt), st = Math.sin(tilt), far = 2.43 * Math.max(1, 1.45 * H / W) * span;
  return { cu, su, ct, st, far, cam: [center[0] + far * ct * su, center[1] + far * st, center[2] + far * ct * cu] };
}
/* how much of a name that points at [x, z], with its line going back from there, a stack at [a, b] covers for the eye, lifted by `high`: 0 to 1 */
const LINE = 3.8 * MM;
export function covers([x, z], [a, b], high, eye, page) {
  if (high < 0.02) return 0;
  const S = STACK.side / 2, { cam } = stood(eye, ...(page?.size ?? [16, 10])), k = (cam[1] - TOP) / (cam[1] - TOP - high * UP), p = cam[0] + (a - cam[0]) * k, q = cam[2] + (b - cam[2]) * k, beside = Math.max(Math.abs(p - x) - S - MM, z - LINE - q - S, q - S - z) / MM;
  return Math.max(0, Math.min(1, (0.5 - beside) / 1.5));
}

/* where a stack that is off rests: where the hand let go of it, at [x, z]. Only if it hides the chip or a stack that stands there, lies
   on another that is off, or reaches over the words or the edge of the page does it go, and then to the nearest free spot, off any empty
   place too. The blank is kept in sight as they are: a name points at it, and nobody should take a stack for it. at: { stands, empty, others }, middles of places and of stacks that are off; eye: the camera */
const LEAN = 1.5 * MM;   // so much of it may reach over something
export function restAt([x, z], { stands = [], empty = [], others = [] }, eye, page) {
  const S = STACK.side / 2, [W, H] = page?.size ?? [16, 10], { cu, su, ct, st, far, cam } = stood(eye, W, H), k = cam[1] / (cam[1] - UP), under = (v, c) => c + (v - c) * k;   // which spot a raised one covers, for the eye
  const over = (a, b, [p, q], w = S, d = S) => Math.abs(a - p) < S + w - LEAN && Math.abs(b - q) < S + d - LEAN;
  const lies = (a, b, on) => { const g = [under(a, cam[0]), under(b, cam[2])]; return over(...g, [0, 0], CHIP.wide / 2, CHIP.deep / 2) || on.some(p => over(...g, p)) || others.some(p => over(a, b, p)); };
  const seen = (a, b) => {
    if (!page) return true;
    const pins = [-S, S].flatMap(i => [-S, S].map(j => { const p = [a + i - eye.center[0], UP - eye.center[1], b + j - eye.center[2]], u = p[0] * su + p[2] * cu, f = page.unit / eye.span * far / (far - u * ct - p[1] * st); return [W * (0.5 + eye.aside[0]) + (p[0] * cu - p[2] * su) * f, H * (0.5 + eye.aside[1]) - (p[1] * ct - u * st) * f]; }));
    const [x0, x1] = [0, 1].map(i => Math[i ? 'max' : 'min'](...pins.map(q => q[0]))), [y0, y1] = [0, 1].map(i => Math[i ? 'max' : 'min'](...pins.map(q => q[1])));
    return x0 > 4 && x1 < W - 4 && y0 > 56 && !page.taken.some(r => x1 > r[0] && x0 < r[2] && y1 > r[1] && y0 < r[3]);
  };
  if (!lies(x, z, stands) && seen(x, z)) return [x, z];
  const on = [...stands, ...empty];
  for (const ok of [seen, () => true]) {
    let best = null, least = Infinity;
    for (let i = -45; i <= 45; i++) for (let j = -40; j <= 40; j++) { const a = i * MM, b = j * MM, off = Math.hypot(a - x, b - z); if (off < least && !lies(a, b, on) && ok(a, b)) { least = off; best = [a, b]; } }
    if (best) return best;
  }
  return [x, z];
}

/* the same as steps from its place, for stack i that was let go at `to`; off, laid: which are off, and where each of them rests */
export function restOf(i, to, off, laid, eye, page) {
  const p = PLACES[i], mids = (on, by = () => [0, 0]) => PLACES.flatMap((q, k) => (on(k, q) ? [[q.x + by(k)[0], q.z + by(k)[1]]] : [])), [x, z] = restAt([p.x + to[0], p.z + to[1]], { stands: mids(k => !off[k]), empty: mids((k, q) => off[k] && !q.blank), others: mids(k => k !== i && off[k] && laid[k], k => laid[k]) }, eye, page);
  return [x - p.x, z - p.z];
}

/* the package's own camera A on this page (state: places/own.js). On a small one its middle, `mid`, comes to the middle of the free
   room. Gives { center, base: the camera as the lab will set it, page: where a stack may rest } */
export function standsIn({ size: [W, H], unit, room: r, small, away, wider = 1 }, A, mid) {
  const k = A.span * wider / unit, falls = A.span * 0.085 * Math.max(1, 1.6 * H / W) * (1 - away), cu = Math.cos(A.turn), su = Math.sin(A.turn), ct = Math.cos(A.tilt), st = Math.sin(A.tilt);   // falls: how far below it kit/app.js looks
  const right = ((r[0] + r[2]) / 2 - W / 2) * k, up = (H * 0.515 - (r[1] + r[3]) / 2) * k, to = [mid[0] - right * cu + up * st * su, mid[1] - up * ct + falls, mid[2] + right * su + up * st * cu], center = small ? A.center.map((v, i) => mix(to[i], v, away)) : A.center;
  const half = W > 1240 ? 310 : 230;
  return { center, base: { ...A, span: A.span * wider, center: [center[0], center[1] - falls, center[2]], aside: [0, 0.015] }, page: { size: [W, H], unit, taken: small ? [[0, 130, 34, 440], [0, 0, W, 100], [0, r[3] + 30, W, H]] : [[0, H * 0.444 - 195, 275, H * 0.444 + 190], [W * 0.32, 0, W * 0.68, 128], [W / 2 - half, H - 310, W / 2 + half, H], [W - (W > 1240 ? 395 : 305), H - 250, W, H]] } };   // where words stand: the list of layers with how much is in view, the question, the caption, the slider with the race
}
