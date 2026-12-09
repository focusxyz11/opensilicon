/* The column contract: every renderer in columns/<system>/index.js, and the island in island/index.js, is

     export default {
       system: '<system id>',               // the folder's name ('island' for the island)
       mount(el, ctx) → { update(ctx), unmount() }
     }

   mount draws into `el` (the stage); update redraws for a new ctx without a cut (same place, new state); unmount
   removes everything it added. A column never imports an engine: it gets them through ctx.

   ctx (read only):
     place, level        ids;  placeInfo, levelInfo   their entries in kernel/
     cell                kernel/grid.js cell(): state, from, system, judge
     engines             the engines that judge this place at this level (kernel/engines.js)
     run(engine, input)  runs one with the contract checked
     lights              the questions lighting this cell
     go(address)         moves the stage (the address is the only way to move) */

import { SYSTEM_IDS } from '../kernel/levels.js';

export function checkColumn(mod, folder) {
  const c = mod?.default;
  if (!c) return ['no default export'];
  const errs = [];
  if (c.system !== folder) errs.push(`system "${c.system}" must match its folder "${folder}"`);
  if (folder !== 'island' && !SYSTEM_IDS.includes(c.system)) errs.push(`"${c.system}" is not a visual system`);
  if (typeof c.mount !== 'function') errs.push('mount(el, ctx) must be a function');
  return errs;
}
