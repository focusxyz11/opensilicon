/* The Mind of physics that adds (places/stack/analog.js), and its Machine and Package: places/plates/analog-package.js. What a plate is made of: places/stack/parts.js. How many sums hold: engines/analog.js.

   Nothing here marks what is wrong: both rows are of one cream, and where a sum does not hold there is only an empty hole. To compare is the visitor's. */

import { chance, mix, smooth } from '../stack/parts.js';
import { createPrint } from './mind.js';
import { CHIP, FLOORS, HALF, PACK, floorOf, machine, package_, pieceAt } from './analog-package.js';
import { CHIPS, rightAt } from '../../engines/analog.js';
import { word } from '../../words/index.js';

export { machine, package_ };

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* Mind: in front an answer of this machine, step by step; behind it the same steps on today's. Behind both a hundred sums, a hole for each: where one holds, a peg stands up in it. How often every sum is made
   says how many do, and once enough of them hold, what is said in front is what holds. First the pegs go, one soft wave, and when they lie still the words follow */
const STEPS = ['crates', 'each', 'all', 'bad', 'left'], ENOUGH = 90, EACH = 1.25, READ = 16, GOES = 1.1;   // s for a step, to read them all, to clear them away
/* on a wide page the steps are sentences, and names beside the plate say whose a row is. On a phone there is no room for either: the first two steps are one, all are said shorter (words: small), and before each row stands whose it is.
   from: the first step that is seen; cols: from where to where each lies; whose: where that is said; large: how high letters are; at: where the machine below lies, on a phone where no line from it runs through a word */
const row = (from, gap, ...wide) => wide.map(w => { const c = [from, from + w]; from += w + gap; return c; });
const WIDE = { from: 0, cols: row(-48, 1, 18.4, 18.4, 18.4, 18.4, 18.4), large: 3.5, at: [-40.5, -7.6] }, NARROW = { from: 1, whose: [-48.2, -30.2], cols: [null, ...row(-29.8, 0.6, 16, 24, 16.8, 18.8)], large: 5.4, at: [-26.8, -14.6] }, LAST = STEPS.length - 1, CLOSE = 2, layNow = () => ((globalThis.innerWidth ?? 1e4) <= 900 ? NARROW : WIDE);
const ACROSS = 20, DOWN = 5, WAVE = 0.6, SINKS = 0.34;   // pegs; s for the wave to pass over all of them, and for one to go
const ORDER = list(100, i => i).sort((a, b) => chance(a, 3) - chance(b, 3)), RANK = ORDER.reduce((r, i, n) => { r[i] = n; return r; }, []);   // which holds first: one that did still does when the sums are made more often
export function mind(stage, group, b) {
  let lay = WIDE;
  const written = () => EACH * (STEPS.length - lay.from), loop = () => written() + READ + GOES;   // s until all steps are there, and until it begins again
  const { THREE } = stage, y = 0.5, xOf = k => (lay.cols[k][0] + lay.cols[k][1]) / 2, tall = 1.3, SAYS = [12.2, 19.8], HOLDS = [-4.6, 3], MINE = [-47, -34, y, y + 5.4, -20.2, -11.6], own = 0.125, at = [0, y, 0], door = { at: [0, y + 0.3, 0], wide: 100 * own }, small = [];
  const FIELD = [-19.5, 47.6, y, y + 0.9, -20.2, -6], hole = i => [mix(FIELD[0] + 2.6, FIELD[1] - 2.6, (i % ACROSS) / (ACROSS - 1)), mix(FIELD[4] + 1.8, FIELD[5] - 1.8, Math.floor(i / ACROSS) / (DOWN - 1))];
  b.add('board', -48.6, 48.6, 0, y, -20.6, 20.6);
  for (const z of [SAYS, HOLDS]) b.add('spacer', -48, 48, y, y + 0.14, z[0] + 1.2, z[1] - 1.2);   // what the steps of one answer lie on
  const tileOf = (k, z, h) => [...lay.cols[k], y, y + h, ...z], says = STEPS.map((_, k) => b.add('memory', ...tileOf(k, SAYS, tall))), there = STEPS.map((_, k) => b.add('memory', ...tileOf(k, HOLDS, tall)));
  const pile = list(FLOORS, k => b.add('memory', ...floorOf(MINE, k)));
  b.add('wait', ...FIELD);
  /* the machine below, small, beside the mind */
  const put = (tone, x0, x1, y1, z0, z1, y0 = 0.2) => small.push([b.add(tone, 0, 1, 0, 1, 0, 1), [x0 * own, x1 * own, y + y0, y + y1, z0 * own, z1 * own]]);
  put('spacer', -48, 48, 0.2, -20, 20, 0); put('dark', PACK[0], PACK[1], 0.4, PACK[2], PACK[3]); put('wait', CHIP[0] - HALF[0], CHIP[0] + HALF[0], 0.7, -HALF[1], HALF[1]); for (let i = 0; i < CHIPS; i++) { const [x, z] = pieceAt(i); put('memory', x - HALF[0], x + HALF[0], 0.8, z - HALF[1], z + HALF[1]); }
  b.done();
  const R = 1.08, H = 2.4, round = (geometry, tone, n) => { const m = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ color: tone, roughness: 0.9, metalness: 0 }), n); m.frustumCulled = false; group.add(m); return m; }, m4 = new THREE.Matrix4();
  const holes = round(new THREE.CylinderGeometry(R + 0.3, R + 0.3, 0.06, 24), '#a5a197', 100), pegs = round(new THREE.LatheGeometry([[0, 0], [R, 0], [R, H - 0.3], [R - 0.09, H - 0.09], [R - 0.3, H], [0, H]].map(p => new THREE.Vector2(...p)), 24), '#dcc590', 100);
  pegs.castShadow = pegs.receiveShadow = holes.receiveShadow = true;
  for (let i = 0; i < 100; i++) { const [x, z] = hole(i); holes.setMatrixAt(i, m4.makeTranslation(x, FIELD[3] + 0.01, z)); }
  /* a peg: how far it stands out, 0 to 1, where from, and since when */
  const stands = list(100, () => ({ is: 0, from: 0, to: 0, s: 9 })), late = i => { const [x, z] = hole(i); return WAVE * (0.8 * (x - FIELD[0]) / (FIELD[1] - FIELD[0]) + 0.2 * (FIELD[5] - z) / (FIELD[5] - FIELD[4])); }, lie = i => { const [x, z] = hole(i), p = stands[i].is; pegs.setMatrixAt(i, m4.makeTranslation(x, FIELD[3] - 0.03 - H * (1 - p), z)); };
  stands.forEach((_, i) => lie(i));
  const piece = (a, z, q = LAST) => [lay.cols[a][0], lay.cols[q][1], y, y + tall, ...z], rowOf = z => [piece(lay.from, z, CLOSE - 1), piece(CLOSE, z)];   // looked at closely, it is always the last steps (now): a whole row would get smaller, and in both rows one compares the same
  const seen = k => k >= lay.from, textOf = (who, key) => word(`analog.sum.${lay.whose ? 'small.' : ''}${who}.${key}`), print = createPrint(THREE, group, 2 * STEPS.length + 2), said = STEPS.map(() => ({ is: false, w: 1 }));
  let holds = -1, since = null, lent = 0, away = false, laid = null; const lit = pile.map(() => 0);
  const pieces = { id: 'pieces', door: true };
  function lie_() { [at[0], at[2]] = lay.at; small.forEach(([n, [x0, x1, y0, y1, z0, z1]]) => b.set(n, [at[0] + x0, at[0] + x1, y0, y1, at[2] + z0, at[2] + z1])); door.at = [at[0], y + 0.3, at[2]]; Object.assign(pieces, { boxes: [[at[0] - 48 * own, at[0] + 48 * own, y, y + 1, at[2] - 20 * own, at[2] + 20 * own]], at: [at[0], y + 0.9, at[2]], down: !lay.whose }); }
  lie_();
  const show = on => { away = !on; pile.forEach((n, k) => b.set(n, on ? floorOf(MINE, k) : null)); };
  return {
    update(t, { set: { again = 1 } = {}, dt = 0, real = dt, still } = {}) {
      const by = Math.min(0.1, Math.max(real, 0.004)), soft = k => (still ? 1 : 1 - Math.exp(-by / k)), now = Math.round(rightAt(again)), first = holds < 0; if (lent) lent--; else if (away) show(true);
      if (now !== holds) { stands.forEach((p, i) => { const to = RANK[i] < now ? 1 : 0; if (to !== p.to) Object.assign(p, { to, from: p.is, s: first || still ? 9 : -late(i) }); }); holds = now; if (since !== null && t - since > written()) since = t - written(); }   // whoever changes it has time to read it
      let moves = false;
      stands.forEach((p, i) => { if (p.is === p.to && p.s > SINKS) return; p.s += by; const u = still ? 1 : Math.max(0, Math.min(1, p.s / SINKS)); p.is = mix(p.from, p.to, u < 1 ? smooth(0, 1, u ** 1.4) + (p.to ? 0.07 : 0.03) * Math.sin(Math.PI * smooth(0.55, 1, u)) : 1); if (u < 1) moves = true; lie(i); pegs.instanceMatrix.needsUpdate = true; });   // it goes a little too far, and comes back: that is how one feels it stand
      /* the answer: a step after the other, then a long rest */
      since ??= t - written(); if (t - since > loop()) since = t - (t - since) % loop(); const s = still ? written() + 1 : t - since, right = now >= ENOUGH, out = smooth(written() + READ, loop(), s);
      const deep = s / written() * (FLOORS + 1); pile.forEach((n, k) => { lit[k] = still || deep > FLOORS + 1 ? 0 : smooth(0, 0.35, deep - (FLOORS - 1 - k)) * (1 - smooth(1, 1.5, deep - (FLOORS - 1 - k))); b.tint(n, 'memory', 'work', lit[k]); });   // while it is at work, one floor after the other
      if (laid !== layNow()) { lay = laid = layNow(); print.fit(1e3, lay.large); there.forEach((n, k) => b.set(n, seen(k) ? tileOf(k, HOLDS, tall) : null)); lie_(); }
      print.ease(soft(0.12));
      let waits = moves;
      STEPS.forEach((key, k) => {
        const l = said[k], same = word(`analog.sum.says.${key}`) === word(`analog.sum.holds.${key}`), up = Math.min(smooth(0.45, 0.8, s / EACH - (k - lay.from)), 1 - smooth(0.12 * k, 0.4 + 0.12 * k, out)), z = SAYS[1] - 2.2;
        if (l.is !== right && (same || first || still)) l.is = right;
        if (!waits || l.w < 1) { l.w += ((l.is === right ? 1 : 0) - l.w) * soft(0.11); if (l.is !== right && l.w < 0.04) l.is = right; if (l.is === right && l.w > 0.985) l.w = 1; }
        waits ||= l.is !== right || l.w < 0.6;   // the next one only when this one is there
        b.set(says[k], up > 0.01 && seen(k) ? tileOf(k, SAYS, 0.14 + (tall - 0.14) * up) : null); if (!seen(k)) return;
        print.put(k, textOf(l.is ? 'holds' : 'says', key), '', xOf(k), y + tall * up, z, l.w * smooth(0.6, 1, up)); print.put(STEPS.length + k, textOf('holds', key), '', xOf(k), y + tall, HOLDS[1] - 2.2, 1);
      });
      if (lay.whose) [[SAYS, 'says'], [HOLDS, 'holds']].forEach(([z, who], i) => print.put(2 * STEPS.length + i, textOf(who, 'whose'), '', (lay.whose[0] + lay.whose[1]) / 2, y + 0.2, z[1] - 2.2, 1));
      b.send();
    },
    /* all it has learned, on the way to the machine by f (places/lands/): gone from here until the picture is drawn (null) */
    lends(f) { show(f === null); lent = 1; b.send(); return { floors: pile.map((_, k) => floorOf(MINE, k)), blue: lit.map(l => l * (1 - smooth(0, 0.3, f ?? 0))), tones: ['memory', 'work'] }; },
    sunk: () => stands.map(p => p.to),   // for the tests
    spots: [
      /* on a phone it stands before each row whose it is */
      { id: 'says', get name() { return lay.whose ? undefined : 'says'; }, get boxes() { return rowOf(SAYS); }, now: () => [piece(CLOSE, SAYS)], at: [-20.4, y + 0.4, SAYS[1]], down: true },
      { id: 'holds', get name() { return lay.whose ? undefined : 'holds'; }, get boxes() { return rowOf(HOLDS); }, now: () => [piece(CLOSE, HOLDS)], at: [-21, y + tall, HOLDS[0] + 0.8] },
      { id: 'hundred', name: 'hundred', boxes: [[FIELD[0], FIELD[1], y, FIELD[3] + H, FIELD[4], FIELD[5]]], at: [16, FIELD[3] + H, FIELD[4] + 1.8] },
      { id: 'learned', boxes: [MINE], at: [(MINE[0] + MINE[1]) / 2, MINE[3], (MINE[4] + MINE[5]) / 2] }, pieces
    ], door
  };
}
