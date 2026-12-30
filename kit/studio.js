/* The studio of the cards: one small stage of its own, for a card's thing on the card's own field, and for the four scenes that a card opens into. There is one of
   it, whatever it draws: it draws, and the picture is laid into the canvas that asked for it. So a phone has one more to feed, and not three.
   A scene is built the first time it is seen (cards/<id>.js, cards/tools.js); the thing in the hand is the same one on the card and on the page.

   shot: { id, u, t, dt, wide, open } what is seen: a question, the hand, the time; wide: all four are there, or the thing alone; only the one in view is seen, or two on the way from one to the next, but for the machines beside each other; open: how far the card has become the page
         { w, h, ratio } the canvas; { k, x, y, at, up, tilt, turn }: how large a step of the scene is, in pixels; the point of the page where the middle stands; which scene
         stands there, 0 to 3; how high its middle is; from where it is seen */

import * as THREE from './vendor/three.min.js';
import { RoomEnvironment, RoundedBoxGeometry } from './vendor/three-extras.js';
import { INK, createTools } from '../cards/tools.js';

export const SCENES = ['hand', 'chip', 'ai', 'beyond'], APART = 52;
const FOV = 18, TALL = 44,   // so much of a scene is always seen, from top to foot: nothing is cut off in a low picture
  PALER = '#4d5564', MID = APART * 1.5;

export function createStudio(cards) {
  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 10, 4000);
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.setClearColor(0, 0); gl.toneMapping = THREE.NoToneMapping;
  let soft = false;   // no graphics chip: smaller pictures, so that a hand is still followed
  try { const g = gl.getContext(), ext = g.getExtension('WEBGL_debug_renderer_info'); soft = /swiftshader|llvmpipe|software/i.test(String(g.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : g.RENDERER) || '')); } catch { /* unknown: as it is */ }
  const sky = new THREE.HemisphereLight('#ffffff', '#b9b4aa', 0.9), key = new THREE.DirectionalLight('#fff1df', 2), rim = new THREE.DirectionalLight('#dce6ff', 0.6), ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1000).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.2 }));
  scene.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.33;
  key.castShadow = true; key.shadow.mapSize.set(soft ? 1024 : 4096, soft ? 1024 : 4096); key.shadow.radius = 5; key.shadow.normalBias = 0.12; key.shadow.bias = -0.0004; ground.receiveShadow = true;
  scene.add(sky, key, key.target, rim, rim.target, ground);
  const h = createTools(THREE, RoundedBoxGeometry), sets = {};
  let on = null, size = '', lit = null;

  /* the scenes of a question; only the thing in the hand until more is asked for */
  function get(id, many) {
    const card = cards[id], set = sets[id] ??= { all: new THREE.Group(), of: {} };
    for (const [i, k] of SCENES.entries()) if ((many || !i) && !set.of[k]) { h.ink = card.look.night ? PALER : INK; const g = h.home = new THREE.Group(); g.position.x = i * APART; set.all.add(g); set.of[k] = { g, set: card[k](h) }; }
    return set;
  }
  /* the light over one thing, or over all four */
  function light(many) {
    if (lit === many) return; lit = many;
    const x = many ? MID : 0, cam = key.shadow.camera;
    key.position.set(x - (many ? 50 : 34), many ? 120 : 82, many ? 82 : 56); key.target.position.set(x, 12, 0); rim.position.set(x + 60, 50, -80); rim.target.position.set(x, 12, 0);
    Object.assign(cam, many ? { left: -122, right: 122, top: 60, bottom: -50, near: 20, far: 320 } : { left: -48, right: 48, top: 60, bottom: -40, near: 10, far: 220 }); cam.updateProjectionMatrix();
  }
  return {
    soft,
    prepare: id => { get(id, true); },
    draw(canvas, { id, u, t, dt, wide = false, open = 0, w, h: hi, ratio, k, x, y, at = 0, up, tilt, turn }) {
      const beside = id.endsWith('~sides'); if (wide && !beside) k = Math.min(k, hi / TALL);
      const { look } = cards[id], set = get(id, wide), r = soft ? 1 : ratio, now = `${w}|${hi}|${r}`;
      if (now !== size) { size = now; gl.setPixelRatio(r); gl.setSize(w, hi, false); }
      if (on !== set.all) { if (on) scene.remove(on); scene.add(set.all); on = set.all; }
      light(wide);
      key.intensity = (look.key ?? 2.1) * (wide && look.dark ? 1.12 : 1); sky.intensity = look.dark ? (wide ? 0.78 : 0.62) : 0.95; rim.color.set(look.rim?.[0] ?? '#dce6ff'); rim.intensity = (look.rim?.[1] ?? 0.5) * (1 - open) + 0.6 * open; ground.material.opacity = look.dark ? 0.37 : 0.17;
      SCENES.forEach((name, i) => { const s = set.of[name]; if (!s) return; s.g.visible = wide ? beside || Math.abs(i - at) < 0.98 : !i; if (!s.g.visible) return; s.set(u, t, dt); s.g.rotation.y = i ? -0.42 : -look.turn * open; });
      const px = hi / k / 2 / Math.tan(FOV * Math.PI / 360), c = camera, X = at * APART;
      c.aspect = w / hi; c.position.set(X + Math.sin(turn) * Math.cos(tilt) * px, up + Math.sin(tilt) * px, Math.cos(turn) * Math.cos(tilt) * px); c.lookAt(X, up, 0); c.near = px * 0.3; c.far = px * 4; c.setViewOffset(w, hi, w / 2 - x, hi / 2 - y, w, hi); c.updateProjectionMatrix();
      gl.render(scene, c);
      const W = Math.round(w * r), H = Math.round(hi * r); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const to = canvas.getContext('2d'); to.clearRect(0, 0, W, H); to.drawImage(gl.domElement, 0, 0, W, H);
    }
  };
}
