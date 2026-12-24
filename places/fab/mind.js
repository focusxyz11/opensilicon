/* A mind being taught. Every bar is one of its 64 numbers (engines/learn.js), as tall as the number is large: a row for the word
   that was just said, a column for the word that may come next. Nothing here is drawn by hand: the bars, the light on a row,
   which is how likely each word is, and the sentence all come from the engine. At last the view steps back, and the 64 are one
   small piece among those of a mind of today. */

import { stepsOf } from './way.js';
import { lookOf } from './look.js';
import { TONES } from '../stack/parts.js';
import { WORDS, LAST, pairAt, numbersAt, chancesOf, saysFrom } from '../../engines/learn.js';

export const WAY = stepsOf([['chance', 1.2], ['read', 3.4], ['again', 2.6], ['says', 1.6], ['many', 1.4]]);
const P = 10, HALF = 3.5, FIELD = 6, FIRST = 7, WIDE = WORDS * P + 14;   // drawn: how far the bars stand apart, and how many tiles lie on each side of them at last. FIRST: the words of the first sentence, read one by one
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const placeOf = i => (i - (WORDS - 1) / 2) * P;
const LOW = -2.6, tall = v => Math.max(0.7, (v - LOW) * 3.4);
/* how many words it has read at a moment: one by one at first, then faster and faster */
export const readAt = (i, p) => (i < 1 ? 0 : i === 1 ? p * FIRST : i === 2 ? FIRST + (LAST - FIRST) * p ** 2.4 : LAST);

export function createMind(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group();
  scene.add(group);
  const look = lookOf(kit, 'glass'), bars = kit.mesh(group, WORDS * WORDS, look), base = kit.mesh(group, 1, lookOf(kit, 'glass')), tone = new THREE.Color(), cream = new THREE.Color(TONES.memory), pale = new THREE.Color('#e3e6ec'), blue = new THREE.Color(TONES.work), warm = new THREE.Color(TONES.moves);
  for (let n = 0; n < WORDS * WORDS; n++) bars.setColorAt(n, cream);
  base.setColorAt(0, tone.set('#fbf9f4'));
  /* the others: each tile stands for 64 numbers more; they fade with the distance, so that they are a ground and not a pattern */
  const far = []; for (let z = -FIELD; z <= FIELD; z++) for (let x = -FIELD; x <= FIELD; x++) if ((x || z) && Math.hypot(x, z) <= FIELD + 0.2) far.push([x, z, Math.hypot(x, z) / FIELD]);
  const rest = kit.mesh(group, far.length, lookOf(kit, 'glass'), false), paper = new THREE.Color('#f3f0e8');
  far.forEach((f, n) => rest.setColorAt(n, tone.copy(cream).lerp(paper, 0.25 + 0.7 * smooth(0.1, 1, f[2]))));
  const plain = m => { m.color.set('#ffffff'); m.userData.side.set('#e9e6de'); m.opacity = 1; };
  group.visible = false;
  let clock = 0, start = 0, said = [], names = [], gone = false, knows = numbersAt(0), stands = [], tiles = [];

  return {
    group, way: WAY, round: () => 0,
    /* a word of the row that is clicked: it goes on from there */
    ask(k) { start = k; clock = 0; },
    say: () => (gone ? [] : said),
    /* every number, by its place, and the others round them */
    things: () => [...stands.map((b, n) => ({ id: 'number', n, boxes: [b], least: 0.5 })), ...(tiles.length ? [{ id: 'others', boxes: tiles, entire: true }] : [])],
    /* what a number says just now: after which word, which comes, and how likely */
    tells: n => { const r = Math.floor(n / WORDS), k = n % WORDS; return { row: r, column: k, chance: chancesOf(knows, r)[k] }; },
    names: () => names,
    update({ i, p }, { dt = 0, still = false, small = false } = {}) {
      clock += dt;
      const read = readAt(i, p), whole = Math.floor(read), part = read - whole, a = numbersAt(whole), c = numbersAt(Math.min(LAST, whole + 1)), w = Array.from(a, (v, n) => mix(v, c[n], smooth(0.45, 0.95, part)));
      knows = w; stands = []; tiles = [];
      const up = i ? 1 : smooth(0.05, 0.9, p), back = i === 4 ? smooth(0, 1, p) : 0;
      said = saysFrom(whole, start); gone = back > 0.02;
      /* which row is in use: the pair that is being read, or the word its own sentence has come to */
      const reading = i === 1, beat = still ? 0 : clock / 1.1, at = Math.floor(beat) % (said.length - 1), pair = reading ? pairAt(whole) : [said[at], said[at + 1]], f = reading ? smooth(0, 0.2, part) * (1 - smooth(0.9, 1, part)) : still ? 1 : smooth(0, 0.25, beat % 1) * (1 - smooth(0.85, 1, beat % 1));
      const guess = chancesOf(w, pair[0]), show = (i > 0 || p > 0.9 ? 1 : 0) * (1 - smooth(0, 0.3, back)) * f;
      for (let r = 0; r < WORDS; r++) for (let k = 0; k < WORDS; k++) {
        const n = r * WORDS + k, h = mix(8, tall(w[n]), smooth(0.04 * (r + k) / 2, 0.04 * (r + k) / 2 + 0.6, up)), x = placeOf(k), z = placeOf(r), mine = r === pair[0];
        kit.set(bars, n, stands[n] = [x - HALF, x + HALF, 0, h, z - HALF, z + HALF]);
        tone.copy(cream);
        if (mine) tone.lerp(pale, show).lerp(blue, show * Math.min(1, 1.15 * guess[k]));
        /* what really came is told to it, in the colour of numbers on their way: this one is pulled up, its row goes down */
        if (reading && mine && k === pair[1]) tone.lerp(warm, smooth(0.35, 0.5, part) * f);
        bars.setColorAt(n, tone);
      }
      kit.sent(bars); bars.instanceColor.needsUpdate = true;
      const g = WIDE / 2 - 2; kit.set(base, 0, [-g, g, -2, 0, -g, g]); kit.sent(base); base.instanceColor.needsUpdate = true;
      rest.visible = back > 0.01;
      if (rest.visible) { far.forEach(([x, z, d], n) => { const s = smooth(d * 0.7, d * 0.7 + 0.3, back) * (1 - 0.45 * smooth(0.5, 1, d)); const q = [x * WIDE - g * s, x * WIDE + g * s, -2, 5, z * WIDE - g * s, z * WIDE + g * s]; if (s > 0.01) tiles.push(q); kit.set(rest, n, s > 0.01 ? q : null); }); kit.sent(rest); rest.instanceColor.needsUpdate = true; }
      for (const m of [look, base.material, rest.material]) plain(m);
      const names_ = (1 - smooth(0, 0.15, back)) * smooth(0, 0.5, up + 0.3);
      names = names_ > 0 ? [...Array(WORDS).keys()].flatMap(k => [
        { word: k, row: true, at: [placeOf(0) - HALF - 9, 0, placeOf(k)], w: names_, on: k === pair[0] ? show : 0 },
        { word: k, row: false, at: [placeOf(k), 0, placeOf(WORDS - 1) + HALF + (k % 2 ? 15 : 7)], w: names_, on: k === pair[1] ? show * (reading ? smooth(0.35, 0.5, part) : smooth(0.3, 0.6, beat % 1)) : 0 }
      ]) : [];
      return { high: mix(30, 40, back), side: small ? mix(-13, 0, back) : 0, broad: mix(small ? 158 : 132, WIDE * 13.5, back), mid: mix(0, 4, back), deep: mix(118, WIDE * 13, back), tilt: mix(0.82, 0.62, back), turn: mix(0.18, 0.4, back) };
    }
  };
}
