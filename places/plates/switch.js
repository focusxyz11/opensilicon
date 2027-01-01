/* Switch: three sheets run from one side to the other through a gate that is wrapped round them, cut open in front.
   While the gate is on, electrons cross. What pulls is a voltage, and it is brought from above: in the wire on the gate it stands as high
   as it is, today's at the top, and there a hand can take it (`supply`, lab/sliders.js). The foot is FOOT, lower than anything here goes, so that the way is long enough.

   In a worn one (`worn`, in mV: engines/wrong.js, lab/cases.js) electrons are caught in the skin under the gate, and stay there: the skin has got old, and when the gate pulls, nothing comes for a while.
   How many are caught, and how long that takes, is drawn far larger than it is */

import { chance, mix, smooth, createBalls } from '../stack/parts.js';
import { V_TOP } from '../../engines/clock.js';
import { wornNow } from '../../lab/cases.js';

const CAUGHT = 16, LATE = 0.24;   // electrons in the skins of a worn one; how much of a turn passes until it opens

export function switch_(stage, group, b) {
  const skins = [], y = 0.9, back = -15, front = 15, cut = 3, sheet = f => [y + 1.5 + f * 3, y + 2.6 + f * 3], top = y + 12.6;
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
  for (let f = 0; f < 3; f++) { const [a, c] = sheet(f); b.add('sheet', -12.6, 12.6, a, c, back, front - 1.5); skins.push([b.add('oxide', -7.4, 7.4, c, c + 0.35, cut, front - 4), c]); b.add('oxide', -7.4, 7.4, a - 0.35, a, cut, front - 4); }
  const foot = top + 0.3, tall = 9.6, FOOT = 0.3, post = [-2.6, 2.6, -9.6, -4.4], wire = (a, c) => [post[0], post[1], a, c, post[2], post[3]], high = v => foot + tall * (v - FOOT) / (V_TOP - FOOT);
  b.add('contact', -4, 4, top, foot, -11, -3);
  const full = b.add('work', ...wire(foot, foot + tall)), rest = b.add('wait', ...wire(foot + tall, foot + tall + 0.02));
  b.done();
  let volt = V_TOP, hand = null, seen = V_TOP;
  const n = 54, e = createBalls(stage, group, n + CAUGHT, 'electron', 0.4), pull = { id: 'pull', name: 'gate', at: [-5, top, 1.6] }, boxes = [[-7.4, 7.4, y, top, back - 3, cut], wire(top, foot + tall)];
  let on = 1, opens = 1, turn = 0, old = null;
  /* how worn it is: its skin, those that are caught in it, and what of it stands forward */
  function wear(is) {
    old = is; skins.forEach(([q, c]) => { b.set(q, [-7.4, 7.4, c, c + (is ? 0.7 : 0.35), cut, front - (is ? 2.2 : 4)]); b.tint(q, is ? 'old' : 'oxide'); });
    for (let i = 0; i < CAUGHT; i++) { const f = i < 8 ? 2 : i % 2, k = f === 2 ? (i + 0.5) / 8 : (Math.floor((i - 8) / 2) + 0.5) / 4; e.put(n + i, -6.6 + 13.2 * k + 0.5 * (chance(i, 13) - 0.5), skins[f][1] + 0.95, f === 2 ? 4.6 + 1.7 * (i % 2) + 0.8 * chance(i, 14) : front - 3.1, is ? 0.85 : 0); }   // on the top one behind the frame of the layer below, on the others at their front edge
    pull.boxes = is ? [...boxes, [-12.4, 7.4, sheet(0)[0], sheet(2)[1] + 1.8, cut, front - 1.4]] : boxes;
  }
  wear(false);
  return {
    grip: { k: 'supply', at: () => [0, high(volt), post[3]], on: v => [0, high(v), post[3]], hold: v => { hand = v; } },
    /* push: how hard the gate pulls at the voltage that is set, 0 to 1; clock: how fast it can go, against its fastest */
    update(t, { dt = 0, real = dt, still, push = 1, clock = 1, set = {} }) {
      const to = hand ?? set.supply ?? V_TOP;
      volt = still || Math.abs(to - volt) < 1e-3 ? to : volt + (to - volt) * (1 - Math.exp(-Math.max(real, 0.004) / (hand === null ? 0.16 : 0.05)));
      if (seen !== volt) { seen = volt; b.set(full, wire(foot, high(volt))); b.set(rest, wire(high(volt), foot + tall + 0.02)); }
      turn += dt / ((old ? 4.2 : 2.6) * (1 + 1.3 * (1 - clock)));
      const is = { ...set, ...wornNow(set) };
      if (old !== is.worn > 0) wear(is.worn > 0);
      pull.fill = is.tells?.switch && { slowness: is.tells.switch };
      const now = turn % 1, soft = still ? 1 : 1 - Math.exp(-dt / 0.1);
      on += ((now < 0.7 ? 1 : 0) - on) * soft; opens += ((now < 0.7 && now > (old ? LATE : 0) ? 1 : 0) - opens) * soft;   // the gate pulls; and electrons come
      gates.forEach(q => b.tint(q, 'wait', 'work', on * (0.3 + 0.7 * push)));
      b.send();
      const crossing = 30 * Math.max(0.1, push);
      /* those waiting in the source, and those crossing, more of them the more the gate is on */
      for (let i = 0; i < n; i++) {
        const f = i % 3, z = mix(cut + 1.5, front - 2.5, chance(i, 2)), m = sheet(f)[1] + 0.75, u = (t * 0.42 + chance(i, 4)) % 1, x = mix(-19, 19, u), across = i < 30, r = 0.72;
        if (old && i < 9 && opens < 0.5) e.put(i, -11.6 + 1.6 * Math.floor(i / 3), m, front - 4.4 + 1.2 * chance(i, 15), r * smooth(0.3, 0.9, on) * smooth(0.5, 0.2, opens));   // they have come, and cannot go on yet
        else if (across) { const held = x > -13 && opens < 0.5; e.put(i, held ? -13.4 - 5 * chance(i, 6) : x, m, z, Math.abs(x) > 12.4 && !held ? 0 : held ? 0 : r * smooth(0.1, 0.5, opens) * Math.max(0, Math.min(1, crossing - i))); }
        else { const s = i % 2 ? 1 : -1; e.put(i, s * mix(15, 35, chance(i, 8)) + Math.sin(t * 2 + i) * 0.5, y + 10.3, mix(back + 1, front - 1, chance(i, 9)) * 0.98, Math.abs(mix(15, 35, chance(i, 8)) - 24.7) < 6 ? 0 : 0.6); }
      }
      e.send();
    },
    spots: [
      pull,
      { id: 'from', name: 'from', boxes: [[-37, -12.4, y, y + 9.7, back, front]], at: [-30, y + 9.6, 12] },
      { id: 'to', name: 'to', boxes: [[12.4, 37, y, y + 9.7, back, front]], at: [30, y + 9.6, 12] },
      { id: 'atoms', name: 'sheets', boxes: [2, 1, 0].map(f => [-12.6, 12.6, ...sheet(f), cut, front - 1.5]), at: [0, sheet(0)[0], front - 1.5], door: true, down: true }
    ],
    door: { at: [0, sheet(2)[1], front - 5], wide: 9 }
  };
}
