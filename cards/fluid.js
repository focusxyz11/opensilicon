/* A machine that sorts the work of twelve years by its shape, hard where it was cast and soft where it can change; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import fluid, { asInput, idleOf, WORLDS, YEARS } from '../engines/fluid.js';
import loosen, { WORK } from '../engines/loosen.js';
import { word } from '../words/index.js';
import sides from './fluid-sides.js';
import { clamp, mix, ss, S, C, INK, WHITE, AMBER, HOT, slab, rods, boxes, balls, sign, hang } from './tools.js';

/* the hand says how much of it is left open: of the machine of the question's own picture, built once, while the work drifts away from it; of a chip, by what was measured; and of a chip cast for the work of 2016 */
const lasts = open => { const { away, energy } = runEngine(fluid, { world: 0, ...asInput([0], [1 - open]) }).values; return { done: 1 - away, energy }; }, chipOf = open => runEngine(loosen, { open }).values;
const CAST = lasts(0), works = { hand: u => { const { done, energy } = lasts(u); return { done: done / CAST.done, energy: energy / CAST.energy }; }, chip: u => { const { room, power } = chipOf(u); return { room, power }; }, ai: u => ({ fits: chipOf(u).fits / chipOf(0).fits, power: chipOf(u).power }) };

/* the work of the twelve years in pieces: a row is two years, the first at the top. Of the old kind, for which the machine was cast, or of a new one: as many new ones in each row as the
   engine says that one all cast turns away; where that is no whole number, all of them together are right */
const LANES = 8, ROWS = 6; const EACH = YEARS / ROWS, STEPS = 20 * EACH;
const NEW = (() => { const day = WORLDS[0](0), all = Array.from({ length: ROWS }, (_, y) => LANES * Array.from({ length: STEPS }, (_, n) => idleOf(WORLDS[0]((y + (n + 0.5) / STEPS) * EACH) - day, 1)).reduce((s, x) => s + x / STEPS, 0)), rows = all.map(Math.floor), short = Math.round(all.reduce((s, x) => s + x, 0)) - rows.reduce((s, x) => s + x, 0);
  all.map((x, y) => [x - rows[y], y]).sort((p, q) => q[0] - p[0]).slice(0, short).forEach(([, y]) => rows[y]++); return rows; })();

export default {
  works, sides,
  look: { field: ['#1f5f63', '#3b8285'], dark: true, zoom: 0.96, up: -13, tilt: 0.26, turn: 0.4, key: 2.2, show: 0.5 },
  /* a board that sorts by shape. The dark of it is hard, with holes for cubes, the work it was made for; a ball does not fit, lies on top and is red. The gold of it is soft, and
     whatever comes sinks in. The hand makes it soft piece by piece, from the left and from the newest work */
  hand: h => {
    const g = h.group(), board = h.group(g), s = 4.4, hole = 2.7, rim = (s - hole) / 2, H = 4, DONE = '#efe9da', n = LANES * ROWS, bars = boxes(h, board, n * 4), soft = balls(h, board, n, { rough: 0.9 }), cubes = boxes(h, board, n), round = balls(h, board, n, { rough: 0.5 });
    board.position.set(0, 11.5, 0); board.rotation.x = 0.8; slab(h, board, 0, -0.4, 0, LANES * s, 0.8, ROWS * s, '#191c22');
    return u => {
      let c = 0, a = 0, o = 0; for (let i = 0; i < LANES; i++) for (let y = 0; y < ROWS; y++) {
        const k = i * ROWS + y, free = clamp(u * n - (i * ROWS + ROWS - 1 - y)), x = (i - (LANES - 1) / 2) * s, z = (y - (ROWS - 1) / 2) * s, up = mix(H, 1.4, free), col = h.blend(INK, AMBER, free);
        for (const e of [-1, 1]) { bars.put(c++, [x + e * (hole + rim) / 2, up / 2, z], [rim, up, s], null, col); bars.put(c++, [x, up / 2, z + e * (hole + rim) / 2], [hole, up, rim], null, col); }
        soft.put(k, [x, 1.5, z], [s * 1.22 * free, 4.8 * free, s * 1.22 * free], null, AMBER);
        if (i < NEW[y]) { const no = free < 0.5; round.put(o++, [x, mix(H + 1.05, 3.55, free), z], [3.4, 3.4, 3.4], null, no ? HOT : DONE); } else cubes.put(a++, [x, mix(H - 0.55, 3.35, free), z], [2.6, 2.6, 2.6], null, DONE);
      } bars.done(); soft.done(); cubes.done(a); round.done(o);
    };
  },
  /* nine pieces of work on one floor. Wired for good each is one dark block; left open it is the same work in many small gold ones: as much floor as it takes room, and as much in all as it takes power */
  chip: h => {
    const g = h.group(), side = 6, s = 1.85, plot = side * s + 1.1, high = 5, cells = Array.from({ length: side * side }, (_, i) => [i % side - 2.5, Math.floor(i / side) - 2.5]).sort((a, b) => Math.hypot(a[0] + 0.5, a[1] - 0.5) - Math.hypot(b[0] + 0.5, b[1] - 0.5)), b = boxes(h, g, 9 * side * side);
    slab(h, g, 0, 0.6, 0, 3 * plot + 0.6, 1.2, 3 * plot + 0.6, '#8fa9a8'); g.rotation.y = 0.2; g.scale.setScalar(0.92);
    return u => {
      let c = 0; for (let i = 0; i < 9; i++) { const open = clamp(u * 9 - i), { room, power } = chipOf(open), H = high * power / room, col = h.blend(INK, AMBER, ss(0, 0.15, open)); for (let k = 0; k < room - 1e-9; k++) { const w = s * 0.86 * Math.sqrt(Math.min(1, room - k)), [x, z] = cells[k]; b.put(c++, [(i % 3 - 1) * plot + x * s, 1.2 + H / 2, (Math.floor(i / 3) - 1) * plot + z * s], [w, H, w], null, col); } } b.done(c);
    };
  },
  /* a hundredth of the chip, or of the work, is a block. Dark: cast, and of use. Nearly as the ground it stands before: cast, and its work has gone. Red: work that nobody does. What is open is gold, and goes where the work is.
     Two that stand behind each other come one after the other, the front one first, so that no colour looks out behind a whole row of another. Under each kind stands one thing that it did, by what the makers say of their nets: one sorted what a search had found, one spoke, one looked at pictures, one read whole texts.
     Under them all stands the price. A lamp is the power that the chip takes when all of it is cast: as many shine as it takes times that, and the last one by the part that is there of it */
  ai: h => {
    const g = h.group(), s = 2.05, b = boxes(h, g, 160), GONE = '#6b9fa0', X = p => (p - (WORK.length - 1) / 2) * 8.6, at = (p, k) => [X(p) + (Math.floor(k / 2) % 3 - 1) * s, (Math.floor(k / 6) + 0.5) * s, (0.5 - k % 2) * s]; g.rotation.y = 0.4; WORK.forEach((_, p) => sign(h, g, word(`cards.fluid.kinds.${p}`), [X(p), -0.6, 3.2], 2.8)); const idles = sign(h, g, word('cards.fluid.idle'), [0, 0, 0], 2.3), undone = sign(h, g, word('cards.fluid.undone'), [0, 0, 0], 2.3), over = (n, p) => [X(p), Math.ceil(n / 6) * s + 4.4, 0];
    const MOST = chipOf(1).power, lamps = h.many(h.ball, h.mat(WHITE, { rough: 0.35, glow: WHITE, own: true }), MOST, g), caps = rods(h, g, MOST, '#1d3f43'), OFF = '#4b8083', LIT = '#fff0b8'; sign(h, g, word('cards.fluid.power'), [X(0) + 0.4, -5.6, 3.2], 2.8);
    return u => {
      let c = 0, gone = Math.round(100 * (chipOf(u).fits - chipOf(0).fits)), came = gone; const pale = Math.max(0, WORK[0].then - WORK[0].now - gone), red = Math.min(WORK[3].now, WORK.reduce((n, w) => n + Math.max(0, w.now - w.then), 0) - gone); hang(idles, over(WORK[0].now + pale, 0), clamp(pale / 4)); hang(undone, over(WORK[3].now, 3), clamp(red / 4)); const put = (p, k, col) => b.put(c++, at(p, k), [s * 0.93, s * 0.93, s * 0.93], null, col);
      WORK.forEach(({ then, now }, p) => { const same = Math.min(then, now), idle = then - same, off = Math.min(idle, gone); gone -= off; for (let k = 0; k < then - off; k++) put(p, k, k < same ? INK : GONE); });
      WORK.forEach(({ then, now }, p) => { for (let k = then; k < now; k++) put(p, k, came-- > 0 ? AMBER : HOT); }); b.done(c);
      const { power } = works.ai(u); for (let i = 0; i < MOST; i++) { const on = clamp(power - i); lamps.put(i, [-9.9 + i * 2.37, -6.7, 3.2], [2.1, 2.1, 2.1], null, h.blend(OFF, LIT, on)); caps.put(i, [-9.9 + i * 2.37, -8, 3.2], [1.1, 1.2, 1.1]); } lamps.done(); caps.done();
    };
  },
  /* both grow up at once. The foal is on its legs from the first day, and a horse is all that it becomes: longer, deeper, with a full mane, on legs that were nearly long enough from the start. The child lies, crawls, stands, walks, and then goes on, from book to book, until it is over the
     foal's head. A book is there only once it is climbed. How they stand and step hangs on the hand alone, so that wherever it rests they are seen in the middle of a step */
  beyond: h => {
    const g = h.group(), ball = (to, mat, x, y, z, r, sx = 1, sy = 1, sz = 1) => { const m = h.mesh(new h.T.SphereGeometry(r, 26, 18), mat, to); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };
    /* a bone hangs from its joint, so thick there and so thick at its end; its angle is counted from straight down, forward */
    const joint = (to, x, y, z = 0) => { const j = h.group(to); j.position.set(x, y, z); return j; }, bone = (to, mat, l, a, b) => { h.mesh(new h.T.CylinderGeometry(a, b, l, 20), mat, to).position.y = -l / 2; ball(to, mat, 0, 0, 0, a); ball(to, mat, 0, -l, 0, b); return to; };
    const limb = (to, x, y, z, mats, [l1, l2], [a, b, c]) => { const top = bone(joint(to, x, y, z), mats[0], l1, a, b), low = bone(joint(top, 0, -l1), mats[1], l2, b, c); return { top, low, set: (p, q) => { top.rotation.z = p; low.rotation.z = q - p; } }; };

    const foal = h.group(g), coat = h.mat('#c08a58', { rough: 0.8 }), dark = h.mat('#5b3c28', { rough: 0.9 }), eye = h.mat('#1d1712', { rough: 0.3 }), trunk = h.group(foal), bulk = joint(trunk, 0, 1.6);
    const barrel = h.mesh(new h.T.CapsuleGeometry(2.35, 4.6, 10, 26).rotateZ(Math.PI / 2), coat, bulk); barrel.position.y = -0.1; barrel.scale.z = 0.86; ball(bulk, coat, -2.7, 0.3, 0, 2.55, 1, 1, 0.88); ball(bulk, coat, 2.7, 0.2, 0, 2.5, 1, 1, 0.86);
    const neck = bone(joint(trunk, 3.5, 2.8), coat, 5.4, 1.75, 1.15); const head = joint(trunk, 6.4, 7.6); bone(head, coat, 3.5, 1.45, 0.85); ball(head, dark, 0, -3.75, 0, 0.8);
    for (const e of [-1, 1]) { ball(head, eye, 0.75, -0.9, e * 1.12, 0.34); const ear = h.mesh(new h.T.ConeGeometry(0.62, 2.6, 14), coat, head); ear.position.set(-0.5, 1.6, e * 0.8); ear.rotation.set(e * 0.3, 0, 0.1); }
    const mane = [...Array(9)].map((_, i) => ball(neck, dark, 1.35 - i * 0.06, -0.3 - i * 0.68, 0, 0.72, 1, 1, 0.6)), lock = ball(head, dark, 0.7, 0.9, 0, 0.8, 1, 1, 0.8), tail = bone(joint(trunk, -5, 2.7), dark, 3.4, 0.4, 0.75);
    const legs = [[-2.9, 1.25], [-2.9, -1.25], [2.9, 1.25], [2.9, -1.25]].map(([x, z]) => { const l = limb(trunk, x, 0.4, z, [coat, coat], [4.9, 4.6], [1.35, 0.76, 0.54]); const hoof = h.mesh(new h.T.CylinderGeometry(0.58, 0.82, 0.9, 16), dark, l.low); hoof.position.y = -4.75; return l; });

    const kid = h.group(g), skin = h.mat('#f0c7a2', { rough: 0.75 }), wool = h.mat(AMBER, { rough: 0.9 }), blue = h.mat('#345fb8', { rough: 0.9 }), hair = h.mat('#6d4426', { rough: 1 }), hips = h.group(kid), chest = h.group(hips), face = h.group(hips), LEG = [2.2, 2.1], ARM = [1.75, 1.7];
    const shirt = h.mesh(new h.T.CapsuleGeometry(1.3, 1.7, 8, 24), wool, chest); shirt.position.y = 1.9; ball(hips, blue, 0, 0, 0, 1.36); ball(face, skin, 0, 0, 0, 2); ball(face, hair, -0.42, 0.42, 0, 1.96); ball(face, skin, 1.95, -0.25, 0, 0.32); for (const e of [-1, 1]) { ball(face, eye, 1.72, 0.12, e * 0.72, 0.26); ball(face, skin, -0.05, -0.2, e * 1.95, 0.42); }
    const arms = [1, -1].map(e => { const l = limb(chest, 0, 2.75, e * 1.3, [wool, skin], ARM, [0.62, 0.5, 0.42]); ball(l.low, skin, 0, -ARM[1] - 0.25, 0, 0.58); return l; }), feet = [1, -1].map(e => { const l = limb(hips, 0, 0, e * 0.72, [blue, blue], LEG, [0.82, 0.68, 0.6]); ball(l.low, h.mat(WHITE), 0.35, -LEG[1] - 0.25, 0, 0.68, 1.45, 0.8, 1); return l; });

    /* the books: a pile for each step, one higher than the last */
    const PILES = 4, T = 3, W = 4, x = i => (i < 0 ? 4 : 7.6 + i * W), books = []; for (let i = 0; i < PILES; i++) for (let m = 0; m <= i; m++) books.push([i, m]); const part = boxes(h, g, books.length * 4, { rough: 0.8 }), COVER = ['#7fb069', '#4a78d4', '#e2ac48', '#c57f5e'];
    const ages = [0, 0.13, 0.42, 0.64, 0.84].map((from, i, all) => [from, all[i + 1] ?? 2, sign(h, g, word(`cards.fluid.ages.${i}`), [0, 0, 0], 3.2)]);

    /* the ways a child is: how far the chest leans, where the head is and how it is held, both upper arms and lower, both thighs and shins */
    const LIES = [-1.4, -0.95, 0.12, 1.3, 1.7, 1.5, 1.2, -1.45, -1.25, -1.6, -1.9], crawls = s => [-1.1, -0.85, 0.1, 0.12 + s * 0.4, 0.12 - s * 0.4, 0.2 + s * 0.3, 0.2 - s * 0.3, 0.05 - s * 0.42, 0.05 + s * 0.42, -1.52, -1.52];
    const walks = (p, wide) => { const s = S(p), c = S(p + 1.57), bend = v => 0.85 * Math.max(0, v); return [-0.08, -0.04, 0, mix(-0.55 * s, 1.5, wide), mix(0.55 * s, 1.35, wide), mix(-0.4 * s + 0.3, 1.9, wide), mix(0.7 * s + 0.3, 1.8, wide), 0.5 * s, -0.5 * s, 0.5 * s - bend(c), -0.5 * s - bend(-c)]; };
    const climbs = (f, e) => { const lift = ss(0, 0.3, f) * (1 - ss(0.5, 0.95, f)), back = ss(0.2, 0.5, f) * (1 - ss(0.75, 1, f)), p = [1.25 * lift, -0.35 * back, 0.05 * lift, -1.1 * back]; return [-0.14 * lift - 0.04, -0.06, 0, -0.6 * lift * e, 0.6 * lift * e, 0.3 - 0.3 * lift * e, 0.3 + 0.4 * lift * e, ...(e > 0 ? p : [p[1], p[0], p[3], p[2]])]; };
    const CHEERS = [0, 0, 0.05, 2.95, 2.95, 3.1, 3.1, 0.06, -0.06, 0.04, -0.08], blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
    g.scale.setScalar(0.94); g.position.x = -1;
    return u => {
      const p = 1 + u * 22, grown = ss(0.05, 0.84, u), big = mix(0.84, 1.13, grown); let low = 0; legs.forEach((l, i) => { const q = p + [0, 3.14, 1.57, 4.71][i], a = 0.42 * S(q) + (i < 2 ? 0.1 : 0), b = a - 0.75 * Math.max(0, C(q)) - (i < 2 ? 0.25 : 0.02); l.set(a, b); low = Math.max(low, 4.9 * C(a) + 5.2 * C(b) - 0.4); });
      trunk.position.y = low; bulk.scale.set(mix(0.96, 1.36, grown), mix(0.96, 1.36, grown), mix(0.96, 1.42, grown)); legs.forEach((l, i) => { l.top.position.x = (i < 2 ? -1 : 1) * mix(2.8, 4.1, grown); l.top.position.z = (i % 2 ? -1 : 1) * mix(1.2, 1.75, grown); });
      /* the neck, and the head at the end of it */
      const tip = mix(2.6, 2.4, grown), long = mix(0.96, 1.42, grown), from = [mix(3.4, 4.7, grown), mix(2.8, 3, grown)]; neck.position.set(...from, 0); neck.rotation.z = tip; neck.scale.set(mix(1, 1.5, grown), long, mix(1, 1.3, grown)); mane.forEach(m => m.scale.set(mix(0.8, 1.25, grown), 1, mix(0.6, 0.9, grown))); lock.scale.setScalar(mix(0.5, 1.05, grown));
      head.position.set(from[0] + S(tip) * 5.6 * long, from[1] - C(tip) * 5.6 * long, 0); head.rotation.z = mix(0.3, 0.55, grown) + 0.06 * S(p * 2); head.scale.set(mix(1, 1.12, grown), mix(0.96, 1.36, grown), mix(1, 1.12, grown));
      tail.position.set(mix(-4.8, -6.7, grown), mix(2.7, 3, grown), 0); tail.rotation.z = mix(-0.4, -0.22, grown) + 0.15 * S(p); tail.scale.set(mix(1, 1.7, grown), mix(0.9, 2.3, grown), mix(1, 1.6, grown)); foal.scale.setScalar(big); foal.position.set(mix(-14.5, -12, u), 0, -2);

      const q = clamp((u - 0.62) / 0.33) * PILES, i = Math.min(PILES - 1, Math.floor(q)), f = q - i, way = clamp((u - 0.1) / 0.3), step = clamp((u - 0.44) / 0.18), size = u < 0.5 ? mix(0.8, 0.86, u * 2) : mix(0.86, 1.14, ss(0.5, 1, u));
      let pose = blend(LIES, crawls(S(way * 14 + 0.9)), ss(0.05, 0.16, u)); pose = blend(pose, walks(step * 7.5 + 0.9, 1 - ss(0.5, 0.62, u)), ss(0.38, 0.47, u)); pose = blend(pose, climbs(f, i % 2 ? -1 : 1), ss(0.6, 0.63, u)); const glad = ss(0.93, 0.98, u); pose = blend(pose, CHEERS, glad);
      const [lean, nape, look, a1, a2, b1, b2, c1, c2, d1, d2] = pose, over = i < 0 ? 0 : ss(0.3, 0.85, f), up = ss(0.12, 0.6, f), y = Math.max(1.3, ...[[c1, d1], [c2, d2]].map(([c, d]) => LEG[0] * C(c) + Math.max(0.66, LEG[1] * C(d) + 0.75)));
      hips.position.y = y; chest.rotation.z = lean; arms[0].set(a1 - lean, b1 - lean); arms[1].set(a2 - lean, b2 - lean); [1, -1].forEach((e, k) => { arms[k].top.rotation.x = e * 0.62 * glad; }); kid.rotation.y = -0.85 * glad; feet[0].set(c1, d1); feet[1].set(c2, d2); face.position.set(-S(lean) * 3.2 - S(nape) * 1.85, C(lean) * 3.2 + C(nape) * 1.85, 0); face.rotation.z = look;
      const climbing = u > 0.62; kid.scale.setScalar(size); kid.position.set(climbing ? mix(x(i - 1), x(i), over) : mix(mix(-0.5, 2.6, way), x(-1), step), climbing ? mix(i * T, (i + 1) * T, up) : 0, 2);

      books.forEach(([j, m], k) => { const f = climbing ? ss(j - 0.75, j - 0.1, q + 0.55 - 0.1 * (j - m)) : 0, col = COVER[(j * 2 + m * 3) % COVER.length], Y = (m + 0.5) * T + (1 - f) * 5, X = x(j) + S(k * 5) * 0.18, Z = 2 + S(k * 3) * 0.4, D = 8, w = W - 0.2, front = (j + m) % 2 ? -1 : 1, s = f;
        part.put(k * 4, [X, Y, Z], [(w - 0.35) * s, (T - 0.5) * s, (D - 0.5) * s], null, '#f4ecd8'); for (const e of [-1, 1]) part.put(k * 4 + (e < 0 ? 1 : 2), [X, Y + e * (T / 2 - 0.24) * s, Z], [w * s, 0.44 * s, D * s], null, col); part.put(k * 4 + 3, [X, Y, Z + front * (D / 2 - 0.2) * s], [w * s, (T - 0.08) * s, 0.5 * s], null, col); }); part.done();
      for (const [from, to, s] of ages) hang(s, [0, -3.6, 7], ss(from, from + 0.012, u + (from ? 0 : 1)) * (1 - ss(to - 0.012, to, u)));
    };
  }
};
