/* How a level redraws an object. A body is one object made of named parts, each a box; a form says where every part
   stands (its extents, in the object's own units) and how solid it is. Posing the body moves every part from where it
   is to the new form, eased, so a level never swaps the picture: the same parts become the next level's drawing. A
   part a form leaves out sinks into the floor and fades; it is still there when a later form asks for it.

   Aiming for: stage/ (a shared piece every column uses), once #23 is approved.

   createBody(world, parent, { floor }) → { part(name, material), pose(form, ms), box(name), group }
     part      adds a part; its material is its own (so it can fade), made by the kit from a palette name
     pose      form = { name: [x0, x1, y0, y1, z0, z1, opacity = 1] }; ms = 0 sets it at once
     box       where a part is now */

import { ease } from '../../../stage/kit.js';

export function createBody(world, parent, { floor = 0 } = {}) {
  const T = world.THREE, group = new T.Group(), unit = new T.BoxGeometry(1, 1, 1), parts = new Map();
  parent.add(group);
  let move = null;

  function place(p) {
    const [x0, x1, y0, y1, z0, z1, o] = p.now, w = x1 - x0, h = y1 - y0, d = z1 - z0;
    p.mesh.visible = o > 0.01 && w > 1e-4 && h > 1e-4 && d > 1e-4;
    if (!p.mesh.visible) return;
    p.mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    p.mesh.scale.set(w, h, d);
    const m = p.mesh.material, a = o * p.solid;
    m.opacity = a; m.transparent = a < 0.999; m.depthWrite = a > 0.6;
  }
  /* a part a form leaves out: where it last stood, sunk to the floor, faded */
  const gone = b => [b[0], b[1], floor, floor, b[4], b[5], 0];

  world.onFrame((dt, now) => {
    if (!move) return;
    const k = Math.min(1, (now - move.t0) / move.ms), e = ease(k);
    for (const p of parts.values()) { for (let i = 0; i < 7; i++) p.now[i] = p.from[i] + (p.to[i] - p.from[i]) * e; place(p); }
    if (k >= 1) move = null;
  });

  return {
    group,
    part(name, material) {
      const mesh = new T.Mesh(unit, material);
      mesh.castShadow = mesh.receiveShadow = true; mesh.visible = false;
      group.add(mesh);
      const p = { mesh, solid: material.opacity, now: [0, 0, floor, floor, 0, 0, 0], from: null, to: null };
      parts.set(name, p);
      return mesh;
    },
    pose(form, ms = 0) {
      for (const [name, p] of parts) {
        const f = form[name];
        p.from = p.now.slice();
        p.to = f ? [f[0], f[1], f[2], f[3], f[4], f[5], f[6] ?? 1] : gone(p.now);
        /* a part coming back from nothing rises from the floor of where it will stand */
        if (f && p.now[6] < 0.01) p.from = [f[0], f[1], floor, floor, f[4], f[5], 0];
      }
      if (ms <= 0) { for (const p of parts.values()) { p.now = p.to.slice(); place(p); } move = null; }
      else move = { t0: performance.now(), ms };
    },
    box: name => parts.get(name).now
  };
}
