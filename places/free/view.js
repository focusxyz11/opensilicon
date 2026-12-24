import { FOV } from '../../kit/stage.js';

/* the camera that sees all of these points in a room of the page: points about `center`, tilt and turn as in kit/stage.js */
export function fit(points, center, tilt, turn, [x0, y0, x1, y1], { size: [W, H], unit }) {
  const f = H / (2 * Math.tan(FOV * Math.PI / 360)), n = [Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)], right = [Math.cos(turn), 0, -Math.sin(turn)], up = [n[1] * right[2] - n[2] * right[1], n[2] * right[0] - n[0] * right[2], n[0] * right[1] - n[1] * right[0]], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], ends = points.map(p => p.map((v, k) => v - center[k]));
  let span = 3, box = null;
  for (let k = 0; k < 10; k++) {
    const far = f * span / unit, seen = ends.map(p => { const by = f / (far - dot(p, n)); return [dot(p, right) * by, -dot(p, up) * by]; }), of = j => seen.map(p => p[j]);
    box = [Math.min(...of(0)), Math.min(...of(1)), Math.max(...of(0)), Math.max(...of(1))];
    if (k < 9) span *= Math.max((box[2] - box[0]) / Math.max(1, x1 - x0), (box[3] - box[1]) / Math.max(1, y1 - y0));
  }
  return { span, center, tilt, turn, aside: [((x0 + x1) / 2 - (box[0] + box[2]) / 2) / W - 0.5, ((y0 + y1) / 2 - (box[1] + box[3]) / 2) / H - 0.5], px: unit / span };
}
