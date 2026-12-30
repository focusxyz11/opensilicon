/* Six machines, each built by the one before it, with its mistakes; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import line, { evenly, FIRST, LINE, MOST, PLAN } from '../engines/line.js';
import { clamp, mix, rnd, ss, INK, PALE, WHITE, WOOD, AMBER, BLUE, HOT, GLOW, slab, boxes } from './tools.js';

/* the line of the question's own picture (questions/build.js), and nobody mends it. The hand says how many times as many parts each machine is to give the next: from as many as it has itself
   to twice as many, by twentieths. */
const STEPS = 20, step = u => Math.round(clamp(u) * STEPS), more = k => 1 + k / STEPS;
const RUNS = [...Array(STEPS + 1)].map((_, k) => runEngine(line, evenly(more(k))));
/* a part is a little lighter or darker than the one it was cut out of, so that one knows it again in the next machine */
const TONE = [], r0 = rnd(5); PLAN.forEach((p, id) => { TONE.push(id ? clamp(TONE[p.up] + (r0() - 0.5) * (id < 2 * FIRST ? 0.6 : 0.25)) : 0.4); });

export default {
  works: { hand: u => ({ step: more(step(u)), last: RUNS[step(u)].values.grew }) },
  look: { field: ['#8ea6ba', '#b4c5d1'], zoom: 1, up: -4, tilt: 0.24, turn: -0.45, show: 0.6 },
  /* each is a block with as many pieces as it has parts, and as large a front as they need; what is wrong in it is red, and stands out. The more
     parts it was to have, the higher it stands, as in the question's own picture. One with too much wrong builds nothing, and turns pale: then the steps after it are empty */
  hand: h => {
    const g = h.group(), m = boxes(h, g, LINE * MOST, { rough: 0.65 }), steps = boxes(h, g, LINE), gap = 1.2, long = 43, rise = 3.9, tones = TONE.map(l => h.blend(INK, '#9a9fa8', l)), pale = TONE.map(l => h.blend('#c3c8cd', PALE, l)); let size = null, high = null;
    return (u, t, dt) => {
      const { made } = RUNS[step(u)], all = made.map(e => Math.sqrt(e.parts)), one = (long - gap * (LINE - 1)) / all.reduce((a, b) => a + b), to = all.map(a => a * one), up = made.map((_, i) => 0.4 + rise * i * Math.log(more(step(u)))), k = size && dt ? 1 - Math.exp(-dt / 0.12) : 1; size = to.map((a, i) => mix(size?.[i] ?? a, a, k)); high = up.map((a, i) => mix(high?.[i] ?? a, a, k));
      let c = 0, x = -long / 2;
      made.forEach((e, i) => {
        const s = size[i], y = high[i], deep = s * 0.55; steps.put(i, [x + s / 2, y / 2, 0], [s + gap, y, 8], null, '#8398aa');
        for (const [id, what] of e.how ?? []) { const p = PLAN[id], bad = what === 'wrong', out = bad ? 0.5 : 0; m.put(c++, [x + (p.x + p.w / 2) * s, y + (1 - p.y - p.h / 2) * s, out], [p.w * s - 0.14, p.h * s - 0.14, deep], null, bad ? HOT : (e.works ? tones : pale)[id]); }
        x += s + gap;
      });
      m.done(c); steps.done();
    };
  },
  /* the small one draws, and the large one is drawn with the same pieces */
  chip: h => { const g = h.group(), n = 13, s = 2.2, legs = (to, wide, y, size, each) => { const at = [...Array(each)].map((_, i) => (i - (each - 1) / 2) * wide / each), m = boxes(h, to, 4 * each, { rough: 0.35, metal: 0.4 }); let c = 0; for (const a of at) for (const e of [-1, 1]) { m.put(c++, [a, y, e * (wide / 2 + size)], [size, size * 0.6, size * 2.4], null, '#d9dde3'); m.put(c++, [e * (wide / 2 + size), y, a], [size * 2.4, size * 0.6, size], null, '#d9dde3'); } m.done(); };
    const b = boxes(h, g, n * n), r = rnd(3), col = [...Array(n * n)].map(() => (r() < 0.45 ? '#7d8694' : r() < 0.5 ? BLUE : WHITE)); slab(h, g, 0, 0.7, 0, 31, 1.4, 31, h.ink); legs(g, 31, 0.5, 0.8, 9);
    const head = h.group(g); slab(h, head, 0, 0, 0, 8, 2, 8, h.ink); legs(head, 8, 0, 0.5, 4); const m = boxes(h, head, 9); for (let i = 0; i < 9; i++) m.put(i, [(i % 3 - 1) * 2.3, 1.3, (Math.floor(i / 3) - 1) * 2.3], [1.9, 1, 1.9], null, col[i]); m.done(); const beam = slab(h, head, 0, -4.6, 0, 0.7, 7.4, 0.7, AMBER, { glow: GLOW });
    return u => { const k = Math.floor(14 + u * (n * n - 15)), at = (x, z) => [(x - 6) * s, 1.9, (z - 6) * s]; for (let i = 0; i < k; i++) b.put(i, at(i % n, Math.floor(i / n)), [s * 0.86, 1.4, s * 0.86], null, col[i]); b.done(k); const p = at(k % n, Math.floor(k / n)); head.position.set(p[0], 11, p[2]); }; },
  ai: h => { const g = h.group(), r = rnd(8), pages = [0, 1, 2].map(k => ({ x: -15 + k * 14.5, w: 9 + k * 2.4, H: 15 + k * 6.5, n: 7 + k * 4 })), all = []; pages.forEach((p, k) => { const m = slab(h, g, p.x, p.H / 2, -k * 1.5, p.w, p.H, 1, h.ink); m.rotation.y = 0.12; for (let i = 0; i < p.n; i++) all.push([k, i, p, (0.35 + r() * 0.5), r() * 0.25, r()]); }); const b = boxes(h, g, all.length); return u => { const now = 0.9 + u * 2.15; let c = 0; for (const [k, i, p, w, x, q] of all) { const f = ss(k + i / p.n * 0.9, k + i / p.n * 0.9 + 0.14, now + (k ? 0 : 1)); if (f <= 0) continue; const from = p.w * (x * 0.5 - 0.4), L = Math.min(w * p.w, p.w * 0.42 - from) * f; b.put(c++, [p.x + from + L / 2, p.H - 2 - i * (p.H - 3) / p.n, -k * 1.5 + 0.8], [L, 0.75, 0.5], null, i < (k ? pages[k - 1].n * 0.8 : 0) ? BLUE : q < 0.12 ? HOT : WHITE); } b.done(c); }; },
  /* von Neumann's guess: so many parts are needed, the blue height. If the first, white, has fewer, each builds a smaller one; if it has more, each builds a larger one */
  beyond: h => { const g = h.group(), n = 7, s = 2.2, most = 14, b = boxes(h, g, n * 4 * most), needs = 9; slab(h, g, 0, needs, 0, 45, 0.25, 9, BLUE, { see: 0.4 }); return u => { const k = mix(0.87, 1.17, u), col = h.blend(h.ink, AMBER, ss(0.99, 1.03, k)); let c = 0; for (let i = 0; i < n; i++) { const hi = needs * k ** (i + 1); for (let y = 0; y * s < hi - 0.05; y++) { const t = Math.min(s, hi - y * s); for (let e = 0; e < 4; e++) b.put(c++, [(i - (n - 1) / 2) * 6.1 + (e % 2 - 0.5) * s, y * s + t / 2, (e > 1 ? 0.5 : -0.5) * s], [s * 0.93, t * 0.95, s * 0.93], null, i ? col : WHITE); } } b.done(c); }; }
};
