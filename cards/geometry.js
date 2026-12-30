/* A ball of parts, pulled apart; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import ball from '../engines/ball.js';
import sheet from '../engines/sheet.js';
import sides from './geometry-sides.js';
import { TAU, clamp, mix, ss, rnd, S, C, WHITE, WOOD, BLUE, HOT, slab, rods, boxes } from './tools.js';

/* the hand pulls the ball from as close as it goes to 2.2 times that; and the chip's parts from closer than today's to further apart, as far as its engine goes */
const kept = {}, FAR = 2.2, apart = u => 1 + (FAR - 1) * u, spread = u => 0.6 + 0.7 * (Math.round(u * 50) / 50);
const heats = {
  hand: u => runEngine(ball, { spacing: apart(u) }).values,
  chip: u => { const s = spread(u); return kept[s] ??= (({ trip, heat }) => ({ trip, heat }))(runEngine(sheet, { spacing: s }).values); }
};
/* what is said of both: how much longer a trip is than where they are closest, and how much cooler they are */
const than = (now, first) => ({ trip: now.trip / first.trip, cool: first.heat / now.heat }), works = { hand: u => than(heats.hand(u), heats.hand(0)), chip: u => than(heats.chip(u), heats.chip(0)) };
const COOL = heats.hand(1).heat;

export default {
  works, sides,
  look: { field: ['#3f5863', '#637d88'], dark: true, zoom: 1.12, tilt: 0.1, turn: 0.2, key: 2.4, show: 0.3 },
  hand: h => {
    const g = h.group(), n = 430, r = rnd(6), P = (() => { const L = []; let k = 0; while (L.length < n && k++ < 60000) { const p = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1], q = Math.hypot(...p); if (q < 1 && L.every(o => Math.hypot(o[0] - p[0], o[1] - p[1], o[2] - p[2]) > 0.185)) L.push([...p, q]); } while (L.length < n) L.push([0, 0, 0, 0]); return L; })(), m = h.many(h.ball, h.mat(WHITE, { rough: 0.5, glow: '#ff5a14', own: true }), n, g), w = h.many(h.cyl, h.mat(BLUE, { rough: 0.5 }), 9, g), pairs = [...Array(9)].map(() => [Math.floor(r() * n), Math.floor(r() * n)]); g.position.y = 18; g.scale.setScalar(0.83);
    return (u, t) => { const R = 9.5 * apart(u), hot = (heats.hand(u).heat - COOL) / (1 - COOL); g.rotation.y = t * 0.1; P.forEach(([x, y, z, q], i) => { const H = clamp(hot * (1.25 - q * q * 0.75)); m.put(i, [x * R, y * R, z * R], [2.5, 2.5, 2.5], null, H > 0.5 ? h.blend('#e2662a', '#ffb648', (H - 0.5) * 2) : H > 0.22 ? h.blend('#c9a184', '#e2662a', (H - 0.22) / 0.28) : h.blend('#9a9ea6', '#c9a184', H / 0.22)); }); m.done(); pairs.forEach(([a, b], i) => w.rod(i, P[a].slice(0, 3).map(v => v * R), P[b].slice(0, 3).map(v => v * R), mix(0.0, 0.3, ss(0.1, 0.5, u)))); w.done(); };
  },
  chip: h => { const g = h.group(), b = boxes(h, g, 8 + 6 * 6), w = rods(h, g, 24, BLUE), plate = slab(h, g, 0, 0.5, 0, 46, 1, 36, '#cfcabc'); g.scale.setScalar(0.8); g.position.y = 5; return u => { const d = mix(9.4, 18.5, (spread(u) - 0.6) / 0.7), hot = clamp((heats.chip(u).heat - 0.6) / 1.9); let c = 0, e = 0; b.put(c++, [0, 2, 0], [11, 2.4, 22], null, h.blend('#8f959f', HOT, hot)); for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, z = (i % 3 - 1) * 7.6, H = hot * 0.75; for (let k = 0; k < 6; k++) b.put(c++, [s * d, 1.7 + k * 1.15, z], [7, 0.95, 6.6], null, h.blend(WOOD, HOT, H * (0.6 + k * 0.08))); for (let k = 0; k < 4; k++) w.rod(e++, [s * 5.4, 1.5, z + (k - 1.5) * 1.3], [s * (d - 3.4), 1.5, z + (k - 1.5) * 1.3], 0.4); } b.done(c); w.done(e); plate.scale.x = mix(30, 46, u); }; },
  ai: h => { const g = h.group(), L = [], b = boxes(h, g, 60), w = rods(h, g, 40, BLUE), p = rods(h, g, 12, '#8fd0ea', { rough: 0.35 }); g.position.set(-6.5, 0, -14); g.scale.setScalar(0.92); return u => { const gap = mix(4.9, 10.2, u), hot = 1 - ss(0, 0.75, u); let c = 0, e = 0; for (let r = 0; r < 4; r++) { const z = (r - 1.5) * gap; for (let i = 0; i < 8; i++) { b.put(c++, [(i - 3.5) * 4.5, 6, z], [4, 12, 4], null, h.blend('#6f7680', HOT, hot * (0.6 + 0.4 * S(i * 2 + r) ** 2))); } if (r < 3) { p.rod(r, [-19, 1.4, z + gap / 2], [19, 1.4, z + gap / 2], mix(0.7, 2, u)); for (let k = 0; k < 5; k++) { const x = (k - 2) * 8; w.rod(e++, [x, 12, z], [x, 15, z + gap / 2], 0.42); w.rod(e++, [x, 15, z + gap / 2], [x, 12, z + gap], 0.42); } } } b.done(c); w.done(e); p.done(3); }; },
  beyond: h => { const g = h.group(), r = rnd(37), P = [], b = boxes(h, g, 210); let q = 0; while (P.length < 170 && q++ < 9000) { const a = r() * TAU, d = Math.sqrt(r()), x = Math.round(C(a) * d * 11), z = Math.round(S(a) * d * 11); if (!(x % 4 === 0 || z % 4 === 0) && P.every(o => o[0] !== x || o[1] !== z)) P.push([x, z, d, r()]); } const roads = boxes(h, g, 12); g.scale.setScalar(0.84); g.position.z = -4; return u => { const s = mix(1.15, 1.95, u), hot = 1 - ss(0, 0.8, u); P.forEach(([x, z, d, k], i) => { const H = mix(26 * (1 - d) ** 1.4 + 4 + k * 7, 2.6 + k * 4 + (1 - d) * 5, ss(0, 1, u)); b.put(i, [x * s, H / 2, z * s], [s * 0.82, H, s * 0.82], null, h.blend(k < 0.4 ? '#cfd3d6' : '#e9e4d8', HOT, hot * clamp(1.15 - d * 1.2))); }); b.done(P.length); for (let i = 0; i < 5; i++) { roads.put(i, [(i - 2) * 4 * s, 0.15, 0], [s * 0.5, 0.3, 23 * s], null, '#8f979c'); roads.put(5 + i, [0, 0.15, (i - 2) * 4 * s], [23 * s, 0.3, s * 0.5], null, '#8f979c'); } roads.done(10); }; }
};
