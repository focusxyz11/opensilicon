/* One row of cells redrawn by one rule of eight bits, row after row, on a ring, until a row comes back or three
   thousand have been drawn. Rule 110 is proved able to compute whatever a computer can (Cook, 2004).
   Old repo: src/engines/automaton.js. */

import { mulberry } from './copies.js';

const LIMIT = 3000, kept = new Map();
export const CELLS = 201, SHOWN = 90;
export default {
  id: 'rule',
  about: 'What one rule of eight bits makes of a row of cells: how soon a row comes back, if it does',
  source: 'run, not modeled: elementary cellular automata, on a ring of 201 cells from a random start',
  inputs: { rule: { unit: 'of 256', range: [0, 255], default: 90 } },
  outputs: { period: { unit: 'rows until it repeats, 0 if it has not', kind: 'modeled' }, rows: { unit: 'rows drawn', kind: 'modeled' } },
  run({ rule }) {
    const n = Math.round(rule);
    if (!kept.has(n)) {
      const r = mulberry(3), key = a => String.fromCharCode.apply(null, a);
      let row = Uint8Array.from({ length: CELLS }, () => (r() < 0.5 ? 1 : 0)), period = 0, drawn = 0;
      const rows = [row], seen = new Map([[key(row), 0]]);
      while (drawn < LIMIT && (!period || rows.length < SHOWN)) {
        const a = row, b = new Uint8Array(CELLS);
        for (let i = 0; i < CELLS; i++) b[i] = (n >> ((a[(i + CELLS - 1) % CELLS] << 2) | (a[i] << 1) | a[(i + 1) % CELLS])) & 1;
        row = b; drawn++;
        if (rows.length < SHOWN) rows.push(row);
        if (!period) { const k = key(row), was = seen.get(k); if (was !== undefined) period = drawn - was; else seen.set(k, drawn); }
      }
      if (kept.size > 40) kept.clear();
      kept.set(n, { period, drawn, rows });
    }
    const { period, drawn, rows } = kept.get(n);
    return { values: { period, rows: drawn }, verdict: period ? `It repeats every ${period} rows.` : `${drawn} rows, and nothing has come back.`, tradeoffs: ['To learn what some rules do, there may be no shorter way than to run them.'], passes: !period, picture: rows, number: n };
  }
};
