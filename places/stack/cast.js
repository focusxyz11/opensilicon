/* The plates of a mind cast in metal, from the top: the mind, and all the better ones that have come since. Its machine and its package: places/plates/cast-chips.js; its Chip
   and its Block: places/plates/cast-chip.js. As in places/stack/upper.js: { update(t, state), spots, door }. How old it is, and which minds have come: engines/cast.js.

   What was laid as wire is copper, on every plate of it, and turns green as the months go by. Metal in a sealed chip does not: it stands for what the mind knows. */

import { mix, smooth } from './parts.js';
import { machine, package_, green } from '../plates/cast-chips.js';
import { chip, blocks } from '../plates/cast-chip.js';
import { CHIPS, LATER, LONGEST, OURS, dayOf } from '../../engines/cast.js';

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* Mind: two years from the left to the right. Ours stands at their beginning, in metal; each better one stands where it came, and is the higher the better it is. A frame
   stands at the day it is now, and a hand moves it: what lies behind it has come, and the newest is the one that every other machine speaks with */
const FROM = -22, TO = 46, FLOORS = 6, LOW = 4.4, SLAB = 2.7, xOf = months => mix(FROM, TO, months / LONGEST), xDay = day => mix(xOf(0), xOf(LONGEST), (day - dayOf(0)) / (dayOf(LONGEST) - dayOf(0))), highOf = points => LOW * (1 + (points - OURS) * 0.055);
function mind(stage, group, b) {
  const y = 0.5, ours = [], came = [], floorOf = (x, high, k, half = SLAB, z = [-13, 3], of = FLOORS) => { const each = high / of; return high < 0.05 ? null : [x - half, x + half, y + k * each, y + (k + 0.8) * each, ...z]; };
  const mine = k => floorOf(-40, LOW * 1.35, k, 6.2, [-14, 6], CHIPS);   // ours has as many pieces as there are chips: each will be the metal of one
  const own = 0.13, at = [-40, y, 13.5];
  b.add('board', -48.6, 48.6, 0, y, -20.6, 20.6);
  /* the years: a strip with a mark for every month, a long one for every year; what has gone by of it is dark */
  const gone = b.add('dark', FROM, FROM + 0.01, y, y + 0.34, 8.4, 9.4); b.add('spacer', FROM, TO, y, y + 0.2, 8.4, 9.4);
  for (let m = 0; m <= LONGEST; m++) { const w = m % 12 ? 0.1 : 0.22, x = xOf(m); b.add(m % 12 ? 'spacer' : 'dark', x - w, x + w, y, y + 0.24, 9.9, m % 12 ? (m % 3 ? 10.7 : 11.6) : 13); }
  for (let k = 0; k < CHIPS; k++) ours.push(b.add('copper', ...mine(k)));
  LATER.forEach(m => came.push({ ...m, x: xDay(m.day), high: highOf(m.points), is: 0, blue: 0, tiles: list(FLOORS, () => b.add(m.known ? 'memory' : 'spacer', 0, 0.01, 0, 0.01, 0, 0.01)) }));
  came.forEach((m, i) => { m.half = Math.min(SLAB, ...[came[i - 1], came[i + 1]].filter(Boolean).map(o => 0.46 * Math.abs(o.x - m.x))); });   // two that came within weeks of each other stand side by side, and not in each other
  const frame = list(3, () => b.add('gate', 0, 0.01, 0, 0.01, 0, 0.01));
  /* the machine below, small, at the foot of the mind that lies in it */
  b.add('spacer', at[0] - 46 * own, at[0] + 46 * own, y, y + 0.3, at[2] - 20 * own, at[2] + 20 * own); const small = list(CHIPS, i => b.add('copper', at[0] + (i - 1.5) * 2.7 - 1.05, at[0] + (i - 1.5) * 2.7 + 1.05, y + 0.3, y + 0.7, at[2] - 1.2, at[2] + 1.2));
  b.done();
  /* the day belongs to its strip, and the better minds to the row they come in: from close, all two years are in sight, wherever the frame is moved */
  const ROW = [FROM - SLAB, TO + SLAB, y, y + 0.05, -13, 3], STRIP = [FROM, TO, y, y + 0.34, 8.4, 13], standing = () => [xOf(now) - 0.9, xOf(now) + 0.9, y, y + 13.5, -16.6, 9.6];
  const row = () => { const on = came.filter(m => m.is > 0.5); return [...(on.length ? on : came.slice(0, 1)).map(m => [m.x - m.half, m.x + m.half, y, y + m.high, -13, 3]), ROW]; };
  let now = 0, hand = null, was = null, lent = 0, away = false; const lie = on => { away = !on; ours.forEach((n, k) => b.set(n, on ? mine(k) : null)); };
  return {
    update(t, { set: { months = 0 } = {}, dt = 0, real, still }) {
      const soft = k => (still ? 1 : 1 - Math.exp(-Math.max(real ?? dt, 0.004) / k)), to = hand ?? months; if (lent) lent--; else if (away) lie(true);
      now += (to - now) * soft(hand === null ? 0.24 : 0.04); if (Math.abs(to - now) < 1e-3) now = to;
      const x = xOf(now), last = came.findLastIndex(m => m.x <= x + 0.02);
      came.forEach((m, i) => {
        const is = m.x <= x + 0.02 ? 1 : 0, had = m.is; m.is += (is - m.is) * soft(0.22); if (Math.abs(is - m.is) < 0.004) m.is = is;
        if (m.is !== had || was === null) m.tiles.forEach((n, k) => b.set(n, floorOf(m.x, m.high * m.is, k, m.half)));
        m.blue += ((i === last ? 1 : 0) - m.blue) * soft(0.3); m.tiles.forEach(n => b.tint(n, m.known ? 'memory' : 'spacer', 'work', m.known ? m.blue : 0.75 * m.blue));
      });
      if (was !== now) {
        was = now; const top = y + 13.5;
        b.set(frame[0], [x - 0.28, x + 0.28, y, top, 6.6, 7.2]); b.set(frame[1], [x - 0.28, x + 0.28, y, top, -16.6, -16]); b.set(frame[2], [x - 0.28, x + 0.28, top - 0.6, top, -16.6, 7.2]);
        b.set(gone, [FROM, x + 0.02, y, y + 0.34, 8.4, 9.4]); for (const n of [...ours, ...small]) b.tint(n, 'copper', 'old', green(now));
      }
      b.send();
    },
    grip: { k: 'months', at: () => [xOf(now), y + 0.9, 8.9], on: m => [xOf(m), y + 0.9, 8.9], hold: m => { hand = m; } },
    /* ours, on the way to the machine by f (places/lands/): it does not run on the chips, it becomes their metal. Gone from here until the picture is drawn (null) */
    lends(f) {
      lie(f === null); lent = 1; b.send();
      return { floors: ours.map((_, k) => mine(k)), blue: ours.map(() => green(now)), tones: ['copper', 'old'] };
    },
    stands: () => came.filter(m => m.is > 0.5).map(m => m.x),   // for the tests
    spots: [
      { id: 'ours', name: 'ours', boxes: [[-46.2, -33.8, y, mine(CHIPS - 1)[3], -14, 6]], at: [-43.5, y + LOW * 1.35, -6] },
      { id: 'later', name: 'later', get boxes() { return row(); }, now: () => row(), get at() { const m = came[Math.max(0, came.findLastIndex(m => m.is > 0.5))]; return [m.x, y + m.high, 1]; } },
      { id: 'now', name: 'now', get boxes() { return [STRIP, standing()]; }, now: () => [STRIP, standing()], get at() { return [xOf(now), y + 13.5, -15]; } },
      { id: 'chips', boxes: [[at[0] - 46 * own, at[0] + 46 * own, y, y + 1, at[2] - 20 * own, at[2] + 20 * own]], at: [at[0], y + 0.8, at[2]], door: true, down: true }
    ],
    door: { at: [at[0], y + 0.4, at[2]], wide: 100 * own }
  };
}

export default { mind, machine, package: package_, chip, blocks };
