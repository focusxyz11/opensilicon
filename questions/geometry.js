/* A flat sheet of parts seen from above: a few of the trips between them, and the heat that gathers in the middle. */
import engine from '../engines/sheet.js';
import { mulberry } from '../engines/copies.js';
import { times, whole } from '../kit/say.js';

const r = mulberry(12), FAR = Array.from({ length: 600 }, r);
export default {
  engine, start: [0.25, 0.6], two: true, better: 'high',
  input: (u, v) => ({ spacing: 0.7 + 0.7 * u, parts: Math.round(150 + 450 * v) }),
  read: (o, say, i) => ({ reads: [[whole(i.parts), 'parts'], [times(o.values.trip), 'trip', o.values.trip > 1.1], [times(o.values.heat), 'heat', o.values.heat > 1.1]], score: i.parts, said: whole(i.parts) }),
  draw(g, o, say, i) {
    const { c, P, B } = g, N = i.parts, R = Math.min(B.w, B.h * 1.06) / 2 * (i.spacing / 1.4) * Math.sqrt(N / 600), cx = B.x + B.w / 2, cy = B.y + B.h / 2, at = k => { const q = R * Math.sqrt((k + 0.5) / N), a = k * 2.399963; return [cx + q * Math.cos(a), cy + q * Math.sin(a), q]; };
    const hot = Math.max(0, Math.min(1, (o.values.heat - 0.5) / 1.6)), G = c.createRadialGradient(cx, cy, 0, cx, cy, R * 1.35);
    G.addColorStop(0, P.hot); G.addColorStop(0.55, `${P.hot}66`); G.addColorStop(1, `${P.hot}00`); c.globalAlpha = hot * 0.85; c.fillStyle = G; c.beginPath(); c.arc(cx, cy, R * 1.35, 0, 7); c.fill(); c.globalAlpha = 1;
    for (let k = 0; k < N; k += 3) { const a = at(k), b = at(Math.floor(FAR[k] * N)); g.line([a, b], P.ink, 1, null, 0.07); }
    const q = Math.max(1.4, Math.min(5.5, R / Math.sqrt(N) * 0.52));
    for (let k = 0; k < N; k++) { const p = at(k); g.dot(p[0], p[1], q, P.ink, 0.85); }
    for (let k = 0; k < 14; k++) { const n = (k * 46) % N, a = at(n), b = at(Math.floor(FAR[n] * N)); g.line([a, b], P.accent, 2); g.dot(a[0], a[1], q + 1.5, P.accent); g.dot(b[0], b[1], q + 1.5, P.accent); }
  }
};
