/* The machine that polishes, cut open: a wet pad turns, and a head presses a wafer on it, face down, and turns too. Fine grains run over the
   pad, go under the wafer and come out with copper on them; one of them is followed. The head is cut open, and in it is the air that presses.
   Beside it one spot of the wafer, cut through and turned over: the pad comes down on it, grains are dragged along between them, and what stands too high
   goes first. All of it is from engines/tools/polish.js. Kept: how the sizes of pad and wafer go together, how quickly both turn, what becomes of the spot and in what time, both
   clocks said. Given up: how high things are; how many grains there are; how long a grain stays on the pad. Drawn round its own middle, its open side toward +z. */

import { PRESS, TURNS, WIDE, APART, SLIDES, polishAt } from '../../../engines/tools/polish.js';
import { CUT, fillAt, trenchesAt } from '../../../engines/tools/fill.js';
import { PAINT } from '../look.js';
import { createSheet } from './sheet.js';

const mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const chance = n => { const s = Math.sin(n * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); };
const Z = -0.75, FAR = -3.72, NEAR = 1.2, LOW = 0.35, HIGH = 8.3, LEFT = -0.95, RIGHT = 6.45, T = 0.15;
const MID = 2.75, PAD = 2.85, MM = PAD / 375, TOP = 2.75, R = WIDE / 2 * MM, AWAY = APART * MM, HEAD = [MID + AWAY * 0.87, Z + AWAY * 0.49], UP = 2, LEAN = 0.85;   // the pad, 750 mm wide, a guess; its top; the wafer and how far it stands from the middle
const U = 0.0425, PIECE = { x: -3.95, y: 0.62, z: 2.5, deep: 1.7 };   // how large a nanometre of the cut piece is; where it stands
export const SLOWER = 3, SHOWN = 46;   // the clock of the machine and of the piece; and how many nanometres of the piece the pad goes by in a second of the visitor
export const GRAINS = SLIDES * 1e9 / SHOWN;
const MANY = 110, STAYS = 7.5, CHANGE = 8.5, LOOK = 0.28, ROLL = 7, ROLLS = 7;   // grains on the pad; for how long each, in seconds as they are seen; how long the wafer is away, and the next one comes; at which part of that it is looked at, as it is while a hand pulls; the grains on the piece, how large in nanometres, and how many
const TURN = k => TURNS[k] / 60 * Math.PI * 2 / SLOWER;

export function createPolish(stage) {
  const { THREE } = stage, group = new THREE.Group(), tone = (c, more = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0, ...more });
  const M = { shell: tone(PAINT.shell), cut: tone(PAINT.cut, { side: THREE.DoubleSide }), hollow: tone(PAINT.hollow, { roughness: 1 }), grey: tone(PAINT.grey), dark: tone(PAINT.dark), wafer: tone(PAINT.wafer), pad: tone(PAINT.pad), air: tone(PAINT.blue, { emissive: PAINT.blue }), wet: tone('#dfeceb', { roughness: 0.3 }) };
  const add = (geometry, material, x = 0, y = 0, z = 0, to = group, shadow = true) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; to.add(m); return m; };
  const box = (material, x0, x1, y0, y1, z0, z1, to = group) => add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, to);
  const round = (material, x, z, r, y0, y1, to = group, r1 = r) => add(new THREE.CylinderGeometry(r1, r, y1 - y0, 56), material, x, (y0 + y1) / 2, z, to);
  const wall = (x0, x1, y0, y1) => { box(M.shell, x0, x1, y0, y1, FAR, NEAR - 0.03); box(M.cut, x0, x1, y0, y1, NEAR - 0.03, NEAR); };
  box(M.hollow, LEFT, RIGHT, LOW, HIGH, FAR - 0.1, FAR); box(M.shell, LEFT - 0.07, RIGHT + 0.07, LOW - 0.07, HIGH + 0.07, FAR - 0.25, FAR - 0.1);
  wall(LEFT - T / 2, RIGHT + T / 2, LOW - T / 2, LOW + T / 2); wall(LEFT - T / 2, LEFT + T / 2, LOW, HIGH); wall(RIGHT - T / 2, RIGHT + T / 2, LOW, HIGH); wall(LEFT - T / 2, HEAD[0] - 0.3, HIGH - T / 2, HIGH + T / 2); wall(HEAD[0] + 0.3, RIGHT + T / 2, HIGH - T / 2, HIGH + T / 2);

  /* the pad on its table. Both are cut through in front, and turn all the same: what turns is what is drawn on them */
  const CUTS = NEAR - 0.04 - Z, plan = r => { const s = new THREE.Shape(), a = Math.asin(Math.min(1, CUTS / r)), N = 72; for (let n = 0; n <= N; n++) { const w = -a + n / N * (Math.PI + 2 * a), x = Math.cos(w) * r, y = Math.sin(w) * r; n ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); return s; };
  const slab = (material, r, y0, y1) => { const m = add(new THREE.ExtrudeGeometry(plan(r), { depth: y1 - y0, bevelEnabled: false }), material, MID, y0, Z); m.rotation.x = -Math.PI / 2; return m; };
  slab(M.dark, PAD - 0.1, TOP - 0.62, TOP - 0.24); slab(M.pad, PAD, TOP - 0.24, TOP - 0.004); { const half = r => Math.sqrt(r * r - CUTS * CUTS); box(M.cut, MID - half(PAD - 0.1), MID + half(PAD - 0.1), TOP - 0.62, TOP - 0.24, NEAR - 0.045, NEAR - 0.03); box(tone('#b9c6b6'), MID - half(PAD), MID + half(PAD), TOP - 0.24, TOP - 0.006, NEAR - 0.045, NEAR - 0.03); }
  round(M.dark, MID, Z, 0.5, LOW, TOP - 0.62); round(M.grey, MID, Z, 0.95, LOW, LOW + 0.55);
  const SHEET = 1024, sheet = document.createElement('canvas'); sheet.width = sheet.height = SHEET; const map = new THREE.CanvasTexture(sheet); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; map.center.set(0.5, 0.5);
  { const g = sheet.getContext('2d'), c = SHEET / 2; g.fillStyle = '#8fa496'; g.fillRect(0, 0, SHEET, SHEET); g.strokeStyle = 'rgba(70, 92, 80, 0.28)'; g.lineWidth = 3; for (let r = 90; r < c; r += 84) { g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); }
    for (let n = 0; n < 130; n++) { const a = chance(n) * 6.283, r = c * Math.sqrt(chance(n + 300)) * 0.97; g.fillStyle = n % 3 ? 'rgba(62, 84, 72, 0.3)' : 'rgba(226, 238, 230, 0.38)'; g.beginPath(); g.ellipse(c + Math.cos(a) * r, c + Math.sin(a) * r, 5 + 9 * chance(n + 90), 4 + 4 * chance(n + 60), a + 1.57, 0, 7); g.fill(); } map.needsUpdate = true; }
  { const g = new THREE.ShapeGeometry(plan(PAD)), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / PAD / 2 + 0.5, p.getY(i) / PAD / 2 + 0.5); const m = add(g, new THREE.MeshStandardMaterial({ map, roughness: 0.45 }), MID, TOP, Z, group, false); m.rotation.x = -Math.PI / 2; }

  /* the arm that brings the grains, in water */
  const TIP = [MID - 0.62, TOP + 1.05, Z - 0.35], hose = new THREE.CatmullRomCurve3([[LEFT + 0.7, TOP + 1.9, FAR], [LEFT + 0.9, TOP + 1.9, FAR + 1.3], [TIP[0] - 0.55, TOP + 1.75, TIP[2] - 0.1], [TIP[0] - 0.05, TOP + 1.6, TIP[2]], [TIP[0], TOP + 1.05, TIP[2]]].map(p => new THREE.Vector3(...p)));
  add(new THREE.TubeGeometry(hose, 40, 0.11, 12), M.grey); add(new THREE.CylinderGeometry(0.045, 0.06, TIP[1] - TOP, 12), M.wet, TIP[0], (TIP[1] + TOP) / 2, TIP[2]);

  /* the head: its shell is cut open and does not show that it turns; what is in it does */
  const shaft = new THREE.Group(); shaft.position.set(HEAD[0], 0, HEAD[1]); group.add(shaft); add(new THREE.CylinderGeometry(0.19, 0.19, 5.6, 40), M.grey, 0, TOP + 1 + 2.8, 0, shaft);
  const tip = new THREE.Group(); tip.position.y = TOP + 1; shaft.add(tip); add(new THREE.SphereGeometry(0.27, 28, 20), M.dark, 0, 0.05, 0, tip);
  const inner = new THREE.Group(); inner.position.y = -1; tip.add(inner);
  const OPEN = 1.9, ring = (material, r, r1, y0, y1) => { const sh = new THREE.Shape(); const a0 = 0, a1 = Math.PI * 2 - OPEN, N = 60; for (let n = 0; n <= N; n++) { const w = mix(a0, a1, n / N); n ? sh.lineTo(Math.cos(w) * r, Math.sin(w) * r) : sh.moveTo(Math.cos(w) * r, Math.sin(w) * r); } for (let n = N; n >= 0; n--) { const w = mix(a0, a1, n / N); sh.lineTo(Math.cos(w) * r1, Math.sin(w) * r1); } sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }), material); m.castShadow = m.receiveShadow = true; m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.PI / 2 + OPEN / 2 + 0.25; m.position.y = y0 - 1; tip.add(m); return m; };
  ring(M.grey, R + 0.2, R + 0.06, 0.03, 0.62); ring(M.grey, R + 0.2, 0.2, 0.62, 0.8);
  add(new THREE.CylinderGeometry(R, R, 0.05, 64), M.wafer, 0, 0.035, 0, inner); add(new THREE.CylinderGeometry(R - 0.02, R - 0.02, 0.24, 64), M.air, 0, 0.19, 0, inner, false); add(new THREE.CylinderGeometry(R, R, 0.1, 64), M.dark, 0, 0.37, 0, inner);
  for (let n = 0; n < 5; n++) { const a = n / 5 * Math.PI * 2; add(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 16), n ? M.grey : M.shell, Math.cos(a) * R * 0.78, 0.52, Math.sin(a) * R * 0.78, inner); }
  /* its face: what is too much covers the chips, until only their wires are left */
  const FACE = 512, paint = draw => { const c = document.createElement('canvas'); c.width = c.height = FACE; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const chips = paint(g => { const a = 26 / 300 * FACE, b = 33 / 300 * FACE; g.fillStyle = '#c9d6de'; g.fillRect(0, 0, FACE, FACE); for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const x = FACE / 2 + i * a - a / 2, y = FACE / 2 + j * b - b / 2; g.fillStyle = '#d98f58'; for (let n = 0; n < 3; n++) g.fillRect(x + 6 + n * 13, y + 5, 7.5, b - 10); } });
  const done_ = add(new THREE.CircleGeometry(R * 0.985, 64), M.face = new THREE.MeshStandardMaterial({ map: chips, emissiveMap: chips, emissive: '#ffffff', emissiveIntensity: 0.4, roughness: 0.4 }), 0, 0.006, 0, inner, false); done_.rotation.x = Math.PI / 2;
  const coat = add(new THREE.CircleGeometry(R * 0.985, 64), M.coat = new THREE.MeshStandardMaterial({ color: '#e79a5f', emissive: '#e79a5f', emissiveIntensity: 0.45, roughness: 0.5, transparent: true }), 0, 0.003, 0, inner, false); coat.rotation.x = Math.PI / 2;

  /* many small round things of one kind, each with its own colour */
  const m4 = new THREE.Matrix4(), many = (count, more = {}, fine = [10, 8]) => { const q = new THREE.InstancedMesh(new THREE.SphereGeometry(1, ...fine), tone('#ffffff', more), count); q.frustumCulled = false; q.castShadow = false; q.setColorAt(0, new THREE.Color('#ffffff')); group.add(q); return q; };
  const clean = new THREE.Color('#ffffff'), laden = new THREE.Color('#e2782a'), c3 = new THREE.Color(), grains = many(MANY), one = many(1, { emissive: '#8a7a66', emissiveIntensity: 0.5 }, [20, 14]);
  const put = (q, n, x, y, z, r, k = 0) => { q.setMatrixAt(n, m4.makeScale(r, r, r).setPosition(x, y, z)); q.setColorAt(n, c3.copy(clean).lerp(laden, k)); };

  /* one spot of the wafer, cut through. It goes pale with its wafer, and is the next one */
  const { wide, high, sky, deep } = CUT, FOOT = high - sky, left = PIECE.x - wide * U / 2, X = x => left + x * U, Y = h => PIECE.y + (FOOT + h) * U, FRONT = PIECE.z, BACK_ = PIECE.z - PIECE.deep;   // h: nanometres over the glass as it was
  box(M.shell, X(0) - 0.15, X(wide) + 0.15, -0.08, PIECE.y, BACK_ - 0.15, FRONT + 0.15);
  const spot = new THREE.Group(), sheet_ = createSheet(stage, 3600, { roughness: 0.55 }), { quad } = sheet_; group.add(spot); spot.add(sheet_.mesh);
  const paints = { copper: new THREE.Color(PAINT.copper), glass: new THREE.Color('#cfe0ea'), wire: new THREE.Color('#b98263'), hole: new THREE.Color('#23272f') }, Z1 = [0, 0, 1];
  const BARE = 0.3;   // so much copper on the glass, in nm, and no more, counts as none: engines/tools/polish.js counts so too
  let drawn = '', under = null, holes = null, glassy = null, wire = [], runs = [];
  const HX = wide, HY = deep + 2;
  /* the glass as Carve has left it, and the holes that Fill has left, as pictures of how much there is of them in each nanometre, their edges made even; and where at the top a wire ends and glass begins */
  function below(current, volts) {
    if (under === `${current}|${volts}`) return; under = `${current}|${volts}`; const d = fillAt(current, volts), s = d.shots.at(-1), g = trenchesAt(volts), clip = (v, a, b) => Math.max(a, Math.min(b, v));
    const even = raw => Float32Array.from({ length: HX * HY }, (_, k) => { let m = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) m += (2 - Math.abs(u)) * (2 - Math.abs(v)) * raw(clip(k % HX + u, 0, wide - 1), sky + Math.floor(k / HX) - 1 + v); return m / 16; });
    glassy = even((x, y) => g[clip(y, sky, sky + deep - 1) * wide + x]); holes = d.holed ? even((x, y) => (y < sky || y >= sky + deep || g[y * wide + x] >= 0.5 ? 0 : 1 - s[y * wide + x])) : null;
    wire = d.wire; runs = []; for (let x = 0, from = 0; x < wide; x++) if (x === wide - 1 || wire[x + 1] !== wire[x]) { runs.push([from, x + 1, wire[x]]); from = x + 1; }
  }
  /* so much of it from x0 to x1, from a floor up to its top, which is given at every nanometre: its front, its top, and its two ends. mean: the top between two columns */
  function block(x0, x1, floors, tops, c, z = FRONT, joins = () => false, face = c) {
    const between = all => x => (x <= x0 ? (x > 0 && joins(x) ? (all[x - 1] + all[x]) / 2 : all[x0]) : x >= x1 ? (x < wide && joins(x) ? (all[x - 1] + all[x]) / 2 : all[x1 - 1]) : (all[x - 1] + all[x]) / 2), mean = between(tops), floor = typeof floors === 'number' ? () => floors : between(floors), way = x => { const g = (mean(Math.min(x1, x + 1)) - mean(Math.max(x0, x - 1))) / (Math.min(x1, x + 1) - Math.max(x0, x - 1)), l = Math.hypot(g, 1); return [-g / l, 1 / l, 0]; };
    for (let x = x0; x < x1; x++) { const a = mean(x), b = mean(x + 1), f0 = floor(x), f1 = floor(x + 1); if (a - f0 < 0.02 && b - f1 < 0.02) continue; quad([X(x), Y(f0), z], [X(x + 1), Y(f1), z], [X(x + 1), Y(b), z], [X(x), Y(a), z], Z1, Z1, face); quad([X(x), Y(a), z], [X(x + 1), Y(b), z], [X(x + 1), Y(b), BACK_], [X(x), Y(a), BACK_], way(x), way(x + 1), c); }
    for (const [x, w] of [[x0, -1], [x1, 1]]) if (mean(x) - floor(x) > 0.02) quad([X(x), Y(floor(x)), z], [X(x), Y(floor(x)), BACK_], [X(x), Y(mean(x)), BACK_], [X(x), Y(mean(x)), z], [w, 0, 0], [w, 0, 0], c);
  }
  function show(high_, key) {
    if (key === drawn) return; drawn = key; sheet_.begin();
    /* grains leave it a little rough, much finer than a nanometre: that is evened out, each stuff for itself */
    const even = (x, same) => { let m = 0, n = 0; for (let k = -2; k <= 2; k++) { const i = x + k; if (i < 0 || i >= wide || !same(i)) continue; const w = 3 - Math.abs(k); m += w * high_[i]; n += w; } return m / n; }, covered = x => high_[x] > BARE && !wire[x];
    const glass = high_.map((h, x) => (wire[x] ? 0 : covered(x) ? Math.min(0, h) : Math.min(0, even(x, i => !wire[i])))), copper = high_.map((h, x) => even(x, i => wire[i] === wire[x] || (high_[i] > BARE && h > BARE)));
    const joins = x => high_[x - 1] > BARE && high_[x] > BARE;   // copper on both sides of it: one surface
    block(0, wide, -FOOT, Array(wide).fill(-deep), paints.wire);
    for (const [a, b, metal] of runs) {
      if (metal) { block(a, b, -deep, copper, paints.copper, FRONT, joins); continue; }
      block(a, b, -deep, glass, paints.glass, FRONT, undefined, paints.copper); let any = false; for (let x = a; x < b; x++) any ||= covered(x); if (any) block(a, b, glass, copper.map((h, x) => (covered(x) || wire[x] ? h : glass[x])), paints.copper, FRONT + 0.002, joins);
    }
    /* the front of the glass, which is not as wide everywhere; at the two sides and at the top it ends with the piece */
    sheet_.patch(glassy, HX, HY, (i, j) => [X(i === 0 ? 0 : i === HX - 1 ? wide : i + 0.5), Y(j >= HY - 1 ? -deep : Math.min(0.5 - j, wire[i] ? copper[i] : glass[i]))], FRONT + 0.004, paints.glass);
    if (holes) sheet_.patch(holes, HX, HY, (i, j) => [X(i + 0.5), Y(Math.min(0.5 - j, copper[i]))], FRONT + 0.005, paints.hole);
    sheet_.end();
  }
  /* the pad over it, as it gives way just now, with pores that show that it slides; and the grains between the two, which it drags along */
  const THICK = 22, HOVERS = 52, PORES = 9, cloth = createSheet(stage, 2400, { roughness: 0.8 }), pores = many(PORES, {}, [12, 9]), rolls = many(ROLLS, {}, [18, 12]), padTone = new THREE.Color(PAINT.pad), poreTone = new THREE.Color('#5f7468'); group.add(cloth.mesh);

  let done = 1, last = '', held = 0, out = LOOK, lift = 1, lean = 1, flow = 0, clock = 2.2, slid = 0, off = 1;
  return {
    group, onDark: ['slurry', 'head'],
    /* hand: { press, after: what Fill has been set to, and Carve before it } */
    update(dt, { hand, still = false }) {
      const { press } = hand, current = hand.after.current, volts = hand.after.after.volts, d = polishAt(press, current, volts), go = still ? 0 : Math.min(dt, 0.1), strong = Math.log(press / PRESS.least) / Math.log(PRESS.most / PRESS.least), key = `${press}|${current}|${volts}`;
      below(current, volts);
      /* while the hand pulls, the wafer is out, and one sees at once what comes of it; then the next one is polished from the beginning */
      if (key !== last) { held = last ? 1.4 : 0; last = key; done = 1; out = LOOK; }
      if (held > 0) held -= go; else if (out > 0) { out += go / CHANGE; if (out >= 1) out = 0; if (out > 0.6 || !out) done = 0; } else if (done < 1) { done = Math.min(1, done + go / SLOWER / d.seconds); if (done >= 1) out = 1e-6; }
      if (still) { done = 1; out = 0; }
      /* it comes up, tips, and is looked at; it goes pale, and is the next one, with copper all over it; that is set down on the pad */
      const works = done < 1 && !out, soon = still ? 1 : 1 - Math.exp(-go / 0.1);
      lift += (smooth(0, 0.16, out) * (1 - smooth(0.86, 1, out)) - lift) * soon; lean += (smooth(0.1, 0.24, out) * (1 - smooth(0.74, 0.88, out)) - lean) * soon; const pale = smooth(0.5, 0.58, out) * (1 - smooth(0.62, 0.7, out));
      flow += ((lift < 0.04 ? 1 : 0) - flow) * (still ? 1 : 1 - Math.exp(-go / 0.14)); clock += go; slid += go * SHOWN * (1 - off);
      off = still ? 1 : smooth(0, 1, lift); sheet_.pale(pale); M.face.color.setScalar(1 - 0.9 * pale); M.face.emissiveIntensity = 0.4 + 0.6 * pale; M.face.emissiveMap = pale > 0.3 ? null : chips; M.coat.emissiveIntensity = 0.45 + 0.55 * pale; M.coat.emissive.set('#e79a5f').lerp(c3.set('#f4f1ea'), pale);
      /* the turning: both the same way round, seen from above */
      map.rotation = TURN('pad') * clock; inner.rotation.y = TURN('wafer') * clock; shaft.position.y = lift * UP; tip.rotation.x = -LEAN * lean;
      { const on = Math.max(flow, held > 0 ? 1 : 0); M.air.emissiveIntensity = on * (0.05 + 0.55 * strong); M.air.color.set('#c9cedb').lerp(c3.set(PAINT.blue), on * (0.3 + 0.7 * strong)); }
      coat.material.opacity = 1 - smooth(0.25, 0.75, done); coat.visible = coat.material.opacity > 0.01;

      /* grains: each is laid down by the arm, goes round with the pad, a little further out with every turn, and is thrown off at the edge. Under the wafer it takes copper along, if there is any to take */
      for (let n = 0; n < MANY; n++) {
        const turns = clock / STAYS + n * 0.618034, p = turns % 1, born = clock - p * STAYS, first = n === 0, r = mix(Math.hypot(TIP[0] - MID, TIP[2] - Z), PAD + 0.05, p ** 1.25) + (first ? 0 : 0.24 * (chance(n) - 0.5) * smooth(0, 0.2, p)), a0 = Math.atan2(TIP[2] - Z, TIP[0] - MID);
        const a = a0 - TURN('pad') * (clock - born), x = MID + Math.cos(a) * r, z = Z + Math.sin(a) * r;
        /* has it been under the wafer yet? looked up on its way so far, which a wheel's turn at a time is enough for */
        const key_ = Math.floor(turns); if (grains.userData[n]?.key !== key_) (grains.userData[n] = { key: key_, k: 0 });
        const mine = grains.userData[n], inside = Math.hypot(x - HEAD[0], z - HEAD[1]) < R; if (inside && works) mine.k = Math.min(1, mine.k + go * 3); if (still) mine.k = p > 0.35 ? 1 : 0;
        const shown = (z > NEAR - 0.06 ? 0 : 1) * smooth(0, 0.02, p) * (1 - smooth(0.985, 1, p));
        put(grains, n, x, TOP + 0.03, z, first ? 0 : 0.05 * shown, mine.k); if (first) put(one, 0, x, TOP + 0.1, z, 0.12 * shown, mine.k);
      }
      grains.instanceMatrix.needsUpdate = grains.instanceColor.needsUpdate = one.instanceMatrix.needsUpdate = one.instanceColor.needsUpdate = true;

      /* the piece: between two pictures of it */
      const now = done * d.seconds; let k = 0; while (k < d.when.length - 2 && d.when[k + 1] <= now) k++;
      const f = clamp((now - d.when[k]) / Math.max(1e-9, d.when[k + 1] - d.when[k])), a = d.high[k], b = d.high[Math.min(d.high.length - 1, k + 1)], tops = a.map((h, i) => mix(h, b[i], f)), rests = mix(d.pad[k], d.pad[Math.min(d.pad.length - 1, k + 1)], f);
      show(tops, `${key}|${(k + f).toFixed(2)}`);
      const foot = x => Math.max(rests, tops[Math.max(0, Math.min(wide - 1, Math.round(x)))]), soft = x => (foot(x - 4) + foot(x - 2) + 2 * foot(x) + foot(x + 2) + foot(x + 4)) / 6, highest = Math.max(...tops), lets = smooth(0, 1, off), roof = mix(highest + ROLL, HOVERS, lets) + THICK, low = x => mix(soft(x) + ROLL, HOVERS, lets);   // off the wafer it is flat again
      { const way = x => { const g = (low(x + 1) - low(x - 1)) / 2, l = Math.hypot(g, 1); return [g / l, -1 / l, 0]; }, up = [0, 1, 0], far = BACK_, q = cloth.quad; cloth.begin();
        for (let x = 0; x < wide; x++) { const a = low(x), b = low(x + 1); q([X(x), Y(a), FRONT], [X(x + 1), Y(b), FRONT], [X(x + 1), Y(roof), FRONT], [X(x), Y(roof), FRONT], Z1, Z1, padTone); q([X(x), Y(a), FRONT], [X(x + 1), Y(b), FRONT], [X(x + 1), Y(b), far], [X(x), Y(a), far], way(x), way(x + 1), padTone); }
        q([X(0), Y(roof), FRONT], [X(wide), Y(roof), FRONT], [X(wide), Y(roof), far], [X(0), Y(roof), far], up, up, padTone); for (const [x, w] of [[0, -1], [wide, 1]]) q([X(x), Y(low(x)), FRONT], [X(x), Y(low(x)), far], [X(x), Y(roof), far], [X(x), Y(roof), FRONT], [w, 0, 0], [w, 0, 0], padTone); cloth.end(); }
      for (let n = 0; n < PORES; n++) { const x = (n * wide / PORES + slid) % wide, r = 1.6 + 1.5 * chance(n); m4.makeScale(r * 1.5 * U, r * U, 0.02).setPosition(X(Math.max(r * 1.5, Math.min(wide - r * 1.5, x))), Y(roof - 4 - 10 * chance(n + 20)), PIECE.z + 0.003); const edge = Math.min(x, wide - x) < r * 1.5; if (edge) m4.makeScale(0, 0, 0); pores.setMatrixAt(n, m4); pores.setColorAt(n, poreTone); }
      pores.instanceMatrix.needsUpdate = pores.instanceColor.needsUpdate = true;
      for (let n = 0; n < ROLLS; n++) {
        const x = ((n + 0.5 * (chance(n + 7) - 0.5)) * wide / ROLLS + slid / 2 + wide) % wide, r = ROLL / 2 * (0.82 + 0.3 * chance(n + 31)), mine = rolls.userData[n] ??= { x: 0, k: 0 }; if (x < mine.x) mine.k = 0; mine.x = x;
        const i = Math.floor(x), over = tops[i] > 0 || wire[i]; if (works && over && tops[i] >= rests) mine.k = Math.min(1, mine.k + go * 0.9);
        let lies = -99; for (let j = Math.max(0, Math.ceil(x - r)); j < Math.min(wide, x + r); j++) lies = Math.max(lies, tops[j] + Math.sqrt(Math.max(0, r * r - (j + 0.5 - x) ** 2)));   // it lies on what is under it
        put(rolls, n, X(x), Y(mix(lies, HOVERS - r, lets)), PIECE.z + r * U * 0.9, r * U * smooth(0, r * 0.9, Math.min(x, wide - x)), mine.k);   // they stay with the pad
      }
      rolls.instanceMatrix.needsUpdate = rolls.instanceColor.needsUpdate = true;
      return { slower: SLOWER, grains: GRAINS, steady: true };
    },
    parts: () => ({
      air: [[HEAD[0] - 0.3, HEAD[0] + R * 0.8, TOP + 0.08 + shaft.position.y, TOP + 0.45 + shaft.position.y, HEAD[1] + R * 0.5, HEAD[1] + R + 0.1]], head: [[HEAD[0] - R - 0.22, HEAD[0] + R + 0.22, TOP + 0.02 + shaft.position.y, TOP + 1.3 + shaft.position.y, HEAD[1] - R - 0.2, HEAD[1] + R + 0.2]],
      slurry: [[LEFT + 0.5, TIP[0] + 0.3, TOP + 0.05, TOP + 2.1, FAR, TIP[2] + 0.3]], pad: [[MID - PAD, MID + PAD, TOP - 0.65, TOP + 0.03, Z - PAD, NEAR]],
      flat: [[left - 0.1, X(wide) + 0.1, PIECE.y - 0.1, Y(48), PIECE.z - PIECE.deep - 0.1, PIECE.z + 0.1]]
    }),
    names: () => [['slurry', 0.55, TOP + 1.05, Z], ...(shaft.position.y < 0.1 ? [['head', HEAD[0] + 1.2, TOP + 1.75, Z]] : []), ['pad', MID - 1.2, TOP - 0.95, NEAR], ['flat', PIECE.x, 0.02, PIECE.z + 0.9]],
    looks: {
      all: { x: 0.35, y: 3.75, z: 0.4, wide: 15.2, high: 9.6, tilt: 0.3, turn: 0.24 },
      pad: { x: MID, y: 2.9, z: Z, wide: 7.6, high: 5.2, tilt: 0.62, turn: 0.16 }, slurry: { x: MID - 0.7, y: 3.4, z: Z, wide: 6, high: 4.4, tilt: 0.44, turn: 0.2 }, head: { x: HEAD[0], y: 3.6, z: HEAD[1], wide: 5, high: 3.8, tilt: 0.3, turn: 0.12 }, air: { x: HEAD[0], y: 3.1, z: HEAD[1], wide: 3.8, high: 2.9, tilt: 0.24, turn: 0.08 },
      flat: { x: PIECE.x + 0.45, y: 3.05, z: PIECE.z, wide: 6.9, high: 6, tilt: 0.12, turn: 0.12 }
    }
  };
}
