/* Birds that watch the ones beside them, really flown; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import flock, { BIRDS, SEES, STEPS } from '../engines/flock.js';
import loop, { HEARS } from '../engines/loop.js';
import marks, { DIGITS, HARD, SUMS } from '../engines/marks.js';
import { word } from '../words/index.js';
import { clamp, mix, ss, rnd, S, C, INK, PALE, WHITE, AMBER, BLUE, slab, orb, boxes, balls, rods, sign, hang } from './tools.js';

/* the hand: how many neighbours a bird watches; how strongly two gates hear each other; and how often a growing mind gets a digit right */
const sees = u => Math.round(SEES * u ** 1.3), fly = u => runEngine(flock, { sees: sees(u) }), hold = u => runEngine(loop, { hears: HEARS * u }).values, right = u => mix(0.45, 0.97, u), test = u => runEngine(marks, { right: right(u) }).values;
const FIRST = { speed: fly(0).values.speed, left: hold(0).left, ...test(0) };
const works = { hand: u => ({ speed: fly(u).values.speed / FIRST.speed }), chip: u => ({ left: hold(u).left / FIRST.left }), ai: u => { const { digits, sums } = test(u); return { digits: digits / FIRST.digits, sums: sums / FIRST.sums }; } };
const near = d => d - Math.round(d);

/* one bird, seen from the side it flies to: a body, two wings and a tail */
const bird = T => { const p = { nose: [0, 0, 0.9], tail: [0, 0.05, -0.9], top: [0, 0.22, 0.1], foot: [0, -0.18, 0.2], left: [-1.35, 0.4, -0.45], right: [1.35, 0.4, -0.45], front: [0, 0.08, 0.5], back: [0, 0.06, -0.15], fan: [0.28, 0.05, -1.05], fin: [-0.28, 0.05, -1.05] }, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([['front', 'left', 'back'], ['front', 'back', 'right'], ['nose', 'top', 'tail'], ['nose', 'tail', 'foot'], ['back', 'fin', 'fan']].flatMap(f => f.flatMap(k => p[k])), 3)); g.computeVertexNormals(); return g; };

export default {
  works,
  look: { tall: 56, field: ['#b9d0dc', '#dfe9ec'], zoom: 1.02, tilt: 0.1, turn: 0.3, show: 0.5 },
  /* each bird is where the engine has it and goes where it goes; the more it goes astray from all the others together, the warmer its colour. Near the end of the air it grows small, for there it goes over to the other side */
  hand: h => {
    const g = h.group(), wide = 33, m = h.many(bird(h.T), h.mat(INK, { rough: 0.7, two: true }), BIRDS, g); let now = null; g.position.y = 21;
    return (u, t, dt) => {
      const { track } = fly(u), f = t * 7 % (STEPS - 1), a = track[Math.floor(f)], b = track[Math.floor(f) + 1], part = f % 1, k = dt ? 1 - Math.exp(-dt / 0.15) : 1; now ??= { at: a.at.slice(), way: a.way.slice() };
      for (let i = 0; i < 3 * BIRDS; i++) { now.at[i] = (now.at[i] + k * near(a.at[i] + part * near(b.at[i] - a.at[i]) - now.at[i]) + 1) % 1; now.way[i] += k * (mix(a.way[i], b.way[i], part) - now.way[i]); }
      const all = [0, 1, 2].map(c => { let s = 0; for (let i = c; i < 3 * BIRDS; i += 3) s += now.way[i]; return s; }), l = Math.hypot(...all) || 1;
      for (let i = 0; i < BIRDS; i++) { const p = [0, 1, 2].map(c => now.at[3 * i + c]), w = [0, 1, 2].map(c => now.way[3 * i + c]), v = Math.hypot(...w) || 1, to = p.map(x => (x - 0.5) * wide), with_ = w.reduce((s, x, c) => s + x * all[c], 0) / v / l; m.aim(i, to, to.map((x, c) => x + w[c]), 1.45 * ss(0, 0.07, Math.min(...p.map(x => Math.min(x, 1 - x)))), h.blend('#dd7a34', INK, ss(-0.2, 0.85, with_))); } m.done();
    };
  },
  /* two gates that hold each other down, a while after a push: how high each stands is its level. Above the sheet of glass a level is
     a 1 and below it a 0; the nearer both come to the glass, the less it says which is which. The rods between them are as thick as they hear each other well */
  chip: h => {
    const g = h.group(), tall = 24, x = 10, b = boxes(h, g, 2), r = rods(h, g, 42, WHITE), W = k => word(`cards.emergence.${k}`), says = [sign(h, g, W('nought'), [0, 0, 0], 6, INK), sign(h, g, W('one'), [0, 0, 0], 6)], lost = [-1, 1].map(() => sign(h, g, W('neither'), [0, 0, 0], 6, INK));
    for (const s of [-1, 1]) { slab(h, g, s * x, 2, 0, 11, 4, 11, INK); hang(sign(h, g, W('gate'), [0, 0, 0], 2.8), [s * x, 2, 5.6]); } slab(h, g, 0, 4 + tall / 2, 0, 2 * x + 13, 0.35, 12, WHITE, { see: 0.5 });
    return u => { const { high, low } = hold(u), w = 0.15 + 1.1 * u; [low, high].forEach((v, i) => b.put(i, [(i ? 1 : -1) * x, 4 + v * tall / 2, 0], [8, Math.max(0.05, v * tall), 8], null, h.blend('#a8c1f2', BLUE, ss(0.5, 1, v)))); b.done();
      const sure = ss(0.15, 0.5, high - low); [low, high].forEach((v, i) => { const X = (i ? 1 : -1) * x, y = i ? 4 + v * tall - 4.5 : 4 + v * tall + 4; hang(says[i], [X, y, 4.2], sure); hang(lost[i], [X, 4 + v * tall + 5, 0], 1 - sure); }); let c = 0; for (const s of [-1, 1]) { const at = k => { const a = k / 20 * Math.PI; return [-s * 5 * C(a), 2, s * (1.5 + 5.5 * S(a))]; }; for (let k = 0; k < 20; k++) r.rod(c++, at(k), at(k + 1), w); } r.done(c); };
  },
  /* a test, marked: a sum is a row of five digits. A digit that is right is white; where all five are right the whole row is gold and stands out */
  ai: h => {
    const g = h.group(), across = 5, down = SUMS / across, b = boxes(h, g, SUMS * DIGITS, { rough: 0.5 }), wide = 1.4, step = 8.1; slab(h, g, 0, 0, -0.9, 42, 35, 1, '#59616c'); g.position.set(0, 18.5, 0); g.rotation.x = -0.25;
    return u => { const p = right(u); let c = 0; HARD.forEach((sum, i) => { const all = sum.every(q => q <= p), x = (i % across - (across - 1) / 2) * step, y = ((down - 1) / 2 - Math.floor(i / across)) * 2.1; sum.forEach((q, d) => b.put(c++, [x + (d - (DIGITS - 1) / 2) * wide, y, all ? 0.5 : 0], [1.2, 1.6, all ? 1.8 : 0.8], null, all ? AMBER : q <= p ? WHITE : INK)); }); b.done(); };
  },
  /* two ways to the food, one twice as long. Drawn: how many ants take the short one. The trail is the stronger the more of them go there */
  beyond: h => {
    const g = h.group(), n = 110, r = rnd(19), a = h.many(h.ball, h.mat(h.ink, { rough: 0.6 }), n * 2, g), end = 13, back = -8, P = [...Array(n)].map((_, i) => [r(), (i + 0.5) / n, r() - 0.5]).map((p, i, all) => [p[0], all[(i * 37) % n][1], p[2]]);
    const bow = [...Array(121)].map((_, k) => { const v = k / 120 * Math.PI; return [-end * C(v), back + 20 * S(v)]; }), runs = bow.map(((s) => (p, k) => (s += k ? Math.hypot(p[0] - bow[k - 1][0], p[1] - bow[k - 1][1]) : 0))(0)), long = v => { const to = clamp(v) * runs.at(-1), k = Math.max(1, runs.findIndex(s => s >= to)), f = (to - runs[k - 1]) / (runs[k] - runs[k - 1]); return [0, 1].map(c => mix(bow[k - 1][c], bow[k][c], f)); }, short = v => [mix(-end, end, v), back + 0.8 * S(v * 9)];
    const trail = boxes(h, g, 78), hill = h.mesh(new h.T.ConeGeometry(5, 6, 40), h.mat('#b98a5e'), g); hill.position.set(-17, 3, back); orb(h, g, 16.5, 3, back, 3, '#d8463a', { rough: 0.35 }); slab(h, g, 0, -0.5, 1, 46, 1, 30, '#a9b79f'); g.rotation.x = 0.42; g.position.set(0, 9, 0); g.scale.setScalar(0.92);
    return (u, t) => {
      const share = mix(0.5, 0.92, ss(0.1, 0.9, u)); let c = 0; for (const [way, m, s] of [[short, 26, share], [long, 52, 1 - share]]) for (let k = 0; k < m; k++) { const p = way(k / m), q = way((k + 1) / m); trail.put(c++, [(p[0] + q[0]) / 2, 0.15, (p[1] + q[1]) / 2], [Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.5, 0.3, 3.4], [0, -Math.atan2(q[1] - p[1], q[0] - p[0]), 0], h.blend(PALE, AMBER, ss(0.1, 1, s))); } trail.done();
      P.forEach(([o, q, side], i) => { const home = i % 2, f = ss(share - 0.004, share + 0.004, q), v = (o + t * 0.035 * mix(1, 0.5, f)) % 1, x = home ? 1 - v : v, at = x => { const s = short(x), l = long(x); return [mix(s[0], l[0], f), mix(s[1], l[1], f) + side * 2.2]; }, [px, pz] = at(x), [qx, qz] = at(clamp(x + (home ? -0.02 : 0.02))), d = Math.hypot(qx - px, qz - pz) || 1, turn = -Math.atan2(qz - pz, qx - px); a.put(2 * i, [px, 0.9, pz], [1.7, 1, 1], [0, turn, 0]); a.put(2 * i + 1, [px + (qx - px) / d * 1.1, 0.9, pz + (qz - pz) / d * 1.1], [0.95, 0.85, 0.85]); }); a.done();
    };
  }
};
