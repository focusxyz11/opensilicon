/* A wave, and a border on one side of which it is called 0 and 1; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import signal, { erfc, noiseAt } from '../engines/signal.js';
import { DEEP, LONG, NUMBERS, rounded, default as few, waveAt } from '../engines/rounded.js';
import { word } from '../words/index.js';
import { mix, ss, rnd, S, C, INK, PALE, WHITE, BLUE, HOT, slab, orb, rods, boxes, balls, sign, hang } from './tools.js';

/* the hand moves the border along the wave. In the chip it is the height from which on a wire is read as a 1, from where a 0 lies to where a 1 lies and a little past them; its strength is that of the question's own
   picture. In AI it goes along forty-eight numbers, and those it has passed are rough */
const SWING = 0.64, line = u => 0.9 * (u - 0.5), misread = u => runEngine(signal, { swing: SWING, line: line(u) }).values.wrong, left = share => runEngine(few, { share }).values, FULL = left(0).bits;
const works = { hand: u => ({ heights: left(u).heights / 2 }), chip: u => ({ wrong: misread(u) / misread(0.5) }), ai: u => ({ less: FULL / left(u).bits, sum: left(u).sum }) };
/* twenty bits that a wire carries. So that few tell the truth about many, the shakes at their readings are not left to luck: the ten of the noughts, and the ten of the ones, are spread as noise is */
const SENT = [0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0], ORDER = [[4, 7, 1, 9, 5, 2, 8, 0, 6, 3], [6, 2, 8, 4, 0, 7, 3, 9, 1, 5]];
const SPREAD = Array.from({ length: 10 }, (_, k) => { let a = -4, b = 4; for (let n = 0; n < 40; n++) { const m = (a + b) / 2; if (0.5 * erfc(-m / Math.SQRT2) < (k + 0.5) / 10) a = m; else b = m; } return a; });
const seen = [0, 0], LEVEL = SENT.map(bit => (bit - 0.5) * SWING + SPREAD[ORDER[bit][seen[bit]++]] * noiseAt(1));

export default {
  works,
  look: { field: ['#9cc3da', '#c3dbe7'], zoom: 1, up: -4, tilt: 0.3, turn: 0.12, show: 0.36 },
  /* the wave goes on by itself, called so or not; how a column becomes what it is called takes it a moment */
  hand: h => {
    const g = h.group(), m = h.many(h.box, h.mat(WHITE, { rough: 0.6 }), LONG * DEEP, g), s = 1.4, high = 27, glass = slab(h, g, 0, high / 2, 0, 0.35, high, DEEP * s + 2, BLUE, { see: 0.34 }), edge = slab(h, g, 0, high, 0, 0.6, 0.6, DEEP * s + 2, BLUE); let now = null, how = null, stands = 0; g.scale.setScalar(0.9);
    /* what a stretch of the front row is called stands on it, and never on one that is too narrow for it */
    const names = [0, 1].map(v => Array.from({ length: 5 }, () => sign(h, g, word(`cards.digital.${v ? 'one' : 'nought'}`), [0, 0, 0], v ? 4.4 : 3.8, v ? WHITE : INK))), front = (DEEP / 2) * s + 0.4;
    return (u, t, dt) => {
      const wave = waveAt(t), rough = DEEP * Math.round(LONG * u), to = rounded(wave, rough, 2), k = now && dt ? 1 - Math.exp(-dt / 0.09) : 1;
      stands = now ? mix(stands, rough / DEEP, k) : rough / DEEP; glass.position.x = edge.position.x = (stands - LONG / 2) * s;
      now = to.map((v, i) => (now ? mix(now[i], v, k) : v)); how = to.map((_, i) => mix(how ? how[i] : 0, Number(i < rough), how ? k : 1));
      wave.forEach((w, n) => { const i = Math.floor(n / DEEP), j = n % DEEP, H = 2 + now[n] * 18, z = mix(1, 0.86, how[n]) * s; m.put(n, [(i - (LONG - 1) / 2) * s, H / 2, (j - (DEEP - 1) / 2) * s], [z, H, z], null, h.blend(h.blend('#9fc4dd', '#5d93c4', w), to[n] > 0.5 ? INK : '#efeadf', how[n])); }); m.done();
      const used = [0, 0]; for (let i = 0; i < rough / DEEP;) { const v = to[i * DEEP + DEEP - 1]; let e = i; while (e < rough / DEEP && to[e * DEEP + DEEP - 1] === v) e++; if (e - i > 3 && used[v] < 5) hang(names[v][used[v]++], [((i + e) / 2 - LONG / 2) * s, v ? 15 : 4.3, front]); i = e; } names.forEach((all, v) => all.slice(used[v]).forEach(x => hang(x, [0, 0, 0], 0)));
    };
  },
  chip: h => {
    const g = h.group(), n = SENT.length, FINE = 6, s = 2, at = v => 17 + v * 25, wire = rods(h, g, (n - 1) * FINE, '#5d93c4', { rough: 0.5 }), b = balls(h, g, n), glass = slab(h, g, 0, 17, 0, 42, 0.35, 10, BLUE, { see: 0.3 });
    const path = []; for (let k = 0; k <= (n - 1) * FINE; k++) { const i = Math.min(n - 2, Math.floor(k / FINE)), f = k / FINE - i; path.push([(k / FINE - (n - 1) / 2) * s, at(mix(LEVEL[i], LEVEL[i + 1], ss(0.1, 0.9, f))), 0]); }
    for (let k = 1; k < path.length; k++) wire.rod(k - 1, path[k - 1], path[k], 0.42); wire.done(); for (const x of [-20.6, 20.6]) slab(h, g, x, 15, 0, 0.9, 30, 0.9, h.ink);
    return u => { glass.position.y = at(line(u)); LEVEL.forEach((v, i) => { const read = Number(v > line(u)); b.put(i, path[i * FINE], [2, 2, 2], null, read !== SENT[i] ? HOT : read ? h.ink : WHITE); }); b.done(); };
  },
  /* a balance with the same numbers in both pans, each a post as high as it is large. At the right one after another, from the front on, is made none, a half or a whole; the beam leans to the heavier side, as far as the two sums differ */
  ai: h => {
    const g = h.group(), n = NUMBERS.length, ROW = 8, s = 1.95, ARM = 11.6, TOP = 33, LOW = 7.4, HIGH = 9.5, LEAN = 1.2, wide = ROW * s + 1.2, deep = n / ROW * s + 1.2, b = boxes(h, g, 2 * n), iron = h.mat(h.ink, { rough: 0.5 }), cords = rods(h, g, 8, h.ink); g.rotation.y = 0.3; g.position.x = -1.6;
    slab(h, g, 0, 0.5, 0, 9, 1, 8, h.ink); const post = h.mesh(h.cyl, iron, g); post.position.set(0, TOP / 2, 0); post.scale.set(1.1, TOP, 1.1); const knob = orb(h, g, 0, TOP, 0, 1.2, BLUE), beam = slab(h, g, 0, TOP, 0, 2 * ARM + 1, 0.9, 1, h.ink), pans = [-1, 1].map(() => slab(h, g, 0, 0, 0, wide, 0.7, deep, PALE)), says = ['exact', 'rough'].map(k => sign(h, g, word(`cards.digital.${k}`), [0, 0, 0], 2.2, h.ink)); let now = null, lean = null;
    return (u, t, dt) => {
      const rough = Math.round(n * u), to = rounded(NUMBERS, rough, 3), k = now && dt ? 1 - Math.exp(-dt / 0.09) : 1; now = to.map((v, i) => (now ? mix(now[i], v, k) : v));
      const more = LEAN * (left(u).sum - 1); lean = lean === null ? more : mix(lean, more, dt ? 1 - Math.exp(-dt / 0.2) : 1); beam.rotation.z = -lean;
      [-1, 1].forEach((side, p) => {
        const x = side * ARM * C(lean), end = TOP - side * ARM * S(lean), y = LOW + end - TOP; pans[p].position.set(x, y, 0); hang(says[p], [x, y - 2.9 - (p ? 0.6 : 0), deep / 2], p ? Number(rough > 0) : 1);
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, c], i) => cords.rod(p * 4 + i, [x, end, 0], [x + a * wide * 0.47, y, c * deep * 0.47], 0.16));
        NUMBERS.forEach((v, i) => { const is = side < 0 ? v : now[i], called = side > 0 && i < rough, H = Math.max(0.12, is * HIGH); b.put(p * n + i, [x + (i % ROW - (ROW - 1) / 2) * s, y + 0.35 + H / 2, ((n / ROW - 1) / 2 - Math.floor(i / ROW)) * s], [s * 0.82, H, s * 0.82], null, called ? (to[i] === 1 ? h.ink : WHITE) : h.blend('#a9cbe1', '#4f86ba', v)); });
      });
      cords.done(); b.done();
    };
  },
  /* they stand by height, each hardly taller than the next. Whom the line lets through goes on behind it */
  beyond: h => {
    const g = h.group(), n = 10, body = h.many(h.cyl, h.mat(WHITE, { rough: 0.6 }), n, g), b = balls(h, g, 2 * n, { rough: 0.6 }), r = rnd(12), H = [...Array(n)].map((_, i) => 9.4 + i * 0.8 + r() * 0.6), bar = slab(h, g, 0, 12, 0, 41, 0.9, 1, HOT); for (const x of [-20, 20]) slab(h, g, x, 12.5, 0, 1.1, 25, 1.4, h.ink);
    return u => { const y = mix(13, 24, u); bar.position.y = y; H.forEach((k, i) => { const x = (i - 4.5) * 3.6 - 0.8, top = k + 4.6, col = top > y ? h.ink : WHITE, z = 3 - 6 * ss(0, 0.35, top - y); body.put(i, [x, k / 2, z], [3, k, 3], null, col); b.put(i, [x, k, z], [3, 3, 3], null, col); b.put(n + i, [x, k + 2.9, z], [3.4, 3.4, 3.4], null, col); }); body.done(); b.done(); };
  }
};
