/* Whoever needs a machine (lab/needs.js) stands beside the Mind, on a small sheet of their own, for that is where the words go: a few boxes for each
   of them. What works there is grey as long as the machine does not serve them, and blue once it does, as everything at work is. */

import { whoIs } from '../../lab/needs.js';
import { mix, smooth } from '../stack/parts.js';

/* a box: tone, x0, x1, y0, y1, z0, z1, on a sheet that is 17 wide and 25 deep, its left back corner at 0; 'on' is the part that works */
export const DRAWN = {
  /* a bed with somebody in it, and a lamp beside it */
  nurse: [['dark', 3, 13, 0.8, 1.6, 5, 21], ['board', 3.3, 12.7, 1.6, 3.2, 5.4, 20.6], ['contact', 5, 11, 3.2, 4, 6, 9], ['memory', 3.3, 12.7, 3.2, 3.9, 11, 20.6], ['dark', 3, 13, 0, 6.4, 4.2, 5], ['dark', 3, 13, 0, 3.8, 21, 21.8], ['dark', 14.4, 15, 0, 9, 5.4, 6], ['on', 13.2, 16.2, 9, 10.6, 4.2, 7.2]],
  /* two chairs across a small table, and on it what speaks for him */
  voice: [['dark', 2, 6.5, 0, 3, 3, 7.5], ['dark', 2, 6.5, 3, 7.5, 2.2, 3], ['dark', 10, 14.5, 0, 3, 17.5, 22], ['dark', 10, 14.5, 3, 7.5, 22, 22.8], ['board', 3.5, 13.5, 4.4, 5.2, 8.6, 16.4], ['dark', 8, 9, 0, 4.4, 12, 13], ['on', 5.5, 11.5, 5.2, 9.2, 11.6, 12.8]],
  /* a shelf of books, and a lamp over an open one */
  library: [['dark', 1.5, 15.5, 0, 0.7, 3, 7.5], ['dark', 1.5, 15.5, 5.6, 6.2, 3, 7.5], ['memory', 2, 4, 0.7, 5, 3.4, 7.2], ['wait', 4.2, 5.4, 0.7, 4.4, 3.4, 7.2], ['contact', 5.6, 7.8, 0.7, 5.2, 3.4, 7.2], ['memory', 8, 9.2, 0.7, 4.6, 3.4, 7.2], ['wait', 9.4, 12, 0.7, 5, 3.4, 7.2], ['memory', 12.2, 15, 0.7, 4.2, 3.4, 7.2], ['contact', 2, 5, 6.2, 9.6, 3.4, 7.2], ['memory', 5.2, 7, 6.2, 10.4, 3.4, 7.2], ['wait', 7.2, 9.8, 6.2, 9.8, 3.4, 7.2], ['board', 3, 8.3, 0, 1.4, 14, 20.5], ['board', 8.7, 14, 0, 1.4, 14, 20.5], ['on', 6.5, 10.5, 1.4, 2.6, 11.4, 13]],
  /* roofs out of brown water, and a boat with a light */
  rescue: [['dark', 0.6, 16.4, 0, 0.7, 0.8, 24.2], ['board', 2, 7.5, 0.7, 3, 3, 9], ['memory', 1.6, 7.9, 3, 3.6, 2.6, 9.4], ['memory', 3, 6.5, 3.6, 4.6, 2.6, 9.4], ['board', 10.5, 15.5, 0.7, 2.2, 5.5, 10.5], ['memory', 10.1, 15.9, 2.2, 3, 5.1, 10.9], ['board', 5, 12, 0.7, 2.6, 14.5, 21], ['wait', 6, 11, 2.6, 2.9, 15.5, 20], ['contact', 8.2, 8.8, 2.9, 8, 17.4, 18], ['on', 7.2, 9.8, 8, 9.8, 16.4, 19]],
  /* a board, and desks before it */
  school: [['dark', 2, 15, 1.5, 9, 2.6, 3.4], ['on', 3, 14, 2.5, 8, 3.4, 3.7], ...[9, 14.5, 20].flatMap(z => [2, 7, 12].map(x => ['memory', x, x + 3.4, 0, 2.2, z, z + 2.6]))],
  /* a shed with the sun on its roof, and rows in the field */
  farm: [['board', 2, 11, 0, 5.6, 3, 10], ['dark', 1.4, 11.6, 5.6, 6.2, 2.4, 10.6], ['on', 2.2, 10.8, 6.2, 6.7, 3.2, 9.8], ['dark', 5, 8, 0, 3.6, 10, 10.2], ...[13.4, 16, 18.6, 21.2].map(z => ['memory', 2, 15, 0, 0.8, z, z + 1.2])]
};
export const AT = [57, 0, -2], SIZE = [17, 25], MOST = Math.max(...Object.values(DRAWN).map(d => d.length));

/* b: the plate's boxes (places/stack/parts.js), before they are done. from: where a word leaves the Mind */
export function createCaller(b, from) {
  const sheet = b.add('board'), way = b.add('moves'), word = b.add('memory'), slots = Array.from({ length: MOST }, () => b.add('dark')), put = ([, x0, x1, y0, y1, z0, z1]) => [AT[0] + x0, AT[0] + x1, y0, y1, AT[2] + z0, AT[2] + z1];
  let who = null, glow = 0;
  const high = () => (who ? Math.max(...DRAWN[who].map(d => d[4])) : 0);
  return {
    /* need: { id, met } or null; u: where the Mind is in writing its word, 0 to 1 */
    update(need, u, soft) {
      const id = need ? whoIs(need.id) : null;
      if (id !== who) {
        who = id; glow = 0;
        b.set(sheet, id && [AT[0], AT[0] + SIZE[0], -1.4, 0, AT[2], AT[2] + SIZE[1]]);
        b.set(way, id && [from[0], AT[0], -0.5, -0.1, from[2] - 0.4, from[2] + 0.4]);
        slots.forEach((n, i) => { const d = id && DRAWN[id][i]; b.set(n, d ? put(d) : null); if (d && d[0] !== 'on') b.tint(n, d[0]); });
        b.set(word, null);
      }
      if (!id) return;
      glow += ((need.met ? 1 : 0) - glow) * soft;
      DRAWN[id].forEach((d, i) => { if (d[0] === 'on') b.tint(slots[i], 'wait', 'work', Math.round(glow * 20) / 20); });
      const go = smooth(0.86, 0.99, u), x = mix(from[0] - 2, AT[0] + 1, go);   // the word goes over to them
      b.set(word, go > 0.01 && go < 0.99 ? [x - 1.6, x + 1.6, 0, 1.2, from[2] - 1.3, from[2] + 1.3] : null);
    },
    /* and as a thing that can be looked at (kit/things.js): each of them has a story of their own, by the key of who they are; nobody there, nothing lies there */
    spot: { id: 'caller', name: 'caller', as: Object.keys(DRAWN), entire: true, get key() { return who; }, get boxes() { return who ? [[AT[0], AT[0] + SIZE[0], -1.4, high(), AT[2], AT[2] + SIZE[1]]] : []; }, get at() { return who ? [AT[0] + SIZE[0] / 2, high(), AT[2] + 6] : null; } }
  };
}
