/* The Mind and the Machine of physics that adds (places/stack/analog.js); one of its pieces, cut open: places/plates/analog-package.js. What a plate is made of: places/stack/parts.js. How many sums hold: engines/analog.js.

   Nothing on these plates marks what is wrong: both rows of the Mind are of one cream, and a sum that does not hold is a peg that stands as calmly as the others. To compare is the visitor's. */

import { chance, createBalls, mix, smooth, wayOf } from '../stack/parts.js';
import { createPrint } from './mind.js';
import { CHIPS, FULL, rightAt } from '../../engines/analog.js';
import { word } from '../../words/index.js';

export { package_ } from './analog-package.js';

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)), FLOORS = 6;
/* the mind lies in as many floors on both plates, so that nothing of it changes on its way down: the k-th of them in a pile from y0 to y1 */
const floorOf = ([x0, x1, y0, y1, z0, z1], k) => { const each = (y1 - y0) / (FLOORS - 0.22); return [x0, x1, y0 + k * each, y0 + (k + 0.78) * each, z0, z1]; };

/* where things stand on the Machine, for that plate and for the small one at the foot of the mind: a package of today at the left, with a chip as large as a piece and five stacks, and the eight at the right */
const HALF = [6, 7], CHIP = [-32.5, 0], PACK = [-47.4, -17.6, -13.4, 13.4], STACKS = [[-42.7, 8], [-42.7, 0], [-42.7, -8], [-22.3, 8.4], [-22.3, -8.4]], pieceAt = i => [-6 + (i % 4) * 15, i < 4 ? -11 : 11];

/* Mind: in front an answer of this machine, step by step; behind it the same steps on today's. Behind both a hundred sums, a peg for each: one that holds has gone into its hole. How often every sum is made
   says how many do, and once enough of them hold, what is said in front is what holds. First the pegs go, one soft wave, and when they lie still the words follow */
const STEPS = ['crates', 'each', 'all', 'bad', 'left'], ENOUGH = 90, EACH = 1.25, WRITTEN = EACH * STEPS.length, READ = 16, GOES = 1.1, LOOP = WRITTEN + READ + GOES, LARGE = 3.5;   // s for a step, all of them, to read them, to clear them away; how high letters are
const ACROSS = 20, DOWN = 5, WAVE = 0.6, SINKS = 0.34;   // pegs; s for the wave to pass over all of them, and for one to go
const ORDER = list(100, i => i).sort((a, b) => chance(a, 3) - chance(b, 3)), RANK = ORDER.reduce((r, i, n) => { r[i] = n; return r; }, []);   // which holds first: one that did still does when the sums are made more often
export function mind(stage, group, b) {
  const { THREE } = stage, y = 0.5, step = 19.4, half = 9.2, xOf = k => (k - 2) * step, tall = 2, SAYS = [11.6, 19.6], HOLDS = [0.4, 8.4], MINE = [-47, -33.6, y, y + 5.6, -19.8, -9.4], own = 0.13, at = [-40.3, y, -5.2];
  const FIELD = [-25.5, 47.6, y, y + 0.9, -19.6, -3.6], hole = i => [mix(FIELD[0] + 2.6, FIELD[1] - 2.6, (i % ACROSS) / (ACROSS - 1)), mix(FIELD[4] + 1.9, FIELD[5] - 1.9, Math.floor(i / ACROSS) / (DOWN - 1))];
  b.add('board', -48.6, 48.6, 0, y, -20.6, 20.6);
  for (const z of [SAYS, HOLDS]) b.add('spacer', xOf(0) - half, xOf(4) + half, y, y + 0.14, z[0] + 1.2, z[1] - 1.2);   // what the steps of one answer lie on
  const tileOf = (k, z, h) => [xOf(k) - half, xOf(k) + half, y, y + h, ...z], says = STEPS.map((_, k) => b.add('memory', ...tileOf(k, SAYS, tall))); STEPS.forEach((_, k) => b.add('memory', ...tileOf(k, HOLDS, tall)));
  const pile = list(FLOORS, k => b.add('memory', ...floorOf(MINE, k)));
  b.add('wait', ...FIELD);
  /* the machine below, small, at the foot of the mind */
  const put = (tone, x0, x1, y1, z0, z1, y0 = 0.2) => b.add(tone, at[0] + x0 * own, at[0] + x1 * own, y + y0, y + y1, at[2] + z0 * own, at[2] + z1 * own);
  put('spacer', -48, 48, 0.2, -20, 20, 0); put('dark', PACK[0], PACK[1], 0.4, PACK[2], PACK[3]); put('wait', CHIP[0] - HALF[0], CHIP[0] + HALF[0], 0.7, -HALF[1], HALF[1]); for (let i = 0; i < CHIPS; i++) { const [x, z] = pieceAt(i); put('memory', x - HALF[0], x + HALF[0], 0.8, z - HALF[1], z + HALF[1]); }
  b.done();
  const R = 1.18, H = 2.3, round = (geometry, tone, n) => { const m = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ color: tone, roughness: 0.9, metalness: 0 }), n); m.frustumCulled = false; group.add(m); return m; }, m4 = new THREE.Matrix4();
  const holes = round(new THREE.CylinderGeometry(R + 0.3, R + 0.3, 0.06, 24), '#a5a197', 100), pegs = round(new THREE.LatheGeometry([[0, 0], [R, 0], [R, H - 0.3], [R - 0.09, H - 0.09], [R - 0.3, H], [0, H]].map(p => new THREE.Vector2(...p)), 24), '#dcc590', 100);
  pegs.castShadow = pegs.receiveShadow = holes.receiveShadow = true;
  for (let i = 0; i < 100; i++) { const [x, z] = hole(i); holes.setMatrixAt(i, m4.makeTranslation(x, FIELD[3] + 0.01, z)); }
  /* a peg: how far it is in, 0 to 1, where from, and since when */
  const stands = list(100, () => ({ is: 0, from: 0, to: 0, s: 9 })), late = i => { const [x, z] = hole(i); return WAVE * (0.8 * (x - FIELD[0]) / (FIELD[1] - FIELD[0]) + 0.2 * (FIELD[5] - z) / (FIELD[5] - FIELD[4])); }, lie = i => { const [x, z] = hole(i), p = stands[i].is; pegs.setMatrixAt(i, m4.makeTranslation(x, FIELD[3] + 0.1 - H * p, z)); };
  const print = createPrint(THREE, group, 2 * STEPS.length), said = STEPS.map(() => ({ is: false, w: 1 })); print.fit(1e3, LARGE);
  let holds = -1, since = null, lent = 0, away = false, blue = 0;
  const lay = on => { away = !on; pile.forEach((n, k) => b.set(n, on ? floorOf(MINE, k) : null)); };
  return {
    update(t, { set: { again = 1 } = {}, dt = 0, real = dt, still } = {}) {
      const by = Math.min(0.1, Math.max(real, 0.004)), soft = k => (still ? 1 : 1 - Math.exp(-by / k)), now = Math.round(rightAt(again)), first = holds < 0; if (lent) lent--; else if (away) lay(true);
      if (now !== holds) { stands.forEach((p, i) => { const to = RANK[i] < now ? 1 : 0; if (to !== p.to) Object.assign(p, { to, from: p.is, s: first || still ? 9 : -late(i) }); }); holds = now; if (since !== null && t - since > WRITTEN) since = t - WRITTEN; }   // whoever changes it has time to read it
      let moves = false;
      stands.forEach((p, i) => { if (p.is === p.to && p.s > SINKS) return; p.s += by; const u = still ? 1 : Math.max(0, Math.min(1, p.s / SINKS)); p.is = mix(p.from, p.to, u < 1 ? smooth(0, 1, u ** 1.4) + (p.to ? 0.07 : 0.03) * Math.sin(Math.PI * smooth(0.55, 1, u)) : 1); if (u < 1) moves = true; lie(i); pegs.instanceMatrix.needsUpdate = true; });   // it goes a little too far, and comes back: that is how one feels it fit
      /* the answer: a step after the other, then a long rest */
      since ??= t - WRITTEN; if (t - since > LOOP) since += LOOP; const s = still ? WRITTEN + 1 : t - since, right = now >= ENOUGH, out = smooth(WRITTEN + READ, LOOP, s);
      const work = s < WRITTEN ? smooth(0, 0.3, s) * smooth(WRITTEN, WRITTEN - 0.5, s) : 0; if (Math.abs(work - blue) > 1e-3 || work === 0) { blue = work; pile.forEach(n => b.tint(n, 'memory', 'work', 0.55 * blue)); }
      print.ease(soft(0.12));
      let waits = moves;
      STEPS.forEach((key, k) => {
        const l = said[k], same = word(`analog.sum.says.${key}`) === word(`analog.sum.holds.${key}`), up = Math.min(smooth(0.45, 0.8, s / EACH - k), 1 - smooth(0.12 * k, 0.4 + 0.12 * k, out)), z = SAYS[1] - 2.6;
        if (l.is !== right && (same || first || still)) l.is = right;
        if (!waits || l.w < 1) { l.w += ((l.is === right ? 1 : 0) - l.w) * soft(0.11); if (l.is !== right && l.w < 0.04) l.is = right; if (l.is === right && l.w > 0.985) l.w = 1; }
        waits ||= l.is !== right || l.w < 0.6;   // the next one only when this one is there
        b.set(says[k], up > 0.01 ? tileOf(k, SAYS, 0.14 + (tall - 0.14) * up) : null);
        print.put(k, word(`analog.sum.${l.is ? 'holds' : 'says'}.${key}`), '', xOf(k), y + tall * up, z, l.w * smooth(0.6, 1, up)); print.put(STEPS.length + k, word(`analog.sum.holds.${key}`), '', xOf(k), y + tall, HOLDS[1] - 2.6, 1);
      });
      b.send();
    },
    /* all it has learned, on the way to the machine by f (places/lands/): gone from here until the picture is drawn (null) */
    lends(f) { lay(f === null); lent = 1; b.send(); return { floors: pile.map((_, k) => floorOf(MINE, k)), blue: pile.map(() => 0.55 * blue * (1 - smooth(0, 0.3, f ?? 0))), tones: ['memory', 'work'] }; },
    sunk: () => stands.map(p => p.to),   // for the tests
    spots: [
      { id: 'says', name: 'says', boxes: STEPS.map((_, k) => tileOf(k, SAYS, tall)), at: [xOf(0) - 2, y + 0.4, SAYS[1]], down: true },
      { id: 'holds', name: 'holds', boxes: STEPS.map((_, k) => tileOf(k, HOLDS, tall)), at: [xOf(0) + half - 0.6, y + tall, HOLDS[0] + 0.6] },
      { id: 'hundred', name: 'hundred', boxes: [[FIELD[0], FIELD[1], y, FIELD[3] + H, FIELD[4], FIELD[5]]], at: [12, FIELD[3] + 1, FIELD[4]] },
      { id: 'learned', boxes: [MINE], at: [(MINE[0] + MINE[1]) / 2, MINE[3], (MINE[4] + MINE[5]) / 2] },
      { id: 'pieces', boxes: [[at[0] - 48 * own, at[0] + 48 * own, y, y + 1, at[2] - 20 * own, at[2] + 20 * own]], at: [at[0], y + 0.9, at[2]], door: true, down: true }
    ],
    door: { at: [at[0], y + 0.3, at[2]], wide: 100 * own }
  };
}

/* Machine: a package of today for what is new with every word, and eight pieces that hold the mind and add. A word goes out to one of them, back to the big chip, out to the next: one thing at a time, and only where it is something works.
   The memory beside the big chip holds nothing but what the answers have said: as much of it is filled as they take */
const GO = 1.5, ASKS = 0.8, THINKS = 1, TURN = 2 * GO + ASKS + THINKS;   // s: there, or back; in the piece; in the big chip
export function machine(stage, group, b) {
  const y = 0.8, low = y + 0.5, HIGH = 4.2, on = y + 0.9, side = 3.3, deep = 3.6, LEVELS = 8, bodyOf = i => { const [x, z] = pieceAt(i); return [x - HALF[0], x + HALF[0], low, low + HIGH, z - HALF[1], z + HALF[1]]; };
  b.add('board', -48.6, 48.6, 0, y, -20.4, 20.4); b.add('dark', PACK[0], PACK[1], y, on, PACK[2], PACK[3]); b.add('silicon', PACK[0] + 1, PACK[1] - 1, on, on + 0.3, PACK[2] + 0.9, PACK[3] - 0.9);
  b.add('copper', PACK[1], pieceAt(3)[0] + 0.8, y, y + 0.22, -0.8, 0.8); for (let i = 0; i < CHIPS; i++) { const [x, z] = pieceAt(i), s = Math.sign(z); b.add('copper', x - 0.8, x + 0.8, y, y + 0.22, ...(s < 0 ? [-HALF[1], -0.8] : [0.8, HALF[1]])); }
  b.add('contact', CHIP[0] - HALF[0], CHIP[0] + HALF[0], on + 0.3, on + 1.1, -HALF[1], HALF[1]); const core = b.add('wait', CHIP[0] - HALF[0] + 0.5, CHIP[0] + HALF[0] - 0.5, on + 1.1, on + 1.8, -HALF[1] + 0.5, HALF[1] - 0.5);
  /* the memory: pale where it is empty. What is said goes in from the top of the first stack, where one sees it */
  const each = 0.62, foot = on + 0.7, room = STACKS.flatMap(([x, z]) => { b.add('contact', x - side - 0.2, x + side + 0.2, on + 0.3, foot, z - deep - 0.2, z + deep + 0.2); return list(LEVELS, k => [x - side, x + side, foot + (LEVELS - 1 - k) * each, foot + (LEVELS - 1 - k + 0.78) * each, z - deep, z + deep]); }); room.forEach(q => b.add('spacer', ...q)); const full = room.map(() => b.add('memory'));
  const pieces = list(CHIPS, i => { const q = bodyOf(i); b.add('dark', q[0] - 0.4, q[1] + 0.4, y, low, q[4] - 0.4, q[5] + 0.4); return { floors: list(FLOORS, k => b.add('memory', ...floorOf(q, k))), lid: b.add('wait', q[0] + 1.3, q[1] - 1.3, q[3], q[3] + 0.5, q[4] + 1.3, q[5] - 1.3), lit: 0 }; });
  b.done();
  const ball = createBalls(stage, group, 1, 'moves'), ways = list(CHIPS, i => { const [x, z] = pieceAt(i), h = y + 1.35; return wayOf([[CHIP[0] + HALF[0] - 1, h, 0], [x, h, 0], [x, h, Math.sign(z) * (Math.abs(z) - HALF[1] + 1.4)]]); }), order = [4, 0, 5, 1, 6, 2, 7, 3];
  let come = 1, asked = 0, lit = 0, said = -1;
  return {
    update(t, { set: { answers = 1 } = {}, dt = 0, still } = {}) {
      const soft = k => (still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / k)); if (asked) asked--; else come = 1; const here = smooth(0.84, 0.94, come);
      const u = still ? THINKS + 0.62 * GO : t % TURN, who = order[still ? 2 : Math.floor(t / TURN) % CHIPS], out = u - THINKS, back = u - THINKS - GO - ASKS, p = back > 0 ? 1 - smooth(0, GO, back) : smooth(0, GO, out);
      ball.put(0, ...ways[who].at(p), here * 1.25 * smooth(0, 0.05, p) * smooth(1, 0.96, p)); ball.send();
      lit += ((u < THINKS || u > TURN - 0.15 || still ? 1 : 0) - lit) * soft(0.22); b.tint(core, 'wait', 'work', (0.25 + 0.75 * lit) * here);
      pieces.forEach((q, i) => { q.lit += ((i === who && (still || (u > THINKS + GO - 0.12 && u < THINKS + GO + ASKS)) ? 1 : 0) - q.lit) * soft(0.2); const l = 0.72 * q.lit; q.floors.forEach(n => (here < 1 ? b.tint(n, 'spacer', 'memory', here) : b.tint(n, 'memory', 'work', l))); b.tint(q.lid, 'wait', 'work', l); });
      if (Math.abs(answers - said) > 1e-3) { said = said < 0 || still ? answers : said + (answers - said) * soft(0.2); const much = room.length * Math.min(1, said / FULL); full.forEach((n, i) => { const f = Math.max(0, Math.min(1, much - i)), q = room[i]; b.set(n, f > 0.004 ? [q[0] - 0.05, mix(q[0], q[1] + 0.05, f), q[2], q[3] + 0.04, q[4] - 0.05, q[5] + 0.05] : null); }); }
      b.send();
    },
    /* an eighth of the mind into each piece, a part of every floor of it (places/lands/) */
    holds(f) { come = f; asked = 1; return { layers: false, places: list(CHIPS, i => { const q = bodyOf(i); return { over: [q[0], q[1], y + 9, y + 9 + HIGH, q[4], q[5]], in: q.map((v, k) => v + (k % 2 ? 0.03 : -0.03)) }; }) }; },
    spots: [
      { id: 'pieces', name: 'pieces', boxes: list(CHIPS, i => { const q = bodyOf(i); return [q[0] - 0.4, q[1] + 0.4, y, q[3] + 0.5, q[4] - 0.4, q[5] + 0.4]; }), at: [pieceAt(2)[0], low + HIGH + 0.5, pieceAt(2)[1] - 5] },
      { id: 'rest', name: 'rest', boxes: [[PACK[0], PACK[1], y, foot + LEVELS * each, PACK[2], PACK[3]]], at: [CHIP[0], on + 1.8, -5] },
      { id: 'said', name: 'said', boxes: STACKS.map(([x, z]) => [x - side - 0.2, x + side + 0.2, on + 0.3, foot + LEVELS * each, z - deep - 0.2, z + deep + 0.2]), at: [STACKS[0][0], on + 0.6, STACKS[0][1] + deep], down: true },
      { id: 'way', name: 'way', boxes: [[PACK[1], pieceAt(3)[0] + 0.8, y, y + 2.4, -1.6, 1.6]], at: [-14.8, y + 0.3, 0] },
      { id: 'piece', boxes: [[...[pieceAt(5)[0] - HALF[0] - 0.4, pieceAt(5)[0] + HALF[0] + 0.4], y, low + HIGH + 0.6, pieceAt(5)[1] - HALF[1] - 0.4, pieceAt(5)[1] + HALF[1] + 0.4]], at: [pieceAt(5)[0], low + HIGH + 0.5, pieceAt(5)[1]], door: true, down: true }
    ],
    door: { at: [pieceAt(5)[0], low + HIGH + 0.5, pieceAt(5)[1]], wide: 2 * HALF[0] }
  };
}
