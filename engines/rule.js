/* One row of cells redrawn by one rule of eight bits, row after row, on a ring, until a row comes back or three
   thousand have been drawn; ninety of them can be looked at, from any row on. The first row is drawn by chance, or is a single cell. And the same again with one cell turned
   over somewhere: which cells are not the same from there on. Rule 110 is proved able to compute whatever a computer can (Cook, 2004).
   Old repo: src/engines/automaton.js. */

import { mulberry } from './copies.js';

const kept = new Map();
export const CELLS = 201, SHOWN = 90, LIMIT = 3000;

/* How new every cell still is, 0 to 1: how many of the cells round it, eight rows back and one to each side, no short
   repeat explains; 1 from a quarter of them on. A repeat is the same cells 1 to 9 rows earlier, in place or moved by up to two cells. */
const BACK = 8, LONGEST = 9;
function freshOf(rows) {
  const fresh = rows.map(() => new Float32Array(CELLS).fill(1)), run = new Uint8Array(CELLS), off = rows.map(() => new Uint8Array(CELLS));
  for (let p = 1; p <= LONGEST; p++) for (let s = -2; s <= 2; s++) {
    run.fill(0);
    for (let j = p; j < rows.length; j++) {
      const now = rows[j], was = rows[j - p], tall = Math.min(BACK, j - p + 1);
      for (let i = 0; i < CELLS; i++) { off[j][i] = now[i] ^ was[(i + s + CELLS) % CELLS]; run[i] += off[j][i] - (j - p >= BACK ? off[j - BACK][i] : 0); }
      for (let i = 0; i < CELLS; i++) fresh[j][i] = Math.min(fresh[j][i], Math.max(1 - tall / BACK, 4 * (run[(i + CELLS - 1) % CELLS] + run[i] + run[(i + 1) % CELLS]) / (3 * tall)));
    }
  }
  return fresh;
}
/* the rows from one on, and how new each cell is there: as far back as a repeat can be seen */
function windowOf(rows, from) { const back = Math.min(from, BACK + LONGEST), seen = rows.slice(from - back, from + SHOWN); return { from, picture: seen.slice(back), fresh: freshOf(seen).slice(back) }; }

const step = (n, a) => { const b = new Uint8Array(CELLS); for (let i = 0; i < CELLS; i++) b[i] = (n >> ((a[(i + CELLS - 1) % CELLS] << 2) | (a[i] << 1) | a[(i + 1) % CELLS])) & 1; return b; };
/* where two worlds differ, row by row, when one cell of one row is the other way round in one of them */
function apart(n, rows, row, cell) {
  if (row < 0) return null;
  const out = rows.map(() => new Uint8Array(CELLS));
  let other = Uint8Array.from(rows[row]);
  other[cell] ^= 1;
  for (let j = row; j < rows.length; j++) { if (j > row) other = step(n, other); for (let i = 0; i < CELLS; i++) out[j][i] = other[i] ^ rows[j][i]; }
  return out;
}

/* how it is that a row came back: from the first of the two on, every square is alike; nothing moves; a few rows take turns; one row slides along the ring; or none of
   these, and it took a long way round */
export const HOW = ['alike', 'still', 'turns', 'slides', 'round'], FEW = 60;
function howOf(rows, was, period) {
  const a = rows[was], full = a.reduce((n, x) => n + x, 0), slid = (b, by) => a.every((x, i) => x === b[(i + by + CELLS) % CELLS]);
  if (period === 1) return full === 0 || full === CELLS ? 'alike' : 'still';
  for (let k = 1; k < Math.min(period, 21); k++) for (let by = 1; by <= 20; by++) if (slid(rows[was + k], by) || slid(rows[was + k], -by)) return 'slides';
  return period <= FEW ? 'turns' : 'round';
}

/* the rules under which no row comes back within LIMIT, from a single cell and from the row drawn by chance, as this engine finds them when it runs all 256 (tests/ask-physics.test.js
   does); and how many of its eight results a rule is away from the nearest of them. Nobody can tell that from a rule by looking at it: it is known because all were run */
export const NEVER = { one: [18, 22, 26, 30, 45, 60, 73, 75, 82, 86, 89, 90, 101, 102, 105, 110, 122, 124, 126, 129, 135, 137, 146, 149, 150, 153, 154, 161, 165, 167, 169, 181, 182, 193, 195, 210, 225], chance: [18, 22, 26, 30, 45, 54, 60, 75, 86, 89, 90, 101, 102, 105, 106, 110, 120, 124, 135, 137, 146, 147, 149, 150, 151, 153, 165, 169, 182, 193, 195, 225] };
export const awayOf = (rule, one) => NEVER[one ? 'one' : 'chance'].reduce((least, r) => { let n = 0; for (let x = r ^ rule; x; x >>= 1) n += x & 1; return Math.min(least, n); }, 8);

export default {
  id: 'rule',
  about: 'What one rule of eight bits makes of a row of cells: how soon a row comes back, if it does',
  source: 'run, not modeled: elementary cellular automata, on a ring of 201 cells from a random start or a single cell',
  inputs: { rule: { unit: 'of 256', range: [0, 255], default: 90 }, one: { unit: '1: the first row is a single cell', range: [0, 1], default: 0 }, row: { unit: 'where a cell is turned over, -1: nowhere', range: [-1, SHOWN - 1], default: -1 }, cell: { unit: 'and which', range: [0, CELLS - 1], default: 100 }, from: { unit: 'the first row that is looked at; the poke counts from there', range: [0, LIMIT], default: 0 } },
  outputs: { period: { unit: 'rows until it repeats, 0 if it has not', kind: 'modeled' }, rows: { unit: 'rows before one comes back', kind: 'modeled' } },
  run({ rule, one, row: at, cell, from }) {
    const n = Math.round(rule), which = n + (one ? 256 : 0);
    if (!kept.has(which)) {
      const r = mulberry(3), key = a => String.fromCharCode.apply(null, a);
      let row = Uint8Array.from({ length: CELLS }, (_, i) => (one ? (i === CELLS >> 1 ? 1 : 0) : r() < 0.5 ? 1 : 0)), period = 0, drawn = 0;
      const rows = [row], seen = new Map([[key(row), 0]]);
      while (drawn < LIMIT && !period) {
        row = step(n, row); rows.push(row); drawn++;
        const k = key(row), was = seen.get(k); if (was !== undefined) period = drawn - was; else seen.set(k, drawn);
      }
      while (rows.length < LIMIT + SHOWN) rows.push(period ? rows[rows.length - period] : step(n, rows.at(-1)));   // what has come back once comes back for ever
      if (kept.size > 12) kept.clear();
      kept.set(which, { period, drawn, rows, shown: null, back: period ? { was: drawn - period, again: drawn, how: howOf(rows, drawn - period, period), row: rows[drawn] } : null });
    }
    const it = kept.get(which), first = Math.round(from), { period, drawn, rows, back } = it, { picture, fresh } = it.shown?.from === first ? it.shown : (it.shown = windowOf(rows, first));
    return { values: { period, rows: drawn }, verdict: period ? `It repeats every ${period} rows.` : `${drawn} rows, and nothing has come back.`, tradeoffs: ['To learn what some rules do, there may be no shorter way than to run them.'], passes: !period, back, picture, fresh, number: n, apart: apart(n, picture, Math.round(at), Math.round(cell)) };
  }
};
