/* The Mind and the Block of a net that teaches itself (places/stack/taught.js). What it has learned: lab/lessons.js. At each there is one thing to hold, and it is the same lesson. */

import { lesson, readsAt } from '../../lab/lessons.js';
import { PIECES, PLACE } from '../../engines/taught.js';
import { FLOW, TURN, brightOf, createGlows, createNeedles, createNet, createThings, opened } from './taught-parts.js';

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)), calm = (s, tau) => 1 - Math.exp(-Math.min(0.05, s) / tau);

/* Mind: the eight things it can be asked, at the left the four where the left lamp is brighter and at the right the others, and what it says to each. Between them the net itself, as small as it is.
   On the rail in front a hand goes to the four that it is to be shown; by turns it goes there by itself */
export function mind(stage, group, b) {
  const y = 0.5, FAR = 29.4, RAIL = 19.5; b.add('board', -48.6, 48.6, 0, y, -21, 21);
  const at = list(8, i => [(i < 4 ? -FAR : FAR) + (i % 2 ? 9.3 : -9.3), i % 4 < 2 ? -11.2 : 7]), things = createThings(stage, group, b, at, [8.7, 8.3], 1.9, y);
  b.add('spacer', -FAR, FAR, y, y + 0.3, RAIL - 0.3, RAIL + 0.3); b.add('spacer', -9.2, 9.2, y, y + 0.3, -9.4, 5.2);
  const net = createNet(b, { x: -6, z: -7, dx: 4, dz: 3.2, y: y + 0.3, wide: 1, high: 0.8, thin: 0.14 }), post = x => [x - 1.2, x + 1.2, y, y + 1.5, RAIL - 1.1, RAIL + 1.1], foot = b.add('dark', ...post(0)); b.done();
  let by = null, is = 0;
  const on = v => [FAR * v, y + 2, RAIL], show = { k: 'lesson', at: () => on(is), on, hold(v) { by = v; } };
  return {
    update(t, { set, real = 0, still } = {}) {
      const l = lesson.step('mind', real, set), to = by ?? (l.turn ? (still ? 0 : l.lamps) : 0); is = still || by !== null ? to : is + (to - is) * calm(real, 0.16); b.set(foot, post(FAR * is));
      things.update(l, real, still); PIECES.forEach((_, i) => net.put(i, opened(l.net.open[i]))); b.send();
    },
    get grip() { return lesson.turn ? null : show; },
    spots: [
      { id: 'left', name: 'left', boxes: things.boxes.slice(0, 4), at: [-FAR, y + 1, -19.5] },
      { id: 'right', name: 'right', boxes: things.boxes.slice(4), at: [FAR, y + 1, -19.5] },
      { id: 'net', boxes: [[-9.2, 9.2, y, y + 1.3, -9.4, 5.2]], at: [0, y + 1.3, -2], door: true, down: true }
    ],
    door: { at: [0, y + 0.3, -2.1], wide: 20 }
  };
}

/* Block: the net, and before it two lamps with the needle between them. Pull the needle to a lamp and hold it: that lamp becomes the brighter one, and that is a lesson. At the right the
   eight things it can be asked, for one sees at once what a lesson does to all that it was not about */
export const SHOWS = 9;   // the piece that the Switch opens: the one whose emptying most surely costs answers, always two of them or more (tests/taught-machine.test.js). One other costs as many, but not always
export function blocks(stage, group, b) {
  const { THREE } = stage, y = 0.5, L = [-37, 7], LZ = 13, FOOT = [-15, 17.8], LONG = 9.6;
  b.add('board', -48.6, 48.6, 0, y, -21, 21); b.add('sheet', -47, 17.4, y, y + 0.3, -20.4, 6);
  const net = createNet(b, { x: -36.5, z: -16.7, dx: 14.4, dz: 6.3, y: y + 0.3, wide: 3.1, high: 1.7 });
  for (const x of L) { b.add('dark', x - 3.2, x + 3.2, y, y + 1.4, LZ - 3.2, LZ + 3.2); b.add('contact', x - 1.5, x + 1.5, y + 1.4, y + 2.6, LZ - 1.5, LZ + 1.5); }
  const at = list(8, i => [i < 4 ? 27 : 41.2, -15.6 + (i % 4) * 10.4]), things = createThings(stage, group, b, at, [6.4, 4.5], 1.25, y); b.done();
  const bulbs = createGlows(stage, group, 2 + 16), needle = createNeedles(stage, group, 1), foot = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 1.7, 28), new THREE.MeshStandardMaterial({ color: '#98948a', roughness: 0.8 })); foot.position.set(FOOT[0], y + 0.85, FOOT[1]); foot.castShadow = true; group.add(foot);
  /* the light of a lamp, on the ground round it */
  const light = L.map(x => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uOn: { value: 0 } }, vertexShader: 'varying vec2 vAt; void main() { vAt = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uOn; varying vec2 vAt; void main() { float r = length(vAt); gl_FragColor = vec4(0.98, 0.72, 0.2, uOn * pow(1.0 - min(r, 1.0), 1.7)); }' })); m.position.set(x, y + 0.03, LZ); m.scale.setScalar(11); group.add(m); return m; });
  const PER = 2, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: FLOW }), 32 * PER), m4 = new THREE.Matrix4(), phase = list(32 * PER, i => ((i % PER) / PER + (i * 0.37) % 0.3) % 1); drops.frustumCulled = false; group.add(drops);
  const ends = Object.values(PLACE).flat(), tip = s => { const a = TURN * Math.max(-1, Math.min(1, s)); return [FOOT[0] - Math.sin(a) * LONG, y + 1.5, FOOT[1] - Math.cos(a) * LONG]; };
  let says = 0, speed = 0, lamps = 0, by = null;
  const pull = { k: 'lesson', at: () => tip(says), on: v => tip(-v), hold(v) { by = v; } };
  return {
    update(t, { set = {}, real = 0, dt = 0, still } = {}) {
      const l = lesson.step('blocks', real, set), s = Math.min(0.05, real), a = l.asks, now = still && l.turn ? 0 : l.lamps;
      lamps = still ? now : lamps + (now - lamps) * calm(real, 0.18); const v = readsAt(lamps);
      const to = by !== null ? -by : now ? a.sure : 0, k = by !== null ? 500 : 60;   // held, it goes with the hand; let go, it swings to what the net says; and as long as both lamps are alike it says neither
      if (still) { says = to; speed = 0; } else for (let n = 0; n < 2; n++) { speed += ((to - says) * k - speed * 1.5 * Math.sqrt(k)) * s / 2; says += speed * s / 2; } if (!Number.isFinite(says)) says = speed = 0;
      needle.put(0, FOOT, y + 1.5, LONG, 0.95, says); needle.send();
      L.forEach((x, i) => { const f = brightOf(v[i]); bulbs.put(i, x, y + 6, LZ, 3.7, f); light[i].material.uniforms.uOn.value = 0.85 * f; });
      ends.forEach((n, i) => { const [x, z] = net.at(n), lamp = PLACE.one.includes(n) ? 0 : PLACE.other.includes(n) ? 1 : null, f = lamp === null ? 0 : brightOf(v[lamp]); bulbs.put(2 + i, x, y + 1.7, z, 1.5, lamp === null ? 0 : i % 2 ? 1 - f : f, PLACE.reads.includes(n) ? '#2a2e36' : lamp === null ? '#98948a' : null); }); bulbs.send();
      PIECES.forEach((_, i) => {
        net.put(i, opened(l.net.open[i])); const amps = a.pieces[i].amps * 1e6, goes = Math.sign(amps) * Math.min(0.8, Math.abs(amps) / 450);
        for (let j = 0; j < PER; j++) { const n = i * PER + j; phase[n] = (phase[n] + (still ? 0 : goes * dt) + 1) % 1; const p = Math.abs(amps) > 14 ? net.way(i, phase[n]) : null; drops.setMatrixAt(n, p ? m4.makeScale(0.5, 0.5, 0.5).setPosition(p[0], net.top(i) + 0.35, p[1]) : m4.makeScale(0, 0, 0)); }
      });
      drops.instanceMatrix.needsUpdate = true; things.update(l, real, still); b.send();
    },
    get grip() { return lesson.turn ? null : pull; },
    says: () => says,   // for the tests
    spots: [
      { id: 'net', name: 'net', get boxes() { return PIECES.flatMap((_, i) => (i === SHOWS ? [] : net.boxes(i))); }, at: [-22, y + 2, -16.7] },
      { id: 'lamps', name: 'lamps', boxes: L.map(x => [x - 3.7, x + 3.7, y, y + 9.7, LZ - 3.7, LZ + 3.7]), at: [L[0], y + 9.7, LZ] },
      { id: 'needle', boxes: [[FOOT[0] - 2, FOOT[0] + 2, y, y + 2, FOOT[1] - LONG, FOOT[1] + 1.6]], at: [...tip(0)] },
      { id: 'asked', name: 'asked', boxes: things.boxes, at: [34, y + 3, -19] },
      { id: 'piece', get boxes() { return net.boxes(SHOWS); }, at: [net.at(PIECES[SHOWS][0])[0], y + 2.4, net.at(PIECES[SHOWS][0])[1] + 3.1], door: true, down: true }
    ],
    door: { at: [net.at(PIECES[SHOWS][0])[0], y + 0.4, net.at(PIECES[SHOWS][0])[1] + 3.1], wide: 12.5 }
  };
}
