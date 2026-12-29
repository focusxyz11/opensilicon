/* A hand that closes by itself. Five fingers hang over a stone, each of three links on three joints, and one string runs through all fifteen joints. Whoever pulls it, pulls every joint as much. A spring
   in each holds against that, so all of them bend alike; and a joint stops where it meets the stone, while those further out go on. So every finger comes to lie as the stone wants it, and nothing in the
   hand knows its shape. From then on what is pulled more goes into pressing.

   Worked out: a joint that nothing stops bends by as much as is pulled. One that was stopped presses the more, the further the pull goes past that; first the outermost, and what it presses is
   taken off the ones before it, for it bends them back. A link that touches carries the stone by its slope and by how much it would hold before it slips. That the five pull each other in so that the stone
   stays in the middle is taken for granted. The stone, the springs, its weight and how soon it slips are ours. After hands with one motor and many joints. All lengths are in sizes of the stone. */

export const FINGERS = 5, LINKS = 3, LONG = 0.92, THICK = 0.17, MOST = 3, KNUCKLE = [0.72, 1.36], OPEN = -0.92, SLIPS = 0.5, WEIGHT = 6;   // KNUCKLE: how far out and how high over the middle of the stone; OPEN: how a finger hangs before it is pulled, outward; WEIGHT: in pulls that bend a joint by one, over the size of the stone
/* how far the stone goes from its middle, in a direction */
export const stoneAt = (x, y, z) => 1 + 0.13 * Math.sin(x * 2.1 + 1) + 0.1 * Math.sin(y * 3.1 + z * 2) + 0.07 * Math.sin(z * 4 + 2), WIDE = 1.12, HIGH = 0.9;
export const turnOf = k => k / FINGERS * 2 * Math.PI + 0.3;
/* how far a point in the plane of a finger is out of the stone, along the way from its middle; r: out from the middle, y: up */
const outOf = (a, r, y) => { const v = [r * Math.cos(a) / WIDE, y / HIGH, r * Math.sin(a)], l = Math.hypot(...v) || 1e-9; return (1 - stoneAt(...v.map(c => c / l)) / l) * Math.hypot(r, y); };
/* where the joints of a finger are, and its tip, by how far each is bent */
export function pointsOf(bent) { let [r, y] = KNUCKLE, a = OPEN; return [[r, y], ...bent.map(b => { a += b; return [r -= Math.sin(a) * LONG, y -= Math.cos(a) * LONG]; })]; }
const ALONG = Array.from({ length: 12 }, (_, i) => (i + 1) / 12), STEP = 0.004;
/* the nearest that a link comes to the stone: { gap, at: how far along it } */
const nearest = (a, [p, q]) => ALONG.map(t => ({ t, gap: outOf(a, p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t) - THICK })).reduce((m, x) => (x.gap < m.gap ? x : m));
/* where each joint of a finger is stopped, by which link, and how far along that: found once, by pulling slowly */
const STOPS = Array.from({ length: FINGERS }, (_, k) => {
  const bent = Array(LINKS).fill(0), stop = Array(LINKS).fill(null);
  for (let s = STEP; s <= MOST; s += STEP) for (let j = LINKS - 1; j >= 0; j--) {
    if (stop[j]) continue; bent[j] = s; const P = pointsOf(bent);
    for (let l = j; l < LINKS; l++) { const { gap, t } = nearest(turnOf(k), [P[l], P[l + 1]]); if (gap < 0) { bent[j] = s - STEP; stop[j] = { bent: bent[j], link: l, t }; break; } }
  }
  return stop;
});

export default {
  id: 'pull',
  about: 'How much a hand carries whose one string bends fifteen joints alike, each until it meets the stone',
  source: 'worked out: springs and one string, equal at every joint, against a fixed stone; the idea after hands with one motor for many joints',
  inputs: { pull: { unit: 'how far a joint would bend that nothing stops', range: [0, MOST], default: 2.5 } },
  outputs: { carries: { unit: "times the stone's weight", kind: 'modeled' }, touch: { unit: 'links that touch', kind: 'modeled' } },
  run({ pull }) {
    let up = 0, touch = 0;
    const fingers = STOPS.map((stops, k) => {
      const bent = stops.map(s => (s ? Math.min(pull, s.bent) : pull)), P = pointsOf(bent), a = turnOf(k), press = Array(LINKS).fill(0), at = stops.map((s, l) => { const c = stops.filter(s => s && s.link === l && s.bent < pull).at(-1); return c ? [0, 1].map(n => P[l][n] + (P[l + 1][n] - P[l][n]) * c.t) : null; });
      for (let j = LINKS - 1; j >= 0; j--) {
        const s = stops[j]; if (!s || s.bent >= pull) continue;
        const arm = l => { const [r, y] = [0, 1].map(n => (P[l + 1][n] - P[l][n]) / LONG), d = [at[l][0] - P[j][0], at[l][1] - P[j][1]]; return d[0] * r + d[1] * y; };   // a link presses straight across itself
        const left = pull - s.bent - press.reduce((sum, f, l) => sum + (f ? f * arm(l) : 0), 0); if (left > 0 && arm(s.link) > 0.05) press[s.link] += left / arm(s.link);
      }
      press.forEach((f, l) => { if (!at[l]) return; touch++; const across = (P[l + 1][0] - P[l][0]) / LONG, along = Math.abs(P[l + 1][1] - P[l][1]) / LONG; up += f * (-across + SLIPS * along); });   // the way a link presses is across it, inward: so much of that is upward
      return { bent, points: P, a, press, at };
    });
    return { values: { carries: Math.max(0, up) / WEIGHT, touch }, verdict: up >= WEIGHT ? 'It rises.' : 'It stays where it is.', tradeoffs: ['One string is simple, and no finger can be moved by itself.'], fingers };
  }
};
