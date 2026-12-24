/* What in the machine is not a box: the front with its round openings, the fans behind it, a few cables, the soft shade
   the box lays on its ground, and, while heat is followed, the warmed air behind it. In millimetres, as size.js. */

import { FRONT, BACK, NEAR, FAR, FLOOR, LID, BOARD, PAIRS, SHELVES } from './size.js';
import { HEATS } from '../../kit/styles.js';

/* a picture made of one sum: f(u, v) says how much shows there, 0 to 1 */
function shadeOf(THREE, w, h, f) {
  const data = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) data.set([255, 255, 255, Math.round(255 * Math.max(0, Math.min(1, f((i + 0.5) / w, (j + 0.5) / h))))], (j * w + i) * 4);
  const t = new THREE.DataTexture(data, w, h);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
const ease = t => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };

export function createRound(stage, group) {
  const { THREE } = stage, looks = [], RADIUS = 53;
  const plain = (name, by, rough) => { const m = new THREE.MeshStandardMaterial(); looks.push({ m, name, by, rough }); return m; };
  const put = (shape, look, shadow = true) => { const m = new THREE.Mesh(shape, look); m.castShadow = shadow; m.receiveShadow = true; group.add(m); return m; };
  const dark = plain('gate', 0.55), blade = plain('sheet', 1.05), ring = plain('contact', 0.72), grip = plain('gate', 0.7);

  /* the front: one sheet of metal with twelve round openings, and nothing written on it */
  const sheet = new THREE.Shape(), deep = 7, mids = PAIRS.map(b => [(b[2] + b[3]) / 2, (b[4] + b[5]) / 2]);
  sheet.moveTo(-NEAR, FLOOR); sheet.lineTo(-FAR, FLOOR); sheet.lineTo(-FAR, LID); sheet.lineTo(-NEAR, LID);
  for (const [y, z] of mids) { const hole = new THREE.Path(); hole.absarc(-z, y, RADIUS, 0, Math.PI * 2, true); sheet.holes.push(hole); }
  const front = put(new THREE.ExtrudeGeometry(sheet, { depth: deep, bevelEnabled: true, bevelSize: 1, bevelThickness: 1, bevelSegments: 1, curveSegments: 28 }), dark);
  front.rotation.y = Math.PI / 2;
  front.position.x = FRONT - 1;
  /* a grip at each end of it */
  for (const z of [NEAR - 5, FAR + 5]) for (const [y, h, x, w] of [[(FLOOR + LID) / 2, 104, FRONT + 26, 7], [(FLOOR + LID) / 2 - 48.5, 7, FRONT + 15, 22], [(FLOOR + LID) / 2 + 48.5, 7, FRONT + 15, 22]]) { const g = put(new THREE.BoxGeometry(w, h, 7), grip); g.position.set(x, y, z); }

  /* the fans that can be seen from in front: the first of each pair. They stand still, as a photograph has them */
  const m4 = new THREE.Matrix4(), turn = new THREE.Matrix4(), lean = new THREE.Matrix4(), many = (shape, look, n) => { const m = new THREE.InstancedMesh(shape, look, n); m.frustumCulled = false; m.receiveShadow = true; group.add(m); return m; };
  const BLADES = 7, wing = new THREE.BoxGeometry(2.4, 37, 27), wings = many(wing, blade, PAIRS.length * BLADES), hubs = many(new THREE.CylinderGeometry(17, 17, 22, 24), dark, PAIRS.length), RINGS = [21, 32, 43], rings = many(new THREE.TorusGeometry(1, 0.03, 6, 40), ring, PAIRS.length * RINGS.length), rods = many(new THREE.BoxGeometry(1.6, RADIUS * 2, 1.6), ring, PAIRS.length * 2);
  mids.forEach(([y, z], i) => {
    const x = FRONT - 16, set = new THREE.Matrix4().makeTranslation(x, y, z);
    for (let k = 0; k < BLADES; k++) { turn.makeRotationX((k + 0.37 * i) * Math.PI * 2 / BLADES); lean.makeRotationY(0.75).setPosition(0, 33, 0); wings.setMatrixAt(i * BLADES + k, m4.copy(set).multiply(turn).multiply(lean)); }
    hubs.setMatrixAt(i, m4.copy(set).multiply(turn.makeRotationZ(Math.PI / 2)));
    set.makeTranslation(FRONT + 4, y, z);
    RINGS.forEach((r, k) => rings.setMatrixAt(i * RINGS.length + k, m4.copy(set).multiply(turn.makeRotationY(Math.PI / 2)).multiply(lean.makeScale(r, r, r * 0.9))));
    for (const k of [0, 1]) rods.setMatrixAt(i * 2 + k, m4.copy(set).multiply(turn.makeRotationX(Math.PI / 4 + k * Math.PI / 2)));
  });

  /* a few thick cables from the great board, down behind it to the computer */
  const cable = plain('gate', 0.7, 0.7);
  for (let k = 0; k < 4; k++) {
    const z = NEAR - 58 - k * 96, way = [[BOARD[0] + 6, BOARD[3] + 7, z], [BOARD[0] - 40, BOARD[3] + 16, z - 4], [BOARD[0] - 92, BOARD[3] + 8, z - 10 + 5 * k], [BOARD[0] - 128, SHELVES.packages + 9, z - 12 + 6 * k], [BACK + 16, SHELVES.packages + 9, z - 12 + 6 * k]].map(p => new THREE.Vector3(...p));
    for (const s of [-1, 0, 1]) put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(way.map(p => p.clone().add(new THREE.Vector3(0, Math.abs(s) * -2, s * 8.4)))), 28, 4.6, 8), cable);
  }

  /* the ground only catches shadows; close round the box it is darker, as under anything that stands on a table */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.3 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR;
  floor.scale.setScalar(12000);
  floor.receiveShadow = true;
  const PAD = 90, w = FRONT - BACK + 2 * PAD, h = NEAR - FAR + 2 * PAD, off = (t, long) => Math.max(0, Math.abs(t - 0.5) * long - long / 2 + PAD) / PAD;
  const close = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#1c1a17', transparent: true, depthWrite: false, map: shadeOf(THREE, 96, 64, (u, v) => (1 - ease(Math.hypot(off(u, w), off(v, h)))) ** 2.2) }));
  close.rotation.x = -Math.PI / 2;
  close.position.set((BACK + FRONT) / 2, FLOOR + 0.6, (NEAR + FAR) / 2);
  close.renderOrder = 1;
  group.add(floor, close);

  /* the warmed air: a few soft sheets that stand behind the back and fade. It does not stream: air cannot be seen, and
     this only says where it is warm */
  const AIR = 420, sheets = new THREE.Group(), air = new THREE.MeshBasicMaterial({ color: new THREE.Color(HEATS[0]).lerp(new THREE.Color(HEATS[1]), 0.45), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, map: shadeOf(THREE, 64, 32, (u, v) => ease(u) ** 1.7 * ease(Math.min(v, 1 - v) * 3.2)) });
  for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(AIR, NEAR - FAR - 20), air); m.rotation.x = -Math.PI / 2; m.position.set(BACK - AIR / 2 - 3, FLOOR + 60 + k * 52, (NEAR + FAR) / 2); m.renderOrder = 6; sheets.add(m); }
  group.add(sheets);

  return {
    /* style: the level's; heat: 0 to 1, followed; warm: how much warmer the air is, 0 to 1 */
    update(style, heat, warm) {
      for (const { m, name, by, rough } of looks) { const s = style.materials[name], k = by + (1 - by) * heat; m.color.setRGB(s.color[0] * k, s.color[1] * k, s.color[2] * k, THREE.SRGBColorSpace); m.roughness = rough ?? s.rough; m.metalness = s.metal; }
      floor.material.opacity = style.shadow * 0.8;
      close.material.opacity = 0.42;
      sheets.visible = heat > 0.01;
      air.opacity = heat * (0.07 + 0.2 * warm);
    }
  };
}
