/* The camera's moves, said from the object. A view is where the camera looks from, in the object's own units:
   { at: [x, y, z], r, tilt, turn } (the point looked at, the distance, the angle down and the angle round). Flying
   changes the distance by ratio, not by metres, so a flight from the whole island down to a switch a hand wide slows
   as it arrives instead of slamming in; the point looked at closes in as the distance does. It moves the stage's one
   camera (world.placeCamera); with reduced motion it sets the pose at once.

   Aiming for: stage/world.js flyTo (a flight across scales), once #23 is approved. */

import { ease } from '../../../stage/kit.js';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* a view of an object (a group in the world, scaled) as a world pose */
export function poseOf(obj, view) {
  const s = obj.scale.x, o = obj.getWorldPosition(obj.position.clone());
  const at = [o.x + view.at[0] * s, o.y + view.at[1] * s, o.z + view.at[2] * s], r = view.r * s;
  const c = Math.cos(view.tilt);
  return { target: at, position: [at[0] + r * Math.sin(view.turn) * c, at[1] + r * Math.sin(view.tilt), at[2] + r * Math.cos(view.turn) * c] };
}

export function createFlights(world) {
  const V = world.THREE.Vector3;
  let flight = null, last = null;
  /* the air closes in with the camera: near a small thing the ground fades to sky a little way behind it and the
     room's light dims to the dive's (the old src/v2/level3d.js: 0.35 by night, 0.7 by day); far, it is the stage's */
  function haze(dist) {
    const f = world.scene.fog, near = 1 - Math.min(1, Math.max(0, (dist - 8) / 60));
    if (f) { f.near = dist * near + Math.max(60, dist * 0.6) * (1 - near); f.far = dist * 2.7 * near + Math.max(420, dist * 3.6) * (1 - near); }
    world.scene.environmentIntensity = 1 + ((world.palette().glow > 0.5 ? 0.35 : 0.7) - 1) * near;
  }
  function set(p) {
    world.placeCamera({ position: p.position.toArray(), target: p.target.toArray() });
    haze(p.position.distanceTo(p.target));
    last = p;
  }
  world.onFrame((dt, now) => {
    if (!flight) { if (last) haze(last.position.distanceTo(last.target)); return; }
    const { from, to, t0, ms } = flight, k = Math.min(1, (now - t0) / ms), e = ease(k);
    const a = from.position.clone().sub(from.target), b = to.position.clone().sub(to.target);
    const ra = a.length(), rb = b.length(), r = Math.exp(Math.log(ra) + (Math.log(rb) - Math.log(ra)) * e);
    /* across scales the point looked at follows the distance; between two views of one thing, the clock */
    const w = Math.abs(ra - rb) > 0.5 * Math.min(ra, rb) ? (ra - r) / (ra - rb) : e;
    const dir = a.normalize().lerp(b.normalize(), e).normalize();
    const target = from.target.clone().lerp(to.target, w);
    set({ target, position: target.clone().addScaledVector(dir, r) });
    if (k >= 1) { const done = flight.done; flight = null; done(); }
  });
  return {
    /* fly to a pose { position, target } in ms; from: where the camera is (the stage's pose when it was last told) */
    fly(pose, ms, from) {
      const to = { position: new V(...pose.position), target: new V(...pose.target) };
      const start = last || (from && { position: new V(...from.position), target: new V(...from.target) });
      if (still() || ms <= 0 || !start) { flight = null; set(to); return Promise.resolve(); }
      return new Promise(done => { flight = { from: { position: start.position.clone(), target: start.target.clone() }, to, t0: performance.now(), ms, done }; });
    }
  };
}
