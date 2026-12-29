/* The wires on the way down: eighteen layers, each a mesh, lifted off one after another as the view narrows; the fifteen of
   the piece are drawn apart. Through all of them runs the supply's own wire, lit, brighter the higher the voltage. Where
   each wire lies: tracks.js. Sizes, and when a layer lifts: places/chip/size.js */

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

/* the ground under the wires sinks below the last of them, then goes and bares the switches */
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
const clampTo = (v, far) => Math.max(-far, Math.min(far, v));
export const inView = (span, a, b, c, d) => smooth(a, b, span) * smooth(d, c, span);

export function createWires(stage, group, kit, half) {
  const { THREE } = stage, { litLook, light } = lamps(THREE, kit), pale = new THREE.Color('#9b9288'), shade = new THREE.Color('#7d756c'), cool = new THREE.Color('#a79c8c');
  let hot = null, apartNow = 0, stout = 1;   // stout: how much is left of the thick wires' supply. It goes thinner until it is gone, and is never seen through

  /* a mesh a layer, and the supply's own wire with its via down to the next */
  const path = Object.fromEntries(supplyPath(RAIL_Z).map(p => [p.layer, p]));
  /* the supply is what is followed: nothing that crosses it hides it */
  const line = m => { m.depthFunc = THREE.AlwaysDepth; return m; };
  const wiring = LAYERS.map((L, i) => {
    const g = new THREE.Group(), look = kit.copy('copper'), lit = line(litLook()), inPiece = i > 0 && i <= PIECE.top;
    look.transparent = true;
    group.add(g);
    const wires = kit.mesh(g, MOST, look, inPiece), run = kit.mesh(group, 2, lit, false);
    run.renderOrder = 10 + i;   // from the lowest up, as it is seen from above
    const w = { g, look, lit, wires, run, key: '', inPiece, room: wires.count };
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
    /* a wire's heat is its length, against the longest in view; a power wire is not flipped */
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

  /* how high the supply lies on layer i; the thick ones stay on the piece as it is drawn apart */
  const litY = (i, apart) => (i > PIECE.top ? LAYERS[i].y - LAYERS[PIECE.top].y : 0) + yOf(Math.min(i, PIECE.top), apart);
  /* the supply on layer i, from its own underside: along it, then down to the next. Of the lowest, the rail runs on */
  function supplyOn(i, apart) {
    const L = LAYERS[i], { from: [x0, z0], to: [x1, z1] } = path[i], h = L.wide * (i > PIECE.top ? 1.5 * stout : i > 0 ? 0.72 : 0.5), v = i && LAYERS[i - 1].wide * 0.45, tall = L.tall * (i > PIECE.top ? stout : 1);
    return i === 0 ? [[-2200, 2200, -1, L.tall + 1.5, z0 - h - 1.5, z0 + h + 1.5], null] : [[Math.min(x0, x1) - h, Math.max(x0, x1) + h, -tall * 0.02, tall * 1.02, Math.min(z0, z1) - h, Math.max(z0, z1) + h], [x1 - v, x1 + v, litY(i - 1, apart) + LAYERS[i - 1].tall - litY(i, apart), 0, z1 - v, z1 + v]];
  }

  /* it stays when its layer lifts, so that it always leads from above to the next one: it grows down ahead of the
     view, and goes soon after its layer has gone */
  function supply(w, i, { span, power, leave, apart, perNm, left, heat = 0 }) {
    const y = litY(i, apart), from = 3.8e4 * 0.33 ** ((PIECE.top - i) / PIECE.top);
    const come = i === 0 ? smooth(2700, 1950, span) * (1 - leave) : i > PIECE.top ? smooth(1.5, 4, LAYERS[i].pitch * perNm) : smooth(from, from * 0.75, span);
    w.lit.opacity = come * (i ? (i > PIECE.top ? (stout > 0.02 ? 1 : 0) : 1 - smooth(0.5, 2.2, i - left)) * smooth(650, 1050, span) : 1);
    w.run.visible = w.lit.opacity > 0.004; w.lit.depthWrite = w.lit.opacity > 0.3;
    if (!w.run.visible) return;
    w.lit.depthFunc = i || span > 1100 ? THREE.AlwaysDepth : THREE.LessEqualDepth;   // by the gate the rail lies among the gate's own wires
    w.run.position.y = y;
    supplyOn(i, apart).reverse().forEach((b, k) => kit.set(w.run, k, b));
    kit.sent(w.run);
    const seen = w.lit.opacity; light(w.lit, power); w.lit.opacity = seen;
    /* while heat is followed colour means heat, and a wire that brings power is as pale as the others of its kind */
    if (heat > 0) { w.lit.color.lerp(cool, heat); w.lit.userData.side.lerp(cool, heat); w.lit.emissiveIntensity *= 1 - heat; }
  }
  /* whether it is to be seen there just now */
  const shines = i => wiring[i].run.visible && wiring[i].lit.opacity > 0.3;

  /* state: { span, height, dt, power, leave, as for the chip; done: how far each lift has gone; apart, sunk; perNm: pixels for a nm } */
  function update({ span, height, dt, power, leave, done, apart, sunk, perNm, heat }) {
    apartNow = apart; stout = smooth(1.45e4, 2.2e4, span);
    const left = LAYERS.reduce((n, _, i) => n + (i > 0 && i <= PIECE.top ? 1 - smooth(0.2, 0.9, done[LIFT_OF[i]]) : 0), 0);   // how many layers of the piece still lie there, the lifting one in part
    const rise = riseOf(height);
    wiring.forEach((w, i) => {
      const l = done[LIFT_OF[i]], L = LAYERS[i], shown = w.inPiece ? smooth(1.95e4, 1.7e4, span) : i === 0 ? smooth(1350, 1000, span) : smooth(9, 17, L.pitch * perNm);
      const o = (i > PIECE.top ? 1 - smooth(0.3, 0.62, l) : fadeOf(l)) * shown;
      supply(w, i, { span, power, leave, apart, perNm, left, heat });
      w.g.visible = o > 0.004;
      if (!w.g.visible) return;
      const y = yOf(i, apart);
      w.g.position.y = y + (i === 0 ? 0 : rise(l));
      if (!w.inPiece) lay(w, i, Math.min(half * 0.95, 1.25 ** Math.ceil(Math.log(span * 2) / Math.log(1.25))));   // laid again only when the view has narrowed by a fifth
      if (i === 0) w.wires.position.y = rise(l);
      w.look.opacity = o; w.look.depthWrite = o > 0.5;   // what is nearly gone hides nothing
      /* the further a layer lies under the uppermost, the more it rests */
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
    });
  }

  /* names at the sizes where they can be read; followed: how far heat is followed */
  function labels(span, followed) {
    const hi = topOf({ layer: PIECE.top }, apartNow), s = halfOf(PIECE.top), piece = inView(span, 1e4, 8.9e3, 6900, 5600), name = id => ({ id, text: word(`wiring.labels.${id}`) });
    /* above the piece and under it the lit wire alone has a name */
    if (piece < 0.01 && (span > 3e4 || span < 3e3)) { const far = span * 0.24, lit = supplyBoxes(span).filter(b => b[1] > -far && b[0] < far && b[5] > -far && b[4] < far).sort((a, b) => b[3] - a[3])[0]; return lit ? [{ ...name('supply'), at: [clampTo((lit[0] + lit[1]) / 2, far), lit[3], clampTo((lit[4] + lit[5]) / 2, far)], w: inView(span, 9e4, 6.5e4, 4.2e4, 3.6e4) + inView(span, 2.6e3, 2.2e3, 1.6e3, 1.3e3) }] : []; }
    /* on a page that is high there is room over the piece and under it, and its names stand there, off what they name; else the lit wire has its name over its top, for its turns are to be seen */
    const high = stage.camera?.aspect < 0.8, foot = path[1].to, head = path[PIECE.top].from;
    return [
      { ...name('thick'), at: high ? [-s * 0.55, hi, -s * 0.8] : [-s * 0.45, hi, s * 0.2], stays: high, w: piece * (1 - followed) },
      { ...name('thin'), at: [-halfOf(3), yOf(3, apartNow), halfOf(3) * 0.75], w: high ? 0 : piece },
      { ...name('supply'), at: high ? [foot[0], LAYERS[1].y, foot[1]] : [head[0], hi, head[1]], down: high, w: piece }
    ];
  }

  /* what the words of a layer are filled with, and the way on from it */
  const layerSays = (i, wide) => ({ n: i + 1, of: LAYERS.length, pitch: LAYERS[i].pitch, width: wide >= 1000 ? `${(wide / 1000).toFixed(1)} µm` : `${Math.round(wide)} nm` }), past = i => ({ to: LIFTS[LIFT_OF[i]].from * 0.97 });
  /* what lies under the pointer: the nearest wire of every layer still on */
  function pick(o, d, span, v) {
    let best = null;
    wiring.forEach((w, i) => {
      if (shines(i) && first(o, d, supplyOn(i, apartNow), w.run.position.y)) best = { t: -1, i, supply: true };   // nothing hides it, so nothing is before it
      if (!w.g.visible || w.look.opacity < 0.5 || !w.boxes || !i) return;
      const y = w.g.position.y, hit = first(o, d, w.boxes, y);
      if (hit && (!best || hit.t < best.t)) best = { t: hit.t, i, b: w.boxes[hit.i], y };
    });
    if (!best) return null;
    if (best.supply) return { ...part('wiring', 'supply', v), boxes: [], whole: supplyBoxes(span), supply: true };
    const L = LAYERS[best.i], b = best.b, inPiece = wiring[best.i].inPiece, fill = layerSays(best.i, L.wide * b.wide), said = inPiece ? part('wiring', L.sourced ? 'published' : 'guessed', fill) : part('topwires', b.wide > 1 ? 'power' : 'signal', fill);
    return { ...said, boxes: [[b[0], b[1], b[2] + best.y, b[3] + best.y, b[4], b[5]]], proud: span * 0.0006, layer: inPiece ? best.i : null, act: inPiece ? past(best.i) : null, ...(inPiece ? { whole: wiring[best.i].boxes.slice(0, 120).map(b => [b[0], b[1], b[2] + best.y, b[3] + best.y, b[4], b[5]]) } : {}) };
  }
  const cut = span => { const far = span * 0.7; return (b, y) => within([b[0], b[1], b[2] + y, b[3] + y, b[4], b[5]], [-far, far, -1e9, 1e9, -far, far]); };
  /* the lit supply as it is to be seen, by the piece without the thick wires over it */
  function supplyBoxes(span) {
    const seen = cut(span), thick = span > 1.2e4, all = LAYERS.map((_, i) => i).filter(i => (thick || i <= PIECE.top) && wiring[i].run.count), on = all.filter(shines);
    return (on.length ? on : all).flatMap(i => supplyOn(i, apartNow).filter(Boolean).flatMap(b => (i ? [b] : [...Array(11).keys()].map(k => [400 * k - 2200, 400 * k - 1800, ...b.slice(2)])).map(p => seen(p, litY(i, apartNow))))).filter(Boolean);   // the rail in pieces, so that no wide edge comes with it
  }
  /* where the wires that can be looked at closely lie (kit/things.js), in a view `span` wide */
  function spots(span) {
    const box = (id, name, boxes, more) => ({ id, name, boxes, at: middle(boxes), ...more }), far = span * 0.7, seen = cut(span);
    /* two of the long wires: one for power, one for signals */
    if (span > 1.2e4) {
      const i = PIECE.top + 1, w = wiring[i], y = yOf(i, apartNow);
      if (!w.boxes) lay(w, i, span * 2);
      return ['power', 'signal'].flatMap(id => {
        const mid = b => Math.hypot((b[0] + b[1]) / 2, (b[4] + b[5]) / 2), b = w.boxes.filter(b => (b.wide > 1) === (id === 'power') && b[1] - b[0] > span * 0.2 && seen(b, y)).sort((a, b) => mid(a) - mid(b))[0];
        const lit = id === 'power' ? supplyBoxes(span) : [];   // the lit one, where it is in view
        return !b ? [] : box(id, id === 'power' ? 'supply' : null, lit.length ? lit : [seen(b, y)], { as: id === 'power' ? ['supply'] : [], fill: layerSays(i, LAYERS[i].wide * b.wide) });
      });
    }
    /* the piece: of the layers that still lie, the uppermost drawn one and an upper published one, each whole but for the open corner */
    const lie = i => i >= 0 && liftsAt(span)[LIFT_OF[i]] === 0, under = i => { while (i > 0 && !lie(i)) i--; return i; };
    const sheet = (id, name, i) => {
      const s = halfOf(i), t = LAYERS[i].tall, y = yOf(i, apartNow), boxes = [seen([-s, OPEN, 0, t, -s, s], y), seen([OPEN, s, 0, t, -s, OPEN], y)], d = Math.min(s, far) / 2;
      return { id, name, boxes, at: [-d, y + t, -d], act: past(i), fill: layerSays(i, LAYERS[i].wide), layer: i };
    };
    const top = under(PIECE.top);
    return [box('supply', 'supply', supplyBoxes(span), { entire: 1 }), sheet('published', 'thin', under(3)), ...(LAYERS[top].sourced ? [] : [sheet('guessed', 'thick', top)])];
  }

  return { update, labels, pick, spots, heat: i => { hot = i; } };
}
