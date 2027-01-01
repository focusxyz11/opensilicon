/* The Switch of a net that teaches itself (places/stack/taught.js): one of its 32 pieces, cut open in front. It stands more or less open, and a store of charge behind it says how far. Teach the net at its Block, and it stands otherwise here. */

import { lesson } from '../../lab/lessons.js';
import { chance, createBalls, mix, smooth } from '../stack/parts.js';
import { opened } from './taught-parts.js';
import { SHOWS } from './taught-net.js';

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export function switch_(stage, group, b) {
  const y = 0.9, foot = y + 0.8, deck = foot + 6, skin = deck + 0.5, top = skin + 3.4, HALF = 14, back = 1, front = 16;
  b.add('silicon', -49, 49, 0, y, -21, 21); b.add('oxide', -47, 47, y, foot, back, front - 0.6); b.add('sheet', -47, 47, foot, deck, back, front);
  b.add('oxide', -HALF, HALF, deck, skin, back, front - 1.6); b.add('work', -HALF, HALF, skin, top, back, front - 3);
  for (const s of [-1, 1]) b.add('wait', s < 0 ? -47 : 37, s < 0 ? -37 : 47, deck, top - 1, back, 6);
  /* the store: a cup, open in front, and a wire from it to the metal over the way */
  const C = [-16, 16], CZ = [-19.4, -7.4], H = 9.4;
  b.add('dark', C[0], C[1], y, y + 0.7, ...CZ); b.add('contact', C[0], C[1], y + 0.7, y + H, CZ[0], CZ[0] + 0.8); for (const x of [C[0], C[1] - 0.8]) b.add('contact', x, x + 0.8, y + 0.7, y + H, CZ[0] + 0.8, CZ[1]);
  b.add('copper', -1.6, 1.6, top, top + 1, -7.8, back + 6); b.add('copper', -1.6, 1.6, y + 0.7, top + 1, -9, -7.8); b.done();
  const ACROSS = 15, DEEP = 4, UP = 7, HOLDS = ACROSS * DEEP * UP, PASS = 46, charge = createBalls(stage, group, HOLDS, 'electron', 0.35), run = createBalls(stage, group, PASS, 'electron', 0.4), room = (x, o) => mix(1, mix(0.1, 0.95, o), smooth(-HALF - 7, -HALF + 2, x) * smooth(HALF + 7, HALF - 2, x));
  let is = null;
  return {
    update(t, { set = {}, real = 0, still } = {}) {
      const l = lesson.step('switch', real, set), o = opened(l.net.open[SHOWS]); is = is === null || still ? o : is + (o - is) * (1 - Math.exp(-Math.min(0.05, real) / 0.1));
      const full = mix(0.12, 1, is) * UP;
      list(HOLDS, i => { const u = Math.floor(i / (ACROSS * DEEP)), k = i % (ACROSS * DEEP), c = k % ACROSS, d = Math.floor(k / ACROSS), on = smooth(0, 1, full - u + 0.3 * (chance(k, 7) - 0.5)); charge.put(i, C[0] + 2.2 + c * 1.98 + 0.3 * (chance(i, 1) - 0.5), y + 1.4 + u * 1.12, CZ[0] + 2.2 + d * 2.5 + 0.4 * (chance(i, 2) - 0.5), 0.56 * on); });
      charge.send();
      /* the way under the metal is as high as the switch stands open: few get through at once, or many */
      list(PASS, i => { const v = ((still ? 4 : t) * 0.07 + (i + 0.6 * chance(i, 4)) / PASS) % 1, x = mix(-45, 45, v), h = (i * 0.7549 + 0.2) % 1, free = room(x, is), kept = i / PASS < mix(0.3, 1, is) ? 1 : 1 - smooth(-HALF - 12, -HALF - 3, x); run.put(i, x, deck - 0.9 - h * (deck - foot - 1.7) * free, front + 0.15, 0.72 * smooth(0, 0.05, v) * smooth(1, 0.95, v) * kept); });
      run.send(); b.send();
    },
    open: () => is,   // for the tests
    spots: [
      { id: 'charge', name: 'charge', boxes: [[C[0], C[1], y, y + H, ...CZ]], at: [C[0] + 5, y + H, CZ[0] + 2] },
      { id: 'way', name: 'way', boxes: [[-47, 47, foot, deck, front - 1, front + 0.9]], at: [42, foot + 3, front + 0.4] },
      { id: 'pull', name: 'pull', boxes: [[-HALF, HALF, skin, top, back, front - 3]], at: [9, top, 7] },
      { id: 'atoms', boxes: [[-47, 47, foot, deck, back, front - 1]], at: [26, deck, 9], door: true, down: true }
    ],
    door: { at: [26, deck + 0.05, 9], wide: 9 }
  };
}
