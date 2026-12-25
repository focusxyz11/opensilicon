/* A very small mind that goes on learning while it works, and forgets. It knows a few dozen words. From the last two it says which comes next: each word is
   a handful of numbers, its contacts weigh them, and what weighs most is said. That is a language model's work, made so small that it runs here.

   What it knew before anybody spoke with it lies in the same contacts as whatever is learned later, so something new pushes the old aside. ease: how much
   a contact changes each time. Then rest: what was said by day is kept beside it, and learned at night, mixed with dreams. In a dream it starts from some
   word and goes on by itself, and practises what it would have said, as surely or unsurely as it would. Nobody hands it the old sentences again.

   By whom: that new things wipe out old ones in one net, and that a net's own answers can guard them, Robins 1995; that a brain keeps the new apart and mixes
   it in while it rests, McClelland and others 1995; simulated with sleep, Gonzalez and others 2020 (engines/data/brain.js). Ours: the size, chosen so that
   it is nearly full, and the sentences (words/en/brain.js). Every seed is another mind; what is claimed holds for the middle of many (tests/brain.test.js). */

const SIZE = 24, DAYS = 30, LEAST = 0.02, MOST = 3;   // numbers for a word
export { DAYS };
export const SAYS = 2;   // how often he says each sentence on a day
export const DREAMS = 8;   // at the most, for each sentence of the day
export const easeAt = u => (u <= 0 ? 0 : LEAST * (MOST / LEAST) ** u);

function random(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* old, his: sentences, as lists of words. A mind that knows the old ones and nothing of the others */
export function createMind({ old, his, seed = 1 }) {
  const words = ['', ...new Set([...old, ...his].flat())], id = new Map(words.map((w, i) => [w, i])), n = words.length, r = random(seed), some = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * Math.SQRT2 / Math.sqrt(SIZE); };
  const code = Float64Array.from({ length: 2 * n * SIZE }, (_, i) => some() * (i < n * SIZE ? 0.7 : 1)), x = new Float64Array(SIZE), y = new Float64Array(n);
  /* how likely each word is after a and b, by these contacts */
  function next(at, a, b) {
    const p = a * SIZE, q = (n + b) * SIZE; for (let i = 0; i < SIZE; i++) x[i] = code[p + i] + code[q + i];
    let most = -Infinity, all = 0; for (let k = 0, o = 0; k < n; k++) { let s = 0; for (let i = 0; i < SIZE; i++) s += at[o++] * x[i]; y[k] = s; if (s > most) most = s; }
    for (let k = 0; k < n; k++) all += y[k] = Math.exp(y[k] - most); for (let k = 0; k < n; k++) y[k] /= all; return y;
  }
  function learn(at, [a, b, want], ease) { next(at, a, b); for (let k = 0; k < n; k++) { const d = ((typeof want === 'number' ? (k === want ? 1 : 0) : want[k]) - y[k]) * ease; if (Math.abs(d) < 1e-7) continue; const o = k * SIZE; for (let i = 0; i < SIZE; i++) at[o + i] += d * x[i]; } }
  const steps = s => { const w = [0, 0, ...s.map(v => id.get(v)), 0]; return w.slice(2).map((c, i) => [w[i], w[i + 1], c]); }, OLD = old.map(steps), HIS = his.map(steps), right = new Map();
  for (const [a, b, c] of [...OLD, ...HIS].flat()) { const k = a * n + b; right.set(k, (right.get(k) ?? new Set()).add(c)); }
  const best = (at, a, b) => { next(at, a, b); let m = 0; for (let k = 1; k < n; k++) if (y[k] > y[m]) m = k; return m; }, shuffled = (list, r) => list.map(v => [r(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]);
  /* the places where it has to know what comes next: all but the first word of a sentence, which nobody can know */
  const places = [OLD, HIS].map(l => [...new Map(l.flat().filter(([, b]) => b).map(p => [p[0] * n + p[1], p])).values()]), knows = (at, l) => l.filter(([a, b]) => right.get(a * n + b).has(best(at, a, b))).length;
  const first = new Float64Array(n * SIZE); for (let e = 0; e < 150; e++) for (const s of shuffled(OLD, r)) for (const p of s) learn(first, p, 0.5);

  return {
    words, id, all: places.map(l => l.length), links: [OLD, HIS].map(l => [...new Map(l.flat().filter(([, b, c]) => b && c).map(p => [`${p[1]}-${p[2]}`, p])).values()]),
    /* the contacts after each day: { at, old, his }, how many of all places it knows; day 0 is before he spoke */
    days(ease, dreams) {
      const at = Float64Array.from(first), r = random(seed + 1000), out = [], note = () => out.push({ at: Float64Array.from(at), old: knows(at, places[0]), his: knows(at, places[1]) }); note();
      for (let d = 0; d < DAYS; d++) {
        if (ease > 0) {
          const evening = Float64Array.from(at), night = []; for (let t = 0; t < SAYS; t++) night.push(...HIS);
          for (let q = Math.round(dreams * HIS.length * SAYS); q > 0; q--) { const s = []; let a = 0, b = 1 + Math.floor(r() * (n - 1)); for (let i = 0; i < 9; i++) { const p = Float64Array.from(next(evening, a, b)); s.push([a, b, p]); let u = r(), k = 0; while (k < n - 1 && (u -= p[k]) > 0) k++; if (!k) break; a = b; b = k; } night.push(s); }
          for (const s of shuffled(night, r)) for (const p of s) learn(at, p, ease);
        }
        note();
      }
      return out;
    },
    /* how sure it is of a link it was once taught, 0 to 1 */
    sure: (at, [a, b, c]) => next(at, a, b)[c],
    /* it goes on by itself from what was said, until it is done: [{ word, right }]; right is null where nobody has ever said how it goes on */
    goOn(at, said, most = 8) { const w = said.map(v => id.get(v)), out = []; let a = w.at(-2) ?? 0, b = w.at(-1) ?? 0; while (w.length + out.length < most) { const k = best(at, a, b), ok = right.get(a * n + b); if (!k) { if (ok && !ok.has(0) && !out.length) out.push({ word: '', right: false }); break; } out.push({ word: words[k], right: ok ? ok.has(k) : null }); a = b; b = k; } return out; }
  };
}

export default {
  id: 'learns',
  about: 'A very small mind that learns somebody\'s sentences while it works: how many of them it knows after some days, and how much it still knows of what it knew before',
  source: 'Practising its own answers: Robins, Connection Science 7 (1995); keeping the new apart and mixing it in at rest: McClelland and others, Psychological Review 102 (1995). The mind itself is ours, and is run here',
  inputs: { ease: { unit: '0 it never changes, 1 as easily as it can', range: [0, 1], default: 0.35 }, dreams: { unit: 'dreams a night for each sentence of the day', range: [0, DREAMS], default: 0 }, days: { unit: 'days', range: [0, DAYS], default: DAYS }, seed: { unit: 'which mind', range: [1, 9999], default: 1 } },
  outputs: { old: { unit: '% of what it knew', kind: 'modeled' }, his: { unit: '% of the new', kind: 'modeled' } },
  run({ ease, dreams, days, seed }) {
    /* sentences of nothing but numbers: ten of old, eight of new, that share some of their words */
    const r = random(7), line = (from, many) => Array.from({ length: 5 }, () => String(from + Math.floor(r() * many))), m = createMind({ old: Array.from({ length: 10 }, () => line(0, 40)), his: Array.from({ length: 8 }, () => line(20, 40)), seed }), q = m.days(easeAt(ease), dreams)[Math.round(days)];
    const old = q.old / m.all[0] * 100, his = q.his / m.all[1] * 100;
    return { values: { old, his }, verdict: `It knows ${his.toFixed(0)}% of the new, and still ${old.toFixed(0)}% of the old.`, tradeoffs: ['The more easily it changes, the sooner it learns, and the more it forgets.', 'Dreams keep the old, and take the night.'] };
  }
};
