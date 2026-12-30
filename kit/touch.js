/* Pointing at the world. A place says what lies under the pointer (its own pick), from the same boxes it is drawn
   from; this file holds the sums every place shares, and marks what is pointed at. */

import { INK } from './styles.js';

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
/* and a ball [x, y, z, r], or Infinity */
export const near = ([x, y, z, r], o, d) => { const c = [x - o[0], y - o[1], z - o[2]], t = c[0] * d[0] + c[1] * d[1] + c[2] * d[2], q = c[0] ** 2 + c[1] ** 2 + c[2] ** 2 - t * t; return q < r * r ? t : Infinity; };
/* the first box of a list a ray meets: { i, t }, or null */
export function first(o, d, list, up = 0) {
  let best = null;
  for (let i = 0; i < list.length; i++) { const t = list[i] && meets(o, d, list[i], up); if (t != null && (!best || t < best.t)) best = { i, t }; }
  return best;
}
/* where a ray crosses the level y, or null */
export function onLevel(o, d, y) { const t = (y - o[1]) / d[1]; return t > 0 && Number.isFinite(t) ? [o[0] + d[0] * t, y, o[2] + d[2] * t] : null; }
/* four corners of each thing that stands high on a plate, where it is highest, raised by `up`; many alike are one (a name keeps off them, kit/frame.js) */
export function topsOf(spots, up = 0) {
  return spots.flatMap(s => { const high = (s.boxes ?? []).filter(b => b[3] > 3); return high.length < 13 ? high : [high.reduce((a, b) => a.map((v, k) => (k % 2 ? Math.max : Math.min)(v, b[k])))]; })
    .flatMap(b => [[0, 4], [1, 4], [1, 5], [0, 5]].map(([x, z]) => [b[x], b[3] + up, b[z]]));
}
export const along = (o, d, t) => o.map((v, k) => v + d[k] * t);

/* what is pointed at gets a line of ink along its edges and a breath of shade, and keeps its own colour: blue is a part at work, and nothing is at work because a
   hand is over it. A line is as wide on the page wherever the thing lies, and thinner on a small one */
const VERTEX = 'varying vec3 vAt; varying vec3 vHalf; varying vec3 vSide;\nvoid main() { vHalf = vec3(instanceMatrix[0][0], instanceMatrix[1][1], instanceMatrix[2][2]) * 0.5; vAt = position * 2.0 * vHalf; vSide = abs(normal); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }';
const FRAGMENT = `
uniform vec3 uInk; uniform float uShow; varying vec3 vAt; varying vec3 vHalf; varying vec3 vSide;
void main() {
  vec3 off = vHalf - abs(vAt), wide = max(fwidth(vAt), vec3(1e-9)), px = off / wide, half_ = vHalf / wide;
  vec2 e = vSide.x > 0.5 ? px.yz : vSide.y > 0.5 ? px.xz : px.xy, h = vSide.x > 0.5 ? half_.yz : vSide.y > 0.5 ? half_.xz : half_.xy;
  float small = min(h.x, h.y), line = min(2.2, 0.25 * small);   // a face too small for a line has more of the shade
  gl_FragColor = vec4(uInk, uShow * mix(mix(0.38, 0.13, smoothstep(3.0, 14.0, small)), 0.9, 1.0 - smoothstep(line - 0.6, line + 0.6, min(e.x, e.y))));
}`;

export function createTouch(stage, kit, MOST = 24) {
  const { THREE } = stage, ray = new THREE.Raycaster(), at = new THREE.Vector2(), m4 = new THREE.Matrix4();
  const look = new THREE.ShaderMaterial({ uniforms: { uInk: { value: new THREE.Color(INK) }, uShow: { value: 0 } }, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const lit = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), look, MOST);
  lit.frustumCulled = false; lit.visible = false; lit.renderOrder = 4;
  stage.scene.add(lit);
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
      lit.count = Math.min(MOST, boxes.length);
      for (let i = 0; i < lit.count; i++) { const b = boxes[i]; lit.setMatrixAt(i, m4.makeScale(...[0, 2, 4].map(k => b[k + 1] - b[k] + 2 * proud)).setPosition(...[0, 2, 4].map(k => (b[k] + b[k + 1]) / 2))); }
      lit.instanceMatrix.needsUpdate = true;
    },
    tick(dt) {
      show += ((on ? 1 : 0) - show) * (1 - Math.exp(-dt / 0.07));
      lit.visible = show > 0.02;
      look.uniforms.uShow.value = show;
    }
  };
}
