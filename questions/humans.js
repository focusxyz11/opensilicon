/* A shelf of vases, drawn by a program for nothing: those that somebody has looked at in ink, and all the others pale. One
   of them is the best there is, wherever it stands. */
import engine from '../engines/looking.js';
import { mulberry } from '../engines/copies.js';
import { big, pct, whole } from '../kit/say.js';

const scatter = k => { const s = Math.sin(k * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const hash = n => mulberry(n * 7919 + 5), kept = new Map();
/* a vase as the half of its outline: [height, width], from its foot to its lip, each 0 to 1 */
function vase(n) {
  if (!kept.has(n)) { const r = hash(n), foot = 0.16 + 0.2 * r(), belly = 0.24 + 0.26 * r(), at = 0.22 + 0.36 * r(), neck = 0.07 + 0.2 * r() * belly / 0.4, lip = neck + 0.16 * r(), tall = 0.62 + 0.38 * r(); kept.set(n, Array.from({ length: 15 }, (_, k) => { const t = k / 14, e = x => (1 - Math.cos(Math.PI * x)) / 2; return [t * tall, t < at ? foot + (belly - foot) * e(t / at) : t < 0.86 ? belly + (neck - belly) * e((t - at) / (0.86 - at)) : neck + (lip - neck) * e((t - 0.86) / 0.14)]; })); }
  return kept.get(n);
}
const BEST = 4711;
export default {
  engine, start: [0.62, 0], two: true, better: 'high',
  input: (u, v) => ({ made: Math.round(6 * 3000 ** u), people: 1 + Math.round(59 * v) }),
  read: (o, say, i) => ({ reads: [[big(i.made), 'made'], [whole(i.people), 'people'], [big(o.values.seen), 'seen'], [pct(o.values.found, o.values.found < 0.1 ? 1 : 0), 'found', !o.passes]], score: i.made, said: big(i.made) }),
  draw(g, o, say, i) {
    const { P, B, lab, c } = g, wide = B.w > 560, side = wide ? 230 : 0, W = B.w - side, H = B.h - 26 - (wide ? 0 : 118), n = i.made;
    const cols = Math.max(3, Math.min(n, Math.ceil(Math.sqrt(n * W / H * 1.5)))), rows = Math.ceil(n / cols), w = W / cols, h = H / rows, x0 = B.x, y0 = B.y + 22;
    const shape = (k, x, y, a, b, tone, alpha) => { const v = vase(k); c.globalAlpha = alpha; c.fillStyle = tone; c.beginPath(); v.forEach(([t, q], j) => (j ? c.lineTo(x + q * a, y - t * b) : c.moveTo(x + q * a, y))); for (let j = v.length - 1; j >= 0; j--) c.lineTo(x - v[j][1] * a, y - v[j][0] * b); c.fill(); };
    /* where the best one stands, and which were looked at, by chance. A great many are one pale field, and only those that
       somebody saw stand out of it */
    const share = o.values.seen / n, best = Math.floor(n * 0.37), looked = k => (k === best ? o.passes : scatter(k) < share), tiny = h < 9;
    c.save();
    if (tiny) { c.globalAlpha = 0.09; c.fillStyle = P.ink; c.fillRect(x0, y0, W, (rows - 1) * h); }
    for (let k = 0; k < n; k++) {
      const x = x0 + (k % cols + 0.5) * w, y = y0 + (Math.floor(k / cols) + 0.9) * h, on = looked(k), a = Math.min(w, h * 0.75) * 0.94;
      if (tiny) { if (on) { c.globalAlpha = 0.7; c.fillStyle = P.ink; const q = Math.max(1.8, a * 0.5); c.fillRect(x - q / 2, y - h * 0.45 - q / 2, q, q); } } else shape(k === best ? BEST : k + 1, x, y, a, h * 0.8, k === best ? (o.passes ? P.accent : P.hot) : P.ink, k === best ? 1 : on ? 0.78 : 0.16);
    }
    if (tiny) { c.globalAlpha = 1; c.fillStyle = o.passes ? P.accent : P.hot; c.fillRect(x0 + (best % cols + 0.5) * w - 3, y0 + (Math.floor(best / cols) + 0.5) * h - 3, 6, 6); }
    /* and that one, large */
    const tone = o.passes ? P.accent : P.hot, X = wide ? B.x + B.w - 88 : B.x + 60, Y = wide ? B.y + B.h * 0.72 : B.y + B.h - 6, big_ = wide ? 150 : 84;
    shape(BEST, X, Y, big_ * 0.8, big_, tone, 1);
    c.restore();
    g.ring(x0 + (best % cols + 0.5) * w, y0 + (Math.floor(best / cols) + (tiny ? 0.5 : 0.52)) * h, Math.max(9, Math.min(w, h) * 0.62), tone, 1.6);
    lab(B.x, B.y - 6, say('labels.shelf'));
    if (wide) { lab(X, Y + 12, say('labels.best'), 'c', true, tone); lab(X, Y + 32, say(o.passes ? 'labels.met' : 'labels.unseen'), 'c'); } else { lab(X + 60, Y - 62, say('labels.best'), 'l', true, tone); lab(X + 60, Y - 42, say(o.passes ? 'labels.met' : 'labels.unseen')); }
  }
};
