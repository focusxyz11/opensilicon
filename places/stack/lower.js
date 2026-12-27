/* The lower four plates: a block of the chip, a gate in it, a switch in that, and the atoms the switch is cut from. As in
   places/stack/upper.js: { update(t, state), spots, door }. */

import { chance, mix, smooth, createBalls } from './parts.js';
import { V_TOP, V_LOW } from '../../engines/clock.js';

/* the plates of the Block, the Gate and the Atom, which a hand changes */
export { block } from '../plates/block.js';
export { gate, OF } from '../plates/gate.js';
export { atom } from '../plates/atom.js';

/* Switch: three sheets run from one side to the other through a gate that is wrapped round them, cut open in front.
   While the gate is on, electrons cross. What pulls is a voltage, and it is brought from above: in the wire on the gate it stands as high
   as it is, today's at the top, and there a hand can take it (`supply`, lab/sliders.js). The foot is FOOT, lower than anything here goes, so that the way is long enough */
export function switch_(stage, group, b) {
  const y = 0.9, back = -15, front = 15, cut = 3, sheet = f => [y + 1.5 + f * 3, y + 2.6 + f * 3], top = y + 12.6;
  b.add('silicon', -49, 49, 0, y, -21, 21);
  for (const s of [-1, 1]) {
    b.add('doped', s < 0 ? -37 : 12.4, s < 0 ? -12.4 : 37, y, y + 9.6, back, front);
    b.add('contact', s * 24.7 - 5, s * 24.7 + 5, y + 9.6, y + 12, back + 5, front - 5);
    b.add('spacer', s < 0 ? -12.4 : 7.4, s < 0 ? -7.4 : 12.4, y, top, back - 3, cut);
    b.add('spacer', s < 0 ? -42 : 37, s < 0 ? -37 : 42, y, top, back - 3, front + 3);
    b.add('wait', s < 0 ? -49 : 42, s < 0 ? -42 : 49, y, top, back - 3, front + 3);
  }
  const gates = [b.add('work', -7.4, 7.4, y, top, back - 3, cut)];
  for (let f = 0; f <= 3; f++) { const y0 = f === 0 ? y : sheet(f - 1)[1] + 0.35, y1 = f === 3 ? y + 0 : sheet(f)[0] - 0.35; if (f < 3) gates.push(b.add('work', -7.4, 7.4, y0, y1, cut, cut + 5)); }
  for (let f = 0; f < 3; f++) { const [a, c] = sheet(f); b.add('sheet', -12.6, 12.6, a, c, back, front - 1.5); b.add('oxide', -7.4, 7.4, c, c + 0.35, cut, front - 4); b.add('oxide', -7.4, 7.4, a - 0.35, a, cut, front - 4); }
  const foot = top + 0.3, tall = 9.6, FOOT = 0.3, post = [-2.6, 2.6, -9.6, -4.4], wire = (a, c) => [post[0], post[1], a, c, post[2], post[3]], high = v => foot + tall * (v - FOOT) / (V_TOP - FOOT), voltAt = h => FOOT + (h - foot) / tall * (V_TOP - FOOT);
  b.add('contact', -4, 4, top, foot, -11, -3);
  const full = b.add('work', ...wire(foot, foot + tall)), rest = b.add('wait', ...wire(foot + tall, foot + tall + 0.02));
  b.done();
  let volt = V_TOP, hand = null, seen = V_TOP;
  const n = 54, e = createBalls(stage, group, n, 'electron', 0.4);
  let on = 1, turn = 0;
  return {
    grip: { k: 'supply', way: 'up', ends: [high(V_LOW), high(V_TOP)], at: () => [0, high(volt), post[3]], to: voltAt, hold: h => { hand = h === null ? null : voltAt(h); } },
    /* push: how hard the gate pulls at the voltage that is set, 0 to 1; clock: how fast it can go, against its fastest */
    update(t, { dt = 0, real = dt, still, push = 1, clock = 1, set = {} }) {
      const to = hand ?? set.supply ?? V_TOP;
      volt = still || Math.abs(to - volt) < 1e-3 ? to : volt + (to - volt) * (1 - Math.exp(-Math.max(real, 0.004) / (hand === null ? 0.16 : 0.05)));
      if (seen !== volt) { seen = volt; b.set(full, wire(foot, high(volt))); b.set(rest, wire(high(volt), foot + tall + 0.02)); }
      turn += dt / (2.6 * (1 + 1.3 * (1 - clock)));
      const want = turn % 1 < 0.7 ? 1 : 0;
      on += (want - on) * (still ? 1 : 1 - Math.exp(-dt / 0.1));
      gates.forEach(q => b.tint(q, 'wait', 'work', on * (0.3 + 0.7 * push)));
      b.send();
      const crossing = 30 * Math.max(0.1, push);
      /* those waiting in the source, and those crossing, more of them the more the gate is on */
      for (let i = 0; i < n; i++) {
        const f = i % 3, z = mix(cut + 1.5, front - 2.5, chance(i, 2)), m = sheet(f)[1] + 0.75, u = (t * 0.42 + chance(i, 4)) % 1, x = mix(-19, 19, u), across = i < 30, r = 0.72;
        if (across) { const held = x > -13 && on < 0.5; e.put(i, held ? -13.4 - 5 * chance(i, 6) : x, m, z, Math.abs(x) > 12.4 && !held ? 0 : held ? 0 : r * smooth(0.1, 0.5, on) * Math.max(0, Math.min(1, crossing - i))); }
        else { const s = i % 2 ? 1 : -1; e.put(i, s * mix(15, 35, chance(i, 8)) + Math.sin(t * 2 + i) * 0.5, y + 10.3, mix(back + 1, front - 1, chance(i, 9)) * 0.98, Math.abs(mix(15, 35, chance(i, 8)) - 24.7) < 6 ? 0 : 0.6); }
      }
      e.send();
    },
    spots: [
      { id: 'pull', name: 'gate', boxes: [[-7.4, 7.4, y, top, back - 3, cut], wire(top, foot + tall)], at: [-5, top, 1.6] },
      { id: 'from', name: 'from', boxes: [[-37, -12.4, y, y + 9.7, back, front]], at: [-30, y + 9.6, 12] },
      { id: 'to', name: 'to', boxes: [[12.4, 37, y, y + 9.7, back, front]], at: [30, y + 9.6, 12] },
      { id: 'atoms', name: 'sheets', boxes: [2, 1, 0].map(f => [-12.6, 12.6, ...sheet(f), cut, front - 1.5]), at: [0, sheet(0)[0], front - 1.5], door: true, down: true }
    ],
    door: { at: [0, sheet(2)[1], front - 5], wide: 9 }
  };
}
