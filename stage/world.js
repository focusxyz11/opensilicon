/* The one world. One renderer, one scene, one camera, for everything the lab shows: each place stands in this
   scene on its floor, and every change is the camera or the object moving, never a cut (CLAUDE.md, "Designed like a
   game"). Its colours and light are read from assets/tokens.css (the --w-* variables), so night and day and every
   colour live in one place. Words are never drawn into the scene: labels are HTML over projected points
   (stage/labels.js). From the old repo's src/v2/kit3d.js. */

import * as THREE from '../assets/vendor/three.min.js';
import { RoomEnvironment, RoundedBoxGeometry } from '../assets/vendor/three-extras.js';
import { createKit, ease } from './kit.js';
import { createLabels } from './labels.js';

export { THREE };

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* the palette as THREE colours, read from the tokens; numbers (intensities, glow) as numbers */
const NUMBERS = ['hemi-i', 'sun-i', 'glow'];
function readPalette() {
  const css = getComputedStyle(document.documentElement), P = {};
  for (let i = 0; i < css.length; i++) {
    const name = css[i];
    if (!name.startsWith('--w-')) continue;
    const key = name.slice(4), raw = css.getPropertyValue(name).trim();
    P[key] = NUMBERS.includes(key) ? parseFloat(raw) : new THREE.Color(raw);
  }
  return P;
}

export function createWorld(host, labelHost) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.className = 'world3d';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);

  /* a software renderer (no graphics chip) draws without shadows at pixel ratio 1 */
  let soft = false;
  try {
    const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    soft = /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''));
  } catch { /* unknown: keep full quality */ }
  if (soft) { renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; }

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 2000);
  const target = new THREE.Vector3();

  let P = readPalette();
  const kit = createKit(THREE, () => P, RoundedBoxGeometry);
  const hemi = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(innerWidth > 900 ? 4096 : 2048, innerWidth > 900 ? 4096 : 2048);
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.06; sun.shadow.radius = 3;
  scene.add(hemi, sun, sun.target);
  /* the sun's shadows cover a square of side `span` around a point: set as the camera moves between scales */
  function lightAround(point, span) {
    sun.position.set(point.x - span * 0.5, point.y + span * 0.9, point.z + span * 0.6);
    sun.target.position.copy(point);
    Object.assign(sun.shadow.camera, { left: -span / 2, right: span / 2, top: span / 2, bottom: -span / 2, near: span * 0.01, far: span * 3 });
    sun.shadow.camera.updateProjectionMatrix();
  }
  function paint() {
    scene.background = P.sky.clone();
    scene.fog = new THREE.Fog(P.sky.clone(), 60, 420);
    hemi.color.copy(P['hemi-sky']); hemi.groundColor.copy(P['hemi-ground']); hemi.intensity = P['hemi-i'];
    sun.color.copy(P.sun); sun.intensity = P['sun-i'];
    kit.repaint();
  }
  paint();
  lightAround(new THREE.Vector3(), 40);
  /* night and day follow the visitor's setting, live */
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { P = readPalette(); paint(); });

  /* the floor every place stands on: plain ground that takes shadows, fading into the sky (no scenery: the island is
     a system of its own, built last); and the place's layer, which the stage clears when the place changes */
  const floor = new THREE.Mesh(new THREE.CircleGeometry(400, 96), kit.mat('ground', { roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.name = 'floor';
  const place = new THREE.Group(); place.name = 'place';
  scene.add(floor, place);

  const labels = createLabels(THREE, labelHost);
  const frameFns = new Set();

  /* the camera's flight: from where it is to a pose { position, target }, eased; a new flight starts from wherever
     the last one had got to, so a flight is never a jump */
  let flight = null;
  function flyTo(pose, ms = 1100) {
    const to = { position: new THREE.Vector3(...pose.position), target: new THREE.Vector3(...pose.target) };
    if (still() || ms <= 0) { camera.position.copy(to.position); target.copy(to.target); camera.lookAt(target); flight = null; return Promise.resolve(); }
    return new Promise(done => {
      flight = { from: { position: camera.position.clone(), target: target.clone() }, to, t0: performance.now(), ms, done };
    });
  }
  function placeCamera(pose) { flyTo(pose, 0); }

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  let last = performance.now();
  renderer.setAnimationLoop(now => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (flight) {
      const k = Math.min(1, (now - flight.t0) / flight.ms), e = ease(k);
      camera.position.lerpVectors(flight.from.position, flight.to.position, e);
      target.lerpVectors(flight.from.target, flight.to.target, e);
      if (k >= 1) { const d = flight.done; flight = null; d(); }
    }
    camera.lookAt(target);
    for (const f of frameFns) f(dt, now);
    renderer.render(scene, camera);
    labels.update(camera, host.clientWidth, host.clientHeight);
  });

  return {
    THREE, scene, camera, kit, labels, floor, place,
    palette: () => P,
    flyTo, placeCamera, lightAround,
    /* run fn(dt, now) every frame; returns the way to stop */
    onFrame(fn) { frameFns.add(fn); return () => frameFns.delete(fn); },
    /* clear a place's layer: its meshes and labels */
    clearPlace() {
      place.clear();
      labels.clear('place');
    },
    soft
  };
}
