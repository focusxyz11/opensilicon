/* A switch from a memory factory, by two sizes of it: how thick the skin under its gate is, and how long the way beneath. How long it
   takes to fill a wire, and how much is left in a store that it keeps shut, when memory is next written anew.

   Filling. Through a skin a gate pulls with the charge of a condenser, which falls as the skin gets thicker. What runs is that
   charge times its speed, and over a short way the speed stops growing: I = charge x push / (push + CROWD x way). It fills the
   wire and the next gate, which is itself larger the longer the way and the thinner the skin. All against the switch as it
   comes from its factory, and that one is `slower` times today's (facts: memory-recipe).

   Keeping. One gate lies on one side of the silicon, so the two ends are felt through a skin on one side and down to a depth
   on the other. What is felt of them falls off along the way as e^(-kx), and k solves
     tan(k · depth) / silicon's permittivity = -tan(k · skin) / the skin's
   (Frank, Taur and Wong, 1998, as in engines/hold.js, where a sheet lies between two gates). The hill is lower by that share, and
   each kT less lets e times as many over. Through the skin itself an electron tunnels: at a low voltage the current is
   (q² / h²) · sqrt(2 m · height) / skin · V · e^(-2 K skin) on each area (Simmons, 1963), with the wall of facts: thin-skin.

   Ours: the depth, the way as long as its line is fine, how much of the load is wire, CROWD, and how much a store loses at the start. */

import { figure } from './data/facts.js';
import { SIZE } from '../places/switch/size.js';
import { V_TOP } from './clock.js';

const f = (id, k) => figure(id, k).value, K_T = 8.617333e-5 * 300.15, WAVE = 5.12317;   // eV at 27 °C; sqrt(2 · electron mass · 1 eV) / h-bar, in 1/nm
export const SKIN = f('memory-skins', 'thick'), WAY = f('adders-line', 'node'), SKINS = [1.5, 8], WAYS = [20, 80];   // nm: as it comes, and as far as the hand goes
export const REFRESH = f('memory-keeps', 'every');   // ms
const DEPTH = 25, WIRED = 0.5, CROWD = 6.7e-3, LOST = 0.1;   // nm; share of the load; V a nm; share of the store that is gone after one round at the start: guesses
const PUSH = V_TOP - f('sheet-by-length', 'threshold'), STORE = f('memory-keeps', 'store') * 1e-15 * f('memory-keeps', 'volts');   // V; C

/* 1/nm: how quickly an end is forgotten under a gate that lies on one side */
export function forgets(skin) {
  const a = f('thin-skin', 'glass'), b = f('silicon-field', 'silicon'), at = k => Math.tan(k * DEPTH) / b + Math.tan(k * skin) / a;
  let low = Math.PI / 2 / DEPTH + 1e-9, high = Math.min(Math.PI / DEPTH, Math.PI / 2 / skin) - 1e-9;
  for (let i = 0; i < 60; i++) { const k = (low + high) / 2; if (at(k) < 0) low = k; else high = k; }
  return low;
}
export const feltAt = (skin, way) => 1 / Math.cosh(forgets(skin) * way / 2);
const TAKES = (skin, way) => (WIRED * skin / SKIN + (1 - WIRED) * way / WAY) * (PUSH + CROWD * way) / (PUSH + CROWD * WAY);
/* A through the skin of one switch, as deep as today's sheets are wide */
const through = (skin, way) => { const q = 1.602176634e-19, h = 6.62607015e-34, root = Math.sqrt(2 * f('thin-skin', 'mass') * 9.1093837e-31 * f('thin-skin', 'height') * q); return q * q / h / h * root / (skin * 1e-9) * V_TOP * Math.exp(-2 * WAVE * Math.sqrt(f('thin-skin', 'mass') * f('thin-skin', 'height')) * skin) * way * SIZE.sheetWidth * 1e-18; };

export default {
  id: 'keep',
  about: 'How full a switch from a memory factory fills its wire while the fastest one fills its own, and how much is left in the store it keeps shut',
  source: 'A gate on one side of silicon (after Frank, Taur and Wong, IEEE Electron Device Letters 19, 1998); a square wall at a low voltage (Simmons, J. Appl. Phys. 34, 1963); facts: memory-recipe, memory-keeps, memory-skins, adders-line',
  inputs: { skin: { unit: 'nm', range: SKINS, default: SKIN }, way: { unit: 'nm', range: WAYS, default: WAY } },
  outputs: {
    longer: { unit: 'times as long as today\'s fast switch', kind: 'modeled' }, full: { unit: '% of its wire, when the fast one has filled its own', kind: 'modeled' },
    left: { unit: '% of the store, after one round', kind: 'modeled' }, half: { unit: 'ms until half of it is gone', kind: 'modeled' }, over: { unit: 'times the leak over the hill at the start', kind: 'modeled' }, skinLeak: { unit: '% of the store lost through the skin', kind: 'modeled' }
  },
  run({ skin, way }) {
    const longer = f('memory-recipe', 'slower') * TAKES(skin, way), over = Math.exp(f('sheet-by-length', 'threshold') / K_T * (feltAt(skin, way) - feltAt(SKIN, WAY)));
    const drains = through(skin, way) * REFRESH / 1000 / STORE, lost = LOST * over + drains;
    return {
      values: { longer, full: Math.min(100, 100 / longer), left: 100 * Math.max(0, 1 - lost), half: REFRESH / 2 / lost, over, skinLeak: 100 * Math.min(1, drains) },
      verdict: `It takes ${longer.toFixed(1)} times as long as today's, and ${(100 * Math.max(0, 1 - lost)).toFixed(0)}% of a number is left after ${REFRESH} ms.`,
      tradeoffs: ['A thinner skin pulls harder, until electrons go straight through it.', 'A shorter way is quicker to cross, and harder to keep shut.']
    };
  }
};
