/* From the Idea of the Block, the Gate or the Switch to its plate on the stack, and back: one picture that becomes the other. The Block's
   is told in block.js. At the other two the paper sinks until it is the plate, what stands on the plate rises out of it, and what is blue in the one is what is
   blue in the other. One thing after another: first the hills go down and with them what lies on them, and only when
   the paper is flat does the rest of the plate come up out of it, so nothing passes through a hill: at the Gate an input's two feet are the two halves of its strip and its beam is the wire that ends
   there; at the Switch the block that presses the hill down is the gate. Meanwhile the view goes to where the plate is
   looked at from, so that when the stack is laid over it (kit/app.js) every edge is where it was.
   The plate is taken from the stack as it is, box by box: change it there and it is changed here.
   It is a way and no address: it holds nothing, names nothing, and is only there between the two. */

import { lies } from '../plates/gate.js';
import { gate as gatePlate, switch_ as switchPlate } from '../stack/lower.js';
import { viewOf, THICK } from '../stack/index.js';
import { TONES, WIDE, X, Z, mix, smooth } from '../stack/parts.js';
import { profileAt } from '../gate/index.js';
import { LAYERS } from '../../lab/atlas.js';
import { V_TOP } from '../../engines/clock.js';
import { createMarks } from '../../kit/marks.js';
import { PAPER, stackStyle } from '../../kit/styles.js';
import { POSE } from './state.js';
import { createBlock } from './block.js';

const LONG = 80, HALF = WIDE / 2 - 1, FAR = 21;                    // half as long as the paper is, and as the plate's ground is, long and deep
const XS = Array.from({ length: 129 }, (_, i) => -LONG + i * 1.25);
const BLOCK = 9, STEM = 5, HILLS = [-38, -13, 27], LANES = [-7, -21], RISE = [15, 25];   // the feet of the beams, and where the Idea has them (places/gate/index.js)
export const GONE = 0.5;                                           // how far inside it still is when the one has become the other
/* how far the Idea has become its plate, 0 to 1, for how far inside the view is */
export const turned = into => smooth(1, GONE, into);
/* where an Idea turns into its plate, and how far inside it still is when it has: 0 anywhere else. The Block has more to do on the way, and only
   today's has this Idea. kit/app.js lays the stack over it from there on */
const FOLDS = [['gate', 2.5, GONE], ['switch', 2.5, GONE], ['blocks', 2.97, 0.4]].map(([id, from, gone]) => ({ id, from, gone, zoom: LAYERS.find(l => l.id === id).zoom }));
const foldAt = (zoom, level, made) => FOLDS.find(f => Math.abs(f.zoom - zoom) < 0.004 && level > f.from && !(made && f.id === 'blocks'));
export const goneAt = (zoom, level, made = 0) => foldAt(zoom, level, made)?.gone ?? 0;
/* and of that, how flat the hills are */
const flat = m => smooth(0, 0.55, m);
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
/* a box that lies on a hill comes down with it */
const lands = (a, b, m) => a.map((v, i) => mix(v, b[i], i >> 1 === 1 ? flat(m) : m));

/* a plate as a list of its boxes, [tone, box], as it lies there while nothing in it is on; what lies hidden in its ground is left out, and all: with that too */
export function boxesOf(plate, stage, group = new stage.THREE.Group()) {
  const list = [], tell = () => {};
  const made = plate(stage, group, { add: (tone, ...box) => list.push({ tone, box }) - 1, box: i => list[i].box, done: tell, set: (i, box) => { list[i].box = box; }, tint: tell, send: tell });
  return { list: list.filter(q => q.box[2] === 0 || q.box[3] > 0.5), all: list, group, made };
}
/* a look between two looks */
export function between(a, b, t) {
  const at = (p, q) => (typeof p === 'number' ? mix(p, q, t) : Array.isArray(p) ? lerp(p, q, t) : Object.fromEntries(Object.keys(p).map(k => [k, at(p[k], q[k] ?? p[k])])));
  return at(a, b);
}

export function createFold(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), marks = createMarks({ ...stage, scene: group }), paper = stackStyle();
  scene.add(group);
  group.visible = false;
  const tone = new THREE.Color(), pale = new THREE.Color(PAPER), tones = {}, toneOf = k => (tones[k] ??= new THREE.Color(TONES[k]));
  const m4 = new THREE.Matrix4();

  /* the sheet the plate lies on (places/stack/index.js) */
  const shape = new THREE.Shape(), rx = X + 3.4, rz = Z + 3.4, r = 3;
  shape.moveTo(-rx + r, -rz); shape.lineTo(rx - r, -rz); shape.quadraticCurveTo(rx, -rz, rx, -rz + r); shape.lineTo(rx, rz - r); shape.quadraticCurveTo(rx, rz, rx - r, rz); shape.lineTo(-rx + r, rz); shape.quadraticCurveTo(-rx, rz, -rx, rz - r); shape.lineTo(-rx, -rz + r); shape.quadraticCurveTo(-rx, -rz, -rx + r, -rz);
  const under = new THREE.ExtrudeGeometry(shape, { depth: THICK - 0.7, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelOffset: -0.35, bevelSegments: 3, curveSegments: 8 });
  under.rotateX(-Math.PI / 2); under.translate(0, 0.35 - THICK, 0);

  const sheet = () => { const base = new THREE.Mesh(under, new THREE.MeshStandardMaterial({ color: '#fbf9f4', roughness: 0.95, metalness: 0 })); base.castShadow = base.receiveShadow = true; return base; };

  /* one of them. lanes: the paper, [front, depth] each at Idea; pieces: the boxes of its plate, each with how it comes there */
  function scenery({ plate, layer, lanes, bottom, cut }) {
    const g = new THREE.Group(), from = boxesOf(plate, stage), list = cut(from.list);
    group.add(g);
    const base = sheet();
    g.add(base);
    const mesh = kit.mesh(g, list.length, kit.materials.oxide), back = lanes.at(-1)[1] - lanes.at(-1)[0];   // back: how deep all the paper is
    list.forEach((_, i) => mesh.setColorAt(i, pale));
    const papers = lanes.map(([front, depth]) => { const h = new THREE.Group(); g.add(h); return { h, front, depth, ...marks.profile(h, XS, depth, 0) }; });
    const dots = marks.electrons(g, 64);
    const zIdea = z => (z - FAR) / (2 * FAR) * back;    // where on the paper a place of the plate comes from
    return {
      g, list, view: viewOf(layer),
      /* m: 0 the Idea, 1 the plate; y(lane, x): how high the paper lies at Idea; to(x): and at the end; put: where a box
         that does not simply grow out of the paper comes from, or null; ground: whether it lies in the paper from the first */
      set(m, { y, to, put, ground }) {
        const sx = mix(1, HALF / LONG, m), down = flat(m), low = mix(bottom, 0, down), top = (i, x) => mix(y(i, x), to(x), down), clear = 1 - smooth(0.3, 0.6, m);
        papers.forEach((p, i) => {
          const f = mix(p.front, FAR + p.front / back * 2 * FAR, m);
          p.h.position.z = f;
          p.h.scale.set(sx, 1, mix(1, 2 * FAR / back, m));
          p.set(x => top(i, x) + 0.12, low, clear);
        });
        const out = smooth(0.4, 1, m);
        base.scale.set(mix(0.9, 1, out), 1, mix(back / 2 / rz * 0.8, 1, out));
        base.position.set(0, low + 3.5 * (1 - down), mix(-back / 2, 0, m));
        list.forEach((q, i) => {
          const [x0, x1, y0, y1, z0, z1] = q.box, mid = (x0 + x1) / 2, on = [x0, mid, x1].map(x => x * LONG / HALF), zs = [z0, z1].map(z => mix(zIdea(z), z, m)), xs = [x0, x1].map(x => x * sx * LONG / HALF);
          let b, colour = 1;
          if (q.comes) { const c = put(q.comes, m); b = c && lands(c, q.box, m); }
          else if (y1 < 1) b = [xs[0] * mix(0.9, 1, m), xs[1] * mix(0.9, 1, m), low, Math.min(top(0, -LONG), top(0, LONG), top(papers.length - 1, LONG)) - 0.05 * (1 - m), zs[0] + 0.5 * (1 - m), zs[1] - 0.5 * (1 - m)];   // the ground: it lies in the paper until the paper is as flat as it is
          else {
            /* the rest rises out of the paper, from the left to the right */
            const wait = 0.14 * (mid + X) / WIDE, up = smooth(0.42 + wait, 0.86 + wait, m);
            if (ground?.(q)) { const t = Math.min(...on.map(x => top(0, x))) - 0.1; b = [...xs, mix(low, y0, m), mix(t, y1, smooth(0.5, 1, m)), ...zs]; }
            else if (up > 0.01) { const lane = zs[0] + zs[1] > -back ? 0 : papers.length - 1, s = Math.min(...on.map(x => top(lane, x))), g0 = Math.min(...on.map(to)); b = [...xs, s + (y0 - g0) * up, s + (y1 - g0) * up, ...zs]; colour = smooth(0, 0.6, up); }
          }
          kit.set(mesh, i, b && b[1] > b[0] && b[3] > b[2] + 0.01 ? b : null);
          mesh.setColorAt(i, tone.copy(toneOf(q.tone)).lerp(toneOf(q.on ?? q.tone), 0.6 * (q.on ? 1 : 0)).lerp(pale, 1 - colour));
        });
        kit.sent(mesh);
        mesh.instanceColor.needsUpdate = true;
        return top;
      },
      /* its electrons go on from where the Idea has them: to the plate's own, land(i) → [x, y, z, r], or down into it */
      electrons(m, pose, top, land, camera, glow) {
        const from = pose?.group.children.find(c => c.isInstancedMesh && c.geometry.type === 'SphereGeometry'), sx = mix(1, HALF / LONG, m);
        dots.show(!!from);
        if (!from) return;
        dots.facing(camera);
        for (let i = 0; i < 64; i++) {
          if (i >= from.count) { dots.put(i, 0, 0, 0, 0); continue; }
          from.getMatrixAt(i, m4);
          const e = m4.elements, x = e[12], y = e[13], z = e[14], r = e[0], to = land?.(i), k = smooth(0, 0.9, m);
          if (to) { dots.put(i, mix(x, to[0], k), mix(y, to[1], k) + 5 * Math.sin(Math.PI * k), mix(z, to[2], k), mix(r, to[3], k)); continue; }
          const lane = z > -back / lanes.length ? 0 : lanes.length - 1;
          dots.put(i, x * sx, y - pose.y(lane, x) + top(lane, x), mix(z, FAR + z / back * 2 * FAR, m), r * (1 - smooth(0.25, 0.7, m)));
        }
        dots.done(1 - smooth(0.5, 1, m), glow * (1 - m));
      }
    };
  }

  /* the Gate. Each strip is two halves, one over each row, and each half is one foot */
  const layerOf = id => LAYERS.findIndex(l => l.id === id), isWire = q => q.box[2] > 6 && q.tone === 'wait' && Math.abs(q.box[0] + 41) < 0.1;
  const G = scenery({
    plate: gatePlate, layer: layerOf('gate'), lanes: [[0, 14], [-14, 14]], bottom: 6,
    cut: l => {
      let strip = 0, wire = 0;
      return l.flatMap(q => {
        if (q.tone === 'work') { const [a, b, c, d, e, f] = q.box, i = strip++, half = (e + f) / 2; return [{ tone: 'wait', on: 'work', box: [a, b, c, d, e, half], comes: ['foot', i, 0] }, { tone: 'wait', on: 'work', box: [a, b, c, d, half, f], comes: ['foot', i, 1] }]; }
        return [isWire(q) ? { ...q, comes: ['bar', wire++] } : q];
      });
    }
  });
  /* and as wide as its switches are made (lab/sliders.js) */
  G.list.forEach(q => { q.home = q.box; });
  let broad = null;
  const made = to => { if (to !== broad) { broad = to; G.list.forEach(q => { q.box = lies(q.home, to); }); } };
  /* the blue blocks of the Idea lie over the boxes of the plate that they are, until the plate's own colour is reached */
  const over = () => { const b = marks.block(G.g); b.visible = true; return b; }, feet = [0, 1].map(() => [over(), over()]), bars = [over(), over()], stems = marks.strokes(G.g, 4), grey = new THREE.Color(TONES.wait), blue = bars[0].material.color.clone(), blues = [blue, blue.clone().lerp(new THREE.Color('#ffffff'), 0.45)];   // the one behind begins paler, as the Idea has it
  const place = (m, b) => { m.position.set((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2); m.scale.set(b[1] - b[0] + 0.06, b[3] - b[2] + 0.06, b[5] - b[4] + 0.06); };
  function gate(m, camera, glow) {
    const given = POSE.gate?.hills?.(), known = given?.[0]?.h1 !== undefined ? given : [0, 1].map(i => ({ supply: V_TOP, level: 0.5, middle: 0.5, h1: 0, h2: 0, h3: i })), y = (i, x) => profileAt(x, known[i]), at = (i, k) => [HILLS[k ? 2 : i], y(i, HILLS[k ? 2 : i])];
    const foot = (i, k) => { const [x, h] = at(i, k); return [x - BLOCK / 2, x + BLOCK / 2, h + 0.4, h + STEM + 0.4, LANES[i] - BLOCK / 2, LANES[i] + BLOCK / 2]; };
    const top = G.set(m, { y, to: () => 0.8, put: ([what, i, k]) => (what === 'foot' ? foot(i, k) : null) });
    const veil = 1 - smooth(0.6, 0.95, m), wires = G.list.filter(q => q.comes?.[0] === 'bar');
    feet.forEach((pair, i) => pair.forEach((b, k) => { const end = G.list.find(q => q.comes?.[0] === 'foot' && q.comes[1] === i && q.comes[2] === k).box; place(b, lands(foot(i, k), end, m)); b.material.color.copy(blues[i]).lerp(blue, m); b.material.opacity = veil; b.visible = veil > 0.01; }));
    bars.forEach((b, i) => {
      const [p, q] = [at(i, 0), at(i, 1)], up = STEM + RISE[i], lean = Math.atan2(q[1] - p[1], q[0] - p[0]), end = wires[i].box, mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + up, LANES[i]], long = Math.hypot(q[0] - p[0], q[1] - p[1]) + 6;
      b.position.set(mix(mid[0], (end[0] + end[1]) / 2, m), mix(mid[1], (end[2] + end[3]) / 2, flat(m)), mix(mid[2], (end[4] + end[5]) / 2, m));
      b.rotation.z = lean * (1 - flat(m));
      b.scale.set(mix(long, end[1] - end[0], m), mix(2.2, end[3] - end[2], m), mix(5, end[5] - end[4], m));
      b.material.color.copy(blues[i]).lerp(grey, smooth(0.3, 0.95, m));
      [p, q].forEach(([x, h], k) => { const f = lands(foot(i, k), G.list.find(l => l.comes?.[0] === 'foot' && l.comes[1] === i && l.comes[2] === k).box, m), xm = (f[0] + f[1]) / 2, zm = (f[4] + f[5]) / 2, yb = b.position.y + (xm - b.position.x) * Math.tan(b.rotation.z); stems.put(i * 2 + k, [xm - 0.45, xm + 0.45, f[3], Math.max(f[3] + 0.01, yb), zm - 0.45, zm + 0.45]); });
    });
    stems.done(1 - smooth(0.1, 0.45, m));
    G.electrons(m, POSE.gate && { ...POSE.gate, y }, top, null, camera, glow);
  }

  /* the Switch. The paper's two floors are the two ends of the switch, and the block is its gate */
  const S = scenery({ plate: switchPlate, layer: layerOf('switch'), lanes: [[0, 20]], bottom: 6, cut: l => { let first = true; return l.map(q => (q.tone === 'work' ? { ...q, tone: 'wait', on: 'work', ...(first ? (first = false, { comes: ['block'] }) : {}) } : q)); } });
  const block = marks.block(S.g), press = S.list.find(q => q.comes), ends = S.list.filter(q => q.tone === 'doped'), H = ends[0].box[3];
  /* the electrons that wait on the plate, as it has them */
  const wait = (() => { const { group: g, made } = boxesOf(switchPlate, stage); made.update(0, { still: true }); const balls = g.children.find(c => c.isInstancedMesh), out = []; for (let i = 0; i < balls.count; i++) { balls.getMatrixAt(i, m4); const e = m4.elements; if (e[0] > 0.1 && Math.abs(e[12]) > 13) out.push([e[12], e[13], e[14], e[0]]); } return out; })();
  function switch_(m, camera, glow) {
    const high = POSE.switch?.y ?? (() => 20), y = (_, x) => high(x), h = high(0), start = [-6, 6, h + 0.4, h + 16.4, -20, -8];
    const to = x => { const p = Math.abs(x) * HALF / LONG; return mix(0.9, H, smooth(9, 14, p) * smooth(41, 36, p)); };
    const top = S.set(m, { y, to, put: () => start, ground: q => q.tone === 'doped' });
    const veil = 1 - smooth(0.6, 0.95, m);
    block.visible = veil > 0.01;
    place(block, lands(start, press.box, m));
    block.material.opacity = veil;
    S.electrons(m, POSE.switch && { ...POSE.switch, y }, top, i => wait[i], camera, glow);
  }

  /* the Block, which lies far off and is far larger, brings its own (block.js) */
  const B = createBlock(stage, kit, { boxesOf, base: sheet() });
  group.add(B.g);

  const none = () => null, ALL = { gate: { s: G, view: G.view, draw: gate }, switch: { s: S, view: S.view, draw: switch_ }, blocks: { s: B, view: viewOf(layerOf('blocks')) } };
  return {
    group,
    update({ zoom, level, made: which = 0, style, into, away, set, plate, small, size: [W, H_], unit, room, wider }) {
      const fold = into > 0 && into < 1 && away < 0.01 ? foldAt(zoom, level, which) : null, here = ALL[fold?.id];
      group.visible = !!here;
      if (!here) return null;
      const m = smooth(1, fold.gone, into), look = between(style, paper, m);
      Object.values(ALL).forEach(a => { a.s.g.visible = a === here; });
      /* the plate's own view (kit/app.js, drawStack): fitted into its room, and no nearer than it is looked at, for the picture is to stay as large as it is */
      const v = here.view, r = plate?.room ?? (small ? [40, 128, W - 6, room[3]] : [205, 128, W - 205, room[3]]);
      const span = unit / Math.min((r[2] - r[0]) / v.wide, (r[3] - r[1]) / v.high), fits = 1 / (wider * (1 + 0.5 * (1 - smooth(0, 1, into)))), own = here.draw || !POSE.blocks ? null : B.draw(Math.min(1, (1 - into) / (1 - fold.gone)), stage.seen(), span, plate?.group);
      if (!here.draw && !own) { group.visible = false; return null; }
      if (!own) { made(set?.broad); here.draw(m, stage.camera, style.glow * 0.5); }
      stage.setStyle(look);
      kit.applyStyle(look, 0);
      own?.white();
      return { by: m, alone: 1, bent: true, span: span * (own?.W ?? 1) * fits, center: own ? v.center.map((c, k) => own.at.getComponent(k) + c * own.W) : v.center, tilt: v.tilt, turn: v.turn, edge: own?.edge, shade: own && 0.8, aside: own ? [(r[0] + r[2]) / 2 / W - 0.5, (r[1] + r[3]) / 2 / H_ - 0.5] : [(r[0] + r[2]) / 2 / W - 0.5, (r[1] + r[3]) / 2 / H_ - 0.5 - 0.12 * Math.sin(Math.PI * m) ** 2 / Math.max(m, 0.01)] };   // while the hills go down the eye goes with them, so that the picture stays where it is on the page
    },
    holds: () => false, pick: none, labels: () => [], bars: () => [], spots: () => []
  };
}
