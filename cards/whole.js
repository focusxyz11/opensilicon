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
  /* a body of cells, laid round it in rings, that holds up the lamp from the table. A cell that dies falls down at its feet, shrinks and turns red-grey, and a new, paler one is at once where it was, and takes on the colour of the others: so there
     are always as many in the body, and at the end more lie on the ground than it has. A few are always on their way down */
  beyond: h => {
    const g = h.group(), r = rnd(11), D = 1.34, WAY = 9, body = h.group(g), cells = [];
    /* its limbs: from here to there, as thick at the one end and at the other */
    const LIMBS = [[[0, 25.2, 0], [0, 25.9, 0], 3.7, 3.7], [[0, 13.2, 0], [0, 18.6, 0], 3.3, 3.9], [[-2, 12.4, 0], [-2.7, 1.6, 0], 2.1, 1.6], [[2, 12.4, 0], [2.7, 1.6, 0], 2.1, 1.6], [[-4.1, 19.4, 0], [-6.6, 14.4, 0.4], 1.6, 1.4], [[-6.6, 14.4, 0.4], [-6.7, 9.6, 1.4], 1.4, 1.3], [[4.1, 19.6, 0], [7.8, 22.4, 0.3], 1.6, 1.4], [[7.8, 22.4, 0.3], [8.6, 27.6, 0.6], 1.4, 1.3]];
    const V = (...a) => new h.T.Vector3(...a), limbs = LIMBS.map(([a, b, ra, rb]) => ({ a: V(...a), b: V(...b), ra, rb, l: V(...a).distanceTo(V(...b)) }));
    const under = (p, { a, b, ra, rb }) => { const d = b.clone().sub(a), t = clamp(p.clone().sub(a).dot(d) / d.lengthSq()); return p.distanceTo(d.multiplyScalar(t).add(a)) - mix(ra, rb, t); };
    limbs.forEach((L, me) => { const { a, b, ra, rb, l } = L, way = b.clone().sub(a).normalize(), side = V(0, 0, 1).cross(way).normalize(), out = way.clone().cross(side), long = ra * TAU / 4 + l + rb * TAU / 4, rings = Math.round(long / (D * 0.87));
      for (let k = 0; k <= rings; k++) { const s = k / rings * long, [y, q] = s < ra * TAU / 4 ? [-ra * C(s / ra), ra * S(s / ra)] : s > long - rb * TAU / 4 ? [l + rb * C((long - s) / rb), rb * S((long - s) / rb)] : [s - ra * TAU / 4, mix(ra, rb, (s - ra * TAU / 4) / l)], n = Math.max(1, Math.round(q * TAU / D));
        for (let j = 0; j < n; j++) { const f = (j + (k % 2) / 2) / n * TAU, p = a.clone().addScaledVector(way, y).addScaledVector(side, C(f) * q).addScaledVector(out, S(f) * q); if (limbs.every((o, i) => i === me || under(p, o) > (i < me ? 0.35 : -0.1)) && cells.every(o => o.distanceTo(p) > D * 0.72)) cells.push(p); } } });
    const n = cells.length, DEAD = Math.round(n * 1.25), b = balls(h, body, n, { rough: 0.62 }), fallen = balls(h, body, DEAD, { rough: 0.9 });
    limbs.forEach(({ a, b, ra, rb, l }) => { const m = h.mesh(new h.T.CylinderGeometry(rb - 0.3, ra - 0.3, l, 20), h.mat('#e8d2ba'), body); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); for (const [p, q] of [[a, ra], [b, rb]]) orb(h, body, p.x, p.y, p.z, q - 0.3, '#e8d2ba'); });
    orb(h, body, 8.8, 32.2, 0.8, 3.5, '#ffd98a', { glow: '#f09a20', rough: 0.5 });
    /* where the dead lie: a heap round the feet, that keeps its shape while it grows */
    const d = 1.24, heap = []; for (let y = 0; y < 9; y++) for (let x = -20; x <= 20; x++) for (let z = -20; z <= 20; z++) { const p = V((x + (z % 2) / 2 + (y % 2) / 2) * d + (r() - 0.5) * 0.5, d * (0.42 + y * 0.72 + r() * 0.22), (z * 0.87 + (y % 2) * 0.5) * d + (r() - 0.5) * 0.5); if (limbs.slice(2, 4).every(o => under(p, o) > 0.4)) heap.push([p, Math.hypot(p.x, p.z * 1.1) + y * 1.75 + r() * 1.8]); }
    heap.sort((a, b) => a[1] - b[1]); const order = cells.map((_, i) => [i, r()]).sort((a, b) => a[1] - b[1]).map(a => a[0]), tone = cells.map(() => r()), turn = Array(n).fill(0); order.forEach((c, i) => { turn[c] = i; });
    body.rotation.y = 0.42; body.position.z = -2;
    return u => {
      const gone = u * (DEAD + WAY); let lie = 0;
      cells.forEach((p, i) => { const times = gone - turn[i], age = times > n ? times - n : times, v = age > 0 ? clamp(age / 3) : 1, pale = age > 0 ? 1 - ss(n * 0.05, n * 0.24, age) : 0, s = D * 1.16 * mix(0.55, 1, v); b.put(i, [p.x, p.y, p.z], [s, s, s], null, h.blend(h.blend('#eac6a6', '#e2b896', tone[i]), h.blend('#fff6e8', '#f3e6d3', tone[i]), pale)); }); b.done();
      for (let k = 0; k < DEAD; k++) { const f = clamp((gone - k) / WAY); if (!f) break; const from = cells[order[k % n]], to = heap[k][0], s = mix(D * 1.1, d * 1.12, f), off = 1 + 0.5 * S(f * TAU / 2), x = mix(from.x, to.x, f) * off, z = mix(from.z, to.z, f) * off + 3 * S(f * TAU / 2); fallen.put(lie++, [x, mix(from.y, to.y, f * f), z], [s, s, s], null, h.blend('#a4645a', '#a08a86', tone[k % n])); }
      fallen.done(lie);
    };
  }
};
