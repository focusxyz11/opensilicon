/* What the plates of the brain are made of beside the lab's boxes (places/stack/parts.js): shapes from scans, and thousands of
   small balls, each drawn as one square on which the ball is worked out dot by dot. They stand in the stage's own light. */

import * as THREE from '../../kit/vendor/three.min.js';
import { mix } from '../stack/parts.js';
export { THREE };

/* what every ball shares: the clock, where the light comes from (kit/stage.js, setCamera), and the sky */
export const SHARED = { uTime: { value: 0 }, uKey: { value: new THREE.Vector3(-0.55, 1.5, 1.05).normalize() }, uSky: { value: new THREE.Color('#f7f4ed') } };

/* light goes a little way in, and glows at the edge */
const LIT = `
uniform vec3 uKey; uniform vec3 uSky; uniform float uTime;
vec3 lit(vec3 c, vec3 n, vec3 v, float shade, float gloss) {
  float k = dot(n, uKey), wrap = max(0.0, (k + 0.42) / 1.42), up = 0.5 + 0.5 * n.y, edge = pow(1.0 - max(0.0, dot(n, v)), 2.6);
  vec3 warm = c * (vec3(1.12, 1.06, 0.98) * wrap * wrap * 0.92 + mix(vec3(0.30, 0.25, 0.25), vec3(0.42, 0.42, 0.44), up)) * shade;
  float s = pow(max(0.0, dot(n, normalize(uKey + v))), 42.0) * gloss;
  return warm + mix(c, uSky, 0.55) * edge * 0.42 * shade + s;
}`;

/* the same numbers every time */
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* numbers kept as text */
const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
export const ints = (s, T) => new T(bytes(s));

/* a baked mesh: places as whole numbers between two corners, or in thousandths */
export function solid(o, map = (x, y, z) => [x, y, z]) {
  const raw = o.lo ? ints(o.p, Uint16Array) : ints(o.p, Int16Array), n = raw.length / 3, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const v = [0, 1, 2].map(k => (o.lo ? o.lo[k] + raw[i * 3 + k] / 65535 * (o.hi[k] - o.lo[k]) : raw[i * 3 + k] / 1000)); pos.set(map(...v), i * 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(new THREE.BufferAttribute(ints(o.f, o.big ? Uint32Array : Uint16Array), 1));
  if (o.a) { const a = ints(o.a, Int8Array); g.setAttribute('a', new THREE.BufferAttribute(Float32Array.from(a, v => v / 127), 1)); }
  g.computeVertexNormals();
  return g;
}

/* Many balls, each drawn as one square on which the ball is worked out dot by dot: thousands cost little. A ball may have a
   second place (to) and pass to it with `morph`; `deep` darkens what lies crowded in; wander: how far it trembles */
const square = new THREE.PlaneGeometry(2, 2);
export function balls(list, { gloss = 0.16, wander = 0, reach = false } = {}) {
  const n = list.length, g = new THREE.InstancedBufferGeometry(); g.index = square.index; g.setAttribute('position', square.attributes.position); g.instanceCount = n;
  const put = (name, k, f) => { const a = new Float32Array(n * k); list.forEach((b, i) => { const v = f(b, i); if (k === 1) a[i] = v; else for (let j = 0; j < k; j++) a[i * k + j] = v[j]; }); const at = new THREE.InstancedBufferAttribute(a, k); g.setAttribute(name, at); return at; };
  const c = new THREE.Color(), at = put('iAt', 4, b => [...b.at, b.r]); put('iTo', 3, b => b.to ?? b.at); put('iColor', 3, b => c.set(b.color).toArray()); put('iDeep', 2, b => [b.deep ?? 0, b.deepTo ?? b.deep ?? 0]); put('iOwn', 1, (b, i) => (i * 0.61803) % 1);
  const morph = { value: 0 }, uReach = { value: 1e9 }, uMid = { value: new THREE.Vector3() };
  const m = new THREE.ShaderMaterial({ uniforms: { ...SHARED, uMorph: morph, uReach, uMid },
    vertexShader: `attribute vec4 iAt; attribute vec3 iTo; attribute vec3 iColor; attribute vec2 iDeep; attribute float iOwn; uniform float uMorph; uniform float uTime; uniform float uReach; uniform vec3 uMid; varying vec3 vC; varying vec2 vP; varying vec3 vMid; varying float vR; varying float vDeep;
      void main() { vec3 p = mix(iAt.xyz, iTo, uMorph); float r = iAt.w; ${wander ? `float t = uTime * 0.55 + iOwn * 60.0; p += ${wander.toFixed(3)} * vec3(sin(t * 1.3 + iOwn * 17.0) + 0.5 * sin(t * 3.1), sin(t * 1.1 + iOwn * 31.0) + 0.5 * sin(t * 2.7 + 1.0), sin(t * 1.7 + iOwn * 43.0));` : ''}
        ${reach ? 'vec2 e = (p - uMid).xz; r *= 1.0 - smoothstep(0.94, 1.0, max(abs(e.x), abs(e.y)) / uReach + 0.05 * (iOwn - 0.5));' : ''}
        float s = length(modelViewMatrix[0].xyz); vR = r * s; vec4 q = modelViewMatrix * vec4(p, 1.0); vMid = q.xyz; vP = position.xy * 1.03; vC = iColor; vDeep = mix(iDeep.x, iDeep.y, uMorph); q.xy += vP * vR; gl_Position = r > 0.0 ? projectionMatrix * q : vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `${LIT}\nuniform mat4 projectionMatrix; varying vec3 vC; varying vec2 vP; varying vec3 vMid; varying float vR; varying float vDeep;
      void main() { float d = dot(vP, vP); if (d > 1.0) discard; vec3 n = vec3(vP, sqrt(1.0 - d)), p = vMid + n * vR; mat3 w = transpose(mat3(viewMatrix)); vec4 h = projectionMatrix * vec4(p, 1.0); gl_FragDepth = 0.5 * h.z / h.w + 0.5;
        gl_FragColor = vec4(lit(vC, w * n, w * normalize(-p), mix(1.12, 0.42, vDeep), ${gloss.toFixed(2)}), 1.0); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false;
  return { mesh, morph, reach: uReach, mid: uMid, list, put(i, x, y, z, r) { const a = at.array; a[i * 4] = x; a[i * 4 + 1] = y; a[i * 4 + 2] = z; a[i * 4 + 3] = r; }, send() { at.needsUpdate = true; } };
}

/* plain matter, a shape put down, and a round thread along points */
export const plain = (THREE, color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, side: o.both ? THREE.DoubleSide : THREE.FrontSide, transparent: !!o.clear, opacity: o.clear ?? 1, depthWrite: !o.clear });
export const put = (THREE, group, g, m, shadow = true) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = shadow; x.frustumCulled = false; group.add(x); return x; };
export const tube = (THREE, pts, r, sides = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), Math.max(8, pts.length * 7), r, sides);
