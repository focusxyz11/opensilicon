/* Pointing at the world. A place says what lies under the pointer (its own pick), from the same boxes it is drawn
   from; this file holds the sums every place shares, and lights what is pointed at in the one accent colour. */

import { ACCENT } from './styles.js';

/* how far along a ray (from o, towards d) it meets a box [x0, x1, y0, y1, z0, z1] raised by `up`, or null */
export function meets(o, d, b, up = 0) {
  let near = 0, far = Infinity;
  for (let k = 0; k < 3; k++) {
    const lift = k === 1 ? up : 0, a = b[k * 2] + lift - o[k], c = b[k * 2 + 1] + lift - o[k];
    if (Math.abs(d[k]) < 1e-12) { if (a > 0 || c < 0) return null; continue; }
    const t0 = a / d[k], t1 = c / d[k];
    near = Math.max(near, Math.min(t0, t1));
    far = Math.min(far, Math.max(t0, t1));
    if (near > far) return null;
  }
  return near;
}
/* the first box of a list a ray meets: { i, t }, or null */
export function first(o, d, list, up = 0) {
  let best = null;
  for (let i = 0; i < list.length; i++) { const t = list[i] && meets(o, d, list[i], up); if (t != null && (!best || t < best.t)) best = { i, t }; }
  return best;
}
/* where a ray crosses the level y, or null */
export function onLevel(o, d, y) { const t = (y - o[1]) / d[1]; return t > 0 && Number.isFinite(t) ? [o[0] + d[0] * t, y, o[2] + d[2] * t] : null; }
export const along = (o, d, t) => o.map((v, k) => v + d[k] * t);

export function createTouch(stage, kit, MOST = 24) {
  const { THREE } = stage, ray = new THREE.Raycaster(), at = new THREE.Vector2(), accent = new THREE.Color(ACCENT);
  const look = kit.copy('copper');
  look.transparent = true;
  look.depthWrite = false;
  look.emissive = accent.clone();
  look.polygonOffset = true;
  look.polygonOffsetFactor = -2;
  const lit = kit.mesh(stage.scene, MOST, look, false);
  lit.visible = false;
  lit.renderOrder = 4;
  let show = 0, on = false;
  return {
    /* the ray under a point of the page */
    ray(x, y, w, h) { at.set((x / w) * 2 - 1, 1 - (y / h) * 2); ray.setFromCamera(at, stage.camera); return { o: ray.ray.origin.toArray(), d: ray.ray.direction.toArray() }; },
    /* not in this picture: it belongs to the one beside it */
    hide() { lit.visible = false; },
    /* light these boxes, each a little proud of itself; none: let the light fade */
    light(boxes, proud = 0) {
      on = !!boxes?.length;
      if (!on) return;
      for (let i = 0; i < MOST; i++) { const b = boxes[i]; kit.set(lit, i, b ? [b[0] - proud, b[1] + proud, b[2] - proud, b[3] + proud, b[4] - proud, b[5] + proud] : null); }
      kit.sent(lit);
    },
    tick(dt) {
      show += ((on ? 1 : 0) - show) * (1 - Math.exp(-dt / 0.07));
      lit.visible = show > 0.02;
      look.color.copy(accent).multiplyScalar(0.6);
      look.userData.side.copy(look.color);
      look.emissiveIntensity = 0.35;
      look.metalness = 0;
      look.roughness = 0.6;
      look.opacity = 0.72 * show;
    }
  };
}
