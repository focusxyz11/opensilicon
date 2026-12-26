/* The Package's stacks when they are off: where one rests, and how the package stands in the room that the words leave it, so that
   both are seen whole on every page. Sums only, tested in node; what is drawn is in places/package/index.js. A camera is
   { span, center, tilt, turn, aside }, as kit/stage.js takes it; a page { size, unit: how many pixels a span is, room: its free part } */

import { CHIP, NEAR, STACK, PLACES } from '../package/size.js';

const MM = 1e6, mix = (a, b, t) => a + (b - a) * t;
export const UP = 8 * MM;   // drawn: how high a stack is lifted off

/* where a stack that is off rests: the nearest spot to [x, z] at which it hides nothing that stands on the silicon, floats over the
   middle of no place, lies over no other that is off (others), and, where the page is known, stands in its free room. eye: the camera; page: { size, unit: pixels a span, room } */
export function restAt([x, z], others, eye, page) {
  const S = STACK.side / 2, cu = Math.cos(eye.turn), su = Math.sin(eye.turn), ct = Math.cos(eye.tilt), st = Math.sin(eye.tilt), back = UP * ct / st, wide = CHIP.wide / 2 + NEAR + 3 * S + 0.6 * MM, deep = PLACES[2].z + 2 * S + 0.6 * MM;
  const hides = (a, b) => (Math.abs(a - su * back) < wide && Math.abs(b - cu * back) < deep) || PLACES.some(p => Math.abs(a - p.x) < S && Math.abs(b - p.z) < S) || others.some(([p, q]) => Math.abs(a - p) < 2 * S + 0.4 * MM && Math.abs(b - q) < 2 * S + 0.4 * MM);
  const seen = !page ? () => true : (a, b) => {
    const { size: [W, H], unit, room } = page, d = 2.43 * Math.max(1, 1.45 * H / W) * eye.span;   // how far off the camera stands (kit/stage.js, setCamera)
    return [-S, S].every(i => [-S, S].every(k => { const p = [a + i - eye.center[0], UP - eye.center[1], b + k - eye.center[2]], u = p[0] * su + p[2] * cu, f = unit / eye.span * d / (d - u * ct - p[1] * st), px = W * (0.5 + eye.aside[0]) + (p[0] * cu - p[2] * su) * f, py = H * (0.5 + eye.aside[1]) - (p[1] * ct - u * st) * f; return px > room[0] && px < room[2] && py > room[1] && py < room[3]; }));
  };
  let best = null, least = Infinity;
  for (const ok of [seen, () => true]) for (let i = -30; i <= 30 && (ok === seen || !best); i++) for (let k = -26; k <= 26; k++) for (const [a, b] of i || k ? [[i * 1.5 * MM, k * 1.5 * MM]] : [[0, 0], [x, z]]) { const far = Math.hypot(a - x, b - z); if (far < least && !hides(a, b) && ok(a, b)) { least = far; best = [a, b]; } }
  return best ?? [x, z];
}

/* the package's own camera A on this page (state: places/own.js). On a small one its middle, `mid`, comes to the middle of the free
   room. Gives { center, base: the camera as the lab will set it, page: where a stack may rest } */
export function standsIn({ size: [W, H], unit, room: r, small, away, wider = 1 }, A, mid) {
  const k = A.span * wider / unit, falls = A.span * 0.085 * Math.max(1, 1.6 * H / W) * (1 - away), cu = Math.cos(A.turn), su = Math.sin(A.turn), ct = Math.cos(A.tilt), st = Math.sin(A.tilt);   // falls: how far below it kit/app.js looks
  const right = ((r[0] + r[2]) / 2 - W / 2) * k, up = (H * 0.515 - (r[1] + r[3]) / 2) * k, to = [mid[0] - right * cu + up * st * su, mid[1] - up * ct + falls, mid[2] + right * su + up * st * cu], center = small ? A.center.map((v, i) => mix(to[i], v, away)) : A.center;
  return { center, base: { ...A, span: A.span * wider, center: [center[0], center[1] - falls, center[2]], aside: [0, 0.015] }, page: { size: [W, H], unit, room: small ? [r[0], 100, W - 4, r[3]] : [r[0] + 25, 128, W - 14, r[3]] } };   // beside the list of layers, how much is in view is said too
}
