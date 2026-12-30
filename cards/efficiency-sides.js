/* Four machines of the lab, by what they take (machines/index.js): the same page as the four worlds of the card, and the hand asks more of all of them at once. Before each stands
   a jar of the same size, with the words it writes in the same short while. A grain is a word, as large as the energy it takes; so all of them together are the power it draws. Both
   by the law that judges the machines on the stack (engines/wait.js). Ours: how long that while is, and how closely the grains lie. (cards/tools.js says how a scene is written.) */
import { runEngine } from '../engines/contract.js';
import wait from '../engines/wait.js';
import { MACHINES } from '../machines/index.js';
import { TAU, clamp, mix, S, C, WOOD, HOT, CU, rnd, rods, boxes, named } from './tools.js';

const MOST = 95, PER = 100, kept = {}, digits = x => Number(x.toPrecision(2));   // nobody knows more than two digits of it
/* each step of the hand asks for as many times more as the one before */
const asked = u => MOST ** clamp(u);
export const STRETCH = 1 / 4;   // s: the words of so long lie in a jar
const lawOf = (id, answers) => kept[`${id}.${answers}`] ??= (({ all, energy, warmest, room }) => ({ all, watts: energy * all, warmest, room }))(runEngine(wait, { answers, machine: MACHINES.findIndex(m => m.id === id) }).values);
/* between two whole numbers of answers, what lies between them, so that nothing jumps */
const between = (id, x) => { const a = Math.floor(x), p = lawOf(id, a), q = lawOf(id, Math.min(MOST, a + 1)); return Object.fromEntries(['all', 'watts', 'warmest'].map(k => [k, mix(p[k], q[k], x - a)])); };

/* by scene, as the page stands from left to right: from the one that draws least, when much is asked of it, to the one that draws most. more: how many times as much it draws then */
const ID = { hand: 'today', chip: 'adds', ai: 'beneath', beyond: 'cast' };
const works = Object.fromEntries(Object.entries(ID).map(([scene, id]) => [scene, u => { const answers = Math.round(asked(u)), v = lawOf(id, answers); return { answers, joules: digits(v.watts / v.all * PER), per: PER, watts: digits(v.watts), room: v.room, more: lawOf(id, MOST).watts / lawOf(id, 1).watts }; }]));
/* where on the stack each saves */
const to = { hand: 'package/stack', chip: 'switch/stack~adds', ai: 'package/stack~beneath', beyond: 'machine/stack~cast' };

/* a jar: how wide, how high; the grains fill just under half of the room they lie in, so its level is the power. FULL: how much room a watt has, such that the first eight words of today's machine, the largest
   grains there are, just find room as four on four */
const R = 13, HIGH = 56, FOOT = 4.6, CLOSE = 0.497, LARGE = R / 2.414, FULL = 8 * 4 / 3 * Math.PI * LARGE ** 3 / 377;
const wideOf = volume => Math.cbrt(volume * 3 / 4 / Math.PI), levelOf = watts => watts * FULL / CLOSE / (Math.PI * R * R);

/* Where the grains lie, worked out once for a row of hands and passed through in between: so the same hand always sees the same jar, and nothing moves by itself. From one to the next
   each grain sinks as far as those under it shrink, the new ones come on top, and all of them make room for each other */
const STEPS = 17;
function pile(id, seed) {
  const same = Math.abs(lawOf(id, 1).watts - lawOf(id, MOST).watts) < 1e-6, keys = [...Array(same ? 1 : STEPS)].map((_, i) => between(id, asked(i / (STEPS - 1)))), r = rnd(seed), most = Math.ceil(keys.at(-1).all * STRETCH), at = keys.map(() => new Float32Array(most * 3)), born = new Int32Array(most);
  let p = new Float32Array(most * 3), n = 0, was = null;
  keys.forEach((k, key) => {
    const count = Math.ceil(k.all * STRETCH), each = k.watts / k.all, size = wideOf(each * FULL / STRETCH), top = levelOf(k.watts), sink = was ? Math.min(1, each / was) : 1, from = levelOf(n * each / STRETCH);
    for (let i = 0; i < n; i++) p[i * 3 + 1] *= sink;
    for (let i = n; i < count; i++) { const a = r() * TAU, d = Math.sqrt(r()) * (R - size); p[i * 3] = C(a) * d; p[i * 3 + 1] = mix(from, top, (i - n + 0.5) / (count - n)); p[i * 3 + 2] = S(a) * d; born[i] = key; }
    n = count; was = each; apart(p, n, size, top, key && n > 200 ? 16 : 90); at[key].set(p);
  });
  for (let i = 0; i < most; i++) for (let key = 0; key < born[i]; key++) for (let a = 0; a < 3; a++) at[key][i * 3 + a] = at[born[i]][i * 3 + a];   // before it came: it comes where it will lie
  return { at, most };
}
/* no two in the same place, and none through the glass */
function apart(p, n, size, top, rounds) {
  const cell = size * 2, W = Math.ceil(2 * R / cell) + 1, H = Math.ceil(top / cell) + 1, first = new Int32Array(W * W * H), next = new Int32Array(n), place = (v, m) => clamp(Math.floor(v / cell), 0, m - 1);
  for (let k = 0; k < rounds; k++) {
    first.fill(-1); for (let i = 0; i < n; i++) { const c = place(p[i * 3] + R, W) + W * (place(p[i * 3 + 2] + R, W) + W * place(p[i * 3 + 1], H)); next[i] = first[c]; first[c] = i; }
    for (let i = 0; i < n; i++) {
      const X = place(p[i * 3] + R, W), Y = place(p[i * 3 + 1], H), Z = place(p[i * 3 + 2] + R, W);
      for (let y = Math.max(0, Y - 1); y <= Math.min(H - 1, Y + 1); y++) for (let z = Math.max(0, Z - 1); z <= Math.min(W - 1, Z + 1); z++) for (let x = Math.max(0, X - 1); x <= Math.min(W - 1, X + 1); x++) for (let j = first[x + W * (z + W * y)]; j >= 0; j = next[j]) {
        if (j <= i) continue; const a = p[j * 3] - p[i * 3], b = p[j * 3 + 1] - p[i * 3 + 1], c = p[j * 3 + 2] - p[i * 3 + 2], d = Math.hypot(a, b, c) || 1e-3; if (d >= cell) continue; const push = (cell - d) / d * 0.5;
        p[i * 3] -= a * push; p[i * 3 + 1] -= b * push; p[i * 3 + 2] -= c * push; p[j * 3] += a * push; p[j * 3 + 1] += b * push; p[j * 3 + 2] += c * push;
      }
      const d = Math.hypot(p[i * 3], p[i * 3 + 2]), in_ = R - size; if (d > in_) { p[i * 3] *= in_ / d; p[i * 3 + 2] *= in_ / d; } p[i * 3 + 1] = clamp(p[i * 3 + 1], size, Math.max(size, top - size));
    }
  }
}

const hotOf = c => clamp((c - 32) / 56), warm = (h, from, c) => h.blend(from, HOT, hotOf(c) ** 1.3);
/* one of the four: the jar, its grains, and the machine it stands on, in small: foot(h, group) => (how warm it is) => {…} */
const jar = (scene, seed, foot) => h => {
  const id = ID[scene], g = h.group(), { at, most } = pile(id, seed), fine = most > 900, m = h.many(new h.T.SphereGeometry(0.5, fine ? 9 : 16, fine ? 7 : 12), h.mat('#e2713a', { glow: '#a8340c', rough: 0.7 }), most, g), under = foot(h, g);
  const glass = (geo, y, see) => { const s = h.mesh(geo, h.mat('#cfc6ea', { rough: 0.15, see, two: true }), g); s.position.y = y; s.material.depthWrite = false; return s; };
  glass(new h.T.CylinderGeometry(R + 0.5, R + 0.5, HIGH, 48, 1, true), FOOT + HIGH / 2, 0.13); glass(new h.T.TorusGeometry(R + 0.5, 0.35, 8, 60).rotateX(Math.PI / 2), FOOT + HIGH, 0.6);
  let stood = null;
  return u => {
    const x = asked(u), v = between(id, x), n = v.all * STRETCH, count = Math.min(most, Math.ceil(n - 1e-6)), now = `${v.all.toFixed(4)}|${v.watts.toFixed(4)}`; under(v.warmest); if (now === stood) return; stood = now;
    const k = clamp(u) * (at.length - 1), a = Math.min(at.length - 1, Math.floor(k)), f = k - a, p = at[a], q = at[Math.min(at.length - 1, a + 1)], each = v.watts / v.all / STRETCH * FULL;
    for (let i = 0; i < count; i++) { const s = 2 * wideOf(each * Math.min(1, n - i)); m.put(i, [mix(p[i * 3], q[i * 3], f), FOOT + mix(p[i * 3 + 1], q[i * 3 + 1], f), mix(p[i * 3 + 2], q[i * 3 + 2], f)], [s, s, s]); } m.done(count);
  };
};
const BOARD = '#6d6680', WORKS = '#8d8898';
export default named('efficiency', -9, {
  works, to,
  look: { field: ['#1f1730', '#3a2b4a'], dark: true, night: true, zoom: 1, tilt: 0.2, turn: 0.42, key: 1.5, show: 0.15 },
  /* the chip under it, and the memory beside */
  hand: jar('hand', 11, (h, g) => { const b = boxes(h, g, 2 + 6 * 3); return c => { let q = 0; b.put(q++, [0, 0.6, 0], [42, 1.2, 30], null, BOARD); b.put(q++, [0, 2.9, 0], [29, 3.2, 29], null, warm(h, WORKS, c)); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) b.put(q++, [(i < 3 ? -1 : 1) * 18, 2 + k * 1.4, (i % 3 - 1) * 9.4], [5.4, 1.1, 8], null, warm(h, WOOD, c - 22)); b.done(); }; }),
  /* memory with the adders in it */
  chip: jar('chip', 12, (h, g) => { const b = boxes(h, g, 3 + 2 * 6); return c => { let q = 0; b.put(q++, [0, 0.6, 0], [38, 1.2, 30], null, BOARD); for (let i = 0; i < 2; i++) { b.put(q++, [0, 2 + i * 1.8, 0], [31, 1.4, 28], null, warm(h, WOOD, c)); for (let k = 0; k < 6; k++) b.put(q++, [(k - 2.5) * 4.8, 2 + i * 1.8, 14.2], [2.4, 0.8, 0.8], null, warm(h, WORKS, c)); } b.done(); }; }),
  /* adders under memory */
  ai: jar('ai', 13, (h, g) => { const b = boxes(h, g, 3); return c => { b.put(0, [0, 0.6, 0], [38, 1.2, 30], null, BOARD); b.put(1, [0, 1.9, 0], [31, 1.4, 28], null, warm(h, WORKS, c)); b.put(2, [0, 3.6, 0], [31, 2, 28], null, warm(h, WOOD, c - 3)); b.done(); }; }),
  /* a chip with the mind laid in it as wire */
  beyond: jar('beyond', 14, (h, g) => { const b = boxes(h, g, 2), w = rods(h, g, 9, CU, { metal: 0.3, rough: 0.5 }); for (let i = 0; i < 9; i++) w.rod(i, [(i - 4) * 4, 4.5, -15], [(i - 4) * 4, 4.5, 15], 0.7); w.done(); return c => { b.put(0, [0, 0.6, 0], [40, 1.2, 34], null, BOARD); b.put(1, [0, 2.8, 0], [37, 3.1, 31], null, warm(h, WORKS, c)); b.done(); }; })
});
