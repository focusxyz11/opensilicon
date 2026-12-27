/* What the hand can change in the switch: how thick the skin round its sheets is, and how far the gate reaches along them.
   Each has three ways to be, one after another, and the picture goes there gently, every switch in it alike. What that does
   to it is an engine's answer (engines/hold.js): the hill comes down as the gate loses its hold (places/switch/index.js draws
   it), some electrons go up through a thin skin, and the name on the picture says how much. Let go of when the switch is left. */

import { runEngine } from '../../engines/contract.js';
import hold from '../../engines/hold.js';
import { HILL_OFF } from '../switch/electrons.js';
import { SIZE } from '../switch/size.js';
import { sizesAt } from '../switch/layout.js';
import { middle } from '../stack/parts.js';
import { word } from '../../words/index.js';

export const WAYS = { skin: [SIZE.oxide, 1.1, 0.7], long: [SIZE.gateLength, 8, 18] };   // nm: as it is, and two others that the hand can try
const OF = { oxide: 'skin', sheet: 'long' };   // the thing of the switch that each is done to
const MOST = 0.3;                              // drawn: the share of those that cross which a skin of 0.7 nm loses; in a real one it is far fewer, but always there

const two = x => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
/* how many times as much, short: 3.5, 160, 27,000 */
export const times = x => (x < 10 ? String(Math.round(x * 10) / 10) : two(x).toLocaleString('en-US'));

export function createMade() {
  const at = { skin: 0, long: 0, off: 0 }, now = { skin: WAYS.skin[0], long: WAYS.long[0] };
  let known = '', out = null, pale = 0, by = false;
  const values = () => { const k = `${now.skin}|${now.long}`; if (k !== known) { known = k; out = runEngine(hold, now).values; } return out; };
  const meant = () => runEngine(hold, { skin: WAYS.skin[at.skin], long: WAYS.long[at.long] }).values;
  const acts = Object.fromEntries(Object.entries(OF).map(([part, k]) => [part, { do() { at[k] = (at[k] + 1) % 3; }, says: () => word(`switch.does.${k}${at[k]}`) }]));
  return {
    now, at, acts, values,
    shut: { do() { at.off = 1 - at.off; by = true; } },   // cut open, a click takes the voltage off its gate, right there, or puts it back
    pale: () => pale, lit: () => (by ? 1 - pale : 0),   // lit: how open its sheets are, once a hand was there
    whole() { at.skin = at.long = at.off = 0; now.skin = WAYS.skin[0]; now.long = WAYS.long[0]; },
    key: () => `|${now.skin.toFixed(2)}|${now.long.toFixed(1)}`,
    /* one frame on toward what the hand has asked for; not keep: the switch is not looked at, and is as it was; cut: it stands there cut open */
    step(dt, keep, cut) {
      if (!keep || !cut) { at.off = 0; by = false; }
      pale += (at.off - pale) * (1 - Math.exp(-dt / 0.12));
      for (const k of ['skin', 'long']) {
        if (!keep) at[k] = 0;
        const to = WAYS[k][at[k]], left = to - now[k];
        now[k] = Math.abs(left) < 0.02 ? to : now[k] + left * (1 - Math.exp(-dt / 0.35));
      }
    },
    /* the hill, in kT, that stands `kT` high in the switch as it is: the more the ends are felt, the lower, and the more so the less the gate presses */
    hill: kT => kT - Math.log(values().over) * kT / HILL_OFF,
    /* whether one that crosses is lost in the skin; u: a number of its own, 0 to 1 */
    lost: u => (u * 97) % 1 < MOST * Math.log(values().through) / Math.log(runEngine(hold, { skin: 0.7 }).values.through),
    /* what the name of a thing says once it was changed, or null */
    says(part) {
      if (part === 'gate') return by ? word(`lab.frame.gate${at.off ? 'Off' : 'On'}`) : null;
      const k = OF[part], v = k && at[k] ? meant() : null;
      return v && word(`switch.does.${k}Is${at[k]}`, { nm: WAYS[k][at[k]], n: times(k === 'skin' ? v.through : v.over < 1 ? 1 / v.over : v.over) });
    },
    /* a thing the hand can change, all of it in view, as a room that does not move (kit/things.js): as large as it ever gets, so
       that what comes into its place is seen there, and a little deeper, so that those who cross are too */
    held(part, bend) {
      const s = sizesAt(bend, { long: part === 'sheet' ? Math.max(...WAYS.long) : now.long }), sheet = part === 'sheet', x = sheet ? s.reach : s.half;
      const boxes = s.sheetY.flatMap(y => (sheet ? [[y, y + s.sheetThick]] : [[y - s.oxide, y], [y + s.sheetThick, y + s.sheetThick + s.oxide]])).map(([a, b]) => [-x, x, a, b, -s.side, 4]);
      return { id: part, name: part, boxes, at: middle(boxes), entire: true, act: acts[part] };
    }
  };
}
