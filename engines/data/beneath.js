/* Adders on a chip of their own, joined to the memory face to face: what lies under one bank. Numbers come down by many ways at
   once, and every way has a control. Controls and adders share the room under the bank, so more of the one is less of the other.
   An old line's adders are few; those of the finest line are as close together as today's big chip has them. Pure numbers, for
   engines/wait.js, which judges the machine, and engines/made.js, which judges its making. */

import { figure } from './facts.js';
import { making } from './making.js';

const F = (id, k) => figure(id, k).value, D = k => making('doors-or-adders', k);
export const FEWEST = D('least'), MOST = D('most'), BANKS = F('h100-measured', 'holds') / D('bank'), BIG = F('nvidia-h100', 'die');   // ways a bank; banks that hold what today's machine holds; mm²
export const PIECE = D('banks') * D('room'), PIECES = Math.round(BANKS / D('banks'));   // mm² of a piece of sixteen banks; pieces in a machine
/* under one bank: how much of the room the controls take, and the most sums a second beside them in an old line, by the ways down */
const WAYS = [128, 256, 512, 1024], CONTROL = [0.046, 0.107, 0.197, 0.402], SUMS = [256, 204.8, 153.6, 102.4];
const between = (list, ways) => { const u = Math.max(0, Math.min(2.999999, Math.log2(ways / WAYS[0]))), i = Math.floor(u), t = (ways - WAYS[i]) / (WAYS[i + 1] - WAYS[i]); return list[i] + (list[i + 1] - list[i]) * t; };
export const controls = ways => between(CONTROL, ways);
const FINE = F('h100-measured', 'sums') * 1e12 / BIG;   // sums a second on a mm² of the finest line: today's big chip with all that is on it
/* GB a second down all the ways together, and sums a second beneath */
export const reads = ways => BANKS * ways * D('rate') / 8;
export const adds = (ways, own) => (own ? BANKS * D('room') * (1 - controls(ways)) * FINE : BANKS * between(SUMS, ways) * 1e9);
export const PER_GB = D('energy') * 8 / 1000;   // J for a GB: opening its row and all the way down
