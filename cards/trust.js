/* A dark block of which one corner has been tried; it grows as more of it is; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import exhaust, { MACHINES } from '../engines/exhaust.js';
import { TAU, clamp, mix, ss, rnd, S, C, INK, WHITE, AMBER, GLOW, slab, boxes } from './tools.js';

/* a day of trying, by so many machines, at every pair of numbers an adder of so many bits could be given: the picture's own engine (questions/trust.js). The hand goes on by whole bits: with
   each the adder is one wider, so there is four times as much to try, and more machines try it, up to as many as the engine goes: not quite four times as many each time, so ever less of it is lit. In the chip
   the adder stays as it is, and only the machines grow */
const FROM = 25, STEPS = 11, WIDE = 35, FEW = MACHINES / 100, step = u => Math.round(clamp(u) * STEPS);
const day = (bits, machines) => { const { cases, day: share } = runEngine(exhaust, { bits, machines }).values; return { share, tried: cases * share, dark: cases * (1 - share) }; };
const HAND = [...Array(STEPS + 1)].map((_, k) => day(FROM + k, Math.round(MACHINES ** (k / STEPS)))), chip = u => day(WIDE, Math.round(mix(FEW, MACHINES, u))), FIRST = chip(0);

const mixed = (a, b, f) => a.map((x, k) => mix(x, b[k], f));

export default {
  works: { hand: u => { const now = HAND[step(u)]; return { tries: now.tried / HAND[0].tried, all: (now.tried + now.dark) / (HAND[0].tried + HAND[0].dark) }; }, chip: u => ({ tries: chip(u).tried / FIRST.tried }) },
  look: { field: ['#15181e', '#252a33'], dark: true, night: true, zoom: 1, up: -2.5, tilt: 0.34, turn: 0.62, key: 1.7, rim: ['#ffb44a', 3.2], show: 0.5 },
  /* each piece of the block, seen or within it, stands for as much of all there is: as many are lit, from the corner on, as the day's share says. From one step to the next it goes gently */
  hand: h => {
    const g = h.group(), n = 9, cells = [], r = rnd(14); let now = null;
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) cells.push([x, y, z, Math.hypot(n - 1 - x, n - 1 - y, n - 1 - z) + r() * 0.5]);
    cells.sort((a, b) => a[3] - b[3]); const all = cells.length, dark = h.many(h.box, h.mat(INK, { rough: 0.45, metal: 0.15 }), all, g), lit = h.many(h.box, h.mat(AMBER, { glow: AMBER, rough: 0.6 }), all, g);
    return (u, t, dt) => { const to = step(u); now = now === null || Math.abs(to - now) < 0.004 ? to : now + (to - now) * (1 - Math.exp(-dt / 0.16)); const k = Math.min(STEPS - 1, Math.floor(now)), many = Math.round(all * HAND[k].share * (HAND[k + 1].share / HAND[k].share) ** (now - k)), s = mix(22, 32, now / STEPS) / n; let a = 0, b = 0;
      cells.forEach(([x, y, z], i) => { const p = [(x - 4) * s, (y + 0.5) * s, (z - 4) * s], w = s * 0.93; if (i < many) lit.put(a++, p, [w, w, w]); else dark.put(b++, p, [w, w, w]); });
      lit.done(a); dark.done(b); };
  },
  /* the probe goes along one row and back along the next; the cell under it is lit as far as it has come */
  chip: h => { const g = h.group(), n = 22, s = 1.72, w = s * 0.86, mid = (n - 1) / 2, b = boxes(h, g, n * n), a = h.many(h.box, h.mat(AMBER, { glow: GLOW }), n * n, g), pin = h.mesh(new h.T.ConeGeometry(1.5, 16, 24).rotateX(Math.PI), h.mat('#c9ced8', { rough: 0.3, metal: 0.7 }), g), row = i => Math.floor(i / n), way = i => (row(i) % 2 ? -1 : 1), at = i => [(way(i) > 0 ? i % n : n - 1 - i % n) - mid, row(i) - mid].map(v => v * s); g.scale.setScalar(0.85); g.position.set(-3.3, 0, -7.3); return (u, t) => { const lit = n * n * chip(u).share, k = Math.floor(lit), part = lit - k; let c = 0, d = 0; for (let i = 0; i < n * n; i++) { const [x, z] = at(i), f = i < k ? 1 : i === k ? part : 0; if (f < 1) b.put(d++, [x, 1, z], [w, 2, w], null, h.ink); if (f > 0.02) a.put(c++, [x - way(i) * (w * (1 - f) / 2 + 0.02), 1.3, z], [w * f, 2.2, w * 1.03]); } a.done(c); b.done(d); const [x, z] = at(k); pin.position.set(x + way(k) * w * (part - 0.5), 10.6 + 0.4 * S(t * 5), z); }; },
  /* each checker is smaller than what it looks at, and comes as a whole. All their fronts are in one plane, so that no block hides where another looks */
  ai: h => {
    const g = h.group(), n = 5, FACE = 3, glow = { glow: GLOW, rough: 0.5 }, b = boxes(h, g, n, { rough: 0.45 }), [e, w] = [h.ball, h.cyl].map(m => h.many(m, h.mat(AMBER, glow), n, g)), L = [...Array(n)].map((_, i) => { let x = -14; for (let k = 0; k < i; k++) x += 7 * 0.74 ** k * 1.74 + 2.6; const s = 14 * 0.74 ** i; return { x, s, y: i % 2 ? 9 : 0, eye: [x - s * 0.16, (i % 2 ? 9 : 0) + s * 0.62, FACE + 0.6] }; }); let now = null; g.scale.setScalar(0.82); g.position.set(-4.6, 0, 0);
    return (u, t, dt) => {
      const to = Math.round(clamp(u) * (n - 1)); now = now === null || !dt ? to : now + Math.sign(to - now) * Math.min(Math.abs(to - now), dt * Math.max(2.4, 5 * Math.abs(to - now))); let c = 0;
      L.forEach(({ x, s, y, eye }, i) => { const f = i ? ss(i - 1, i - 0.5, now) : 1, look = ss(i - 0.5, i, now); if (f < 0.02) return; const a = s * f, was = L[i - 1]; b.put(i, [x, y + a / 2, FACE - a / 2], [a, a, a], null, h.ink); c = i + 1; if (!i) return; e.put(i - 1, [x + (eye[0] - x) * f, y + s * 0.62 * f, FACE + 0.6 * f], Array(3).fill(s * 0.34 * f)); w.rod(i - 1, eye, mixed(eye, [was.x + was.s * 0.2, was.y + was.s * 0.42, FACE + 0.35], look), 0.5 * Math.min(f, look * 4 + 0.02)); });
      b.done(c); e.done(c - 1); w.done(c - 1);
    };
  },
  /* an airliner whose skin is cut open along the side that is seen: inside, part lies by part. From the nose on they are lit, one after another, and even at the end of the hand most of them are dark */
  beyond: h => {
    const T = h.T, a = h.group(), skin = h.mat('#c6ccd6', { rough: 0.42, metal: 0.1, two: true }), rimmed = h.mat('#eef0f3', { rough: 0.5 }), night = h.mat('#1b2230', { rough: 0.3 }), blue = h.mat('#5b7fd0', { rough: 0.5 });
    const R = 4.5, [TAIL, BACK, FRONT, NOSE] = [-19, -9.5, 13.4, 21], [LOW, HIGH] = [-0.32, 1.8], half = (HIGH - LOW) / 2, m = (HIGH + LOW) / 2, away = x => clamp((BACK - x) / (BACK - TAIL)), rad = x => (x > FRONT ? R * Math.sqrt(1 - Math.min(1, (x - FRONT) / (NOSE - FRONT)) ** 2.2) : R * (1 - 0.86 * away(x) ** 1.7)), lift = x => 2.5 * away(x) ** 1.7 - 0.5 * clamp((x - FRONT) / (NOSE - FRONT)) ** 2;
    /* a piece of the skin: from x to x, and round the hull from angle to angle, 0 where it faces the front, a quarter turn where it is highest */
    const hull = (x0, x1, a0, a1, mat = skin, out = 0) => { const n = 28, k = 48, at = [], tie = []; for (let i = 0; i <= n; i++) { const x = mix(x0, x1, x1 > FRONT ? S(i / n * TAU / 4) : i / n); for (let j = 0; j <= k; j++) { const q = mix(a0, a1, j / k), r = rad(x) + out; at.push(x, lift(x) + S(q) * r, C(q) * r); if (i && j) { const e = i * (k + 1) + j, d = e - k - 1; tie.push(d - 1, e - 1, d, e - 1, e, d); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setIndex(tie); g.computeVertexNormals(); return h.mesh(g, mat, a); };
    hull(TAIL, BACK, -TAU / 4, TAU * 3 / 4); hull(BACK, FRONT, HIGH, TAU + LOW); hull(FRONT, NOSE, -TAU / 4, TAU * 3 / 4); for (const [q0, q1] of [[0.62, 1.05], [1.12, 1.54], [1.6, 2.02], [2.09, 2.52]]) hull(16.6, 18, q0, q1, night, 0.05);
    for (const q of [LOW, HIGH]) { const e = h.mesh(new T.CylinderGeometry(0.2, 0.2, FRONT - BACK, 10).rotateZ(TAU / 4), rimmed, a); e.position.set((FRONT + BACK) / 2, S(q) * R, C(q) * R); }
    for (const x of [BACK, FRONT]) { h.mesh(new T.TorusGeometry(R, 0.2, 10, 40, HIGH - LOW).rotateZ(LOW).rotateY(-TAU / 4), rimmed, a).position.x = x; h.mesh(new T.CylinderGeometry(R - 0.05, R - 0.05, 0.1, 40).rotateZ(TAU / 4), night, a).position.x = x; }
    /* wings, tail, engines, and the few windows that are left */
    const flat = (pts, t, mat) => { const s = new T.Shape(); pts.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); return h.mesh(new T.ExtrudeGeometry(s, { depth: t, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2 }), mat, a); };
    for (const z of [-1, 1]) { const w = flat([[6, 0], [-2.6, 0], [-9.6, z * 20], [-7.2, z * 20]], 0.5, skin); w.rotation.x = TAU / 4 - z * 0.07; w.position.y = -2.5; const t = flat([[-12.6, 0], [-16.8, 0], [-19, z * 7.6], [-17.2, z * 7.6]], 0.3, skin); t.rotation.x = TAU / 4; t.position.y = 2.3;
      const e = h.group(a); e.position.set(1.6, -4.1, z * 9); h.mesh(new T.CylinderGeometry(1.75, 1.3, 5.6, 28).rotateZ(-TAU / 4), skin, e); h.mesh(new T.CylinderGeometry(1.45, 1.45, 0.1, 28).rotateZ(TAU / 4), night, e).position.x = 2.8; }
    flat([[-10, 3], [-16.8, 3.6], [-20, 12.6], [-17, 12.6]], 0.45, blue).position.z = -0.22;
    /* the parts lie in rows along the hull, a few alike side by side, then a few of another kind: boxes, drums that lie, and round ones that look out. As a whole they are as round as the skin was */
    const q = rnd(29), P = [], LONG = FRONT - BACK - 0.5, ROWS = [0.8, 1.45, 0.8, 0.95, 1.6, 0.8, 1.15], KINDS = [[0, 0.7], [0, 1.3], [1, 1.9], [2, 1], [0, 2.1], [1, 2.9]]; let s = -ROWS.reduce((a, b) => a + b) / 2;
    for (const d of ROWS) { s += d / 2; for (let x = 0; x < LONG - 0.3;) { const [kind, one] = KINDS[Math.floor(q() * 6)], w = kind === 2 ? d : one, tone = q(), high = q() * 0.5; for (let k = Math.ceil((2 + q() * 3) * 1.4 / w); k > 0 && x < LONG - 0.3; k--) { const wide = LONG - x - w < 0.4 ? LONG - x : w; P.push({ kind, x: FRONT - 0.25 - x - wide / 2, s, w: wide - 0.13, d: d - 0.13, top: Math.sqrt(R * R - (Math.abs(s) + d / 2) ** 2) - 0.25 - high, tone: tone + q() * 0.15, when: x + q() * 4 }); x += wide; } } s += d / 2; }
    P.sort((a, b) => a.when - b.when); const inside = h.group(a), deep = R * C(half) - 1.4, glow = () => h.mat(WHITE, { rough: 0.45, metal: 0.1, glow: GLOW, own: true }), parts = [h.box, new T.CylinderGeometry(0.5, 0.5, 1, 18).rotateZ(TAU / 4), new T.CylinderGeometry(0.5, 0.5, 1, 22).rotateX(TAU / 4)].map(g => h.many(g, glow(), P.length, inside)); inside.rotation.x = -m; slab(h, inside, (FRONT + BACK) / 2, 0, deep - 0.4, FRONT - BACK, 2 * R * S(half) - 0.2, 0.8, '#14181f');
    a.position.set(-0.9, 18.6, 0); a.scale.setScalar(0.97); a.rotation.set(0.42, 0.2, 0.09, 'YXZ');
    return u => { const lit = mix(1, P.length * 0.24, u), n = [0, 0, 0]; P.forEach(({ kind, x, s, w, d, top, tone }, i) => { const tall = kind === 1 ? d : top - deep; parts[kind].put(n[kind]++, [x, s, top - tall / 2], [w, d, tall], null, h.blend(h.blend('#2a3140', '#66718a', tone), AMBER, clamp(lit - i))); }); parts.forEach((p, k) => p.done(n[k])); };
  }
};
