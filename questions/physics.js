/* Ninety sums, each done two ways under the same noise: as eight exact bits, and as currents that join. */
import engine from '../engines/sums.js';
import { mulberry } from '../engines/copies.js';
import { pct } from '../kit/say.js';

const r = mulberry(5), gauss = () => { let u = 0; while (u < 1e-9) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
const SUMS = Array.from({ length: 90 }, () => ({ v: Math.round(r() * 255), u: Array.from({ length: 8 }, r), z: gauss() }));
export default {
  engine, start: [0.3], better: 'high',
  input: u => ({ noise: 0.02 + 0.48 * u }),
  read: (o, say, i) => ({ reads: [[pct(o.values.bits, o.values.bits < 0.001 ? 3 : 1), 'bits'], [pct(o.values.matter, 1), 'matter', !o.passes]], score: i.noise, said: pct(i.noise, 0) }),
  draw(g, o, say, i) {
    const { P, B, lab } = g, half = B.h / 2, off = s => { let w = s.v; s.u.forEach((u, k) => { if (u < o.values.bits) w ^= 1 << k; }); return (w - s.v) / 255; };
    [0, 1].forEach(row => {
      const mid = B.y + half * row + half / 2 + 12, amp = half / 2 - 20;
      g.box(B.x, mid - amp * 0.1, B.w, amp * 0.2, P.accent, 0.1);
      g.line([[B.x, mid], [B.x + B.w, mid]], P.quiet);
      SUMS.forEach((s, k) => { const e = row ? i.noise * s.z : off(s), far = Math.abs(e) > 0.05, y = mid - Math.max(-0.5, Math.min(0.5, e)) * 2 * amp, x = B.x + 6 + (B.w - 12) * k / 89; if (e) g.line([[x, mid], [x, y]], far ? P.hot : P.ink, 1, null, 0.3); g.dot(x, y, far ? 4 : 3, far ? P.hot : P.ink); });
      lab(B.x, B.y + half * row - 8, say(row ? 'labels.matter' : 'labels.bits'), 'l', true);
    });
  }
};
