/* The column contract: every renderer in columns/<system>/index.js, and the island in island/index.js, is

     export default {
       system: '<system id>',               // the folder's name ('island' for the island)
       mount(el, ctx) → { update(ctx), unmount() }
     }

   mount draws its level of the place into the one world (ctx.world.place, already standing at the place's spot) and
   says its one caption; update redraws for a new ctx without a cut; unmount removes everything it added. The camera
   and the island belong to the stage: a column never moves between places, never makes a renderer of its own, and
   never imports an engine (it gets them through ctx).

   ctx (read only):
     place, level        ids;  placeInfo, levelInfo   their entries in kernel/
     cell                kernel/grid.js cell(): state, from, system, judge
     engines             the engines that judge this place at this level (kernel/engines.js)
     run(engine, input)  runs one with the contract checked
     lights              the questions lighting this cell
     spot                where the place stands on the island { x, y, z, w }
     world               the one world (stage/world.js): THREE, scene, camera, kit (materials by palette name,
                         shapes), labels (HTML at 3D points), place (this cell's layer), onFrame(fn), flyTo(pose)
     caption             the one caption: caption.say(text, { at: { obj, offset } }), at most 160 characters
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
