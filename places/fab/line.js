/* The factory, cut open: a floor of 20 machines of five kinds (places/fab/machines.js) on two aisles, the track under its
   ceiling, on which boxes of wafers ride, the shelves beside it where they wait, what hums below the floor; and at its sides
   the houses that make the masks and pack and test, and before them where crystals
   are pulled, after them where machines are put together. The hall where a mind is taught stands by itself. Everything that can be counted comes from the engine
   (engines/lap.js): how many boxes wait before each kind, how full a box is, how busy a machine is, how far the houses lie, and
   where the one wafer is that is followed. How large things are, that one box stands for many, and that one round is shown
   for a hundred, is drawn. */

import { DRAW, HALF, TOP } from './machines.js';
import { lookOf, PAINT } from './look.js';
import { createInside, isCut } from './inside/index.js';
import { lapOf, linksOf, whereAt, holdsOf, FILMS, BOX, TODAY, NAMES, ROW, PLACES, trackAt } from '../../engines/lap.js';
import { first } from '../../kit/touch.js';

const FAB = [47, 31], HOUSE = [12, 13], BACK = -16, FRONT = 16, AWAY = 17, GAP = 3, AISLE = 15, SIDE = 43.5, HIGH = 9.2, BELOW = -8;   // drawn
const PIN = HIGH + 7, COLS = 7, HOLDS = 42, BOXES = 2600, ROUND_ = 900;
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const houseAt = far => FAB[0] + HOUSE[0] + mix(0, AWAY, far) + (far > 0 ? GAP * Math.min(1, far * 8) : 0), farOf = x => Math.max(0, Math.min(1, (x - FAB[0] - HOUSE[0] - GAP) / AWAY));
/* where a machine stands, and which way it looks; the track, from 0 to 1 round */
export const standAt = i => { const r = Math.floor(i / ROW); return { x: (i % ROW - 2) * 17.6, z: [-23.6, -6.4, 6.4, 23.6][r], to: r % 2 ? -1 : 1, aisle: r < 2 ? -AISLE : AISLE }; };
const onTrack = s => { s = ((s % 1) + 1) % 1; if (s < 0.4) return [mix(-SIDE, SIDE, s / 0.4), -AISLE]; if (s < 0.5) return [SIDE, mix(-AISLE, AISLE, (s - 0.4) / 0.1)]; if (s < 0.9) return [mix(SIDE, -SIDE, (s - 0.5) / 0.4), AISLE]; return [-SIDE, mix(AISLE, -AISLE, (s - 0.9) / 0.1)]; };

export function createLine(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), tones = Object.fromEntries(Object.entries(PAINT).map(([k, c]) => [k, new THREE.Color(c)]));
  scene.add(group);
  const boxes = kit.mesh(group, BOXES, lookOf(kit, 'glass')), rounds = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 30), new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0 }), ROUND_), m4 = new THREE.Matrix4();
  rounds.castShadow = rounds.receiveShadow = true; rounds.frustumCulled = false; group.add(rounds);
  const inside = createInside(stage, group);
  boxes.setColorAt(0, tones.shell); rounds.setColorAt(0, tones.shell);
  group.visible = false;
  let nb = 0, nr = 0, usedB = 0, usedR = 0, clock = 0;
  /* the pen: at a place, looking one way, as large as it has grown */
  const pen = { x: 0, y: 0, z: 0, to: 1, k: 1, fade: 0 }, PALE = new THREE.Color('#f1eee6'), colour = new THREE.Color(), shade = tone => (pen.fade ? colour.copy(tones[tone]).lerp(PALE, pen.fade) : tones[tone]);
  pen.box = (tone, x0, x1, y0, y1, z0, z1, s = 1) => {
    if (s <= 0.01 || nb >= BOXES) return;
    if (s < 1) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; x0 = mix(cx, x0, s); x1 = mix(cx, x1, s); z0 = mix(cz, z0, s); z1 = mix(cz, z1, s); y1 = mix(y0, y1, s); }
    const { x, y, z, to, k } = pen;
    boxes.setColorAt(nb, shade(tone)); kit.set(boxes, nb++, [x + to * (to > 0 ? x0 : x1) * k, x + to * (to > 0 ? x1 : x0) * k, y + y0 * k, y + y1 * k, z + to * (to > 0 ? z0 : z1) * k, z + to * (to > 0 ? z1 : z0) * k]);
  };
  pen.round = (tone, x, z, r, y0, y1) => { if (r <= 0.01 || y1 <= y0 || nr >= ROUND_) return; const k = pen.k; m4.makeScale(r * k, (y1 - y0) * k, r * k).setPosition(pen.x + pen.to * x * k, pen.y + (y0 + y1) / 2 * k, pen.z + pen.to * z * k); rounds.setMatrixAt(nr, m4); rounds.setColorAt(nr++, shade(tone)); };
  const at = (x, y, z, to = 1, k = 1) => Object.assign(pen, { x, y, z, to, k });

  const ref = (l => l.waits.print * l.wafers / l.count.print)(lapOf(TODAY));
  /* a machine that is exchanged sinks away, and the other grows in its place */
  const stands = TODAY.floor.map(kind => ({ kind, k: 1, o: 0, x: 0, z: 0, up: 0 }));
  /* one that is carried to another place goes with the hand; the one that stood there glides to where it came from. x, z: how far from its place */
  let carried = null, hand = null;
  function trade(a, b) { if (a === b) return; const p = standAt(a), q = standAt(b), s = stands[a]; stands[a] = stands[b]; stands[b] = s; stands[a].x += q.x - p.x; stands[a].z += q.z - p.z; s.x += p.x - q.x; s.z += p.z - q.z; }
  /* where two machines are joined a wafer rides from one to the next; how far each belt has grown */
  const belts = new Map();

  /* from machine to machine: over the belt where the two are joined, else on the track to the next one of the right kind. belt: whether it goes so */
  function stopsOf(kinds, floor) {
    const links = linksOf(floor); let s = 0, was = null;
    return kinds.map(k => {
      const joined = links.find(([i, j]) => i === was && floor[j] === k)?.[1]; let best = null;
      if (joined !== undefined) best = { i: joined, d: 0 }; else if (k) floor.forEach((f, i) => { if (f !== k) return; const d = (trackAt(i) - s + 1 + 1e-6) % 1; if (!best || d < best.d) best = { i, d }; });
      if (!best) return { slot: null, was, from: s, long: 0, belt: false };
      const q = { slot: best.i, was, from: s, long: best.d, belt: joined !== undefined };
      s = trackAt(best.i); was = best.i;
      return q;
    });
  }
  const onBelt = (q, u) => { const a = standAt(q.was), b = standAt(q.slot); return { x: mix(a.x, b.x, u), y: 1.4, z: a.z + a.to * 6.6 }; };
  const heldAt = {}; let quietNow = 0;
  /* its box, open toward the visitor: the others wait in it while one is worked on. Each is drawn */
  function cassette(x, y, z, others) {
    const w = 1.06, high = 2.2;
    pen.box('warm', x - w, x + w, y, y + 0.14, z - w, z + w); pen.box('warm', x - w, x + w, y + high - 0.14, y + high, z - w, z + w); pen.box('warm', x - w, x + w, y + 0.14, y + high - 0.14, z - w, z - w + 0.14); for (const s of [-1, 1]) pen.box('warm', x + s * (w - 0.06) - 0.06, x + s * (w - 0.06) + 0.06, y + 0.14, y + high - 0.14, z - w, z + w);
    for (let n = 0; n < others; n++) { const at = y + 0.2 + (n + 0.25) * (high - 0.4) / BOX; pen.round('wafer', x, z + 0.06, 0.98, at, at + 0.045); }
  }
  const person = (x, z) => { pen.round('suit', x, z, 0.46, 0, 1.35); pen.round('suit', x, z, 0.36, 1.35, 1.6); pen.round('face', x, z, 0.24, 1.6, 1.85); };
  /* what stands in the houses; t: the clock */
  const HOUSES = {
    /* a machine that draws masks, one line after another, and shelves of finished ones */
    masks(t) {
      pen.box('shell', -9.5, 1.5, 0, 5, -11, -4); pen.box('window', -8.5, 0.5, 3, 4.1, -4, -3.9); pen.box('dark', 2.6, 8, 0, 3.4, -11, -5);
      for (const z of [11]) { pen.box('grey', -9.5, 9.5, 0, 1, z - 1.2, z + 1.2); for (let i = 0; i < 9; i++) pen.box('mask', -8.6 + i * 2.05, -8.3 + i * 2.05, 1, 3.2, z - 1.1, z + 1.1); }
      pen.box('grey', -3, 3, 0, 1.6, 1.4, 6.4); pen.box('mask', -2, 2, 1.6, 1.8, 1.9, 5.9); const w = (t * 0.35) % 1; pen.box('light', -1.6, 1.6, 1.8, 1.86, mix(2.2, 5.4, w), mix(2.2, 5.4, w) + 0.25);
      person(5.5, 4);
    },
    /* arms that set chips down between their memory, and tall racks where all is tried */
    pack(t) {
      for (let i = 0; i < 4; i++) { pen.box('dark', -10 + i * 5.2, -5.8 + i * 5.2, 0, 6.4, -12, -8.6); for (let n = 0; n < 4; n++) pen.box((Math.floor(t / 1.6) + i * 3 + n) % 5 ? 'blue' : 'grey', -9.6 + i * 5.2, -6.2 + i * 5.2, 1 + n * 1.35, 1.5 + n * 1.35, -8.6, -8.48); }
      for (const [r, z] of [-2.6, 6.6].entries()) {
        pen.box('grey', -10, 10, 0, 1.4, z - 2.4, z + 2.4);
        for (let i = 0; i < 4; i++) { const x = -7.5 + i * 5; pen.box('shell', x - 1.9, x + 1.9, 1.4, 1.6, z - 1.7, z + 1.7); pen.box('dark', x - 0.7, x + 0.7, 1.6, 2, z - 0.9, z + 0.9); for (const s of [-1, 1]) for (const f of [-1, 1]) pen.box('cream', x + s * 1.3 - 0.4, x + s * 1.3 + 0.4, 1.6, 2.2, z + f * 0.7 - 0.5, z + f * 0.7 + 0.5); }
        const x = mix(-7.5, 7.5, 0.5 + 0.5 * Math.sin(t * 0.5 + r * 2)); pen.box('shell', x - 0.5, x + 0.5, 4.4, 5, z - 3, z + 3); pen.box('dark', x - 0.35, x + 0.35, 2.7, 4.4, z - 0.35, z + 0.35);
      }
    },
    /* ovens in which a crystal is pulled out of melted silicon, the saw, and wafers in their racks */
    crystal(t) {
      for (const [n, x] of [-7, 0, 7].entries()) {
        const u = (t / 26 + n / 3) % 1, long = 0.4 + 5.2 * smooth(0, 0.8, u);
        pen.round('dark', x, -6.5, 2.7, 0, 2.6); pen.round('grey', x, -6.5, 2.2, 2.6, 3); pen.round('warm', x, -6.5, 1.7, 3, 3.06);
        pen.round('wafer', x, -6.5, 1.15, 3.06, 3.06 + long); pen.round('dark', x, -6.5, 0.16, 3.06 + long, 11); pen.box('grey', x + 2.8, x + 3.5, 0, 11, -7.2, -5.8); pen.box('grey', x - 0.6, x + 3.5, 11, 11.7, -7.2, -5.8);
      }
      pen.box('grey', -9, 0, 0, 1.6, 1.4, 5.4); for (let n = 0; n < 12; n++) pen.box('wafer', -8.2 + n * 0.62, -7.9 + n * 0.62, 1.6, 3.8, 2.3, 4.5);
      for (let n = 0; n < 2; n++) { pen.box('shell', 3.4 + n * 3.6, 6.2 + n * 3.6, 0, 1.4, 1.6, 5.2); pen.round('wafer', 4.8 + n * 3.6, 3.4, 1.15, 1.4, 1.55); }
      person(1.6, 7.4); person(-5, 8);
    },
    /* benches where boxes are filled, and the machine they become, tall racks of eight */
    hall(t) {
      for (let r = 0; r < 4; r++) { pen.box('mask', -10.4 + r * 5.4, -6.2 + r * 5.4, 0, 8.6, -12, -7.4); for (let n = 0; n < 6; n++) { const full = n < 6 - r * 1.6; pen.box(full ? 'grey' : 'window', -10 + r * 5.4, -6.6 + r * 5.4, 0.7 + n * 1.3, 1.6 + n * 1.3, -7.4, -7.2); if (full) pen.box('blue', -7.6 + r * 5.4, -7 + r * 5.4, 0.95 + n * 1.3, 1.3 + n * 1.3, -7.2, -7.12); } }
      for (const [r, z] of [-1, 7].entries()) { pen.box('grey', -10, 10, 0, 1.5, z - 2.6, z + 2.6); for (let i = 0; i < 3; i++) { const x = -6.8 + i * 6.8, n = (i + r * 3 + Math.floor(t / 5)) % 5; pen.box('floor', x - 2.7, x + 2.7, 1.5, 1.75, z - 1.9, z + 1.9); for (let c = 0; c < 8; c++) if (c < 2 + n * 2) pen.box('dark', x - 2.3 + (c % 4) * 1.2, x - 1.4 + (c % 4) * 1.2, 1.75, 2.7, z - 1.4 + Math.floor(c / 4) * 1.6, z - 0.2 + Math.floor(c / 4) * 1.6); } }
      person(-3, 3); person(4, 11);
    },
    /* rows of finished machines, all at work on one mind. What they learn goes back and forth among them */
    taught(t) {
      pen.box('floor', -30, 30, -1, 0, -20, 20);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { const x = -26.6 + c * 6, z = -15 + r * 9.6; pen.box('mask', x, x + 4.8, 0, 8, z - 1.8, z + 1.8); for (let n = 0; n < 5; n++) pen.box(Math.sin(t * 1.7 - (c + n * 0.6 + r * 1.3) * 0.7) > -0.2 ? 'blue' : 'window', x + 0.5, x + 4.3, 0.8 + n * 1.45, 1.3 + n * 1.45, z + 1.8, z + 1.92); }
      for (let r = 0; r < 4; r++) { pen.box('copper', -27, 27.4, 9, 9.4, -15.3 + r * 9.6, -14.7 + r * 9.6); for (let n = 0; n < 5; n++) { const x = mix(-27, 27, (t * 0.09 + n / 5 + r * 0.13) % 1); pen.box('warm', x - 0.6, x + 0.6, 8.8, 9.6, -15.6 + r * 9.6, -14.4 + r * 9.6); } }
      person(-10, -10); person(12, -0.4);
    }
  };
  const YARD = [-houseAt(1) + 26, BELOW - 1, FRONT + 36];
  /* one chip, far larger than it is, before the factory: on it as many films of memory as are made here, beside it as many stacks from
     elsewhere as it still needs */
  function chip(films, share) {
    at(...YARD); pen.fade = quietNow;
    pen.box('grey', -13, 13, -1, 0, -9.5, 9.5); pen.box('wafer', -11.6, 11.6, 0, 0.5, -8, 8); pen.box('dark', -5, 5, 0.5, 1.7, -6, 6); pen.box('copper', -5, 5, 1.7, 2.2, -6, 6);
    const need = 6 * (1 - share); for (let i = 0; i < 6; i++) { const k = smooth(0, 1, need - i), x = i % 2 ? 8.4 : -8.4, z = (Math.floor(i / 2) - 1) * 5; pen.box('cream', x - 1.9, x + 1.9, 0.5, 0.5 + 3 * k, z - 2, z + 2, k > 0.01 ? 1 : 0); }
    for (let i = 0; i < films; i++) { const k = Math.min(1, films - i), y = 2.2 + i * 0.36; pen.box(i % 5 === 4 ? 'copper' : 'cream', -5, 5, y, y + 0.27 * k, -6, 6); }
  }
  /* where the followed one is on a day: first a set of masks, then the wafers that are printed with them, then a package. at: the machine it is before or in */
  function follow(l, state, day, xM, xP, tall, queue) {
    const q = whereAt(l, day), u = q.into / q.days, back = -FAB[1] - 7, on = { ...q, where: q.at, mask: q.at === 'masks', packed: q.at === 'pack' };
    if (on.mask) return { ...on, layer: 7, ...(q.does !== 'road' ? { x: xM, y: 2.6, z: BACK + 5 } : q.out ? { x: mix(xM + HOUSE[0], -FAB[0] + 2, u), y: 0.2, z: -AISLE } : { x: mix(xP, xM, smooth(0, 1, u)), y: 0.2, z: back }) };
    if (on.packed) return { ...on, layer: q.does === 'work' || q.out ? 1 : 2, ...(q.does === 'road' && !q.out ? { x: mix(FAB[0] - 2, xP - HOUSE[0], u), y: 0.2, z: -AISLE } : { x: xP, y: 1.7, z: BACK + 3 }) };
    const n = NAMES.indexOf(q.kind), stop = stopsOf(NAMES, state.floor)[n], layer = 7 - 4 * (n + (q.does === 'work' ? 0.8 : 0.4)) / NAMES.length;
    if (stop.slot === null) return { ...on, x: 0, y: 0, z: 0, layer };
    const me = { ...on, slot: stop.slot, at: q.does === 'road' ? null : stop.slot, layer }, p = standAt(stop.slot);
    if (q.does === 'road') { if (stop.belt) return { ...me, ...onBelt(stop, smooth(0, 1, u)) }; const [x, z] = onTrack(stop.from + stop.long * smooth(0, 1, u)); return { ...me, x, y: HIGH - 2.5, z, rides: true }; }
    if (q.does === 'queue') {
      if (stop.belt) return { ...me, ...onBelt(stop, 1) };
      /* it hangs behind those that came before it, and moves up, place by place */
      const far = (1 - u) * Math.max(0, Math.ceil(queue(stop.slot)) - 1), k = Math.floor(far), f = smooth(0.35, 0.65, far - k), a = shelfAt(stop.slot, k, tall), b = shelfAt(stop.slot, k + 1, tall);
      return { ...me, x: mix(a.x, b.x, f), y: mix(a.y, b.y, f) - 0.15, z: mix(a.z, b.z, f) };
    }
    /* beside a machine that is cut open its box stands where it can be looked into */
    return { ...me, inside: true, ...(isCut(q.kind) ? { x: p.x + 7.1, y: 0.06, z: p.z + 3.5 } : { x: p.x, y: 1.1, z: p.z + p.to * 5.3 }) };
  }
  /* the n-th box that waits before machine i: first those that hang beside the track, then those that stand in the aisle */
  function shelfAt(i, n, tall) {
    const p = standAt(i), high = tall + 0.22, shelf = COLS * Math.max(1, Math.floor(4.4 / high)), side = p.z > p.aisle ? 1 : -1, up = n < shelf, lev = Math.floor((up ? n : n - shelf) / COLS);
    return { up, lev, x: p.x + ((n % COLS) - 3) * 2.1, y: up ? HIGH - 1 - (lev + 1) * high : lev * high, z: p.aisle + side * (up ? 2.1 : 1) };
  }

  /* where the wafer is while a hand moves time: on its way to the machine, in it, or in a house */
  function guided(g, xP, xFar) {
    if (g.house) return null;
    if (g.slot === null) return null;
    const p = standAt(g.slot);
    if (g.ride < 1 && g.belt) return onBelt(g, g.ride);
    if (g.ride < 1) { const [x, z] = onTrack(g.from + g.long * g.ride); return { x, y: HIGH - 2.5, z, rides: true }; }
    return { x: p.x, y: 1.1, z: p.z + p.to * 5.3, at: g.slot, inside: true };
  }
  /* the machine a ray meets, or null; open, it is higher */
  const hits = Array.from({ length: PLACES }, (_, i) => { const p = standAt(i); return [p.x - HALF[0], p.x + HALF[0], 0, TOP, p.z - HALF[1], p.z + HALF[1]]; }), wholeOf = i => { const p = standAt(i); return [p.x - 6.7, p.x + 6.7, 0.02, 9, p.z - (p.to > 0 ? 5.3 : 6.1), p.z + (p.to > 0 ? 6.1 : 5.3)]; };
  let lies = { cars: [], shelves: [], people: [], xM: 0, xP: 0, films: 0 };
  /* everything else that can be looked at closely, and where it lies just now. Of what runs on over the whole floor the place that was meant is shown; what hangs before a machine is taken only beside it */
  function things() {
    const lot = (id, x, z, high) => ({ id, boxes: [[x - 12, x + 12, -0.05, high, z - 13, z + 13]], entire: true }), far = houseAt(1), out = [];
    out.push(lot('masks', lies.xM, BACK, 6), lot('pack', lies.xP, BACK, 7), lot('crystal', -far, FRONT, 12), lot('hall', far, FRONT, 9.5), { id: 'chip', boxes: [[YARD[0] - 13, YARD[0] + 13, YARD[1] - 1, YARD[1] + 4 + lies.films * 0.36, YARD[2] - 9.5, YARD[2] + 9.5]], entire: true });
    out.push({ id: 'track', boxes: [...[-AISLE, AISLE].map(z => [-SIDE - 0.3, SIDE + 0.3, HIGH - 0.05, HIGH + 0.45, z - 0.3, z + 0.3]), ...[-SIDE, SIDE].map(x => [x - 0.3, x + 0.3, HIGH - 0.05, HIGH + 0.45, -AISLE, AISLE]), ...lies.cars], soft: 1 });
    lies.shelves.forEach((b, i) => { if (b) out.push({ id: 'waits', n: i, boxes: [b], soft: 1 }); });
    out.push({ id: 'pumps', boxes: [[-45, 45, BELOW + 0.05, -1.1, 24.9, 30.6]] }, { id: 'fans', boxes: [[-46.2, 46.2, 11, 12.5, -FAB[1] - 0.9, -FAB[1] + 5.1]] });
    lies.people.forEach(([x, z], n) => out.push({ id: 'people', n, boxes: [[x - 0.5, x + 0.5, 0.05, 1.9, z - 0.5, z + 0.5]], grip: [[x - 1.1, x + 1.1, 0, 2.3, z - 1.1, z + 1.1]] }));
    return out;
  }
  /* the parts of a machine that stands open, in its own measure (places/fab/machines.js) */
  const PARTS = {
    cover: { shower: [-3, 3].map(x => [x - 2, x + 2, 5.95, 7.7, -3.3, 0.7]), film: [-3, 3].map(x => [x - 2.05, x + 2.05, 2.45, 3.2, -3.35, 0.75]) },
    fill: { bath: [0, 1, 2, 3].map(n => [-4.35 + n * 2.9 - 1.4, -4.35 + n * 2.9 + 1.4, 0, 2.3, -2.3, 0.5]) },
    polish: { pad: [0, 1, 2].map(n => [-3.9 + n * 3.9 - 1.87, -3.9 + n * 3.9 + 1.87, 0, 1.95, -2.7, 1.1]), head: [0, 1, 2].map(n => [-3.9 + n * 3.9 - 1.8, -3.9 + n * 3.9 + 1.1, 1.96, 4.6, -1.8, 0.2]) }
  };
  const partsOf = (i, kind) => { const p = standAt(i); if (isCut(kind)) return inside.partsOf(kind, p.x, p.z); return Object.entries(PARTS[kind]).map(([id, list]) => ({ id, boxes: list.map(([a, b, y0, y1, c, d]) => (p.to > 0 ? [p.x + a, p.x + b, y0, y1, p.z + c, p.z + d] : [p.x - b, p.x - a, y0, y1, p.z - d, p.z - c])) })); };
  /* the part of the floor that matters now: the machine at work, the one before it, and what stands around them */
  function part(g) {
    if (!g || g.slot === null || g.slot === undefined) return { x: 0, z: 0, broad: 98, deep: 64, high: 14, mid: 2 };
    /* on the way both are seen; once it is there, the picture moves up to the machine at work */
    const p = standAt(g.slot), way = 1 - smooth(0.6, 1, g.ride), q = g.was === null || g.was === undefined ? p : standAt(g.was), x = mix(p.x, (p.x + q.x) / 2, way), z = mix(p.z, (p.z + q.z) / 2, way), broad = mix(38, Math.max(44, Math.abs(p.x - q.x) + 26), way), edge = Math.max(0, FAB[0] + 8 - broad / 2);
    return { x: Math.max(-edge, Math.min(edge, x)), z: z * 0.85, broad, deep: 20, high: 11, mid: 3 };
  }

  return {
    group,
    pick: (o, d) => first(o, d, hits)?.i ?? null, nameAt: i => { const p = standAt(i); return [p.x, 9.5, p.z]; },
    /* the machines a row of kinds goes to, one after another, always the next one on the track */
    route: stopsOf,
    boxOf: i => hits[i], wholeOf, boxNow: () => [[heldAt.x - 1.2, heldAt.x + 1.2, 0.03, 2.4, heldAt.z - 1.2, heldAt.z + 1.2]], things, partsOf, inside, isCut,
    /* carry the machine at place i, over x, z of the floor; null: set it down. trade: two machines change places */
    carry(i, x, z) { carried = i; hand = i === null ? null : [x, z]; }, trade,
    /* opened: the machine that stands open, or null; near: how far, 0 to 1. guide: when it stands beside a picture of the chip:
       where that is being made, { slot, was, from, long, ride } or { house }; all else steps back, as it does while one wafer is
       followed by hand (trail, 0 to 1) */
    update(state, { dt = 0, still = false, day = 0, opened = null, near = 0, guide = null, part: looked = null, trail = 0 } = {}) {
      clock += still ? 0 : dt;
      const l = lapOf(state), xM = -houseAt(state.masks), xP = houseAt(state.pack), xFar = houseAt(1), t = clock;
      nb = nr = 0;
      const last = () => { const wasB = usedB, wasR = usedR; usedB = nb; usedR = nr; for (let i = nb; i < wasB; i++) kit.set(boxes, i, null); m4.makeScale(0, 0, 0); for (let i = nr; i < wasR; i++) rounds.setMatrixAt(i, m4); kit.sent(boxes); boxes.instanceColor.needsUpdate = rounds.instanceColor.needsUpdate = rounds.instanceMatrix.needsUpdate = true; boxes.material.color.set('#ffffff'); boxes.material.userData.side.set('#ebe8e0'); boxes.material.opacity = 1; };
      const house = (id, x, z) => { at(x, 0, z); pen.fade = guide ? (guide.house === id ? 0 : guide.calm) : quiet; HOUSES[id](t); };
      if (guide?.house === 'taught') { pen.fade = 0; at(0, 0, 0); HOUSES.taught(t); last(); return { l, broad: 1, high: 1, deep: 1, mid: 0, tilt: 0.7, turn: 0.17, at: {}, spots: {}, view: { x: 0, z: 0, broad: 64, deep: 44, high: 12, mid: 3 } }; }
      at(0, 0, 0);
      /* beside the picture of a chip all but the machine at work steps back; over an open machine the track is taken away */
      const quiet = guide ? guide.calm : 0.62 * trail * (1 - near), gone = opened === null ? 1 : 1 - smooth(0.3, 0.9, near);
      pen.fade = quiet;
      /* the ground it stands on; a house beside it stands on the same: one roof */
      const x0 = state.masks > 0 ? -FAB[0] : xM - HOUSE[0], x1 = state.pack > 0 ? FAB[0] : xP + HOUSE[0], back = -FAB[1] - 7;
      pen.box('window', x0 - 1.8, x1 + 1.8, BELOW - 1.4, BELOW, -FAB[1] - 1.8, FAB[1] + 1.8);
      pen.box('floor', -FAB[0], FAB[0], -1, 0, -FAB[1], FAB[1]);
      for (const [x, z] of [[xM, BACK], [xP, BACK], [-xFar, FRONT], [xFar, FRONT]]) { pen.box('floor', x - HOUSE[0], x + HOUSE[0], -1, 0, z - HOUSE[1], z + HOUSE[1]); for (const a of [-1, 1]) for (const b of [-1, 1]) pen.box('grey', x + a * 11 - 0.5, x + a * 11 + 0.5, BELOW, -1, z + b * 12 - 0.5, z + b * 12 + 0.5); }
      /* below the floor: what holds it, and a pump with its pipe for every machine that stands over the open edge */
      for (let i = 0; i <= 5; i++) for (const z of [-30, 30]) pen.box('grey', -44 + i * 17.6 - 0.6, -44 + i * 17.6 + 0.6, BELOW, -1, z - 0.6, z + 0.6);
      for (let i = 0; i < 5; i++) { const x = (i - 2) * 17.6; for (const s of [-3.6, 0.6]) { pen.box('dark', x + s - 1.6, x + s + 1.6, BELOW, BELOW + 2.6, 25, 29.4); pen.round('grey', x + s, 27, 0.5, BELOW + 2.6, -1); } pen.box('grey', x + 3.4, x + 6, BELOW, BELOW + 4.4, 25.4, 29.4); }
      pen.box('copper', -45, 45, -2.4, -1.9, 30, 30.5); pen.box('grey', -45, 45, -3.6, -3, 29.6, 30.2);
      /* the far wall, and over it the fans that keep the air clean */
      pen.box('wall', -FAB[0], FAB[0], 0, 11, -FAB[1] - 0.8, -FAB[1]);
      for (let i = 0; i < 9; i++) { pen.box('shell', -46 + i * 10.3, -46 + i * 10.3 + 9.6, 11, 12.2, -FAB[1] - 0.8, -FAB[1] + 5); pen.round('dark', -46 + i * 10.3 + 4.8, -FAB[1] + 2.1, 1.7, 12.2, 12.4); }
      /* the roads, and behind it all the way back for what was learned */
      pen.box('road', xM + HOUSE[0], -FAB[0], -0.9, -0.3, -AISLE - 2, -AISLE + 2, state.masks > 0 ? 1 : 0); pen.box('road', FAB[0], xP - HOUSE[0], -0.9, -0.3, -AISLE - 2, -AISLE + 2, state.pack > 0 ? 1 : 0);
      pen.box('road', -xFar + HOUSE[0], -FAB[0], -0.9, -0.3, AISLE - 2, AISLE + 2); pen.box('road', xFar - 2, xFar + 2, -0.9, -0.3, BACK + HOUSE[1], FRONT - HOUSE[1]);
      pen.box('road', xM - 0.8, xP + 0.8, -0.9, -0.3, back - 0.8, back + 0.8); for (const x of [xM, xP]) pen.box('road', x - 0.8, x + 0.8, -0.9, -0.3, back, BACK - HOUSE[1]);

      /* the track */
      for (const z of [-AISLE, AISLE]) pen.box('dark', -SIDE - 0.2, SIDE + 0.2, HIGH, HIGH + 0.4, z - 0.2, z + 0.2, gone);
      for (const x of [-SIDE, SIDE]) pen.box('dark', x - 0.2, x + 0.2, HIGH, HIGH + 0.4, -AISLE, AISLE, gone);

      const tall = 0.5 + 1.2 * state.together / BOX, queue = i => (l.missing.length ? 0 : Math.min(HOLDS, 9 * (l.waits[state.floor[i]] * l.wafers / l.count[state.floor[i]]) / ref * BOX / state.together));
      const me = guide ? guided(guide, xP, xFar) : follow(l, state, day, xM, xP, tall, queue), mine = trail > 0.5 && !guide && me.at !== undefined ? me.at : null;
      /* the machines. Where they print the light is yellow, for the wafers would see any other */
      /* a machine that is cut open is looked into from the front: what stands between it and the visitor sinks away */
      const cutAt = opened !== null && isCut(state.floor[opened]) ? standAt(opened) : null; let cutOpen = null;
      for (let i = 0; i < PLACES; i++) {
        const s = stands[i], p = standAt(i), want = state.floor[i];
        s.k += ((s.kind === want ? 1 : 0) - s.k) * (still ? 1 : 1 - Math.exp(-dt / 0.13));
        if (s.kind !== want && s.k < 0.03) s.kind = want;
        if (s.kind === 'print') { at(0, 0, 0); pen.fade = i === opened ? 0.72 * smooth(0.2, 0.9, near) : i === mine ? 0 : quiet; pen.box('yellow', p.x - 8.6, p.x + 8.6, 0, 0.06, p.z - 6.2, p.z + 6.2 + (p.to > 0 ? 2.4 : 0), s.k); }
        const soft = still ? 1 : 1 - Math.exp(-dt / (carried === i ? 0.05 : 0.16)), goes = carried === i ? [hand[0] - p.x, hand[1] - p.z, 3.4] : [0, 0, 0];
        s.x += (goes[0] - s.x) * soft; s.z += (goes[1] - s.z) * soft; s.up += (goes[2] - s.up) * soft;
        if (carried === i) { at(0, 0, 0); pen.box('blue', p.x - 7.6, p.x + 7.6, 0, 0.1, p.z - 6, p.z + 6); }
        const before = cutAt && p.z > cutAt.z && Math.abs(p.x - cutAt.x) < 19 ? 1 - smooth(0.1, 0.7, near) : 1;
        at(p.x + s.x, s.up, p.z + s.z, p.to, s.k * before);
        s.o += (((guide && guide.slot === i && guide.ride >= 1) || (mine === i && me.inside) ? 1 : 0) - s.o) * (still ? 1 : 1 - Math.exp(-dt / 0.2));
        const open = Math.max(i === opened ? smooth(0.35, 1, near) : 0, s.o), on = (t / 3.1 + i * 0.37) % 1 < l.busy[s.kind] * (l.missing.length ? 0 : 1);
        pen.fade = i === opened || guide?.slot === i || mine === i ? 0 : quiet;
        if (isCut(s.kind) && open > 0.02 && s.k > 0.03 && (!cutOpen || open > cutOpen.open)) cutOpen = { kind: s.kind, x: p.x + s.x, z: p.z + s.z, open, k: s.k };
        DRAW[s.kind](pen, { open, t, busy: on || (me?.at === i && me.inside) });
        pen.fade = quiet;
        /* what is being worked on stands at its front */
        if (on && open < 0.5 && before > 0.5 && !guide) { at(p.x, 0, p.z, p.to); pen.box('box', -0.8, 0.8, 1.1, 1.1 + tall, 4.6, 6); }
        /* and what waits hangs beside the track, and when that is full stands in the aisle: as many wafers as the law of queues says */
        const many = queue(i) * gone;
        at(0, 0, 0); if (mine === i) pen.fade = 0;
        lies.shelves[i] = null;
        for (let n = 0; n < many; n++) {
          const q = smooth(0, 1, Math.min(1, many - n)), { up, lev, x, y, z } = shelfAt(i, n, tall);
          pen.box('box', x - 0.85, x + 0.85, y, y + tall, z - 0.75, z + 0.75, q);
          { const w = lies.shelves[i], b = [x - 0.9, x + 0.9, y - 0.05, y + tall + 0.05, z - 0.8, z + 0.8]; lies.shelves[i] = w && up ? w.map((v, k) => (k % 2 ? Math.max(v, b[k]) : Math.min(v, b[k]))) : w ?? b; }
          if (up && lev === 0) pen.box('dark', x - 0.1, x + 0.1, HIGH - 1, HIGH, z - 0.1, z + 0.1, q);
        }
      }
      if (cutOpen) inside.show(cutOpen.kind, { ...cutOpen, dt, still, part: looked }); else inside.hide();
      /* the belts between machines that are joined, and the wafers on them, one by one */
      at(0, 0, 0);
      for (const [i, j] of l.links) if (!belts.has(i * PLACES + j)) belts.set(i * PLACES + j, 0);
      for (const [key, k0] of belts) {
        const i = Math.floor(key / PLACES), j = key % PLACES, on = l.links.some(q => q[0] === i && q[1] === j) && carried !== i && carried !== j, k = k0 + ((on ? 1 : 0) - k0) * (still ? 1 : 1 - Math.exp(-dt / 0.25)), a = standAt(i), b = standAt(j), z = a.z + a.to * 6.6;
        if (!on && k < 0.02) { belts.delete(key); continue; }
        belts.set(key, k);
        pen.box('grey', Math.min(a.x, b.x) - 1.6, Math.max(a.x, b.x) + 1.6, 0, 1.1, z - 0.8, z + 0.8, k); pen.box('blue', Math.min(a.x, b.x) - 1.6, Math.max(a.x, b.x) + 1.6, 1.1, 1.35, z - 1.25, z + 1.25, k);
        for (let n = 0; n < 2; n++) { const u = (t * 0.22 + n / 2) % 1, d = Math.sign(b.x - a.x); pen.round('wafer', mix(a.x, b.x, u), z, 1.05 * k * smooth(0, 0.1, u) * (1 - smooth(0.9, 1, u)), 1.35, 1.6); }
      }
      /* the cars on the track: as many as there are boxes to move, most with one, some on their way to fetch one */
      at(0, 0, 0);
      const cars = Math.round(Math.max(4, Math.min(26, 13 * l.wafers * Math.sqrt(BOX / state.together))));
      lies.cars = [];
      for (let n = 0; n < cars; n++) { const [x, z] = onTrack(n / cars + t * 0.012); lies.cars.push([x - 1, x + 1, HIGH - 0.9 - (n % 4 ? tall : 0), HIGH + 0.05, z - 0.85, z + 0.85]); pen.box('grey', x - 0.9, x + 0.9, HIGH - 0.7, HIGH, z - 0.6, z + 0.6, gone); if (n % 4) pen.box('box', x - 0.85, x + 0.85, HIGH - 0.8 - tall, HIGH - 0.8, z - 0.75, z + 0.75, gone); }
      /* the few people there are, to show how large it is */
      for (const [n, [x, z]] of [[-28, -15.8], [-6, -14], [20, -15.6], [-20, 14.4], [9, 15.6], [31, 14.2]].entries()) { const px = x + Math.sin(t * 0.16 + n * 2) * 5; lies.people[n] = [px, z]; pen.round('suit', px, z, 0.46, 0, 1.35); pen.round('suit', px, z, 0.36, 1.35, 1.6); pen.round('face', px, z, 0.24, 1.6, 1.85); }

      Object.assign(lies, { xM, xP, films: state.films });
      house('masks', xM, BACK); house('pack', xP, BACK); house('crystal', -xFar, FRONT); house('hall', xFar, FRONT);
      if (!guide) { quietNow = quiet; chip(state.films, holdsOf(state.films) / holdsOf(FILMS)); }
      /* the followed one: a mask, then wafers in their box, then a package */
      at(0, 0, 0); pen.fade = 0;
      if (me) {
        const s = me.mask ? 1.9 : 1.15, h = me.mask ? 0.5 : me.packed ? 0.9 : Math.max(1.1, tall + 0.3), soft = still ? 1 : 1 - Math.exp(-dt / (guide ? 0.09 : 0.14)), open = me.inside && !guide && isCut(me.kind);
        for (const k of ['x', 'y', 'z']) heldAt[k] = heldAt[k] === undefined || (guide && Math.abs(heldAt[k] - me[k]) > 40) ? me[k] : mix(heldAt[k], me[k], soft);
        const { x, y, z } = heldAt;
        if (opened !== null && near > 0.5 && !(open && me.at === opened)) { /* another machine is looked into */ }
        else if (open && Math.hypot(x - me.x, z - me.z) < 0.5) cassette(x, y, z, Math.round(state.together) - 1);
        else { pen.box('warm', x - s, x + s, y, y + h, z - s, z + s); if (me.rides) pen.box('dark', x - 0.9, x + 0.9, y + h, HIGH, z - 0.5, z + 0.5); }
        /* and a pin over it, so that it is found among all the others */
        if (!guide && trail * (1 - near) > 0.02) { const k = trail * (1 - near), top = mix(y + h, PIN, k); pen.box('warm', x - 0.16, x + 0.16, y + h, top, z - 0.16, z + 0.16); pen.round('warm', x, z, 0.9 * k, top, top + 0.5); }
      }

      last();
      const spots = Object.fromEntries(NAMES.map(k => { const list = state.floor.map((f, i) => (f === k ? standAt(i) : null)).filter(Boolean); if (!list.length) return [k, null]; const row = list.filter(p => p.z === list[0].z); return [k, [row.reduce((a, p) => a + p.x, 0) / row.length, 5.6, row[0].z]]; }));
      return { l, me: me && { ...me, tag: [heldAt.x, PIN + 0.6, heldAt.z] }, broad: 2 * (houseAt(1) + HOUSE[0]) + 8, high: 24, mid: 0, deep: 2 * FAB[1] + 8, tilt: 0.7, turn: 0.17, at: { masks: [xM - 5, 7, BACK - 6], pack: [xP, 9, BACK - 10], crystal: [-xFar, -4, FRONT + HOUSE[1]], hall: [xFar, -4, FRONT + HOUSE[1]], chip: [YARD[0], YARD[1] - 1, YARD[2] + 10] }, spots,
        view: guide?.house ? { x: { crystal: -xFar, hall: xFar, pack: xP, masks: xM }[guide.house], z: { crystal: FRONT, hall: FRONT }[guide.house] ?? BACK, broad: 31, deep: 28, high: 13, mid: 3 } : part(guide) };
    }
  };
}
