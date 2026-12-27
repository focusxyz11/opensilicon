/* The Switch's plate in memory that adds (places/stack/adds.js). */

import { chance, mix, smooth, createBalls } from '../stack/parts.js';
import { PULL } from '../../lab/sliders.js';
import hurry from '../../engines/hurry.js';
import { runEngine } from '../../engines/contract.js';

/* Switch: a flat piece of silicon with one gate lying over it, a thick skin between them and a long way under it. It lets
   little through, and takes its time. Cut open in front, as today's is. The way and the skin are as the hand has made them (set.reach, set.glass,
   lab/sliders.js), the way pressed together so that all of it fits; a skin that has given way is torn, and the gate does nothing more */
export function switch_(stage, group, b) {
  const y = 0.9, flat = y + 5.4, back = -15, front = 15, cut = 1.5, now = { long: 13.5, skin: 1.9 }, { reach, glass } = PULL, made = ({ reach: w = reach.start, glass: g = glass.start } = {}) => ({ reach: w, glass: g }), wants = ({ reach: w, glass: g }) => ({ long: 13.5 + (w - reach.start) * 0.2, skin: 1.9 * g / glass.start });
  /* all that the way and the skin move: the silicon between, the two ends, the walls, the skin, the gate */
  const shape = ({ long, skin }, top = flat + skin + 6.6) => [[-long, long, y, flat, back, front], ...[-1, 1].flatMap(s => [[s < 0 ? -39 : long, s < 0 ? -long : 39, y, flat, back, front], [s < 0 ? -long - 3.4 : long, s < 0 ? -long : long + 3.4, flat, top, back - 1, cut]]), [-long, long, flat, flat + skin, back - 1, cut + 2.4], [-long, long, flat + skin, top, back - 1, cut]];
  b.add('silicon', -49, 49, 0, y, -21, 21);
  const [middle_, fromEnd, wallA, toEnd, wallB, skin_, pull] = shape(now).map((q, i) => b.add(['silicon', 'doped', 'spacer', 'doped', 'spacer', 'oxide', 'work'][i], ...q)), parts = [middle_, fromEnd, wallA, toEnd, wallB, skin_, pull], at = i => b.box(i);
  for (const s of [-1, 1]) {
    b.add('contact', s * 28 - 5, s * 28 + 5, flat, flat + 4.6, back + 5, front - 7);
    b.add('wait', s < 0 ? -49 : 39, s < 0 ? -39 : 49, y, flat + 1.6, back - 3, front + 3);
  }
  b.done();
  const n = 34, e = createBalls(stage, group, n, 'electron', 0.4);
  let on = 1;
  const atoms = () => [-now.long, now.long, y, flat + 0.1, cut + 2.4, front];
  return {
    update(t, { dt = 0, still, set }) {
      const is = made(set), to = wants(is), k = still ? 1 : 1 - Math.exp(-dt / 0.09), torn = !runEngine(hurry, is).passes && is.glass < glass.start;
      if (to.long !== now.long || to.skin !== now.skin) { for (const s of ['long', 'skin']) now[s] = Math.abs(to[s] - now[s]) < 0.01 ? to[s] : mix(now[s], to[s], k); shape(now).forEach((q, i) => b.set(parts[i], q)); }
      b.tint(skin_, torn ? 'warm' : 'oxide');
      const want = !torn && (t / 5.2) % 1 < 0.7 ? 1 : 0;
      on += (want - on) * (still ? 1 : 1 - Math.exp(-dt / 0.45));
      b.tint(pull, 'wait', 'work', on);
      b.send();
      for (let i = 0; i < n; i++) {
        const z = mix(cut + 3.4, front - 1.2, chance(i, 2)), u = (t * 0.13 + chance(i, 4)) % 1, x = mix(-21, 21, u), r = 0.8;
        if (i < 13) e.put(i, x, flat + 0.6, z, r * smooth(0.1, 0.6, on) * smooth(0, 0.06, u) * smooth(1, 0.94, u));
        else { const s = i % 3 ? -1 : 1; e.put(i, s * mix(16, 38, chance(i, 8)) + Math.sin(t * 1.3 + i) * 0.5, flat + 0.6, mix(front - 6, front - 1, chance(i, 9)), 0.7); }
      }
      e.send();
    },
    spots: [
      { id: 'pull', name: 'gate', now: () => [at(pull)], boxes: [at(pull)], at: [0, at(pull)[3], -5] },
      { id: 'skin', name: 'skin', now: () => [at(skin_)], boxes: [at(skin_)], at: [7, at(skin_)[3], cut + 2.2] },
      { id: 'from', name: 'from', now: () => [at(fromEnd)], boxes: [at(fromEnd)], at: [-32, flat, 11] },
      { id: 'to', name: 'to', now: () => [at(toEnd)], boxes: [at(toEnd)], at: [32, flat, 11] },
      { id: 'atoms', now: () => [atoms()], boxes: [atoms()], at: [-3, flat, front - 3], door: true }
    ],
    door: { at: [0, flat, front - 5], wide: 9 }
  };
}
