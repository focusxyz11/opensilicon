/* The hand on what is played with at the Block: what stands forward is counted up and down, by the arrow keys or by a drag. At Idea a
   lane or an adder, at Larger than life a number, by what the digit that is held is worth. Both are drawn elsewhere (places/blocks/adder.js), so this draws nothing and is
   joined as a place that stands by itself (places/own.js), as the Gate's hand is */

import { find } from '../../lab/atlas.js';
import { smooth } from '../stack/parts.js';
import { createIdea, standing } from '../blocks/adder.js';

const STEP = 14, HELD = ['lanes', 'adders', 'digit'];   // pixels of a drag for one more, which is a press of a key; and the things that can be counted

export function createHand(stage) {
  const all = createIdea(stage), at = find('blocks/larger').at.zoom;
  let close = null, inside = 1;
  return {
    ...all,
    update({ close: id, into }) { close = id; inside = into; return null; },
    labels: () => all.labels().map(l => ({ ...l, w: l.w * smooth(0.7, 1, inside) })),   // its things are soon something else (places/fold/block.js)
    holds: (zoom, level, made = 0) => (!made && all.holds(zoom, level)) || (!made && !!standing() && zoom === at && level > 1.95 && level < 2.05),
    pick: (...a) => standing().pick(...a), spots: () => standing().spots(),
    grab({ o, d }) {
      const what = close === 'digit' ? standing().pick(o, d, {})?.act?.digit : close, up = close === 'digit' ? -1 : 1;   // a number grows upwards, the lanes and adders downwards
      if (!HELD.includes(close) || !what) return null;
      let gone = 0;
      return ({ dx, dy }) => { for (gone += dx + up * dy; Math.abs(gone) >= STEP; gone -= Math.sign(gone) * STEP) standing().more(Math.sign(gone), what); };
    }
  };
}
