/* One row of cells redrawn by one rule of eight bits, row after row, on a ring, until a row comes back or three
   thousand have been drawn. The first row is drawn by chance, or is a single cell. And the same again with one cell turned
   over somewhere: which cells are not the same from there on. Rule 110 is proved able to compute whatever a computer can (Cook, 2004).
   Old repo: src/engines/automaton.js. */

import { mulberry } from './copies.js';

const LIMIT = 3000, kept = new Map();
export const CELLS = 201, SHOWN = 90;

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

export default {
  id: 'rule',
  about: 'What one rule of eight bits makes of a row of cells: how soon a row comes back, if it does',
  source: 'run, not modeled: elementary cellular automata, on a ring of 201 cells from a random start or a single cell',
  inputs: { rule: { unit: 'of 256', range: [0, 255], default: 90 }, one: { unit: '1: the first row is a single cell', range: [0, 1], default: 0 }, row: { unit: 'where a cell is turned over, -1: nowhere', range: [-1, SHOWN - 1], default: -1 }, cell: { unit: 'and which', range: [0, CELLS - 1], default: 100 } },
  outputs: { period: { unit: 'rows until it repeats, 0 if it has not', kind: 'modeled' }, rows: { unit: 'rows drawn', kind: 'modeled' } },
  run({ rule, one, row: at, cell }) {
    const n = Math.round(rule), which = n + (one ? 256 : 0);
    if (!kept.has(which)) {
      const r = mulberry(3), key = a => String.fromCharCode.apply(null, a);
      let row = Uint8Array.from({ length: CELLS }, (_, i) => (one ? (i === CELLS >> 1 ? 1 : 0) : r() < 0.5 ? 1 : 0)), period = 0, drawn = 0;
      const rows = [row], seen = new Map([[key(row), 0]]);
      while (drawn < LIMIT && (!period || rows.length < SHOWN)) {
        row = step(n, row); drawn++;
        if (rows.length < SHOWN) rows.push(row);
        if (!period) { const k = key(row), was = seen.get(k); if (was !== undefined) period = drawn - was; else seen.set(k, drawn); }
      }
      if (kept.size > 40) kept.clear();
      kept.set(which, { period, drawn, rows, fresh: freshOf(rows) });
    }
    const { period, drawn, rows, fresh } = kept.get(which);
    return { values: { period, rows: drawn }, verdict: period ? `It repeats every ${period} rows.` : `${drawn} rows, and nothing has come back.`, tradeoffs: ['To learn what some rules do, there may be no shorter way than to run them.'], passes: !period, picture: rows, fresh, number: n, apart: apart(n, rows, Math.round(at), Math.round(cell)) };
  }
};
