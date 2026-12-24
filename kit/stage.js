/* The stage: one light, one camera and one lens for everything the lab shows (the core, "Exploring it"). A place
   stands at the centre; every change is the camera, a dial or the object moving, never a cut. The backdrop, the
   light, the haze and the lens come from the style at the current mix of levels (kit/styles.js), applied every
   frame. The picture is drawn once into a buffer and then through the lens: what is far from the point in focus
   blurs, as it does for any camera this close to something this small. Words are never drawn into the scene. */

import * as THREE from './vendor/three.min.js';
import { RoomEnvironment, RoundedBoxGeometry } from './vendor/three-extras.js';
import { rgbToHex } from './styles.js';

export { THREE };
export const FOV = 26;

const LENS_VERTEX = 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const LENS_FRAGMENT = `
uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 uTexel;
uniform float uNear; uniform float uFar; uniform float uFocus; uniform float uAperture; uniform float uMax; uniform float uExposure;
uniform sampler2D tThing; uniform float uBack; uniform float uOut; uniform vec3 uSky;
varying vec2 vUv;
float viewZ(vec2 uv) { float d = texture2D(tDepth, uv).x; return (2.0 * uNear * uFar) / (uFar + uNear - (d * 2.0 - 1.0) * (uFar - uNear)); }
/* how wide a point at depth z is smeared, in pixels */
float smear(float z) { return min(abs(z - uFocus) / z * uAperture, uMax); }
void main() {
  vec3 col = texture2D(tColor, vUv).rgb;
  if (uAperture > 0.01) {
    float zc = viewZ(vUv), rc = smear(zc), w = 1.0;
    float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
    for (int i = 1; i < TAPS; i++) {
      float fi = float(i), r = sqrt(fi / float(TAPS)) * uMax, a = fi * 2.39996323 + spin;
      vec2 uv = vUv + vec2(cos(a), sin(a)) * r * uTexel;
      float zs = viewZ(uv), rs = smear(zs);
      if (zs > zc) rs = min(rs, rc * 2.0 + 0.5);   /* what is behind never smears over what is sharp in front */
      float k = smoothstep(r - 0.75, r + 0.75, rs);
      col += texture2D(tColor, uv).rgb * k; w += k;
    }
    col /= w;
  }
  col *= uExposure;
  /* one thing stands forward: all the rest steps back into the sky, and loses most of its colour */
  if (uBack > 0.001) {
    vec2 e = uTexel * 0.75;
    vec2 m = (texture2D(tThing, vUv + e).rg + texture2D(tThing, vUv - e).rg + texture2D(tThing, vUv + vec2(e.x, -e.y)).rg + texture2D(tThing, vUv + vec2(-e.x, e.y)).rg) * 0.25 * uOut;
    float grey = dot(col, vec3(0.3, 0.59, 0.11)), edge = 4.0 * m.g * (1.0 - m.g);
    vec3 full = max(vec3(0.0), mix(vec3(grey), col, 1.3)) * 0.96;   // what is pale by its level is given a little more of its own colour, and an ink line round it
    col = mix(col, mix(mix(mix(col, vec3(grey), 0.6), uSky, 0.74), full, m.r), uBack);
    col = mix(col, vec3(0.013, 0.017, 0.024), uBack * edge * 0.6);
  }
  /* colours stay as the style wrote them; only what is brighter than paper is eased down */
  col = mix(col, 0.97 + 0.03 * (1.0 - exp(-(col - 0.97) / 0.03)), step(0.97, col));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

/* where one thing is, on the page: its boxes are drawn from behind, and what the picture shows at a pixel is asked whether
   it lies inside that box. So nothing has to be drawn twice, whatever a place is made of. A round one fades to its edge */
const THING_VERTEX = 'attribute float aRound; varying vec3 vMid; varying vec3 vHalf; varying float vRound;\nvoid main() { vMid = instanceMatrix[3].xyz; vHalf = vec3(instanceMatrix[0][0], instanceMatrix[1][1], instanceMatrix[2][2]) * 0.5; vRound = aRound; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }';
const THING_FRAGMENT = `
uniform sampler2D tDepth; uniform vec2 uTexel; uniform mat4 uBackTo; uniform mat4 uWorld;
varying vec3 vMid; varying vec3 vHalf; varying float vRound;
void main() {
  vec2 uv = gl_FragCoord.xy * uTexel;
  vec4 v = uBackTo * vec4(vec3(uv, texture2D(tDepth, uv).x) * 2.0 - 1.0, 1.0);
  vec3 q = (uWorld * vec4(v.xyz / v.w, 1.0)).xyz - vMid;
  vec3 a = abs(q) / vHalf;
  float k = vRound > 0.5 ? 1.0 - smoothstep(0.55, 1.0, length(a)) : step(max(a.x, max(a.y, a.z)), 1.0);
  if (k < 0.004) discard;
  gl_FragColor = vec4(k, vRound > 0.5 ? 0.0 : 1.0, 0.0, 1.0);
}`;
const MOST_BOXES = 1024;   // a plate can have hundreds of one kind

export function createStage(host) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.className = 'world';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);

  /* a software renderer (no graphics chip) draws at pixel ratio 1, with a smaller shadow map and a coarser lens */
  let soft = false;
  try {
    const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    soft = /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''));
  } catch { /* unknown: keep full quality */ }
  const ratio = soft ? 1 : Math.min(1.5, devicePixelRatio || 1);
  renderer.setPixelRatio(ratio);

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.background = new THREE.Color();
  scene.fog = new THREE.Fog(0xffffff, 1, 2);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 20000);

  const fill = new THREE.HemisphereLight(0xffffff, 0xb9b4aa, 1);
  const key = new THREE.DirectionalLight(0xfff1df, 1);
  key.castShadow = true;
  key.shadow.mapSize.set(soft ? 1024 : 4096, soft ? 1024 : 4096);
  key.shadow.radius = 4;
  key.shadow.blurSamples = 16;
  const rim = new THREE.DirectionalLight(0xdce6ff, 1);
  scene.add(fill, key, key.target, rim, rim.target);

  /* the buffer the scene is drawn into, with its depth, and the lens that draws the buffer to the page */
  /* a wide-range buffer where the graphics chip can draw into one, else an ordinary one */
  const wide = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  const target = new THREE.WebGLRenderTarget(2, 2, { type: wide ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: soft ? 0 : 4, depthTexture: new THREE.DepthTexture(2, 2) });
  const lens = new THREE.ShaderMaterial({
    defines: { TAPS: soft ? 14 : 44 },
    uniforms: {
      tColor: { value: target.texture }, tDepth: { value: target.depthTexture }, uTexel: { value: new THREE.Vector2() },
      uNear: { value: 1 }, uFar: { value: 2 }, uFocus: { value: 1 }, uAperture: { value: 0 }, uMax: { value: 1 }, uExposure: { value: 1 },
      tThing: { value: null }, uBack: { value: 0 }, uOut: { value: 1 }, uSky: { value: new THREE.Color() }
    },
    vertexShader: LENS_VERTEX, fragmentShader: LENS_FRAGMENT, depthTest: false, depthWrite: false
  });
  const lensScene = new THREE.Scene(), lensCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lens);
  pane.frustumCulled = false;
  lensScene.add(pane);

  /* a picture held for a moment, to be laid over the next: how one view passes into another that stands in the same
     place. Both keep moving, so it is never a cut and never a still */
  const held = new THREE.WebGLRenderTarget(2, 2, { type: wide ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false });
  const over = new THREE.ShaderMaterial({ uniforms: { tHeld: { value: held.texture }, uShow: { value: 0 }, uEdge: { value: 2 }, uSoft: { value: 0.1 } }, vertexShader: LENS_VERTEX, fragmentShader: 'uniform sampler2D tHeld; uniform float uShow, uEdge, uSoft; varying vec2 vUv;\nvoid main() { gl_FragColor = vec4(texture2D(tHeld, vUv).rgb, uShow * smoothstep(uEdge + uSoft, uEdge - uSoft, vUv.y));\n#include <colorspace_fragment>\n}', transparent: true, depthTest: false, depthWrite: false });
  /* and a picture that stands beside another, with no line between them: they share one sky. Its share of the page, from the left */
  const side = new THREE.WebGLRenderTarget(2, 2, { type: wide ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false });
  const left = new THREE.ShaderMaterial({ uniforms: { tHeld: { value: side.texture }, uTo: { value: 0.5 }, uSoft: { value: 1 }, uFoot: { value: 0 }, uTop: { value: 1 } }, vertexShader: LENS_VERTEX, fragmentShader: 'uniform sampler2D tHeld; uniform float uTo, uSoft, uFoot, uTop; varying vec2 vUv;\nvoid main() { float other = smoothstep(uTo - 0.012 * uSoft, uTo + 0.05 * uSoft, vUv.x) * smoothstep(uFoot - 0.012, uFoot + 0.05, vUv.y) * (1.0 - smoothstep(uTop - 0.05, uTop + 0.012, vUv.y)); gl_FragColor = vec4(texture2D(tHeld, vUv).rgb, 1.0 - other);\n#include <colorspace_fragment>\n}', transparent: true, depthTest: false, depthWrite: false });
  const leftScene = new THREE.Scene(), leftPane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), left);
  leftPane.frustumCulled = false;
  leftScene.add(leftPane);
  const overScene = new THREE.Scene(), overPane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), over);
  overPane.frustumCulled = false;
  overScene.add(overPane);

  /* the one thing that stands forward (THING_FRAGMENT): the boxes it is made of, and how far the rest has stepped back */
  const thing = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false }), thingScene = new THREE.Scene(), cube = new THREE.BoxGeometry(1, 1, 1), round = new THREE.InstancedBufferAttribute(new Float32Array(MOST_BOXES), 1), place = new THREE.Matrix4(), black = new THREE.Color(0);
  cube.setAttribute('aRound', round);
  const shape = new THREE.InstancedMesh(cube, new THREE.ShaderMaterial({ uniforms: { tDepth: { value: target.depthTexture }, uTexel: lens.uniforms.uTexel, uBackTo: { value: camera.projectionMatrixInverse }, uWorld: { value: camera.matrixWorld } }, vertexShader: THING_VERTEX, fragmentShader: THING_FRAGMENT, side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }), MOST_BOXES);
  shape.frustumCulled = false;
  thingScene.add(shape);
  lens.uniforms.tThing.value = thing.texture;
  let calmed = 0;   // how far everything has stepped back at least, while a thing is carried over it (kit/carry.js)
  /* boxes: [x0, x1, y0, y1, z0, z1] each; rounds: [x, y, z, r]; back: 0 all as it is, 1 only these; out: how much they stand out from the rest */
  function forward(boxes, rounds, back, out = 1) {
    back = lens.uniforms.uBack.value = Math.max(back, calmed);
    lens.uniforms.uOut.value = out;
    if (!(back > 0.001)) return;
    let n = 0;
    for (const b of boxes) if (n < MOST_BOXES) { const pad = Math.max(b[1] - b[0], b[3] - b[2], b[5] - b[4]) * 0.008; round.array[n] = 0; shape.setMatrixAt(n++, place.makeScale(b[1] - b[0] + 2 * pad, b[3] - b[2] + 2 * pad, b[5] - b[4] + 2 * pad).setPosition((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2)); }
    for (const [x, y, z, r] of rounds) if (n < MOST_BOXES) { round.array[n] = 1; shape.setMatrixAt(n++, place.makeScale(2 * r, 2 * r, 2 * r).setPosition(x, y, z)); }
    shape.count = n;
    shape.instanceMatrix.needsUpdate = round.needsUpdate = true;
  }

  const drawThing = () => { renderer.getClearColor(black); const a = renderer.getClearAlpha(); renderer.setRenderTarget(thing); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(thingScene, camera); renderer.setClearColor(black, a); };
  /* one thing cut out of the picture as it stands there now, with its own outline: a canvas over the same spot of the page, or null.
     place: { x, y, size }, near which it lies; keep(x, y): how much of it is kept at a point of the page */
  function cut(boxes, rounds, place, keep) {
    const W = host.clientWidth, H = host.clientHeight, half = place.size / 2 + 8, x0 = Math.floor(Math.max(0, place.x - half)), y0 = Math.floor(Math.max(0, place.y - half)), w = Math.ceil(Math.min(W, place.x + half)) - x0, h = Math.ceil(Math.min(H, place.y + half)) - y0;
    if (w < 2 || h < 2) return null;
    const px = v => Math.round(v * ratio), [pw, ph] = [px(w), px(h)], seen = new Uint8Array(pw * ph * 4), sheet = () => { const c = document.createElement('canvas'); c.width = pw; c.height = ph; return c; };
    forward(boxes, rounds, 1);
    drawThing();
    renderer.readRenderTargetPixels(thing, px(x0), thing.height - px(y0) - ph, pw, ph, seen);
    renderer.setRenderTarget(null);
    const mask = sheet(), on = mask.getContext('2d'), im = on.createImageData(pw, ph);
    let any = false;
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const v = seen[((ph - 1 - y) * pw + x) * 4]; if (v) { any = true; im.data[(y * pw + x) * 4 + 3] = v * keep(x0 + x / ratio, y0 + y / ratio); } }
    if (!any) return null;
    on.putImageData(im, 0, 0);
    const out = sheet(), c = out.getContext('2d');
    c.filter = `blur(${ratio}px)`;
    c.drawImage(mask, 0, 0);
    c.filter = 'none';
    c.globalCompositeOperation = 'source-in';
    c.drawImage(canvas, px(x0), px(y0), pw, ph, 0, 0, pw, ph);
    Object.assign(out.style, { left: `${x0}px`, top: `${y0}px`, width: `${w}px`, height: `${h}px` });
    return out;
  }

  let style = null, height = 1, last = null;   // last: how the camera was set last

  function setStyle(s) {
    style = s;
    key.intensity = s.key;
    fill.intensity = s.fill;
    rim.intensity = s.rim;
    scene.environmentIntensity = s.env;
    key.shadow.intensity = Math.min(1, s.shadow * 2.4);
    scene.background.setRGB(s.sky[0], s.sky[1], s.sky[2], THREE.SRGBColorSpace);
    scene.fog.color.copy(scene.background);
    const root = document.documentElement.style;   // the words stand on the same sky
    root.setProperty('--sky', rgbToHex(s.sky));
    root.setProperty('--edge', rgbToHex(s.edge));
    root.setProperty('--fog', s.fog.toFixed(3));
    lens.uniforms.uExposure.value = s.exposure;
  }

  /* the camera looks at `center` from far enough for `span` to fill the picture; tilt above the floor, turn around
     it. The light, its shadow, the haze and the lens all follow the same span, so the stage works at any size.
     `shade`: how far from the middle shadows are cast, in spans; `aside`: how far right of the page's middle and
     below it the picture stands, as shares of the page. */
  function setCamera({ span, center, tilt, turn, shade = 0.9, aside = [0, 0] }) {
    last = { span, center, tilt, turn, shade, aside };
    const aspect = camera.aspect, fit = span / (2 * Math.tan((FOV * Math.PI) / 360));
    const d = fit * 1.12 * Math.max(1, 1.45 / aspect);
    camera.position.set(center[0] + d * Math.cos(tilt) * Math.sin(turn), center[1] + d * Math.sin(tilt), center[2] + d * Math.cos(tilt) * Math.cos(turn));
    camera.lookAt(center[0], center[1], center[2]);
    camera.near = d * 0.08;
    camera.far = d * 12;
    if (aside[0] || aside[1]) camera.setViewOffset(host.clientWidth, host.clientHeight, -aside[0] * host.clientWidth, -aside[1] * host.clientHeight, host.clientWidth, host.clientHeight); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();   // names are placed on the page before the next picture is drawn

    key.position.set(center[0] - span * 0.55, center[1] + span * 1.5, center[2] + span * 1.05);
    key.target.position.set(center[0], center[1], center[2]);
    rim.position.set(center[0] + span * 0.9, center[1] + span * 0.7, center[2] - span * 1.2);
    rim.target.position.set(center[0], center[1], center[2]);
    const r = span * shade;   // how far from the middle shadows are cast: wider where the picture shows more ground
    Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: span * 0.2, far: span * 4.5 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = (2 * r / key.shadow.mapSize.x) * 1.5;
    key.shadow.camera.updateProjectionMatrix();

    const haze = style ? style.haze : 0, dof = style ? style.dof : 0;
    scene.fog.near = d * 1.03;
    scene.fog.far = d * (12 - 9.9 * haze);
    const u = lens.uniforms, px = height * ratio / 900;
    u.uNear.value = camera.near; u.uFar.value = camera.far; u.uFocus.value = d;
    u.uAperture.value = 30 * dof * px; u.uMax.value = Math.max(1, 13 * Math.min(1, dof * 1.5) * px);
  }

  function resize() {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    height = h;
    renderer.setSize(w, h, false);
    target.setSize(Math.round(w * ratio), Math.round(h * ratio));
    held.setSize(Math.round(w * ratio), Math.round(h * ratio));
    side.setSize(Math.round(w * ratio), Math.round(h * ratio));
    thing.setSize(Math.round(w * ratio), Math.round(h * ratio));
    lens.uniforms.uTexel.value.set(1 / (w * ratio), 1 / (h * ratio));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    return [w, h];
  }

  const v = new THREE.Vector3();
  /* where a point of the world falls on the page, in pixels; null when it is behind the camera */
  function project(x, y, z) {
    v.set(x, y, z).project(camera);
    if (v.z > 1 || v.z < -1) return null;
    return [((v.x + 1) / 2) * host.clientWidth, ((1 - v.y) / 2) * host.clientHeight];
  }

  /* draw what stands on the stage. hold: keep the picture instead of showing it; under: how much of the picture that
     was kept still shows over this one, 0 to 1. keep: this one will stand beside the next; beside: how much of the page,
     from the left, belongs to the one that was kept so; top and foot: between which heights the other one shows, from below;
     edge: only below this height, from the foot of the page, the picture that was kept still shows, and it ends softly;
     seam: they meet in a sharp line, and what still shows of the picture before belongs to this one's side only */
  function render({ hold = false, under = 0, keep = false, beside = 0, top = 1.1, foot = -0.1, seam = false, edge = 2, soft: wide = 0.1 } = {}) {
    const to = keep ? side : hold ? held : null, before = () => { if (under > 0) { over.uniforms.uShow.value = under; over.uniforms.uEdge.value = edge; over.uniforms.uSoft.value = wide; renderer.autoClear = false; renderer.render(overScene, lensCamera); renderer.autoClear = true; } };
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    if (lens.uniforms.uBack.value > 0.001) { lens.uniforms.uSky.value.copy(scene.background); drawThing(); }
    renderer.setRenderTarget(to);
    renderer.render(lensScene, lensCamera);
    if (keep || seam) before();
    renderer.setRenderTarget(null);
    if (beside > 0) { left.uniforms.uTo.value = beside; left.uniforms.uSoft.value = seam ? 0.01 : 1; left.uniforms.uTop.value = top; left.uniforms.uFoot.value = foot; renderer.autoClear = false; renderer.render(leftScene, lensCamera); renderer.autoClear = true; }
    if (!keep && !seam) before();
  }

  return { THREE, RoundedBoxGeometry, renderer, scene, camera, canvas, soft, setStyle, setCamera, seen: () => last, resize, project, render, forward, cut, calm(v) { calmed = lens.uniforms.uBack.value = v; shape.count = 0; } };
}
