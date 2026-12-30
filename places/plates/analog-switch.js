/* The Gate and the Switch of physics that adds (places/stack/analog.js): a place where nothing is, and a switch that stands half open. */

import { chance, mix, smooth, createBalls } from '../stack/parts.js';

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* Gate: nothing. On the ground only the outlines of today's gate, part for part as it stands in places/plates/gate.js, and in the midst of them one wire, cut open in front, that comes down from
   above and goes through a hole. What flows in it does not stop here */
export function gate(stage, group, b) {
  const y = 1.7, HOLE = 2.9, H = 2.1, TOP = 15.4, step = 12.4, lines = [];
  /* the ground round the hole, and the dark in it */
  b.add('board', -49, -HOLE, 0, y, -21, 21); b.add('board', HOLE, 49, 0, y, -21, 21); b.add('board', -HOLE, HOLE, 0, y, -21, -HOLE); b.add('board', -HOLE, HOLE, 0, y, HOLE, 21);
  b.add('dark', -HOLE, HOLE, 0.02, 0.08, -HOLE, HOLE);
  const w = 0.3, rim = 0.16, around = ([x0, x1, z0, z1]) => { for (const q of [[x0, x1, z0, z0 + w], [x0, x1, z1 - w, z1], [x0, x0 + w, z0 + w, z1 - w], [x1 - w, x1, z0 + w, z1 - w]]) lines.push(b.add('board', q[0], q[1], y, y + rim, q[2], q[3])); };
  const parts = [[-49, 49, -20.6, -18.4], [-49, 49, 18.4, 20.6]];
  for (const z of [-8.4, 8.4]) for (const i of [-1, 0, 1]) parts.push([i * step - 3.1, i * step + 3.1, z - 4.6, z + 4.6]);
  for (const s of [-1, 1]) parts.push([s * step / 2 - 2.1, s * step / 2 + 2.1, -14, 14]);
  parts.forEach(around);
  const metal = [[-H, H, 0.1, TOP, -H, -H + 0.7], [-H, -H + 0.7, 0.1, TOP, -H + 0.7, H], [H - 0.7, H, 0.1, TOP, -H + 0.7, H]];
  metal.forEach(q => b.add('copper', ...q));
  b.done();
  lines.forEach(n => b.tint(n, 'board', 'dark', 0.42));
  b.send();
  const N = 9, run = createBalls(stage, group, N, 'electron', 0.4);
  return {
    update(t, { still }) {
      list(N, i => { const u = ((still ? 0 : t * 0.16) + (i + 0.45 * chance(i, 3)) / N) % 1; run.put(i, 0.75 * (2 * chance(i, 1) - 1), mix(TOP + 0.4, -0.2, u), 0.3 + 0.9 * chance(i, 2), 0.72 * smooth(0, 0.07, u) * smooth(1, 0.93, u)); });
      run.send();
    },
    spots: [
      { id: 'empty', name: 'empty', boxes: parts.map(([x0, x1, z0, z1]) => [x0, x1, y, y + rim, z0, z1]), at: [-step, y + rim, 8.4] },
      { id: 'through', boxes: [[-H, H, y, TOP, -H, H]], at: [0, TOP, 0], door: true, down: true }
    ],
    door: { at: [0, y + 0.1, 0], wide: 13 }
  };
}

/* Switch: a bar of silicon that runs from left to right, cut open in front, and over the midst of it the skin with the locked-in ones and the metal of the row. They press what flows against the
   foot of the bar: many come, some turn round, a few get through. Now and then one of the locked-in gets away with the stream, and then a little more passes, until one is put back */
export function switch_(stage, group, b) {
  const y = 0.9, foot = y + 0.8, deck = foot + 5.4, skin = deck + 0.5, lid = skin + 3, metal = lid + 0.5, top = metal + 4.4, HALF = 13, back = -15, front = 13.6, cut = 11.6;
  b.add('silicon', -49, 49, 0, y, -21, 21);
  b.add('oxide', -46, 46, y, foot, back, front - 0.6);
  const bar = b.add('sheet', -48, 48, foot, deck, back, front);
  b.add('oxide', -HALF, HALF, deck, skin, back, cut + 0.5);
  b.add('memory', -HALF, HALF, skin, lid, back, cut);
  b.add('oxide', -HALF, HALF, lid, metal, back, cut - 1.2);
  const pull = b.add('work', -HALF, HALF, metal, top, back, cut - 2.4);
  for (const s of [-1, 1]) { b.add('spacer', s < 0 ? -HALF - 3 : HALF, s < 0 ? -HALF : HALF + 3, deck, top - 1.4, back, 4); b.add('wait', s < 0 ? -48 : 38, s < 0 ? -38 : 48, deck, top - 1.4, back, 4); }
  b.done();
  /* the locked-in ones, half out of the face that is cut; the last of them is the one that gets away */
  const LOCKED = 30, held = list(LOCKED, i => { const r = i % 2, c = Math.floor(i / 2); return [-HALF + 1.3 + (c + 0.5 * r + 0.3 * (chance(i, 1) - 0.5)) * 1.62, skin + 0.85 + r * 1.35 + 0.2 * (chance(i, 2) - 0.5), cut + 0.1]; }), away = 17;
  const PASS = 16, MORE = 6, TURN = 20, WAIT = 12, e = createBalls(stage, group, LOCKED + PASS + MORE + TURN + WAIT, 'electron', 0.4), R = 0.78, T = 26, face = front + 0.15, mid = (foot + deck) / 2;
  /* how much of the bar's height is free at x: all of it at the sides, only its foot where the locked-in ones are */
  const room = (x, more) => mix(1, 0.3 + 0.16 * more, smooth(-HALF - 6, -HALF + 3, x) * (1 - 0.7 * smooth(HALF - 2, HALF + 14, x))), rise = (x, k, more) => foot + 0.8 + k * (deck - foot - 1.6) * room(x, more);
  return {
    update(t, { still }) {
      const s = still ? 6 : t, u = s % T, gone = smooth(9, 10.6, u) * smooth(23.4, 22, u), out = (u - 9) / 4.2, home = (u - 20) / 3.4;
      held.forEach(([x, h, z], i) => {
        if (i !== away || (u < 9 || u > 23.4)) return e.put(i, x + 0.05 * Math.sin(s * 1.1 + i * 2.1), h + 0.05 * Math.sin(s * 0.9 + i * 3.7), z, R * 0.92);
        /* down out of its layer and off with the others; and back in from the left */
        const p = out < 1 ? out : 1 - home, right = out < 1 ? 1 : -1, d = smooth(0, 0.45, p), g = Math.max(0, p - 0.3) / 0.7;
        e.put(i, x + right * g * g * 26, mix(h, rise(x, 0.7, 1), d), mix(z, face + 0.3, smooth(0, 0.2, p)), R * 0.92 * (home < 0 && out > 1 ? 0 : smooth(1, 0.8, p)));
      });
      let n = LOCKED;
      list(PASS + MORE, i => { const v = (s * 0.062 + (i < PASS ? (i + 0.6 * chance(i, 4)) / PASS : chance(i, 4))) % 1, x = mix(-46, 46, v), more = i >= PASS ? gone : 0; e.put(n++, x, rise(x, i < PASS ? chance(i, 5) : 0.75 + 0.25 * chance(i, 5), gone), face, R * smooth(0, 0.05, v) * smooth(1, 0.95, v) * (i < PASS ? 1 : more)); });
      /* those that come, find no way, and turn round */
      list(TURN, i => { const v = (s * (0.05 + 0.02 * chance(i, 9)) + chance(i, 6)) % 1, far = mix(-20, -HALF + 0.5, chance(i, 7)), k = 0.35 + 0.65 * chance(i, 8), way = Math.sin(Math.PI * v), x = mix(-47, far, 1 - (1 - way) ** 1.6), high = Math.min(1, k + 0.14 * (v - 0.5)); e.put(n++, x, foot + 0.8 + high * (deck - foot - 1.6), face, R * smooth(0, 0.08, v) * smooth(1, 0.92, v)); });
      /* and some that wait on the deck */
      list(WAIT, i => e.put(n++, mix(-35, -HALF - 4.6, chance(i, 11)) + 0.7 * Math.sin(s * 0.5 + i * 1.9), deck + 0.5, mix(5.6, front - 1.2, chance(i, 12)), R));
      e.send();
    },
    spots: [
      { id: 'held', name: 'held', boxes: [[-HALF, HALF, skin, lid, back, cut + 0.6]], at: [-6, lid - 0.6, cut + 0.6] },
      { id: 'stream', name: 'stream', boxes: [[-46, 46, foot, deck, front - 1, front + 0.9]], at: [20, foot + 2, front + 0.8] },
      { id: 'pull', name: 'pull', boxes: [[-HALF, HALF, metal, top, back, cut - 2.4]], at: [0, top, 0] },
      { id: 'atoms', boxes: [[-48, 48, foot, deck, back, front - 1]], at: [27, deck, 8.6], door: true, down: true }
    ],
    door: { at: [27, deck + 0.05, 8.6], wide: 9 }
  };
}
