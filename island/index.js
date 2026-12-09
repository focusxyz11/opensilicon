/* The island: the home, and the world every place stands in. A placeholder until #10 brings over the old island
   (src/v2/map3d.js, claude/island-game-2026-12): a calm diorama with each place on a plinth, the scale places along
   one road from the atom up to the chip, the fab beside them, the machines together. It is built once into the
   world's island layer and stays: going into a place is the camera flying there (stage/app.js). It keeps the column
   contract (stage/contract.js) with system 'island'. */

import { PLACES } from '../kernel/places.js';

/* where each place stands [x, z] and how big its plinth is [w, d] */
const LAYOUT = {
  atom:   { at: [-32, 16], size: [3, 3] },
  switch: { at: [-22, 11], size: [3.6, 3.6] },
  gate:   { at: [-12, 7],  size: [4.2, 4.2] },
  block:  { at: [-1, 5],   size: [4.8, 4.8] },
  chip:   { at: [11, 4],   size: [5.6, 5.6] },
  fab:    { at: [27, 13],  size: [9, 6] },
  core:   { at: [-12, -13], size: [5, 5] },
  snn:    { at: [5, -20],  size: [5, 5] },
  cim:    { at: [24, -12], size: [5, 5] }
};
/* the island's ground level: the top of the sand's extrusion and bevel */
const G = 0.5;
const COAST = [[-44, 18], [-38, 30], [-14, 24], [8, 22], [34, 28], [44, 12], [40, -8], [30, -24], [6, -28], [-16, -22], [-30, -10], [-46, 2]];
const ROADS = [
  [[-32, 16], [-22, 11], [-12, 7], [-1, 5], [11, 4], [20, 8], [27, 13]],
  [[11, 4], [2, -5], [-12, -13]],
  [[-12, -13], [5, -20], [24, -12]]
];

export const OVERVIEW = { position: [6, 72, 92], target: [2, 0, 2] };

/* the camera's pose looking at a place, and the place's spot on the ground */
export function spotOf(placeId) {
  const { at: [x, z], size: [w] } = LAYOUT[placeId];
  return { x, y: G + 1.2, z, w };
}
/* aspect: the picture's width over its height; a narrow picture (a phone) stands farther back to fit the place */
export function poseOf(placeId, aspect = 1.6) {
  const s = spotOf(placeId), d = (6 + s.w * 1.6) * Math.max(1, 1.4 / aspect);
  return { position: [s.x + d * 0.35, s.y + d * 0.55, s.z + d], target: [s.x, s.y + 0.6, s.z] };
}

/* build the island into the world's island layer, once */
export function build(world, go, addressOf) {
  const { kit, island, labels } = world;
  const sea = new world.THREE.Mesh(new world.THREE.CircleGeometry(600, 64), kit.mat('sea', { roughness: 0.35 }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.6; sea.receiveShadow = true;
  island.add(sea);
  const coast = kit.blob(COAST);
  kit.flat(island, coast, kit.mat('sand'), -0.6, { depth: 0.7, bevel: 0.4 });
  kit.flat(island, kit.blob(COAST.map(([x, z]) => [x * 0.92, z * 0.9])), kit.mat('grass'), G - 0.02, { depth: 0.06 });
  for (const r of ROADS) kit.ribbon(island, r, 1.6, kit.mat('road', { side: world.THREE.DoubleSide }), G + 0.06);
  const plinths = {};
  for (const p of PLACES) {
    const { at: [x, z], size: [w, d] } = LAYOUT[p.id];
    const g = kit.group(island, x, G + 0.02, z);
    kit.box(g, w, 1, d, kit.mat('white'), 0, 0, 0, 0.25);
    kit.box(g, w * 0.82, 0.12, d * 0.82, p.bar ? kit.glow('accent', 0.8) : kit.mat('slate'), 0, 1, 0, 0.05);
    plinths[p.id] = g;
    labels.add(g, [0, 2.2, 0], p.name, { layer: 'island', cls: 'label-place', rank: 10, far: 160,
      data: { place: p.id }, onClick: () => go(addressOf(p.id)) });
  }
  world.placeCamera(OVERVIEW);
  return { plinths };
}

export default {
  system: 'island',
  /* the island is already built and stays; arriving home flies the camera out to see all of it */
  mount(el, ctx) {
    ctx.world?.flyTo(OVERVIEW);
    return { update() {}, unmount() {} };
  }
};
