/* A hand, seen from above, closed on a stone: every finger where it stopped, and the stone as the hand knows it. */
import engine, { WAVES, edgeAt } from '../engines/grip.js';
import { pct, whole } from '../kit/say.js';

const FULL = 2 * Math.PI, ring = f => Array.from({ length: 181 }, (_, i) => { const a = FULL * i / 180; return [a, f(a)]; });
export default {
  engine, start: [0.1, 0.45], two: true, better: 'low',
  input: (u, v) => ({ soft: 0.02 * 10 ** u, looks: 1 + Math.round((WAVES - 1) * v) }),
  read: (o, say, i) => ({ reads: [[whole(o.values.hold), 'hold', !o.passes], [pct(o.values.press, 0), 'press', o.values.press < 1], [whole(i.looks), 'looks']], score: i.looks, said: whole(i.looks) }),
  draw(g, o, say, i) {
    const { P, B, lab, c } = g, s = Math.min(B.h / 3.35, B.w / 3.4), cx = B.x + B.w / 2, cy = B.y + B.h / 2, at = (a, r) => [cx + Math.cos(a) * r * s, cy - Math.sin(a) * r * s], edge = ring(a => edgeAt(a)).map(([a, r]) => at(a, r));
    c.save(); c.globalAlpha = 0.14; c.fillStyle = P.ink; c.beginPath(); edge.forEach((p, k) => (k ? c.lineTo(...p) : c.moveTo(...p))); c.fill(); c.restore();
    g.line(edge, P.ink, 1.4, null, 0.5);
    for (const f of o.fingers) {
      const tone = f.is === 'crushes' ? P.hot : f.is === 'slips' ? P.faint : P.ink, tip = Math.max(f.stone + 0.015, f.told), root = 1.56, n = 9;
      /* a finger is a spring: pushed back, its turns lie closer; a soft one is thin, a stiff one thick */
      const turns = Array.from({ length: n * 2 + 1 }, (_, k) => { const t = k / (n * 2), r = root + (tip + 0.07 - root) * t, side = k % 2 ? (k % 4 === 1 ? 1 : -1) * 0.035 : 0, [x, y] = at(f.a, r); return [x - Math.sin(f.a) * side * s, y - Math.cos(f.a) * side * s]; });
      g.line([at(f.a, root + 0.1), ...turns, at(f.a, tip + 0.04)], tone, 1.2 + 2.6 * Math.max(0, 1 - i.soft / 0.12), null, 0.9);
      const wide = 0.05 + 0.028 * Math.min(2, f.press); g.line([at(f.a - wide, tip + 0.02), at(f.a + wide, tip + 0.02)], tone, 5);
    }
    g.line(ring(a => edgeAt(a, i.looks)).map(([a, r]) => at(a, r)), P.accent, 2, [5, 5], 0.9);
    const side = B.w > 560;
    lab(side ? cx : B.x, side ? cy - 20 : B.y - 22, say('labels.knows'), side ? 'c' : 'l', true, P.accent);
    if (side) lab(cx, cy + 2, say('labels.stone'), 'c'); else lab(B.x + B.w, B.y - 22, say('labels.stone'), 'r');
  }
};
