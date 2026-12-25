/* A field of adders that hand their numbers on. Each keeps a number of the mind beside it, and that one stays. The numbers of an
   answer come in at the edge, one for each row, every row a beat after the one before it. At each beat an adder uses the number it has just
   been given, adds what comes of it to the sum that arrives from behind, and hands both on: the number along the row, the sum
   down the column. So a number is read once and used by the whole row, and no wire is longer than the way to a neighbour.

   Its price is in the same law. An answer goes over the field as one slanting front, and every adder works for it during a single
   beat. n answers right behind each other are done after n + rows + columns - 2 beats, and each adder works for n of them.

   And they hang on each other: one that stops hands nothing on. The adders after it in its row get no number, and the sums that came to it
   are lost, so its own column and every one after it come out wrong.

   Beats, not seconds: how long one takes is the machine's affair. Pure arithmetic, really worked out, small whole numbers. */

export const ROWS = 6, ALONG = 9;                  // drawn: how many rows, and how many adders in each
const some = (seed, n, under, least) => { let v = seed * 7919 + 13; return Uint8Array.from({ length: n }, () => { v = (v * 48271) % 2147483647; return least + Math.floor(v / 2147483647 * (under - least)); }); };
/* what the adders of row r keep, and what answer k brings for each row; and the beat at which adder (r, c) works for answer k */
const KEEPS = Array.from({ length: ROWS }, (_, r) => some(r + 71, ALONG, 8, 1)), BRINGS = Array.from({ length: 50 }, (_, k) => some(k + 5, ROWS, 16, 1));
export const keptBy = r => KEEPS[r], given = k => BRINGS[k % 50];
export const MOST = ROWS * 7 * 15;
/* whether a number comes as far as adder c of row r, and is used there. stopped: a set of `r,c` */
export const works = (r, c, stopped) => { for (let i = 0; i <= c; i++) if (stopped.has(`${r},${i}`)) return false; return true; };
/* the sum of column c for answer k when it leaves row r */
export function sumAt(k, r, c, stopped) { let sum = 0; for (let i = 0; i <= r; i++) sum = stopped.has(`${i},${c}`) ? 0 : sum + (works(i, c, stopped) ? KEEPS[i][c] * given(k)[i] : 0); return sum; }
const NONE = new Set();
export const isWrong = (k, r, c, stopped) => sumAt(k, r, c, stopped) !== sumAt(k, r, c, NONE);
/* what stopping them does: adders that get nothing though they are whole, and columns that come out wrong */
export function harm(stopped) {
  let idle = 0, wrong = 0;
  for (let c = 0; c < ALONG; c++) { for (let r = 0; r < ROWS; r++) if (!stopped.has(`${r},${c}`) && !works(r, c, stopped)) idle++; if (isWrong(0, ROWS - 1, c, stopped)) wrong++; }
  return { idle, wrong };
}

export default {
  id: 'onward',
  about: 'How much of a field of adders works, when they hand their numbers on and so many answers go over it one behind the other',
  source: "First principles; such a field, 256 by 256, was built by Google (facts.js, handed-on)",
  inputs: { answers: { unit: 'answers behind each other', range: [1, 1000], default: 1 }, rows: { unit: 'rows', range: [1, 4096], default: ROWS }, along: { unit: 'adders in a row', range: [1, 4096], default: ALONG } },
  outputs: { beats: { unit: 'beats until the last sum is out', kind: 'modeled' }, share: { unit: 'of those beats each adder works, 1 for all', kind: 'modeled' }, read: { unit: 'numbers read at the edge', kind: 'modeled' }, used: { unit: 'times one of them is used', kind: 'modeled' }, half: { unit: 'answers from which on they work at least half the time', kind: 'modeled' } },
  run({ answers, rows, along }) {
    const beats = answers + rows + along - 2;
    return { values: { beats, share: answers / beats, read: answers * rows, used: along, half: Math.max(1, rows + along - 2) }, verdict: `Each adder works during ${answers} of ${beats} beats.`, tradeoffs: ['A longer row uses a number more often, and leaves more adders waiting for it.'] };
  }
};
