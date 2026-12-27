/* The Machine at Cutaway: one package cut through with its cooler, down to the board, at true size, between two fins. It
   is the same box that stands at Real (places/machine/): what lies before the cut is taken off, the rest goes pale, and
   the view goes down to the cut. One thing is drawn into it: what comes in as power and leaves as heat. A ball is always
   so many watts (BALL), and it is the same ball all the way: blue along the board and up into the chip, orange from there,
   up into the metal, and away with the air. So as many leave as come, and the more is asked for, the more there are. With
   the cooler off none gets away, and they pile up on the chip. How many: engines/cooling.js. In millimetres, as
   places/machine/size.js. Pure parts: tested in node. */

import { MM, MODULES, OPEN, PACKAGE, BOARD, TOP, HEART, WAY, cooler, own, fitIn, cornersOf, between } from '../machine/size.js';
import { MOST } from '../../engines/cooling.js';
import { ACCENT, HEATS } from '../../kit/styles.js';
import { first } from '../../kit/touch.js';
import { mix, smooth } from '../stack/parts.js';

export const BALL = 10, HERE = OPEN + 1, CUT = 2;   // W; the package that is cut, the one beside the bare one; and where, just between two fins
const X = MODULES[HERE].x, [CHIP, FACE] = [PACKAGE.chip[0] / 2, 0.3], [C0, C1, , , ZB] = cooler(MODULES[HERE]), FOOT = 10;
const EDGE = { left: X - 176, right: X + 172 }, TAKES = 17, TURNS = 0.43, R = 2.5;   // drawn: where the picture ends; how many seconds a ball is on its way; how much of that before it is heat; how large it is
const part = (k, n) => { const v = Math.sin(k * 78.233 + n * 37.719) * 43758.5453; return v - Math.floor(v); };
export const COILS = [-1, 1].flatMap(s => [0, 1].map(r => { const x = X + s * (39 + r * 13); return [x - 4.6, x + 4.6, PACKAGE.under, -1, ZB, CUT]; }));   // the outlines of what stands beside the package there (places/machine/build.js)
export const CUTS = {
  cooler: [[C0, C1, FACE, TOP, ZB, CUT]],
  air: [[EDGE.left, C0 - 1, FOOT, TOP, -30, CUT + 4], [C1 + 1, EDGE.right, FOOT, TOP, -30, CUT + 4]],
  chip: [[X - CHIP, X + CHIP, -PACKAGE.thick, 0.05, -PACKAGE.chip[1] / 2, CUT + 1]],
  feed: COILS,
  board: [[EDGE.left + 40, EDGE.right, BOARD[2], BOARD[3], BOARD[4], CUT]]
};

/* the way of ball k, corner by corner, and how far along each lies: [x, y, share of the way]. Heat spreads in the foot of the cooler first */
export const wayOf = k => {
  const s = k % 2 ? 1 : -1, chip = X + (part(k, 1) - 0.5) * 1.7 * CHIP, wide = X + (((k * 0.618) % 1) - 0.5) * 142, high = FOOT + 8 + part(k, 2) * (TOP - FOOT - 20), low = BOARD[2] + 2, foot = X + s * 40, on = own(MODULES[HERE])[2] + 1;
  return [[EDGE.right, low, 0], [foot, low, 0.24 + s * -0.03], [foot, on, 0.28 + s * -0.03], [chip, on, 0.39], [chip, 0.6, TURNS], [mix(chip, wide, 0.55), 5, 0.52], [wide, FOOT, 0.6], [wide - 14, mix(FOOT, high, 0.75), 0.68], [wide - 46, high, 0.77], [EDGE.left, high + 5, 1]];
};
/* where on it a ball is, the corners rounded off */
export function onWay(way, s) {
  const at = t => { const i = Math.max(1, way.findIndex(p => p[2] >= t)), [a, b] = [way[i - 1], way[i]], u = Math.max(0, Math.min(1, (t - a[2]) / (b[2] - a[2]))); return [mix(a[0], b[0], u), mix(a[1], b[1], u)]; };
  if (s < TURNS || s > 0.985) return at(Math.max(0, Math.min(1, s)));
  const w = Math.min(0.03, s - TURNS, 1 - s), l = [-1, -0.5, 0, 0.5, 1].map(q => at(s + q * w));
  return [0, 1].map(k => l.reduce((n, p) => n + p[k], 0) / l.length);
}
/* and where the n-th that cannot get away lies, on the bare chip */
export const heapAt = n => { const row = Math.floor(n / 6), i = n % 6; return [X + (i - 2.5 + (row % 2 ? 0.5 : 0) - 0.25) * 4.1, 2 + row * 3.7]; };
const stays = b => b[2] > BOARD[2] - 1 && b[3] <= TOP + 1 && (b[4] > -52 || b[1] - b[0] > 500) && b[0] > BOARD[0] - 1 && b[1] < BOARD[1] + 1;
export const ballsFor = watts => Math.round(watts / BALL);

/* body: the group the box is drawn in; meshes: [{ m, list, hood }], its boxes; hoods: the coolers, which can be lifted */
export function createCooled(stage, kit, body, meshes) {
  const { THREE } = stage, group = new THREE.Group(), N = ballsFor(MOST), ways = Array.from({ length: N }, (_, k) => wayOf(k));
  group.scale.setScalar(MM);
  group.visible = false;
  body.add(group);
  const many = (shape, look, n) => { const m = new THREE.InstancedMesh(shape, look, n); m.frustumCulled = false; group.add(m); return m; };
  const ballLook = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0, transparent: true }), balls = many(new THREE.SphereGeometry(1, 18, 12), ballLook, N);
  const LANES = 8, LONG = 4, airLook = new THREE.MeshBasicMaterial({ transparent: true }), air = many(new THREE.CapsuleGeometry(0.42, 26, 3, 8).rotateZ(Math.PI / 2), airLook, LANES * LONG);
  const hot = new THREE.Mesh(new THREE.BoxGeometry(2 * CHIP, 2, 0.6), new THREE.MeshBasicMaterial({ transparent: true }));
  hot.position.set(X, -PACKAGE.thick / 2, CUT + 0.3);
  /* how far the heat has spread in the metal: a guess, and soft */
  const HI = 32, data = new Uint8Array(HI * HI * 4), glow = new THREE.DataTexture(data, HI, HI);
  for (let j = 0; j < HI; j++) for (let i = 0; i < HI; i++) { const u = (i + 0.5) / HI - 0.5, v = (j + 0.5) / HI, soft = Math.max(0, 1 - Math.hypot(u * 1.75, v * 1.15)); data.set([255, 255, 255, Math.round(255 * soft * soft * (3 - 2 * soft))], (j * HI + i) * 4); }
  glow.magFilter = glow.minFilter = THREE.LinearFilter; glow.needsUpdate = true;
  const spread = new THREE.Mesh(new THREE.PlaneGeometry(C1 - C0 - 4, TOP - FACE - 3), new THREE.MeshBasicMaterial({ color: HEATS[1], map: glow, transparent: true, depthWrite: false }));
  spread.position.set(X, (TOP + FACE) / 2, CUT + 0.15); spread.renderOrder = 1;
  group.add(hot, spread);
  balls.renderOrder = 3; air.renderOrder = 2;
  const blue = new THREE.Color(ACCENT), [pale, warm, deep] = HEATS.map(h => new THREE.Color(h)), c = new THREE.Color(), white = new THREE.Color('#ffffff'), m4 = new THREE.Matrix4(), none = new THREE.Quaternion(), at = new THREE.Vector3(), size = new THREE.Vector3();

  /* where each ball is on its way; kept: which of them lie on the chip, in the order they came; seen: how much of each shows */
  const s = ways.map((_, k) => (k * 0.61803) % 1), waits = s.map(() => false), seen = s.map(() => 0), lies = s.map(() => [0, 0]), loose = s.map(() => 0);   // loose: for how long yet a ball that got away is led over to its own way
  let clock = 0, small = 1, goes = 0, kept = [], cutNow = -1, rested = -1, jam = 0, shown = 0;

  return {
    /* how far the picture is on its way from Real, 0 to 1 */
    get shown() { return shown; },
    /* clip and rest the box: only what changes is sent */
    cut(level) {   // what does not stand in the same row on the board sinks away
      const by = smooth(0, 0.6, level), z = level > 0 ? mix(90, CUT, by) : 1e4;
      const down = 420 * smooth(0.1, 0.9, level);
      if (level === cutNow) return down;
      cutNow = level;
      const rests = smooth(0.1, 0.8, level), redo = Math.abs(rests - rested) > 0.004 || rests === 1 || rests === 0;
      for (const { m, list, hood } of meshes) {
        list.forEach(({ box: b }, i) => { const y = stays(b) ? 0 : -down; kit.set(m, i, b[4] >= z || down > 419 && y ? null : [b[0], b[1], b[2] + y, b[3] + y, b[4], Math.min(b[5], z)].map(v => v * MM)); });
        kit.sent(m);
        if (redo) kit.rest(m, i => { const b = list[i].box; return rests * (hood === HERE || (hood < 0 && b[4] < CUT && b[5] > -49.5 && b[0] < X + 82 && b[1] > X - 82) ? 0 : 1); });
      }
      if (redo) rested = rests;
      return down;
    },
    /* watts: what the package draws; off: its cooler is lifted; warm: how much warmer the air gets, 0 to 1 */
    update({ level, dt, still, style, watts, off, warmth, close }) {
      shown = smooth(0.55, 0.95, level);
      group.visible = shown > 0;
      if (!group.visible) { kept = []; jam = 0; return; }
      const n = ballsFor(watts), step = still ? 0 : dt / TAKES;
      clock = (clock + step) % 1;
      small += ((close === 'chip' || close === 'feed' ? 0.42 : 1) - small) * (still ? 1 : 1 - Math.exp(-dt / 0.4));   // close to a small thing they would hide it
      jam += ((off ? 1 : 0) - jam) * (still ? 1 : 1 - Math.exp(-dt / 0.5));
      if (still && off) kept = s.map((_, k) => k).filter(k => k < n);
      if (!off && still) kept = [];
      if (!off && kept.length) for (goes += dt / 0.03; goes >= 1 && kept.length; goes--) { const k = kept.pop(); s[k] = TURNS; loose[k] = 0.7; }   // they get away one after the other, the highest first
      for (let k = 0; k < N; k++) {
        const own = (k * 0.61803 + clock) % 1;
        if (still && !off) s[k] = own;
        else if (waits[k]) { if (own < 0.05) { waits[k] = false; s[k] = own; } }
        else if (!kept.includes(k)) {
          const was = s[k]; s[k] += step;
          if (off && k < n && was < TURNS && s[k] >= TURNS) { s[k] = TURNS; kept.push(k); }
          if (s[k] >= 1) { s[k] = 0; waits[k] = true; }
        }
        const heap = kept.indexOf(k), [x, y] = heap < 0 ? onWay(ways[k], s[k]) : heapAt(heap), l = lies[k], soft = still || (heap < 0 && !loose[k]) ? 1 : 1 - Math.exp(-dt / (heap < 0 ? 0.2 * loose[k] + 0.01 : 0.15));
        loose[k] = Math.max(0, loose[k] - dt);
        l[0] += (x - l[0]) * soft; l[1] += (y - l[1]) * soft;
        const there = !waits[k] && (k < n || kept.includes(k)) ? 1 : 0;
        seen[k] += (there - seen[k]) * (still ? 1 : 1 - Math.exp(-dt / 0.35));
        const ends = smooth(0, 0.03, s[k]) * smooth(1, 0.95, s[k]), z = CUT + (s[k] < TURNS || heap >= 0 ? 1.4 : 1.4 + 3 * part(k, 5));
        balls.setMatrixAt(k, m4.compose(at.set(l[0], l[1], z), none, size.setScalar(Math.max(1e-6, R * small * seen[k] * ends * shown))));
        c.copy(blue).lerp(warm, smooth(TURNS - 0.012, TURNS + 0.02, s[k])).lerp(pale, 0.45 * smooth(0.75, 1, s[k]));
        if (heap >= 0) c.copy(warm).lerp(deep, jam);
        balls.setColorAt(k, c);
      }
      /* the air: long drops that all go one way, white until they have passed the fins */
      for (let i = 0; i < LANES * LONG; i++) {
        const lane = i % LANES, u = ((Math.floor(i / LANES) + (lane * 0.382) % 1 + clock * 3) / LONG) % 1, x = mix(EDGE.right, EDGE.left, u), y = FOOT + 9 + lane * (TOP - FOOT - 18) / (LANES - 1), past = smooth(C1, C0, x) * (1 - jam);
        air.setMatrixAt(i, m4.compose(at.set(x, y, CUT + 0.8), none, size.set(1, 1.1, 1).multiplyScalar(Math.max(1e-6, smooth(0, 0.07, u) * smooth(1, 0.93, u)))));
        air.setColorAt(i, c.copy(white).lerp(pale, past * (0.4 + 0.6 * warmth)));
      }
      airLook.depthWrite = close === 'air';   // only what lies in the depth can stand forward (kit/near.js)
      airLook.opacity = shown * (close && close !== 'air' && close !== 'cooler' ? 0.35 : 0.9);
      spread.material.opacity = shown * (1 - jam) * (0.35 + 0.35 * warmth); spread.visible = spread.material.opacity > 0.01;
      hot.material.color.copy(warm).lerp(deep, jam); hot.material.opacity = shown;
      for (const m of [balls, air]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    },
    /* the view of it, in the room the words leave */
    view({ size: [W, H], unit, wider = 1, small }, room) {
      const lens = H / 2 / Math.tan(stage.camera.fov * Math.PI / 360), pose = { tilt: 0.2, turn: 0.24 }, mid = [X, (BOARD[2] + TOP) / 2, 0], wide = small ? 88 : 150;
      const f = fitIn(cornersOf([X - wide, X + wide, BOARD[2] - 8, TOP + 6, -40, CUT]).map(p => p.map((v, k) => v - mid[k] + HEART[k])), pose, room, lens, 60);
      return { span: f.d * unit / lens / wider, center: mid, ...pose, aside: [f.at[0] / W - 0.5, f.at[1] / H - 0.5] };
    },
    toward: (whole, mine, level) => between(whole, mine, smooth(0, 0.95, level)),
    /* the names; and what is seen of a thing that is looked at closely, with the balls: the cooler and all it stood on, the chip and what is near it */
    names: (lifted, names, small) => [['cooler', [X - 34, TOP + lifted, 0]], ['air', [EDGE.right - (small ? 88 : 34), TOP - 6, 0]], ['chip', [X + CHIP * 0.6, 0, CUT], true], ['feed', [X + 60, BOARD[2], CUT], true]].map(([id, at, down]) => ({ id, text: names[id], at, down })),
    shows: { cooler: lifted => [[C0, C1, BOARD[2] - 1, TOP + lifted, ZB, CUT + 9]], air: () => [[EDGE.left, EDGE.right, FOOT, TOP + 4, CUT + 0.35, CUT + 9]], chip: () => [[X - 34, X + 34, BOARD[2] - 1, 26, ZB, CUT + 9]] },
    /* what the ray meets first of the things in the cut; the smallest wins where they lie in each other */
    pick(ray, d, lifted) {
      const up = b => [b[0], b[1], b[2] + lifted, b[3] + lifted, b[4], b[5]], grown = { chip: [[X - CHIP - 2, X + CHIP + 2, -3, 3, -10, CUT + 2]], feed: COILS.map(b => [b[0] - 1, b[1] + 1, b[2] - 2, b[3] + 2, b[4], CUT + 1]) };
      for (const k of ['chip', 'feed', 'cooler', 'board', 'air']) { const l = k === 'cooler' ? CUTS.cooler.map(up) : CUTS[k], hit = first(ray, d, grown[k] ?? l); if (hit) return { key: k, boxes: l }; }
      return null;
    }
  };
}
