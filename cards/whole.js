/* A table on seven legs, of which some are taken away; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { atLeast, PLAIN } from '../engines/vote.js';
import { word } from '../words/index.js';
import { TAU, clamp, mix, ss, rnd, S, C, INK, GREY, PALE, WHITE, AMBER, HOT, GLOW, orb, rods, boxes, balls, sign, hang } from './tools.js';

/* every leg gives way one time in ten, and the table falls once most of its seven do: the hand breaks up to four of them for good, one after another, and what is said of it changes with them. A word in
   memory has eight bits and four that guard them, and is lost once two of the twelve are wrong: there the hand makes a bit wrong more often */
const LEGS = 7, MOST = 4, GOES = [0.1, 0.3, 0.54, 0.78], gone = u => GOES.filter(a => u >= a).length, FALLS = [...Array(MOST + 1)].map((_, k) => atLeast(MOST - k, LEGS - k, PLAIN));
const BITS = 8, GUARDS = 4, FEW = 1 / 200, MANY = 1 / 10, wrong = u => mix(FEW, MANY, u), some = (need, u) => atLeast(need, BITS + GUARDS, wrong(u));
/* a hundred tries, in tens, lying round the thing, whose front is turned that far: those that went wrong stand up red, from the front on, one after another. All of it lies a little way back, so that a low
   picture has room for it too */
const TRIES = 100, ring = (h, g, front) => { g.scale.setScalar(0.88); g.position.set(-13.5 * S(front), 0, -13.5 * C(front)); const m = h.many(h.box, h.mat(WHITE, { rough: 0.8 }), TRIES, g), gap = 0.022, one = (TAU - 10 * gap) / TRIES; let now = null; return (share, dt) => { const to = Math.round(TRIES * share); now = now === null || !dt ? to : now + Math.sign(to - now) * Math.min(Math.abs(to - now), dt * Math.max(8, 9 * Math.abs(to - now)));
  for (let i = 0; i < TRIES; i++) { const j = i % 2 ? -(i + 1) / 2 : i / 2, a = (j + 0.5) * one + Math.floor((j + 5) / 10) * gap + front, f = clamp(now - i), y = mix(0.3, 1.1, f); m.put(i, [S(a) * 18.2, y / 2, C(a) * 18.2], [0.86, y, 3.2], [0, a, 0], h.blend('#e9cf97', HOT, f)); } m.done(); }; };

export default {
  works: { hand: u => { const down = FALLS[gone(u)] / PLAIN; return down < 1 ? { rarely: 1 / down } : { often: down }; }, chip: u => ({ flips: wrong(u) / FEW, lost: some(2, u) / some(2, 0) }) },
  look: { field: ['#dba441', '#e8bd68'], zoom: 1, tilt: 0.16, turn: 0.2, show: 0.2 },
  /* a leg that breaks folds in under the table, onto those that lie there. When the fourth goes, the top leans on two that are left, and the lamp rolls off */
  hand: h => {
    const g = h.group(), legs = h.many(h.cyl, h.mat(WHITE), LEGS, g), tries = ring(h, g, 0.2), top = h.group(g), order = [2, 5, 3, 4, 0, 1, 6], lamp = h.mat('#ffd98a', { glow: '#f09a20', rough: 0.5 }); let now = null;
    h.mesh(new h.T.CylinderGeometry(17, 17, 2.6, 72), h.mat(INK, { rough: 0.6 }), top); const b = h.mesh(new h.T.SphereGeometry(5, 32, 24), lamp, top);
    return (u, t, dt) => { const to = gone(u); now = now === null || !dt ? to : now + Math.sign(to - now) * Math.min(Math.abs(to - now), dt * Math.max(2.6, 6 * Math.abs(to - now)));
      order.forEach((k, i) => { const a = k / LEGS * TAU, out = ss(i, i + 0.7, now), r = 13.4 - out * 2, q = out * (TAU / 4 - Math.atan(1.9 * i / 11.4)), d = r - 12 * S(q); legs.put(k, [C(a) * d, 12 * C(q) + 0.95 * S(q), S(a) * d], [1.9, 24, 1.9], [0, -a, q], h.blend(PALE, HOT, out), 'YXZ'); }); legs.done();
      const fall = ss(3.2, 3.8, now), roll = ss(3.6, 4, now); top.position.set(-1.34 * fall, mix(25.3, 14.4, fall), 0); top.rotation.set(0, 0, 0.927 * fall); b.position.set(-16.5 * roll, 6.3, 0); lamp.emissiveIntensity = 0.6 * (1 - fall); lamp.color.set('#ffd98a').lerp(new h.T.Color(GREY), fall);
      tries(FALLS[Math.floor(now + 1e-6)], dt); };
  },
  /* eight bits stand in a row, black for a 1 and white for a 0, and behind them the four that guard them. The word that is drawn is one of the unlucky ones: four in five do better. The first bit that is
     wrong in it says the other thing and is red; it is set right, and wears the colour of those that guard. With a second, neither is, and the guards know nothing more */
  chip: h => {
    const front = 0.42, g = h.group(), w = h.group(g), b = boxes(h, w, BITS), a = h.mat(AMBER, { glow: GLOW, rough: 0.5 }), trunk = h.many(new h.T.CylinderGeometry(0.55, 1.6, 1, 24), a, GUARDS, w), head = h.many(h.ball, a, GUARDS, w), tries = ring(h, g, front), LUCK = 0.2, WORD = [0, 1, 1, 0, 1, 0, 0, 1], x = i => (i - (BITS - 1) / 2) * 3.8, W = k => word(`cards.whole.${k}`);
    const says = WORD.map(() => ['nought', 'one'].map(k => sign(h, w, W(k), [0, 0, 0], 3.6))); w.rotation.y = front - 0.12; sign(h, g, W('tries'), [S(front) * 21.6, 0.3, C(front) * 21.6], 2.7, INK);
    return (u, t, dt) => {
      const one = some(1, u), two = some(2, u), first = ss(LUCK - 0.03, LUCK, one), second = ss(LUCK - 0.02, LUCK, two), lost = ss(LUCK, LUCK + 0.02, two), kept = ss(LUCK + 0.02, LUCK + 0.05, one) * (1 - ss(LUCK + 0.008, LUCK + 0.02, two));
      WORD.forEach((bit, i) => { const bad = i === 2 ? first * (1 - kept) : i === 5 ? second : 0, good = i === 2 ? kept : 0, now = bad > 0.5 ? 1 - bit : bit; b.put(i, [x(i), 2.8, 0], [3.4, 5.6, 2.4], null, h.blend(h.blend(bit ? INK : WHITE, AMBER, good), HOT, bad)); says[i].forEach((s, v) => hang(s, [x(i), 2.9, 1.6], Number(v === now), bad > 0.5 || (bit && good < 0.5) ? WHITE : INK)); }); b.done();
      for (let i = 0; i < GUARDS; i++) { const X = x(2 * i + 0.5), col = h.blend(AMBER, GREY, lost); trunk.put(i, [X, 4.6, -4.4], [1, 9.2, 1], null, col); head.put(i, [X, 10.2, -4.4], [4, 4, 4], null, col); } trunk.done(); head.done(); a.emissiveIntensity = mix(0.5, 0.02, lost); tries(two, dt);
    };
  },
  ai: h => { const g = h.group(), b = balls(h, g, 10), p = rods(h, g, 10, h.ink), top = orb(h, g, 0, 27, 0, 6, AMBER, { rough: 0.45 }), o = [3, 7, 1, 9, 5, 0, 6, 2, 8, 4]; return u => { const k = 1 + u * 7; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, f = ss(o[i], o[i] + 0.7, k), x = C(a) * 17, z = S(a) * 13; b.put(i, [x, 9, z], [6.6, 6.6, 6.6], null, h.blend(WHITE, h.ink, f)); p.rod(i, [x, 9, z], [0, 24, 0], 0.4); } b.done(); p.done(); top.material.color.set(AMBER).lerp(new h.T.Color(h.ink), ss(4.6, 5.8, k)); top.position.y = 27 - ss(4.6, 5.8, k) * 2; }; },
  beyond: h => { const g = h.group(), r = rnd(11), P = [], inside = (x, y) => (Math.hypot(x, y - 33) < 4.3) || (Math.abs(x) < 5.6 - Math.abs(y - 22) * 0.09 && y > 14 && y < 28.5) || (y <= 15 && y > 0 && Math.abs(Math.abs(x) - 2.9 - (15 - y) * 0.06) < 2.1) || (y > 13 && y < 28 && Math.abs(Math.abs(x) - 7.6 - (27 - y) * 0.16) < 1.7); let q = 0; while (P.length < 560 && q++ < 90000) { const x = r() * 22 - 11, y = r() * 37, z = (r() - 0.5) * 5.4; if (inside(x, y) && P.every(o => (o[0] - x) ** 2 + (o[1] - y) ** 2 + (o[2] - z) ** 2 > 1.75)) P.push([x, y + 0.8, z, r()]); } const b = balls(h, g, P.length); return (u, t) => { P.forEach(([x, y, z, k], i) => { const life = (k * 7 + t * 0.12) % 1, die = life < u * 0.42 ? S(life / (u * 0.42 + 1e-4) * Math.PI) : 0; b.put(i, [x, y - die * 0.4, z], Array(3).fill(2.05 * (1 - 0.72 * die)), null, h.blend(k < 0.5 ? '#f3d9c0' : '#efe6d6', HOT, die)); }); b.done(); }; }
};
