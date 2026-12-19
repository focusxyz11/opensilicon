/* The stage: one set, one light, one camera for everything the lab shows (the core, "Exploring it"). A place stands
   at the centre; every change is the camera, a dial or the object moving, never a cut. The backdrop, the light and
   the shadow come from the style at the current mix of levels (kit/styles.js), applied every frame the level dial
   moves. Words are never drawn into the scene. */

import * as THREE from './vendor/three.min.js';
import { RoomEnvironment, RoundedBoxGeometry } from './vendor/three-extras.js';
import { rgbToHex } from './styles.js';

export { THREE };
export const FOV = 26;

export function createStage(host) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'world';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);

  /* a software renderer (no graphics chip) draws at pixel ratio 1 with a smaller shadow map */
  let soft = false;
  try {
    const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    soft = /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''));
  } catch { /* unknown: keep full quality */ }
  renderer.setPixelRatio(soft ? 1 : Math.min(2, devicePixelRatio || 1));

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 20000);

  const fill = new THREE.HemisphereLight(0xffffff, 0xb9b4aa, 1);
  const key = new THREE.DirectionalLight(0xfff6ea, 1);
  key.castShadow = true;
  key.shadow.mapSize.set(soft ? 1024 : 4096, soft ? 1024 : 4096);
  key.shadow.radius = 5;
  key.shadow.blurSamples = 16;
  const rim = new THREE.DirectionalLight(0xdfe8ff, 1);
  scene.add(fill, key, key.target, rim);

  /* the set's floor only catches the shadow; the backdrop behind it is the page's, so the set has no edge */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.3 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  /* fit(span, floorY): the set is sized once to the place standing on it */
  function fit(span, floorY) {
    floor.scale.setScalar(span * 30);
    floor.position.y = floorY;
    key.position.set(-span * 0.55, span * 1.5, span * 1.05);
    key.target.position.set(0, 0, 0);
    rim.position.set(span * 0.9, span * 0.7, -span * 1.2);
    const r = span * 0.85;
    Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: span * 0.2, far: span * 4 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = (2 * r / key.shadow.mapSize.x) * 1.5;
    key.shadow.camera.updateProjectionMatrix();
  }

  function setStyle(s) {
    key.intensity = s.key;
    fill.intensity = s.fill;
    rim.intensity = s.rim;
    scene.environmentIntensity = s.env;
    floor.material.opacity = s.shadow;
    key.shadow.intensity = Math.min(1, s.shadow * 2.4);
    host.style.setProperty('--sky', rgbToHex(s.sky));
    host.style.setProperty('--edge', rgbToHex(s.edge));
    host.style.setProperty('--fog', s.fog.toFixed(3));
  }

  /* the camera looks at `center` from `span` far enough to fill the picture; tilt above the floor, turn around it */
  function setCamera({ span, center, tilt, turn }) {
    const aspect = camera.aspect, fit = span / (2 * Math.tan((FOV * Math.PI) / 360));
    const d = fit * 1.12 * Math.max(1, 1.45 / aspect);
    camera.position.set(center[0] + d * Math.cos(tilt) * Math.sin(turn), center[1] + d * Math.sin(tilt), center[2] + d * Math.cos(tilt) * Math.cos(turn));
    camera.lookAt(center[0], center[1], center[2]);
    camera.near = d * 0.05;
    camera.far = d * 30;
    camera.updateProjectionMatrix();
  }

  function resize() {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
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

  return { THREE, RoundedBoxGeometry, renderer, scene, camera, canvas, soft, fit, setStyle, setCamera, resize, project, render: () => renderer.render(scene, camera) };
}
