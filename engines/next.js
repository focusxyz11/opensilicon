/* A whole mind, only a very small one: it knows twenty words, is given the last eight and says how likely each of the
   twenty is to come next. It is made as a large one is: every word is a list of numbers, and so is every place in the row;
   the last word is held against each one before it (one look back: softmax of Q K / √d, times V); what it finds is added
   to it, goes through one small layer of sums, and comes out as a chance for every word.
   It has really learned: it read sentences made by a small rule (`tells`) and every number in it was moved, a little at a
   time, down the slope of its error. teach() does that again from nothing, in a second or two, and gives the numbers that
   are kept in engines/data/next.js. While it learned, some words were covered up now and then, so that it knows what
   to say with a gap in the row. Which words they are is said in words/en/mind.js, by the same keys. */

import { LEARNED } from './data/next.js';
import { coarser } from './fine.js';

export const WORDS = ['the', 'hungry', 'tired', 'cold', 'dog', 'cat', 'child', 'runs', 'walks', 'home', 'away', 'and', 'eats', 'sleeps', 'finds', 'bone', 'fish', 'bread', 'fire', 'stop'];
/* words of one kind, each of which can stand where another does */
export const KINDS = [['hungry', 'tired', 'cold'], ['dog', 'cat', 'child'], ['runs', 'walks'], ['home', 'away'], ['eats', 'sleeps', 'finds'], ['bone', 'fish', 'bread', 'fire'], ['the', 'and', 'stop']].map(l => l.map(w => WORDS.indexOf(w)));
export const kindOf = w => KINDS.find(l => l.includes(w));
/* the word that stands in for the one at i when it is changed: the next of its kind, but none that stands beside it already, for no sentence says "the the" */
export const swapOf = (row, i) => { const kind = kindOf(row[i]), at = kind.indexOf(row[i]), others = [...kind.slice(at + 1), ...kind.slice(0, at)]; return others.find(w => w !== row[i - 1] && w !== row[i + 1]) ?? others[0]; };
export const BACK = 8, LAST = BACK - 1;   // how many words it is given, and which of them asks
export const row = said => said.split(' ').map(w => WORDS.indexOf(w));

const V = WORDS.length, D = 12, K = 8, H = 16;
/* where each part of it lies in one long list of numbers */
const PARTS = [['word', V * D], ['place', BACK * D], ['asks', D * K], ['fits', D * K], ['gives', D * D], ['into', H * D], ['level', H], ['out', D * H], ['says', V * D], ['often', V]];
const AT = {}; export const NUMBERS = PARTS.reduce((n, [id, long]) => { AT[id] = n; return n + long; }, 0);

/* one word worked out. m: its numbers; words: BACK of them, the newest last; covered: which are covered up. Gives how much
   it looks at each word (looks), what comes out (sums, one for each word it knows), and what learning needs on the way */
function think(m, words, covered = []) {
  const e = words.map((w, i) => Float64Array.from({ length: D }, (_, d) => m[AT.word + w * D + d] + m[AT.place + i * D + d])), asks = new Float64Array(K), fits = [], looks = new Float64Array(BACK);
  for (let k = 0; k < K; k++) for (let d = 0; d < D; d++) asks[k] += m[AT.asks + d * K + k] * e[LAST][d];
  let top = -Infinity, all = 0;
  const seen = [];
  for (let i = 0; i < LAST; i++) {
    if (covered[i]) continue;
    const f = new Float64Array(K); let s = 0;
    for (let k = 0; k < K; k++) { for (let d = 0; d < D; d++) f[k] += m[AT.fits + d * K + k] * e[i][d]; s += f[k] * asks[k]; }
    fits[i] = f; looks[i] = s / Math.sqrt(K); top = Math.max(top, looks[i]); seen.push(i);
  }
  for (const i of seen) all += looks[i] = Math.exp(looks[i] - top);
  for (const i of seen) looks[i] /= all;
  const mixed = new Float64Array(D), x = e[LAST].slice(), h = new Float64Array(H), sums = new Float64Array(V);
  for (const i of seen) for (let d = 0; d < D; d++) mixed[d] += looks[i] * e[i][d];
  for (let d = 0; d < D; d++) for (let g = 0; g < D; g++) x[d] += m[AT.gives + d * D + g] * mixed[g];
  for (let j = 0; j < H; j++) { let s = m[AT.level + j]; for (let d = 0; d < D; d++) s += m[AT.into + j * D + d] * x[d]; h[j] = Math.tanh(s); }
  const y = x.slice();
  for (let d = 0; d < D; d++) for (let j = 0; j < H; j++) y[d] += m[AT.out + d * H + j] * h[j];
  for (let w = 0; w < V; w++) { sums[w] = m[AT.often + w]; for (let d = 0; d < D; d++) sums[w] += m[AT.says + w * D + d] * y[d]; }
  return { looks, sums, e, asks, fits, seen, mixed, h, y };
}

/* chances from sums, at a daring: 1 as it learned them, more and they grow alike, at 0 the likeliest takes all */
export function chancesOf(sums, daring = 1) {
  const top = Math.max(...sums);
  if (daring < 1e-3) return Float64Array.from(sums, (s, w) => (w === sums.indexOf(top) ? 1 : 0));
  const e = Float64Array.from(sums, s => Math.exp((s - top) / daring)), all = e.reduce((a, b) => a + b, 0);
  return e.map(v => v / all);
}
/* a ball falls at u, 0 to 1, on the chances laid side by side: the word whose piece it lands on */
export function landsOn(chances, u) { let w = 0; while (w < V - 1 && (u -= chances[w]) >= 0) w++; while (!chances[w]) w--; return w; }
/* what the small mind makes of a row: { looks, sums }. m: other numbers than those it learned, for a test */
export const thinks = (words, covered, m = LEARNED) => { const { looks, sums } = think(m, words, covered); return { looks, sums }; };

/* the numbers it learned, kept in fewer bits (engines/fine.js): each part of it by itself, for one is made of larger numbers than another */
const KEPT = new Map([[16, LEARNED]]);
export function keptIn(bits) {
  if (!KEPT.has(bits)) KEPT.set(bits, Float64Array.from(PARTS.flatMap(([id, long]) => [...coarser(LEARNED.slice(AT[id], AT[id] + long), bits)])));
  return KEPT.get(bits);
}

/* the sentences it read. Each part of the rule is what may come and how often; roll() gives 0 to 1 */
const FOOD = { dog: { bone: 80, fish: 8, bread: 12 }, cat: { bone: 6, fish: 84, bread: 10 }, child: { bone: 3, fish: 17, bread: 80 } };
const DOES = { hungry: { eats: 80, finds: 13, sleeps: 7 }, tired: { sleeps: 80, eats: 12, finds: 8 }, cold: { finds: 74, sleeps: 16, eats: 10 } };
const GOES = { hungry: { runs: 80, walks: 20 }, tired: { runs: 14, walks: 86 }, cold: { runs: 62, walks: 38 } };
const ON = { hungry: { and: 93, stop: 7 }, tired: { and: 72, stop: 28 }, cold: { and: 84, stop: 16 } };   // whether the sentence goes on
const TO = { hungry: { home: 60, away: 40 }, tired: { home: 86, away: 14 }, cold: { home: 74, away: 26 } };
export function* tells(roll) {
  const one = of => { let u = roll() * Object.values(of).reduce((a, b) => a + b, 0); for (const [w, n] of Object.entries(of)) if ((u -= n) < 0) return w; };
  for (;;) {
    const how = one({ hungry: 40, tired: 32, cold: 28 }), who = one({ dog: 38, cat: 34, child: 28 });
    yield* ['the', how, who, one(GOES[how]), one(TO[how])];
    if (one(ON[how]) === 'and') {
      yield 'and';
      const does = one(DOES[how]);
      yield does;
      if (does !== 'sleeps') {
        if (roll() < (who === 'child' ? 0.3 : 0.06)) yield 'bread';
        else yield* ['the', one(does === 'finds' ? { fire: 82, bread: 10, fish: 8 } : FOOD[who])];
        if (roll() < 0.18) yield* ['and', 'sleeps'];
      }
    }
    yield 'stop';
  }
}
export const dice = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* it learns: numbers thrown at random, then `steps` times a handful of rows is read, and every number goes a little down
   the slope of the error (Adam), and a little toward nothing, so that it keeps no more than it needs */
export function teach({ seed = 8, steps = 2500, rate = 0.02, wane = 0.01, hides = 0.1 } = {}) {
  const roll = dice(seed), bell = () => Math.sqrt(-2 * Math.log(1 - roll())) * Math.cos(2 * Math.PI * roll()), text = tells(roll), MANY = 24;
  const m = new Float64Array(NUMBERS), g = new Float64Array(NUMBERS), one = new Float64Array(NUMBERS), two = new Float64Array(NUMBERS);
  for (let i = 0; i < AT.level; i++) m[i] = bell() * 0.3;
  for (let i = AT.out; i < AT.often; i++) m[i] = bell() * 0.3;
  let words = Array.from({ length: BACK }, () => WORDS.indexOf(text.next().value));
  for (let s = 1; s <= steps; s++) {
    g.fill(0);
    for (let n = 0; n < MANY; n++) {
      const right = WORDS.indexOf(text.next().value), t = think(m, words, words.map(() => roll() < hides));
      slope(m, g, words, t, right);
      words = [...words.slice(1), right];
    }
    const r = rate * Math.min(1, s / 100) * (0.5 + 0.5 * Math.cos(Math.PI * s / steps));
    for (let i = 0; i < NUMBERS; i++) { const v = g[i] / MANY; one[i] += 0.1 * (v - one[i]); two[i] += 0.001 * (v * v - two[i]); m[i] -= r * (one[i] / (1 - 0.9 ** s) / (Math.sqrt(two[i] / (1 - 0.999 ** s)) + 1e-8)) + r * wane * m[i]; }
  }
  return m;
}
/* which way each number would have to go for the word that really came to be likelier, added to g */
function slope(m, g, words, t, right) {
  const off = chancesOf(t.sums), y = new Float64Array(D), x = new Float64Array(D), mixed = new Float64Array(D), asks = new Float64Array(K);
  off[right] -= 1;
  for (let w = 0; w < V; w++) { g[AT.often + w] += off[w]; for (let d = 0; d < D; d++) { g[AT.says + w * D + d] += off[w] * t.y[d]; y[d] += off[w] * m[AT.says + w * D + d]; } }
  x.set(y);
  const before = Float64Array.from(t.e[LAST], (v, d) => { for (let k = 0; k < D; k++) v += m[AT.gives + d * D + k] * t.mixed[k]; return v; });
  for (let j = 0; j < H; j++) {
    let s = 0;
    for (let d = 0; d < D; d++) { g[AT.out + d * H + j] += y[d] * t.h[j]; s += y[d] * m[AT.out + d * H + j]; }
    s *= 1 - t.h[j] ** 2; g[AT.level + j] += s;
    for (let d = 0; d < D; d++) { g[AT.into + j * D + d] += s * before[d]; x[d] += s * m[AT.into + j * D + d]; }
  }
  const e = words.map(() => new Float64Array(D));
  e[LAST].set(x);
  for (let d = 0; d < D; d++) for (let k = 0; k < D; k++) { g[AT.gives + d * D + k] += x[d] * t.mixed[k]; mixed[k] += x[d] * m[AT.gives + d * D + k]; }
  const worth = t.seen.map(i => t.e[i].reduce((a, v, d) => a + v * mixed[d], 0)), mean = t.seen.reduce((a, i, n) => a + t.looks[i] * worth[n], 0);
  t.seen.forEach((i, n) => {
    const s = t.looks[i] * (worth[n] - mean) / Math.sqrt(K);
    for (let k = 0; k < K; k++) { asks[k] += s * t.fits[i][k]; for (let d = 0; d < D; d++) { g[AT.fits + d * K + k] += s * t.asks[k] * t.e[i][d]; e[i][d] += s * t.asks[k] * m[AT.fits + d * K + k]; } }
    for (let d = 0; d < D; d++) e[i][d] += t.looks[i] * mixed[d];
  });
  for (let k = 0; k < K; k++) for (let d = 0; d < D; d++) { g[AT.asks + d * K + k] += asks[k] * t.e[LAST][d]; e[LAST][d] += asks[k] * m[AT.asks + d * K + k]; }
  words.forEach((w, i) => { for (let d = 0; d < D; d++) { g[AT.word + w * D + d] += e[i][d]; g[AT.place + i * D + d] += e[i][d]; } });
}

/* what the visitor sees of it, in numbers: how much of its look goes to the word that counts, and how likely it makes the
   likeliest, for the row the picture begins with */
export const FIRST = row('sleeps stop the hungry dog runs home and');
export default {
  id: 'next',
  about: 'A mind of twenty words that has learned which comes next, looking back at the seven before the last',
  source: 'one look and one small layer as in "Attention is all you need" (Vaswani and others, 2017), taught here on sentences made by a rule; daring is the temperature of its softmax',
  inputs: { daring: { unit: 'times as learned', range: [0, 3], default: 1 } },
  outputs: { numbers: { unit: 'numbers learned', kind: 'modeled' }, words: { unit: 'words it knows', kind: 'modeled' }, most: { unit: '% of its look on one word', kind: 'modeled' }, likeliest: { unit: '%', kind: 'modeled' } },
  run({ daring }) { const { looks, sums } = thinks(FIRST); return { values: { numbers: NUMBERS, words: V, most: 100 * Math.max(...looks), likeliest: 100 * Math.max(...chancesOf(sums, daring)) } }; }
};
