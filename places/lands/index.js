/* On the way from the Mind to the Machine: the blue pile, which is what is being worked out, does not go out of sight. It comes
   apart into eight pieces, and each lies down on one of the eight packages, as the work it does. A mind is not built of a
   machine; it runs on one. It is drawn into both pictures, the plate that is left and the one that opens, at the same place. */

import { createBuilder, mix, smooth } from '../stack/parts.js';

const PILE = { x: 40.6, z: -4.5, wide: 8.4, deep: 19 }, LANES = [-25, -10, 5, 20], ROWS = [-9.6, 9.6], TOP = 8.7, FLAT = 1.1, SIDE = 10.6, OFF = 0.36;   // on the Mind's plate, and on the Machine's (places/plates/)

export function createLanding(stage, kit, stack) {
  const g = new stage.THREE.Group(), b = createBuilder(stage, kit, g), eight = Array.from({ length: 8 }, () => b.add('work', 0, 1, 0, 1, 0, 1));
  stack.group.add(g); g.visible = false; b.done();
  /* f: how far the way is; near: how much closer the eye is by now, 1 at first; door, scale: where the Machine lies on the Mind's
     plate, and how small. It waits until its pile is close by, lifts off, and then gets smaller as the eye gets closer, so that it is seen all the way */
  const high = () => { const [, , y0, y1] = stack.spots(0).find(s => s.id === 'layers').boxes[0]; return y1 - y0 - 0.25; };   // with coarser numbers the pile is lower
  const along = f => smooth(0, 1, f) * 0.35 + f * 0.65;   // how the eye comes closer (kit/app.js, between two plates)
  function place(f, near, { at: door, scale }) {
    const close = f > OFF ? near ** (along(OFF) / along(f)) : near, u = smooth(OFF, 0.78, f), far = 1 - (1 - u) * Math.min(1, near / close), size = (a, b) => Math.exp(mix(Math.log(a), Math.log(b), u)), hop = 5 * near * Math.sin(Math.PI * u);
    const full = smooth(0, 0.16, f), lies = smooth(0.72, 0.88, f), gone = smooth(0.9, 1, f), tall = high();
    return eight.map((_, i) => {
      const a = i % 4, r = Math.floor(i / 4), from = [PILE.x + (r - 0.5) * PILE.wide / 2, 0.45, PILE.z + (a - 1.5) * PILE.deep / 4], to = [door[0] + scale * LANES[a], door[1] + scale * TOP, door[2] + scale * ROWS[r]];
      const [x, y0, z] = from.map((v, k) => mix(v, to[k], far)), y = y0 + hop, w = size(PILE.wide / 2, SIDE * scale) / 2, d = size(PILE.deep / 4, SIDE * scale) / 2, h = size(tall, scale * 6) * full * mix(1, FLAT / 6, lies) * (1 - 0.97 * gone);
      return [x - w * 1.004, x + w * 1.004, y, y + Math.max(1e-3, h), z - d * 1.004, z + d * 1.004];
    });
  }
  return {
    group: g, place,
    /* where: 0 on the Mind's plate, 1 on the Machine's; null: nowhere */
    draw(where, f, near, door) {
      g.visible = where !== null && f > 0 && f < 1;
      if (!g.visible) return;
      place(f, near, door).forEach((q, i) => b.set(eight[i], q)); b.send();
      const k = where ? 1 / door.scale : 1; g.scale.setScalar(k);
      g.position.set(...(where ? door.at.map((v, n) => -v * k + (n === 1 ? stack.yOf(1) : 0)) : [0, stack.yOf(0), 0]));
    }
  };
}
