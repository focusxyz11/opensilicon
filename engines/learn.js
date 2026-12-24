/* A mind small enough to watch: 64 numbers that say how well each of eight words follows each other. It begins with numbers
   thrown at random, reads the same few sentences word by word, guesses each time which word comes next, and every number is
   moved a little toward having guessed better. That is how a large mind is taught too; this one only looks one word back.
   Which words they are is said in words/en/fab.js; here a word is its place in that list. */

export const WORDS = 8, PASSES = 60;
export const TEXT = [0, 1, 3, 4, 0, 2, 7, 0, 2, 5, 6, 7, 0, 1, 5, 6, 7];   // three sentences, read round and round
const RATE = 0.55, PAIRS = TEXT.map((w, i) => [w, TEXT[(i + 1) % TEXT.length]]), STEPS = PAIRS.length * PASSES;
export const pairAt = step => PAIRS[((step % PAIRS.length) + PAIRS.length) % PAIRS.length], LAST = STEPS;
const chance = n => { const s = Math.sin(n * 78.233 + 11.7) * 43758.5453; return s - Math.floor(s); };

/* how likely each word is to be said after word a */
export const chancesOf = (w, a) => { const row = w.slice(a * WORDS, a * WORDS + WORDS), top = Math.max(...row), e = [...row].map(v => Math.exp(v - top)), all = e.reduce((x, y) => x + y, 0); return e.map(v => v / all); };

/* every state it goes through, worked out once: after no word read, after one, and so on */
let seen = null;
function lessons() {
  if (seen) return seen;
  const w = Float64Array.from({ length: WORDS * WORDS }, (_, i) => (chance(i) + chance(i + 100) + chance(i + 200) - 1.5) * 2.2);
  seen = [w.slice()];
  for (let s = 0; s < STEPS; s++) { const [a, b] = pairAt(s), p = chancesOf(w, a), rate = RATE / (1 + s / 260); for (let k = 0; k < WORDS; k++) w[a * WORDS + k] += rate * ((k === b ? 1 : 0) - p[k]); seen.push(w.slice()); }
  return seen;
}
export const numbersAt = step => lessons()[Math.max(0, Math.min(STEPS, Math.round(step)))];
/* how much of its belief it gives, on average, to the word that really comes, 0 to 1; and the most that is possible when it looks
   only one word back */
export const rightAt = step => { const w = numbersAt(step); return PAIRS.reduce((n, [a, b]) => n + chancesOf(w, a)[b], 0) / PAIRS.length; };
export const BEST = PAIRS.reduce((n, [a, b]) => { const of = PAIRS.filter(p => p[0] === a); return n + of.filter(p => p[1] === b).length / of.length; }, 0) / PAIRS.length;
/* what it says from a word on. The dice are the same at every step, so what changes is only what it has learned */
export function saysFrom(step, start, n = 8) { const w = numbersAt(step), out = [start]; for (let i = 0; i < n; i++) { const p = chancesOf(w, out.at(-1)); let u = chance(i + 1507 + 9 * start), k = 0; while (k < WORDS - 1 && (u -= p[k]) > 0) k++; out.push(k); } return out; }

export default {
  id: 'learn',
  about: 'A mind of 64 numbers that learns which word follows which, one word at a time',
  source: 'the ordinary rule: guess with a softmax, then go down the slope of the error (gradient descent), worked out here step by step',
  inputs: { step: { unit: 'words read', range: [0, STEPS], default: 0 } },
  outputs: { right: { unit: '% given to the word that comes', kind: 'modeled' }, best: { unit: '%, the most there is', kind: 'modeled' } },
  run: ({ step }) => ({ values: { right: 100 * rightAt(step), best: 100 * BEST } })
};
