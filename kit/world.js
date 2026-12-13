/* The one world: one renderer, one scene, one camera for everything the lab shows (CLAUDE.md, "One renderer for the
   whole world"). Each place stands alone at the centre of the floor; every change is the camera, a dial or the
   object moving, never a cut. Its sky, floor and light come from the style set at the current level, applied every
   time the level dial moves, so a change of level is one continuous change of look. Words are never drawn into the
   scene: labels are HTML over projected points (kit/labels.js). From the old repo's src/v2/kit3d.js, by way of
   before-zero's stage/world.js. */

import * as THREE from './vendor/three.min.js';
import { RoomEnvironment, RoundedBoxGeometry } from './vendor/three-extras.js';
import { createMaterials } from './materials.js';
import { createShapes } from './shapes.js';
import { createLabels } from './labels.js';
import { FOV } from './camera.js';

export { THREE };

export function createWorld(host, labelHost) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.className = 'world';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);

  /* a software renderer (no graphics chip) draws at pixel ratio 1 with lighter shadows */
  let soft = false;
  try {
    const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    soft = /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''));
  } catch { /* unknown: keep full quality */ }
  if (soft) renderer.setPixelRatio(1);

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  scene.background = new THREE.Color();
  scene.fog = new THREE.Fog(new THREE.Color(), 10, 100);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 1000);

  const hemi = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(soft ? 1024 : 2048, soft ? 1024 : 2048);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 4;
  scene.add(hemi, sun, sun.target);

  /* the floor every place stands on: plain ground that takes shadows and fades into the sky */
  const floorMat = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1, 96), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'floor';
  const place = new THREE.Group();
  place.name = 'place';
  scene.add(floor, place);

  const materials = createMaterials(THREE);
  const shapes = createShapes(THREE, RoundedBoxGeometry, materials);
  const labels = createLabels(THREE, labelHost);

  /* the floor, the sun's shadows and the fog are sized to the place; set when a place arrives */
  function fit(span) {
    floor.scale.setScalar(span * 40);
    floor.position.y = -0.001 * span;
    sun.position.set(-span * 0.6, span * 1.6, span * 1.1);
    sun.target.position.set(0, 0, 0);
    const r = span * 0.6, texel = (2 * r) / sun.shadow.mapSize.x;
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: span * 0.5, far: span * 3.5 });
    sun.shadow.bias = -0.0002;
    sun.shadow.normalBias = texel * 1.5;     // a shadow texel and a half at any size, so no place gets shadow acne
    sun.shadow.camera.updateProjectionMatrix();
  }
  fit(10);

  /* the look at the current level: sky, floor, light, shadows, every material and the ink */
  function applyStyle(style, flows) {
    scene.background.set(style.sky);
    scene.fog.color.set(style.sky);
    floorMat.color.set(style.floor);
    hemi.color.set(style.light.sky);
    hemi.groundColor.set(style.light.ground);
    hemi.intensity = style.light.hemi;
    sun.color.set(style.light.sun);
    sun.intensity = style.light.sunI;
    sun.shadow.intensity = style.light.shadows;
    renderer.toneMappingExposure = style.light.exposure;
    materials.repaint(style, flows);
  }

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  /* put the camera at a pose; near and far follow the distance, so a dive from metres to nanometres stays sharp */
  function look(pose) {
    camera.position.set(...pose.position);
    camera.near = pose.distance / 8;         // the picture never holds anything nearer than this: a tight depth range keeps
    camera.far = pose.distance * 10;         // touching faces apart (fine stripes where they meet, otherwise)
    camera.updateProjectionMatrix();
    camera.lookAt(...pose.target);
    scene.fog.near = pose.distance * 1.6;
    scene.fog.far = pose.distance * 9;
  }

  return {
    THREE, renderer, scene, camera, place, materials, shapes, labels, soft,
    fit, applyStyle, look,
    aspect: () => host.clientWidth / Math.max(1, host.clientHeight),
    render() {
      renderer.render(scene, camera);
      labels.update(camera, host.clientWidth, host.clientHeight);
    },
    /* clear the place's layer: its meshes and its labels */
    clearPlace() {
      place.clear();
      labels.clear();
    }
  };
}
