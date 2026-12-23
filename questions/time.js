/* A world that turns, as a road seen from above; each sighting of it, a little off; and the way of something that knows
   the world only by what it remembers of them. With hardly any memory it does not go, it leaps from one sighting to the
   next: then its places are drawn as dots, and only the last few leaps as a line, so the picture stays quiet. */
import engine, { HALF, STEPS } from '../engines/road.js';
import { pct, times, whole } from '../kit/say.js';

const LAST = 5;   // how many of its last leaps are drawn

export default {
  engine, start: [0.74, 0.3], two: true, better: 'high',
  input: (u, v) => ({ memory: 60 ** u, pace: 1 + 3 * v }),
  read: (o, say, i) => ({ reads: [[pct(o.values.lost, 0), 'lost', !o.passes], [whole(i.memory), 'memory'], [times(i.pace), 'pace']], score: i.pace, said: times(i.pace) }),
  draw(g, o, say, i) {
    const { P, B, lab } = g, leap = o.believed.reduce((n, p, k, l) => (k ? n + Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) : 0), 0) / STEPS, goes = Math.max(0, Math.min(1, (3.6 - leap) / 1.8)), rows = B.w > 560 ? 1 : 2, n = STEPS / rows, rh = B.h / rows;
    for (let r = 0; r < rows; r++) {
      const from = r * n, to = from + n, part = o.road.slice(from, Math.min(STEPS, to + 1)), X = part.map(p => p[0]), Y = part.map(p => p[1]), x0 = Math.min(...X) - 6, x1 = Math.max(...X) + 6, y0 = Math.min(...Y), y1 = Math.max(...Y);
      const s = Math.min(B.w / (x1 - x0), (rh - 62) / (y1 - y0 + 2 * HALF)), at = p => [B.x + B.w / 2 + (p[0] - (x0 + x1) / 2) * s, B.y + rh * (r + 0.5) + 6 - (p[1] - (y0 + y1) / 2) * s];
      g.line(part.map(at), P.ink, 2 * HALF * s, null, 0.1);
      o.seen.slice(from, to).forEach(p => g.dot(...at(p), Math.min(1.5, s * 0.6), P.quiet, 0.4 * goes));
      const now = Math.floor(STEPS * 0.62);
      /* its way: a line, on the road and off it, or a dot for each place it leaps to */
      for (let k = from; goes > 0 && k < Math.min(STEPS, to) - 1;) { const off = o.off[k]; let e = k + 1; while (e < Math.min(STEPS, to) - 1 && o.off[e] === off) e++; g.line(o.believed.slice(k, e + 1).map(at), off ? P.hot : P.ink, 2.4, null, goes); k = e; }
      if (goes < 1) {
        for (let k = from; k < Math.min(STEPS, to); k++) g.dot(...at(o.believed[k]), Math.max(1.6, Math.min(2.6, s)), o.off[k] ? P.hot : P.ink, (1 - goes) * 0.75);
        for (let k = Math.max(from, now - LAST); k < Math.min(now, to - 1); k++) g.line([at(o.believed[k]), at(o.believed[k + 1])], P.accent, 1.8, null, (1 - goes) * (1 - (now - k) / (LAST + 1)));
      }
      /* where it is just now, and the piece of the world it still remembers */
      if (now >= from && now < to) {
        for (let k = Math.max(from, now - Math.ceil(i.memory * 3)); k < now; k++) g.line([at(o.road[k]), at(o.road[k + 1])], P.accent, HALF * s * 0.9, null, 0.75 * Math.exp((k - now) / i.memory));
        const [kx, ky] = at(o.believed[now]), top = Math.min(...part.map(p => at(p)[1])) - HALF * s - 34;
        if (ky - top > 48) g.line([[kx, ky - 14], [kx, top + 20]], P.accent, 1, null, 0.5);
        g.knob(kx, ky);
        lab(kx, top, say('labels.remembers'), 'c', true, P.accent);
      }
      if (r === rows - 1) { const low = part.map(at).reduce((a, p) => (p[1] > a[1] ? p : a)); lab(Math.max(low[0], B.x + 90), low[1] + HALF * s + 10, say('labels.road'), 'c'); }
    }
  }
};
