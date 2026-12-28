/* From the Idea of the Block to its plate, and back (places/fold/index.js). One thing after another: the waiting room sinks and is the
   sheet everything lies on; the lanes grow thin, turn to copper and run on over it until they lie under the adders; what is a
   row of adders closes up into the steps of one, and the two lanes and two steps the plate has more come out of the outer ones; the
   lanes' far ends are drawn in, and where they lay the memory comes up behind them; at last the adder is cut into its parts, and
   the way back is laid. What is blue stays blue until it is cut.
   It begins with what the Idea draws just now, box by box (POSE), whatever a hand has set there, and it ends with what the plate draws just
   now, in its colours and with its numbers, however many adders it has. It lies where the Idea lies and is as large, so that only the view has to tilt. */

import { block as plate } from '../plates/block.js';
import { TONES, createBalls, mix, smooth } from '../stack/parts.js';
import { LINE } from '../queue/index.js';
import { POSE } from './state.js';

const SIX = 6, STEPS = 8, Y = 0.7, LEFT = -44, RIGHT = 46, RIM = 1.13, MANY = 240;   // Y: how high the plate's ground is, on which the Idea lies
const WORK = [0.9, 3.2];                                     // where the Idea's adders lie (places/queue/index.js)
const rowOf = z => Math.round((z + 14.5) / 3.5), from = k => Math.max(0, Math.min(SIX - 1, k - 1));   // the plate's eight rows, and which of the six each comes from
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

export function createBlock(stage, kit, { boxesOf, base }) {
  const { THREE } = stage, g = new THREE.Group(), flat = boxesOf(plate, stage), list = flat.all, look = {}, c = new THREE.Color(), d = new THREE.Color(), m4 = new THREE.Matrix4();
  const toneOf = k => (look[k] ??= new THREE.Color(TONES[k]));
  const mesh = kit.mesh(g, list.length + 12, kit.materials.oxide), inks = kit.copy('oxide'), hull = kit.mesh(g, 13, inks, false);
  inks.side = THREE.BackSide;
  for (let i = 0; i < list.length + 12; i++) mesh.setColorAt(i, toneOf('board'));
  for (let i = 0; i < 13; i++) hull.setColorAt(i, toneOf('board'));
  const balls = createBalls(stage, g, MANY + 24, 'wait', 0), rims = createBalls(stage, g, MANY + 24, 'wait', 0);
  balls.mesh.material.color.set('#fff'); balls.mesh.material.emissive.copy(toneOf('moves')); balls.mesh.setColorAt(0, toneOf('moves'));
  rims.mesh.material = null;
  g.add(base);

  /* the plate as it lies there now (real, its group on the stack, else as it is made): its boxes by what they are, and their colours */
  let ends = 0, face = 0, tints = null;
  const there = q => q.box[2] === 0 || q.box[3] > 0.5;
  function read(real) {
    const own = real?.children.find(q => q.geometry?.attributes?.iHalf);
    if (own) { const { iHalf: { array: h }, iAt: { array: a } } = own.geometry.attributes; for (let i = 0; i < list.length; i++) list[i].box = [0, 1, 2].flatMap(k => [a[i * 3 + k] - h[i * 3 + k], a[i * 3 + k] + h[i * 3 + k]]); }
    tints = own ?? null;
    ends = list.find(q => q.tone === 'spacer').box[1]; face = Infinity;
    for (const q of list) { q.is = !there(q) ? null : q.tone === 'copper' ? (q.box[4] > 14 ? 'back' : 'lane') : q.tone; if (q.is === 'wait') face = Math.min(face, q.box[0]); }
    return real?.children.find(q => q.isInstancedMesh && q !== own);
  }

  /* m: 0 the Idea, 1 the plate, at an even pace; eye: how the Idea is looked at; span: how wide the plate's view is, in its own measure. Null while the Idea has not been drawn */
  function draw(m, eye, span, real) {
    const idea = POSE.blocks;
    if (!idea?.box(0) || !eye) return null;
    const digits = read(real);
    const I = idea.group, W = eye.span / span, s = I.scale.x / W, deep = I.scale.z / I.scale.x, dz = mix(deep, 1, m), part = (a, b) => smooth(a, b, m);
    g.position.set(eye.center[0], I.position.y - Y * W, eye.center[2]);
    g.scale.set(W, W, W * dz);   // an edge that is round is as round as there
    const X = x => (I.position.x - eye.center[0]) / W + x * s, H = y => Y + y * s, Z = z => (I.position.z - eye.center[2]) / W + z * s * deep;
    const at = i => { const b = idea.box(i); return [X(b[0]), X(b[1]), H(b[2]), H(b[3]), Z(b[4]), Z(b[5])]; };
    const put = (to, i, b) => kit.set(to, i, b && b[1] - b[0] > 0.01 && b[3] - b[2] > 0.004 ? [b[0], b[1], b[2], b[3], b[4] / dz, b[5] / dz] : null), was = i => (idea.mesh.getColorAt(i, c), c);

    /* the room sinks, and then goes on in all directions, lower than all that lies on it */
    const roomTone = was(12).clone(), sink = part(0, 0.14), room = at(12), wide = part(0.12, 0.44), gather = part(0.26, 0.56), [ink, sheet] = [[0, 0], [wide, gather]].map(([t, u]) => list[0].box.map((v, k) => mix(room[k], v, [t, sink, u][k >> 1])));
    base.visible = m > 0.02;
    base.position.set((sheet[0] + sheet[1]) / 2, 0, (sheet[4] + sheet[5]) / 2 / dz);
    base.scale.set((sheet[1] - sheet[0]) / 96 * mix(0.85, 1, wide), 1, (sheet[5] - sheet[4]) / 41 * mix(0.7, 1, wide) / dz);   // under it at first, and then as much larger as it is there

    /* a lane and a step of the adder, on their way from the Idea's to the plate's */
    const thin = part(0.18, 0.44), on = part(0.24, 0.54), drawn = part(0.48, 0.74);
    const rows = Array.from({ length: STEPS }, (_, k) => {
      const lane = at(from(k)), adder = at(SIX + from(k)), z = -14.5 + k * 3.5, out = k !== from(k) + 1, high = mix(adder[3], Y + 3, gather), mid = mix((lane[4] + lane[5]) / 2, z + 1.3, gather), half = mix((lane[5] - lane[4]) / 2, 0.25, thin);   // a lane stays before its adder
      return { k, lane, whole: [mix(adder[0], face, gather), mix(adder[1], RIGHT, gather), Y, high - (out ? 0.03 : 0), mix(adder[4], z, gather), mix(adder[5], z + 2.6, gather)],
        now: [mix(mix(lane[0], LEFT, thin), ends, drawn), mix(lane[1], RIGHT, on), Y, mix(lane[3], Y + 0.2, thin) - (out ? 0.02 * (1 - thin) : 0), mid - half, mid + half], tone: was(SIX + from(k)).clone(), paper: was(from(k)).clone() };
    });
    const cut = part(0.6, 0.82), rise = part(0.68, 0.92), live = part(0.78, 1), tail = mix(-60, ends, drawn) + 9 * part(0.62, 0.84);

    /* what is not at work turns to the plate's own grey; and only when all of it stands does the plate's work show on it */
    for (const r of rows) r.tone.lerp(toneOf('wait'), part(0.26, 0.54) * smooth(0.5, 0.05, r.tone.b - r.tone.r));
    const end = (i, tone) => (tints && live ? (tints.getColorAt(i, c), c.lerp(toneOf(tone), 1 - live)) : toneOf(tone));
    list.forEach((q, i) => {
      let b = null, t = 1;
      const box = q.box, r = rows[rowOf(box[4])];
      if (q.is === 'board') { b = sheet; d.copy(roomTone).lerp(toneOf('board'), wide); }
      else if (q.is === 'lane') { b = r.now; d.copy(r.paper).lerp(toneOf('copper'), part(0.18, 0.44)); }
      else if (q.is === 'wait') { b = lerp(r.whole, box, cut); b[2] = Y; b[3] = mix(r.whole[3], box[3], rise); d.copy(r.tone).lerp(end(i, 'wait'), live); }
      else if (q.is === 'back') { b = [mix(box[1], box[0], part(0.76, 1)), ...box.slice(1)]; d.copy(toneOf('copper')); }
      else if (q.is) {
        /* it comes up where the lanes have just been drawn away */
        const up = q.is === 'spacer' ? part(0.72, 0.9) : smooth(0, 9, tail - box[1]);
        t = smooth(0, 0.5, up); b = up > 0 ? [box[0], box[1], box[2] - 0.2 * (1 - up), mix(box[2] - 0.1, box[3], up), ...box.slice(4)] : null; d.copy(toneOf('board')).lerp(end(i, q.tone), t);
      }
      put(mesh, i, b); mesh.setColorAt(i, d);
    });
    /* its seats go into it as it sinks */
    for (let k = 0; k < 12; k++) { const b = at(13 + k); put(mesh, list.length + k, sink < 1 ? [b[0], b[1], mix(b[2], 0, sink), ink[3] + (b[3] - room[3]) * (1 - sink), b[4], b[5]] : null); d.copy(was(13 + k)).lerp(roomTone, part(0, 0.12)); mesh.setColorAt(list.length + k, d); }
    kit.sent(mesh); mesh.instanceColor.needsUpdate = true;

    /* the line of ink round each thing pales, and is gone before the thing is another */
    const l = LINE * s * (1 - part(0.22, 0.3));
    for (let i = 0; i < 13; i++) {
      const b = i === 12 ? ink : i < SIX ? rows[i + 1].now : rows[i - SIX + 1].whole;
      const pale = i === 12 ? part(0, 0.13) : part(0.06, 0.26);
      put(hull, i, l > 0.01 && pale < 1 ? b.map((v, k) => v + (k % 2 ? l : -l)) : null);
      idea.hull.getColorAt(i, c); hull.setColorAt(i, c.lerp(i === 12 ? roomTone : i < SIX ? rows[i + 1].paper : rows[i - SIX + 1].tone, pale));
    }
    kit.sent(hull); hull.instanceColor.needsUpdate = true; hull.visible = l > 0.01;

    /* the numbers go on along their lanes, one behind the other, and grow as small as they are on the plate; what has been added is gone before the adder needs the room */
    const small = part(0.18, 0.44), gone = 1 - part(0.52, 0.72), count = idea.balls.count, faces = rows[1].whole;
    rims.mesh.material = idea.rims.material;
    for (let i = 0; i < count; i++) {
      idea.balls.getMatrixAt(i, m4);
      const e = m4.elements, x = e[12], k = Math.max(0, Math.min(SIX - 1, Math.round(e[14] / deep / 1.2 + 2.5))), row = rows[k + 1], mid = Z((k - 2.5) * 1.2);
      idea.balls.getColorAt(i, c); balls.mesh.setColorAt(i, c);
      const zz = (I.position.z - eye.center[2]) / W + e[14] * s, z = (row.now[4] + row.now[5]) / 2 + (zz - mid) * (1 - small);
      let r = e[0] * s, px = X(x);
      if (x > WORK[1] - 0.3) { r *= 1 - part(0, 0.14); px = Math.max(px, faces[1] + r); }
      else { const u = (px - row.lane[0]) / (X(WORK[0]) - row.lane[0]); r = mix(r, Math.min(r, 0.52), small) * gone; px = mix(px + (row.now[0] - row.lane[0]) * (1 - Math.min(1, u)), mix(row.now[0], faces[0], Math.max(0, u)), small); }   // none overtakes another
      const y = H(e[13]), low = mix(y, Math.min(y, Y + 0.2 + r), small);
      balls.put(i, px, low, z, r); rims.put(i, px, low, z, r * mix(RIM, 1, part(0.06, 0.26)));
    }
    /* and in the end those that are on their way on the plate */
    const come = part(0.86, 1); let n = count;
    for (let i = 0; come && digits && i < digits.count; i++) { digits.getMatrixAt(i, m4); const e = m4.elements; if (e[0] > 0.01) { balls.mesh.setColorAt(n, toneOf('moves')); rims.put(n, 0, 0, 0, 0); balls.put(n++, e[12], e[13], e[14], e[0] * come); } }
    balls.mesh.material.emissiveIntensity = 0.25 * come;
    for (const b of [balls, rims]) { b.mesh.count = n; b.mesh.scale.z = 1 / dz; b.mesh.visible = n > 0; b.send(); }
    if (n) balls.mesh.instanceColor.needsUpdate = true;
    return { W, at: g.position, edge: mix(3, 0.22, part(0, 0.7)), white: () => { for (const k of [inks.color, inks.userData.side]) k.set('#fff'); } };
  }
  return { g, draw };
}
