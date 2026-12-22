/* One field of parts joined by chance, with its way across lit; and how suddenly a way across appears, at this size. */
import engine, { chanceOf } from '../engines/field.js';
import { pct, whole } from '../kit/say.js';

const curves = new Map(), curve = n => { if (!curves.has(n)) curves.set(n, Array.from({ length: 51 }, (_, k) => chanceOf(n, k / 50))); return curves.get(n); };
export default {
  engine, start: [0.42, 0.5], two: true, better: 'low',
  input: (u, v) => ({ links: u, across: 3 + Math.round(v * 27) }),
  read: (o, say, i) => ({ reads: [[pct(o.values.chance, 0), 'chance'], [pct(i.links, 0), 'links'], [whole(o.parts ** 2), 'parts']], score: i.links, said: pct(i.links, 0) }),
  draw(g, o, say, i) {
    const { P, B, lab } = g, n = o.parts, wide = B.w > 560, S = wide ? Math.min(B.h - 24, B.w * 0.44) : Math.min(B.h * 0.54, B.w), x0 = wide ? B.x + (B.w * 0.46 - S) / 2 : B.x + (B.w - S) / 2, y0 = B.y + 24, s = S / n, at = k => [x0 + (k % n + 0.5) * s, y0 + (Math.floor(k / n) + 0.5) * s];
    for (const [, a, b] of o.there) { const on = o.onWay(a) && o.onWay(b); g.line([at(a), at(b)], on ? P.accent : P.ink, on ? Math.max(2, s * 0.24) : Math.max(1, s * 0.12), null, on ? 1 : 0.45); }
    for (let k = 0; k < n * n; k++) { const p = at(k), on = o.onWay(k); g.dot(p[0], p[1], Math.max(1.4, s * (on ? 0.23 : 0.17)), on ? P.accent : P.ink, on ? 1 : 0.6); }
    lab(x0 + S / 2, B.y - 4, say('labels.field'), 'c');
    const px = wide ? B.x + B.w * 0.55 : B.x, py = wide ? y0 : y0 + S + 34, w = B.x + B.w - px, h = B.y + B.h - py - 24, X = u => px + w * u, Y = c => py + h * (1 - c);
    g.line([[px, py + h], [px + w, py + h]], P.faint);
    for (const m of [4, 30]) g.line(curve(m).map((c, k) => [X(k / 50), Y(c)]), P.quiet, 1.2, null, 0.6);
    g.line(curve(n).map((c, k) => [X(k / 50), Y(c)]), P.ink, 2.6);
    g.knob(X(i.links), Y(o.values.chance));
    lab(px + w / 2, py - 28, say('labels.chance'), 'c'); lab(px, py + h + 8, say('labels.none')); lab(px + w, py + h + 8, say('labels.all'), 'r');
  }
};
