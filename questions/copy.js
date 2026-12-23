/* A name, written by the one that learned it; and the same name by five copies of that mind, each in a body of its own,
   over a pale one that shows how it should be. */
import engine, { LESSONS, lineOf } from '../engines/scribe.js';
import { pct, whole } from '../kit/say.js';

export default {
  engine, start: [0.78, 0.06], two: true, better: 'low',
  input: (u, v) => ({ loose: Math.min(0.6, 0.01 * 60 ** u), lessons: Math.round(LESSONS * v) }),
  read: (o, say, i) => ({ reads: [[pct(o.values.off), 'off', !o.passes], [pct(o.values.energy, o.values.energy < 0.1 ? 2 : 0), 'energy'], [whole(i.lessons), 'lessons']], score: o.values.energy, said: pct(o.values.energy, o.values.energy < 0.1 ? 2 : 0) }),
  draw(g, o, say) {
    const { P, B, lab } = g, wide = B.w > 560, w = wide ? B.w / 2 : B.w, h = (wide ? B.h : B.h / 2) - 34, name = lineOf(o.first), [X, Y] = [0, 1].map(k => name.map(p => p[k])), mid = [X, Y].map(l => (Math.min(...l) + Math.max(...l)) / 2), s = Math.min((w - 70) / (Math.max(...X) - Math.min(...X)), (h - 34) / (Math.max(...Y) - Math.min(...Y)));
    ['first', 'copies'].forEach((k, n) => {
      const cx = B.x + (wide ? w * (n + 0.5) : w / 2), cy = B.y + 28 + h / 2 + (wide ? 0 : n * (h + 34)), at = p => [cx + (p[0] - mid[0]) * s, cy - (p[1] - mid[1]) * s];
      lab(cx, cy - h / 2 - 24, say(`labels.${k}`), 'c', true);
      if (!n) { g.line(name.map(at), P.ink, 2.6); return; }
      g.line(name.map(at), P.ink, 9, null, 0.1);
      o.written.forEach(a => g.line(lineOf(a).map(at), o.passes ? P.accent : P.hot, 1.6, null, 0.72));
    });
  }
};
