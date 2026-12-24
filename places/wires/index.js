/* The wires on the way down, from the thick ones at the top to the finest over the gates: eighteen layers, each a mesh, lifted
   off one after another as the view narrows; the fifteen of the piece are drawn apart. Through all of them runs the
   supply's own wire, lit, brighter the higher the voltage. Where each wire lies: tracks.js. The sizes, and when a
   layer lifts: places/chip/size.js. The chip they lie on, and the camera's way: places/chip/index.js. */

import { LAYERS, STACK_TOP, COAT, LIFTS, PIECE, halfOf } from '../chip/size.js';
import { wiresOn, cutOpen, supplyPath, OPEN } from './tracks.js';
import { calm, lamps } from '../../kit/boxes.js';
import { first } from '../../kit/touch.js';
import { part, word } from '../../words/index.js';
import { BARED } from '../switch/layout.js';
import { SIZE } from '../switch/size.js';
import { middle, smooth, within } from '../stack/parts.js';

const HELD = 0.2;              // drawn: the share of its turn a thing lies still before it lifts
const MOST = 700;              // the most pieces of wire drawn of one layer
const APART = 1.5;             // drawn: how far the piece's layers are drawn apart, against its true height
const RAIL_Z = BARED - SIZE.wirePitch * 0.25 + 9 * SIZE.wirePitch;   // the gate's supply rail (places/gate)

/* how far each lift has gone, 0 to 1, at a view `span` wide */
export const liftsAt = span => LIFTS.map(l => Math.max(0, Math.min(1, (Math.log(l.from / span) / Math.log(l.from / l.to) - HELD) / (1 - HELD))));
const LIFT_OF = LAYERS.map((_, i) => LIFTS.findIndex(l => l.layer === i));

/* the ground under the wires: it goes down below the lowest of them once that is the last, and then it goes and bares the switches */
export const BARE = [700, 470], SEEN = 1350, groundAt = span => FLOOR - (LAYERS[1].y - LAYERS[0].y - 6) * smooth(1300, 950, span);
/* how far the wiring round the piece has sunk, and how far the piece is drawn apart, 0 to 1 */
export const sunkAt = span => smooth(2.1e4, 1.15e4, span);
export const apartAt = span => smooth(1.25e4, 8.9e3, span) * smooth(900, 2600, span);
export const FLOOR = LAYERS[1].y - 2;
/* a layer's underside, with the piece drawn apart */
export const yOf = (i, apart) => LAYERS[i].y + (i > 0 && i <= PIECE.top ? (LAYERS[i].y - LAYERS[1].y) * APART * apart : 0);
export const topOf = (l, apart) => (l.what === 'coat' ? STACK_TOP + COAT : yOf(l.layer, apart) + LAYERS[l.layer].tall);

/* what a lift does to the thing: how high it goes, how it thins out, and its shadow with it */
export const riseOf = height => l => smooth(0, 1, l) * height * 0.5;
export const fadeOf = l => 1 - smooth(0.35, 0.95, l), shadeOf = l => 1 - smooth(0.04, 0.5, l);
/* in from a to b as the view narrows, out from c to d */
export const inView = (span, a, b, c, d) => smooth(a, b, span) * smooth(d, c, span);

export function createWires(stage, group, kit, half) {
  const { THREE } = stage, { litLook, light } = lamps(THREE, kit), pale = new THREE.Color('#9b9288'), shade = new THREE.Color('#7d756c');
  let hot = null, apartNow = 0;

  /* a mesh a layer: its wires, and on it the supply's own wire with the via down to the next */
  const path = Object.fromEntries(supplyPath(RAIL_Z).map(p => [p.layer, p]));
  const wiring = LAYERS.map((L, i) => {
    const g = new THREE.Group(), look = kit.copy('copper'), lit = litLook(), inPiece = i > 0 && i <= PIECE.top;
    look.transparent = true;
    group.add(g);
    const wires = kit.mesh(g, MOST, look, inPiece), run = kit.mesh(g, 2, lit, false), dim = litLook(), under = kit.mesh(g, 2, dim, false);
    /* the supply once more, faint, over all that crosses it */
    dim.depthTest = dim.depthWrite = false; under.renderOrder = 5;
    const w = { g, look, lit, wires, run, dim, under, key: '', inPiece, room: wires.count };
    if (inPiece) lay(w, i, halfOf(i));
    return w;
  });
  /* the wires of layer i, out to `reach` */
  function lay(w, i, reach) {
    const L = LAYERS[i], key = reach.toPrecision(3);
    if (w.key === key) return;
    w.key = key;
    const phase = i === 0 ? BARED - L.pitch / 4 : L.pitch / 2, tracks = Math.floor(reach / L.pitch), mine = path[i], room = w.room;
    w.boxes = [];
    /* the supply's track is left free for it */
    const across = L.along === 'x' ? mine.from[1] : mine.from[0];
    /* a wire's heat is its length, against the longest a view of this layer holds; a power wire is not flipped */
    const warmth = [];
    let k = 0;
    for (let t = -tracks; t <= tracks && k < room; t++) {
      const c = phase + t * L.pitch;
      if ((!w.inPiece && Math.abs(c - across) < L.pitch * (i === 0 ? 14 : 1.6)) || (i === 0 && c - L.wide / 2 < BARED + 1)) continue;
      for (const [a0, b0, wide] of wiresOn(i, t, reach)) {
        const left = w.inPiece ? cutOpen(a0, b0, c) : [a0, b0];
        if (k >= room || !left || left[1] - left[0] < L.pitch * 4 || (i === 0 && wide > 1)) continue;   // the front of the lowest layer lifts without its long wires, which would cross the lit rail
        const [a, b] = left;
        const h = (L.wide * wide) / 2;
        const box = L.along === 'x' ? [a, b, 0, L.tall, c - h, c + h] : [c - h, c + h, 0, L.tall, a, b];
        box.wide = wide;
        w.boxes.push(box);
        warmth.push(wide > 1 ? 0 : Math.min(1, 0.08 + 0.92 * ((b - a) / (w.inPiece ? 1500 : L.pitch * 30)) ** 1.2));
        kit.set(w.wires, k++, box);
      }
    }
    w.wires.count = k;
    kit.warm(w.wires, j => warmth[j] ?? 0);
    kit.sent(w.wires);
  }

  /* the supply on layer i, from the layer's own underside: along it, then down to the next. Of the lowest, the rail runs on */
  function supplyOn(i, apart) {
    const L = LAYERS[i], { from: [x0, z0], to: [x1, z1] } = path[i], h = L.wide * (i > 0 && i <= PIECE.top ? 0.72 : 0.5), v = i && LAYERS[i - 1].wide * 0.45;
    return i === 0 ? [[-2200, 2200, -1, L.tall + 1.5, z0 - h - 1.5, z0 + h + 1.5], null] : [[Math.min(x0, x1) - h, Math.max(x0, x1) + h, -L.tall * 0.02, L.tall * 1.02, Math.min(z0, z1) - h, Math.max(z0, z1) + h], [x1 - v, x1 + v, yOf(i - 1, apart) + LAYERS[i - 1].tall - yOf(i, apart), 0, z1 - v, z1 + v]];
  }

  /* state: { span, height, dt, power, leave, as for the chip; done: how far each lift has gone; apart, sunk; perNm: pixels for a nm } */
  function update({ span, height, dt, power, leave, done, apart, sunk, perNm }) {
    apartNow = apart;
    const left = LAYERS.reduce((n, _, i) => n + (i > 0 && i <= PIECE.top ? 1 - smooth(0.2, 0.9, done[LIFT_OF[i]]) : 0), 0);   // how many layers of the piece still lie there, the lifting one in part
    const rise = riseOf(height);
    /* From far off a layer is left to the tiles and the plate; it comes in as its wires can be seen */
    wiring.forEach((w, i) => {
      const l = done[LIFT_OF[i]], L = LAYERS[i], shown = w.inPiece ? smooth(0.02, 0.2, sunk) : i === 0 ? smooth(1350, 1000, span) : smooth(9, 17, L.pitch * perNm);
      const o = fadeOf(l) * shown, lit = i === 0 ? (span < 1900 ? 1 - leave : 0) : (w.inPiece ? fadeOf(l) * smooth(0.02, 0.2, sunk) : fadeOf(l) * smooth(1.5, 4, L.pitch * perNm));
      w.g.visible = o > 0.004 || lit > 0.004;
      if (!w.g.visible) return;
      const y = yOf(i, apart);
      w.g.position.y = y + (i === 0 ? 0 : rise(l));
      w.wires.visible = o > 0.004;
      if (!w.inPiece) lay(w, i, Math.min(half * 0.95, 1.25 ** Math.ceil(Math.log(span * 2) / Math.log(1.25))));   // laid again only when the view has narrowed by a fifth
      if (i === 0) w.wires.position.y = rise(l);
      w.look.opacity = o;
      /* the uppermost layers have the colour of copper; the further one lies under them, the more it rests */
      const deep = w.inPiece ? smooth(0.2, 3.6, left - i) : 0;
      w.look.color.lerp(shade, w.inPiece ? 0.16 : 0.28);
      w.look.userData.side.lerp(w.look.color, i ? 0.42 : 0.6);
      w.look.color.lerp(pale, 0.8 * deep);
      w.look.userData.side.lerp(pale, 0.7 * deep);
      w.look.metalness *= 0.6 * (1 - 0.6 * deep);
      if (w.inPiece) calm(w.look, L.pitch * perNm, pale);
      /* a layer pointed at stands out: the others go pale */
      w.quiet = (w.quiet ?? 0) + ((hot !== null && hot !== i ? 1 : 0) - (w.quiet ?? 0)) * (1 - Math.exp(-dt / 0.12));
      if (w.inPiece && w.quiet > 0.005) { w.look.color.lerp(pale, 0.7 * w.quiet); w.look.userData.side.lerp(pale, 0.6 * w.quiet); }
      if (w.inPiece) w.wires.userData.shade.value = shadeOf(l) * smooth(1500, 2500, span);
      supplyOn(i, apart).forEach((b, k) => { kit.set(w.run, k, b); kit.set(w.under, k, b); });
      kit.sent(w.run); kit.sent(w.under);
      light(w.lit, power); light(w.dim, power);
      w.lit.opacity = lit;
      w.dim.opacity = 0.34 * (i === 0 ? smooth(4200, 2600, span) * (1 - leave) : lit) * smooth(150, 700, span) * smooth(2.6e4, 1.6e4, span);
      w.under.visible = w.dim.opacity > 0.01;
    });
  }

  /* names at the sizes where they can be read; followed: how far heat is followed */
  function labels(span, followed) {
    const hi = topOf({ layer: PIECE.top }, apartNow), s = halfOf(PIECE.top), piece = inView(span, 1e4, 8.9e3, 6900, 5600), name = id => ({ id, text: word(`wiring.labels.${id}`) });
    return [
      { ...name('thick'), at: [-s * 0.45, hi, s * 0.2], w: piece * (1 - followed) },
      { ...name('thin'), at: [-halfOf(3), yOf(3, apartNow), halfOf(3) * 0.75], w: piece },
      { ...name('supply'), at: [path[12].to[0], yOf(12, apartNow) + LAYERS[12].tall, path[12].to[1]], w: piece }
    ];
  }

  /* what the words of a layer are filled with, and the way on from it */
  const layerSays = (i, wide) => ({ n: i + 1, of: LAYERS.length, pitch: LAYERS[i].pitch, width: wide >= 1000 ? `${(wide / 1000).toFixed(1)} µm` : `${Math.round(wide)} nm` }), past = i => ({ to: LIFTS[LIFT_OF[i]].from * 0.97 });
  /* what lies under the pointer: the nearest wire of every layer still on */
  function pick(o, d, span, v) {
    let best = null;
    wiring.forEach((w, i) => {
      if (!w.g.visible || w.look.opacity < 0.5 || !w.boxes) return;
      const y = w.g.position.y, hit = i > 0 ? first(o, d, w.boxes, y) : null, run = first(o, d, runs(i), y);
      if (hit && (!best || hit.t < best.t)) best = { t: hit.t, i, b: w.boxes[hit.i], y };
      if (run && (!best || run.t < best.t)) best = { t: run.t, i, supply: true };
    });
    if (!best) return null;
    if (best.supply) return { ...part('wiring', 'supply', v), boxes: [], supply: true };
    const L = LAYERS[best.i], b = best.b, inPiece = wiring[best.i].inPiece, fill = layerSays(best.i, L.wide * b.wide), said = inPiece ? part('wiring', L.sourced ? 'published' : 'guessed', fill) : part('topwires', b.wide > 1 ? 'power' : 'signal', fill);
    return { ...said, boxes: [[b[0], b[1], b[2] + best.y, b[3] + best.y, b[4], b[5]]], proud: span * 0.0006, layer: inPiece ? best.i : null, act: inPiece ? past(best.i) : null };
  }
  /* the lit wire of layer i, against the layer's own height */
  function runs(i) {
    const L = LAYERS[i], p = path[i], h = L.wide * (i > 0 && i <= PIECE.top ? 0.72 : 0.5) * 1.3;
    return i === 0 ? [[-2200, 2200, 0, L.tall, p.from[1] - h, p.from[1] + h]] : [[Math.min(p.from[0], p.to[0]) - h, Math.max(p.from[0], p.to[0]) + h, 0, L.tall, Math.min(p.from[1], p.to[1]) - h, Math.max(p.from[1], p.to[1]) + h]];
  }

  /* where the wires that can be looked at closely lie (kit/things.js), in a view `span` wide */
  function spots(span) {
    const box = (id, name, boxes, more) => ({ id, name, boxes, at: middle(boxes), ...more }), far = span * 0.7, seen = (b, y) => within([b[0], b[1], b[2] + y, b[3] + y, b[4], b[5]], [-far, far, -1e9, 1e9, -far, far]);
    /* two of the long wires that the wider ones over them leave bare: a power wire, and one that carries signals */
    if (span > 1.2e4) {
      const i = PIECE.top + 1, w = wiring[i], y = yOf(i, apartNow);
      if (!w.boxes) lay(w, i, span * 2);
      return ['power', 'signal'].map(id => {
        const mid = b => Math.hypot((b[0] + b[1]) / 2, (b[4] + b[5]) / 2), b = w.boxes.filter(b => (b.wide > 1) === (id === 'power') && b[1] - b[0] > span * 0.2).reduce((a, b) => (mid(b) < mid(a) ? b : a));
        return box(id, null, [seen(b, y)], { as: id === 'power' ? ['supply'] : [], fill: layerSays(i, LAYERS[i].wide * b.wide) });
      });
    }
    /* the piece: of the layers that still lie, the uppermost drawn one and an upper published one, each whole but for the open corner; and the supply through all of them */
    const lie = i => i >= 0 && liftsAt(span)[LIFT_OF[i]] === 0, under = i => { while (i > 0 && !lie(i)) i--; return i; };
    const sheet = (id, name, i) => {
      const s = halfOf(i), t = LAYERS[i].tall, y = yOf(i, apartNow), boxes = [seen([-s, OPEN, 0, t, -s, s], y), seen([OPEN, s, 0, t, -s, OPEN], y)], d = Math.min(s, far) / 2;
      return { id, name, boxes, at: [-d, y + t, -d], act: past(i), fill: layerSays(i, LAYERS[i].wide), layer: i };
    };
    /* a layer that is just lifting is still seen, where it is; the rail comes out as the ground goes down */
    const stands = i => lie(i) || (wiring[i].g.visible && wiring[i].lit.opacity > 0.3), at = i => (wiring[i].g.visible ? wiring[i].g.position.y : yOf(i, apartNow));
    const supply = LAYERS.flatMap((_, i) => (i > PIECE.top || !stands(i) || (!i && span > 1100) ? [] : supplyOn(i, apartNow).filter(Boolean).map(b => seen(b, at(i))))), top = under(PIECE.top);
    return [box('supply', 'supply', supply), sheet('published', 'thin', under(3)), ...(LAYERS[top].sourced ? [] : [sheet('guessed', 'thick', top)])];
  }

  return { update, labels, pick, spots, heat: i => { hot = i; } };
}
