/* The Switch of a net that teaches itself (places/stack/taught.js): one of its 32 pieces, cut open in front, and at the right the eight things the net can be asked, as at its Block. The piece stands more or
   less open, and a store of charge behind it says how far. Teach the net at its Block, and it stands otherwise here; take hold of the charge itself, and the net says other things, for what it knows is how its
   pieces stand. */

import { lesson } from '../../lab/lessons.js';
import { chance, createBalls, mix, smooth } from '../stack/parts.js';
import { LEAST, MOST } from '../../engines/taught.js';
import { createThings, opened } from './taught-parts.js';
import { SHOWS } from './taught-net.js';

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export function switch_(stage, group, b) {
  const y = 0.9, foot = y + 0.8, deck = foot + 6, skin = deck + 0.5, top = skin + 2.6, FROM = -47, TO = 15, MID = -16, HALF = 11, back = 1, front = 16;
  b.add('silicon', -49, 49, 0, y, -21, 21); b.add('oxide', FROM, TO, y, foot, back, front - 0.6); b.add('sheet', FROM, TO, foot, deck, back, front);
  b.add('oxide', MID - HALF, MID + HALF, deck, skin, back, front - 1.6); b.add('work', MID - HALF, MID + HALF, skin, top, back, front - 3);
  for (const x of [FROM, TO - 8]) b.add('wait', x, x + 8, deck, top - 1, back, 6);
  /* how far it is open: under the metal the silicon lets through as deep as this */
  const open = o => [MID - HALF, MID + HALF, deck - mix(0.9, 5.7, o), deck - 0.02, front - 0.4, front + 0.06], way = b.add('sheet', ...open(0.35));
  /* the store: a cup, open in front, high enough to be seen over the metal, and a wire from it to the metal */
  const C = [MID - 13, MID + 13], CZ = [-17.4, -6.4], low = y + 6.4, H = 8.9;
  b.add('dark', C[0], C[1], y, low + 0.7, ...CZ); b.add('contact', C[0], C[1], low + 0.7, low + H, CZ[0], CZ[0] + 0.8); for (const x of [C[0], C[1] - 0.8]) b.add('contact', x, x + 0.8, low + 0.7, low + H, CZ[0] + 0.8, CZ[1]);
  b.add('copper', MID - 1.6, MID + 1.6, top, top + 1, -6.4, back + 6);
  /* what a hand takes the charge by: a bar that lies on it, and goes up and down with it */
  const levelOf = o => low + 1.5 + mix(0.12, 1, o) * 7 * 1.12, bar = o => [C[1] - 6.6, C[1] - 1.2, levelOf(o) - 0.3, levelOf(o) + 0.5, CZ[1] - 1.4, CZ[1] + 0.2], lid = b.add('dark', ...bar(0.35));
  const things = createThings(stage, group, b, list(8, i => [i < 4 ? 27 : 41.2, -15.6 + (i % 4) * 10.4]), [6.4, 4.5], 1.25, y); b.done();
  const ACROSS = 12, DEEP = 4, UP = 7, HOLDS = ACROSS * DEEP * UP, PASS = 44, charge = createBalls(stage, group, HOLDS, 'electron', 0.35), run = createBalls(stage, group, PASS, 'electron', 0.4), room = (x, o) => mix(1, mix(0.1, 0.95, o), smooth(MID - HALF - 7, MID - HALF + 2, x) * smooth(MID + HALF + 7, MID + HALF - 2, x));
  let is = null, by = null;
  const on = v => [C[1] - 3.9, levelOf((v - LEAST) / (MOST - LEAST)) + 0.1, CZ[1] + 0.2], hold = { k: 'charge', at: () => on(by ?? mix(LEAST, MOST, is ?? 0.35)), on, hold(v) { by = v; lesson.pin = v === null ? null : [SHOWS, v]; } };
  return {
    update(t, { set = {}, real = 0, still } = {}) {
      const l = lesson.step('switch', real, set), o = opened(l.net.open[SHOWS]); is = is === null || still || by !== null ? o : is + (o - is) * (1 - Math.exp(-Math.min(0.05, real) / 0.1));
      const full = mix(0.12, 1, is) * UP;
      list(HOLDS, i => { const u = Math.floor(i / (ACROSS * DEEP)), k = i % (ACROSS * DEEP), c = k % ACROSS, d = Math.floor(k / ACROSS), on = smooth(0, 1, full - u + 0.3 * (chance(k, 7) - 0.5)); charge.put(i, C[0] + 2.1 + c * 1.98 + 0.3 * (chance(i, 1) - 0.5), low + 1.4 + u * 1.12, CZ[0] + 2 + d * 2.4 + 0.4 * (chance(i, 2) - 0.5), 0.56 * on); });
      charge.send();
      /* the way under the metal is as deep as the switch stands open: few get through at once, or many */
      list(PASS, i => { const v = ((still ? 4 : t) * 0.07 + (i + 0.6 * chance(i, 4)) / PASS) % 1, x = mix(FROM + 2, TO - 2, v), h = (i * 0.7549 + 0.2) % 1, free = room(x, is), goes = smooth(-0.03, 0.03, mix(0.22, 1.05, is) - (i * 0.618) % 1); run.put(i, x, deck - 0.9 - h * (deck - foot - 1.7) * free, front + 0.2, 0.68 * smooth(0, 0.05, v) * smooth(1, 0.95, v) * goes); });
      run.send(); b.set(lid, bar(is)); b.set(way, open(is)); b.tint(way, 'sheet', 'work', 0.42); things.update(l, real, still); b.send();
    },
    get grip() { return lesson.taught ? hold : null; },   // a net that knows nothing has nothing to lose
    open: () => is,   // for the tests
    spots: [
      { id: 'charge', name: 'charge', boxes: [[C[0], C[1], y, low + H, ...CZ]], at: [C[0] + 7, low + H, CZ[0] + 2] },
      { id: 'way', name: 'way', boxes: [[FROM, TO, foot, deck, front - 1, front + 0.9]], at: [-41, deck, front - 2] },
      { id: 'pull', name: 'pull', boxes: [[MID - HALF, MID + HALF, skin, top, back, front - 3]], at: [MID - 8, top, 8] },
      { id: 'asked', name: 'asked', boxes: things.boxes, at: [34, y + 3, -19] },
      { id: 'atoms', boxes: [[FROM, TO, foot, deck, back, front - 1]], at: [1, deck, 10.5], door: true, down: true }
    ],
    door: { at: [1, deck + 0.05, 10.5], wide: 8 }
  };
}
