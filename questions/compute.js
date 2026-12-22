/* The same pins joined twice by one wire: by a clever idea, and by blind trying; and both wires pulled straight. */
import engine, { STEPS, WIDE } from '../engines/tries.js';
import { times, whole } from '../kit/say.js';

export default {
  engine, start: [0.45, 0.4], two: true, steps: STEPS, better: 'high',
  input: (u, v) => ({ step: Math.round(u * STEPS), pins: 10 + 10 * Math.round(v * 19) }),
  read: (o, say, i) => ({ reads: [[whole(o.values.tries), 'tries'], [whole(i.pins), 'pins'], [times(o.values.wire), 'wire', !o.passes]], score: i.pins, said: whole(i.pins) }),
  draw(g, o, say) {
    const { P, B, lab } = g, wide = B.w > 560, gap = wide ? 60 : 0, foot = 44, w = wide ? (B.w - gap) / 2 : B.w, room = wide ? B.h - foot - 18 : (B.h - foot) / 2 - 20, s = Math.min(w / WIDE, room), won = o.passes;
    [[o.idea, 'idea', P.ink], [o.found, 'blind', won ? P.accent : P.hot]].forEach(([order, k, tone], n) => {
      const x = B.x + (wide ? n * (w + gap) : 0) + (w - s * WIDE) / 2, y = B.y + 16 + (wide ? 0 : n * (room + 20)), at = j => [x + 4 + o.at[j][0] * (s - 8 / WIDE), y + 4 + o.at[j][1] * (s - 8)];
      g.line(order.map(at), tone, s > 130 ? 2 : 1.4, null, n && !won ? 0.62 : 0.78);
      const r = Math.max(1.6, Math.min(4, s / 40 / Math.sqrt(o.at.length / 60)));
      o.at.forEach((_, j) => g.dot(...at(j), r, P.ink));
      lab(x + s * WIDE / 2, y - 20, say(`labels.${k}`), 'c', true);
    });
    /* the lengths, against each other */
    const y = B.y + B.h - 22, one = B.w * 0.3, far = Math.min(B.w, one * o.values.wire);
    lab(B.x, y - 22, say('labels.straight'));
    g.line([[B.x, y + 4], [B.x + one, y + 4]], P.ink, 4);
    g.line([[B.x, y + 14], [B.x + far, y + 14]], won ? P.accent : P.hot, 4);
  }
};
