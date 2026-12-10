/* Where a place stands and how the camera looks at it. Every place stands alone at the centre of the world, one at
   a time, on the world's floor; the island that will join the places is its own system, built last (docs/DECISIONS.md,
   9 December 2026). */

/* the place's spot: the centre of the floor; w is the width the camera frames */
export const SPOT = { x: 0, y: 0, z: 0, w: 4 };

/* the camera's pose looking at a place. aspect: the picture's width over its height; a narrow picture (a phone)
   stands farther back to fit the place */
export function poseOf(aspect = 1.6, s = SPOT) {
  const d = (6 + s.w * 1.6) * Math.max(1, 1.4 / aspect);
  return { position: [s.x + d * 0.35, s.y + 0.6 + d * 0.55, s.z + d], target: [s.x, s.y + 0.6, s.z] };
}
