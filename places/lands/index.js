/* On the way from the Mind to the Machine one thing stays in sight: the last pile of layers, which is what is being worked out. It lifts off
   the plate of the Mind, layers and all, and goes into the parts of the Machine that work on it: the one chip that writes this word, or a
   piece into each package that shares it (holds, in places/plates/machine.js and places/stack/). There it stays, for that is where the
   blue of that plate is. A mind is not built of a machine; it runs on one. Only a mind cast in metal does not: it becomes the chips, and is copper. It is drawn into both pictures, the plate that is left and the
   one that opens, at the same place, and on the way up all of it goes back. */

import { createBuilder, mix, smooth } from '../stack/parts.js';

const MOST = 60, OFF = 0.3, OVER = 0.76, IN = 0.92;   // when it lifts off, hangs over its place, and is in it

/* which part of the pile goes where, so that none crosses another: as many columns as the places have, each cut as often as it has rows. A piece
   goes through every layer, as every package holds a part of every layer; or, where each place holds a layer of its own, sheet by sheet */
export function cut(places, layers, floors) {
  if (layers) return places.map((p, i) => { const n = places.length / floors.length, [y0, y1] = floors[Math.floor(i / n)], k = i % n; return { ...p, x: [0, 1], z: [0, 1], floors: [[mix(y0, y1, k / n), mix(y0, y1, (k + 1) / n)]] }; });
  const mid = (p, k) => (p.over[k] + p.over[k + 1]) / 2, columns = [...new Set(places.map(p => mid(p, 0)))].sort((a, b) => a - b);
  return places.map(p => { const c = columns.indexOf(mid(p, 0)), rows = places.filter(q => mid(q, 0) === mid(p, 0)).map(q => mid(q, 4)).sort((a, b) => a - b), r = rows.indexOf(mid(p, 4)); return { ...p, x: [c / columns.length, (c + 1) / columns.length], z: [r / rows.length, (r + 1) / rows.length], floors }; });
}

export function createLanding(stage, kit, stack) {
  const g = new stage.THREE.Group(), b = createBuilder(stage, kit, g), pieces = Array.from({ length: MOST }, () => b.add('work', 0, 1, 0, 1, 0, 1));
  stack.group.add(g); g.visible = false; b.done();
  /* f: how far the way is; near: how much closer the eye is by now, 1 at first; door, scale: where the Machine lies on the Mind's plate, and
     how small. The pile gets smaller as the eye gets closer, so that it looks as large all the way */
  const along = f => smooth(0, 1, f) * 0.35 + f * 0.65;   // how the eye comes closer (kit/app.js, between two plates)
  function place(f, near, { at: door, scale }) {
    const { floors, blue, tones = ['wait', 'work'] } = stack.plate(0).lends(f), { places, layers } = stack.plate(1).holds(f), [x0, x1, , , z0, z1] = floors[0], foot = floors[0][2], tall = floors.at(-1)[3] - foot;
    const close = f > OFF ? near ** (along(OFF) / along(f)) : near, u = smooth(OFF, OVER, f), far = 1 - (1 - u) * Math.min(1, near / close), sinks = smooth(OVER, IN, f), hop = 3 * near * Math.sin(Math.PI * u), closer = Math.max(0, Math.min(1, (along(f) - along(OFF)) / (along(OVER) - along(OFF)))), size = (a, c) => Math.exp(mix(Math.log(a), Math.log(c), closer));
    return cut(places, layers, floors.map(q => [(q[2] - foot) / tall, (q[3] - foot) / tall])).flatMap(p => {
      const from = [mix(x0, x1, p.x[0]), mix(x0, x1, p.x[1]), foot + tall * p.floors[0][0], foot + tall * p.floors.at(-1)[1], mix(z0, z1, p.z[0]), mix(z0, z1, p.z[1])], [l0, l1] = [p.floors[0][0], p.floors.at(-1)[1]];
      const to = p.over.map((v, k) => door[k >> 1] + scale * mix(v, p.in[k], sinks)), [x, y, z] = [0, 1, 2].map(k => (k === 1 ? mix(from[2], to[2], far) + hop : mix(from[2 * k] + from[2 * k + 1], to[2 * k] + to[2 * k + 1], far) / 2)), [w, h, d] = [0, 2, 4].map(k => size(from[k + 1] - from[k], to[k + 1] - to[k]));
      return p.floors.map(([a, c], k) => ({ box: [x - w / 2, x + w / 2, y + h * (a - l0) / (l1 - l0), y + h * (c - l0) / (l1 - l0), z - d / 2, z + d / 2], blue: blue[layers ? floors.findIndex(q => (q[3] - foot) / tall >= c - 1e-6) : k], tones }));
    });
  }
  return {
    group: g, place,
    /* where: 0 on the Mind's plate, 1 on the Machine's; null: nowhere */
    draw(where, f, near, door) {
      if (where === null && g.visible) stack.plate(0).lends(null);
      g.visible = where !== null && f > 0 && f < 1;
      if (!g.visible) return;
      const all = place(f, near, door);
      pieces.forEach((n, i) => { b.set(n, all[i]?.box ?? null); if (all[i]) b.tint(n, ...all[i].tones, all[i].blue); }); b.send();
      const k = where ? 1 / door.scale : 1; g.scale.setScalar(k);
      g.position.set(...(where ? door.at.map((v, n) => -v * k + (n === 1 ? stack.yOf(1) : 0)) : [0, stack.yOf(0), 0]));
    }
  };
}
