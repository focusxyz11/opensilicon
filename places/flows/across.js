/* The Chip in the machine whose numbers flow, Larger than life. One row of numbers runs across it, from edge to edge, and every strip it
   passes uses it: memory gives the piece of the mind that lies there, a field of adders multiplies and adds. Then it leaves for the next
   chip, for what this one keeps is a small piece of the mind. In front lie all the chips that one mind takes, small. A group of them keeps
   one layer of it, and one way goes through all the groups, turning at the end of each row. Where an answer is, a group is lit; all others wait.
   Nothing is played: where everything is follows from how far the first answer has come, and what each chip keeps from engines/spread.js. By itself it goes slowly over
   the chip that is seen, and quickly through all the others. By hand: wherever the chip is taken hold of, the row comes to the hand and goes with it, over the edge and, let go there, into the
   next chip; what it has passed keeps a little of its light, so that one sees what was used. Any group is gone to by a click; and where answers find no room, the mind is laid over more chips. Orange is on its way, blue is
   at work, cream remembers the mind and deeper cream what the answers have said. */

import { chance, createBuilder, createBalls, middle, mix, smooth, within } from '../stack/parts.js';
import { CHIPS, STAGES } from '../../engines/flows.js';
import spread from '../../engines/spread.js';
import { MACHINES, PLACES } from '../../lab/atlas.js';
import { PULL } from '../../lab/sliders.js';
import { first, onLevel } from '../../kit/touch.js';
import { labelsOf, part, word } from '../../words/index.js';
import { whileHeld } from './index.js';

const N = 1e6, UP = 1.6e5, HERE = PLACES.find(p => p.id === 'chip').zoom, MADE = MACHINES.findIndex(m => m.id === 'flows');   // as places/die/trip.js
const PALE = { bed: '#b4b1a9', board: '#c7c4bb', strip: '#cbc2a8', field: '#bfbbb1', rib: '#c9c5bb', centre: '#bab6ac', edge: '#a29e95', tile: '#c3c0b6', bare: '#b9b6ad', said: '#dfae5c', refused: '#8d8a83', cream: '#d3cab0', mark: '#2a2c33' };
/* drawn, in mm: the chip lies 29 wide, as it is, and less deep, for all the others have to find room in front (view) */
const WIDE = 29, DEEP = 17.5, GAP = 2.6, PITCH = WIDE + GAP, SEEN = WIDE / 2 + GAP + 3.6, BACK = -13, MID = BACK + DEEP / 2, LANES = 10, TOP = 1, RIDE = 1.75;
const ROWS = 5, IN_ROW = Math.ceil(STAGES / ROWS), TILE = 2 * SEEN / IN_ROW, CHAIN = BACK + DEEP + 2.3, STEP = 1.16, FRONT = CHAIN + ROWS * STEP, MOST = 16;   // MOST: chips in a group
const laneZ = l => BACK + (l + 0.5) * DEEP / LANES;
/* what lies across the way, from the left: { kind, x0, x1 } */
const STRIPS = (() => {
  const list = [{ kind: 'edge', x0: -14.4, x1: -13.7 }, { kind: 'field', x0: -13.3, x1: -8.9 }], n = 9, from = -8.45, to = -1.65, w = (to - from) / n;
  for (let i = 0; i < n; i++) list.push({ kind: 'memory', x0: from + i * w + 0.07, x1: from + (i + 1) * w - 0.07 });
  return [...list, { kind: 'middle', x0: -1.15, x1: 1.15 }, ...list.map(s => ({ kind: s.kind, x0: -s.x1, x1: -s.x0 })).reverse()];
})();
const PARTS = STRIPS.flatMap((s, i) => (s.kind === 'field' ? [0, 1].map(h => ({ ...s, i, z0: BACK + 0.3 + h * DEEP / 2, z1: BACK + (h + 1) * DEEP / 2 - 0.3 })) : [{ ...s, i, z0: BACK + 0.3, z1: BACK + DEEP - 0.3 }]));
const USED = STRIPS.filter(s => s.kind !== 'edge'), OVER = 0.47;   // the strips that do something with the numbers; and from where on, in groups from the middle, a row that is let go is over the edge
const MEMORY = PARTS.filter(p => p.kind === 'memory');
const TALL = { edge: 0.6, field: 0.85, memory: TOP, middle: 0.85 }, TONE = { edge: 'edge', field: 'field', memory: 'bare', middle: 'centre' }, LIT = { edge: 'moves', field: 'work', memory: 'memory', middle: 'work' };
const tileAt = i => { const r = Math.floor(i / IN_ROW), k = i % IN_ROW; return [-SEEN + (r % 2 ? IN_ROW - 1 - k : k) * TILE, CHAIN + r * STEP]; };
const TRAIL = 0.42;                              // how much of its light a strip keeps once the numbers have passed
const CROSS = 5.5, HURRY = 26, PAUSE = 1.6;     // drawn: seconds for one chip; groups a second while no number is on the one that is seen; seconds it stands after a hand has let go
/* where each answer is, in groups from the first, when the first of them has come through `gone`: they follow each other, not quite evenly, and past one for each group some share one */
export const fronts = (gone, many) => Array.from({ length: Math.min(many, STAGES) }, (_, k) => { const apart = STAGES / Math.min(many, STAGES); return (((gone - k * apart - (k ? chance(k, 1) * Math.min(0.9, apart - 1) : 0)) % STAGES) + STAGES) % STAGES; });

/* on a phone, where there is room over and under it, it is drawn deeper, and so nearer to what it is; over it stands what can be asked for */
export function view([x0, top, x1, y1], unit, small = false) {
  const y0 = top + (small && y1 - top > 240 ? 34 : 0), room = Math.max(60, x1 - x0), high = Math.max(20, (y1 - y0) * 0.95), long = (FRONT - BACK) / (2 * SEEN), deep = small ? Math.max(1, Math.min(1.45, high / room / long / 0.9)) : 1, ratio = long * deep, flat = Math.max(0.55, Math.min(0.9, high / Math.min(room, 840) / ratio)), wide = Math.min(room, high / flat / ratio);
  return { span: 2 * SEEN * 1.12 * N * unit / wide, center: [0, UP + 0.5 * N, (BACK + FRONT) / 2 * deep * N], tilt: Math.asin(flat), turn: 0, wide, deep, at: [(x0 + x1) / 2, (y0 + y1) / 2] };
}

export function createAcross(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), b = createBuilder(stage, kit, group, PALE);
  scene.add(group);
  group.visible = false;
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false })), ground = new THREE.Mesh(veil.geometry, new THREE.ShadowMaterial({ opacity: 0.12 }));
  for (const [m, y] of [[veil, 0], [ground, 0.02]]) { m.rotation.x = -Math.PI / 2; m.position.y = UP + (y - 0.1) * N; m.scale.setScalar(4000 * N); group.add(m); }
  ground.receiveShadow = true;
  const nm = (x0, x1, y0, y1, z0, z1) => [x0 * N, x1 * N, UP + y0 * N, UP + y1 * N, z0 * deep * N, z1 * deep * N], CUT = [-SEEN, SEEN, -9, 99, -99, 99], cut = box => { const c = within(box, CUT); return c && nm(...c); };
  /* the chip that is seen and the one on each side of it, cut where the picture ends; and the chain */
  const three = [-1, 0, 1].map(j => ({ j, bed: b.add('bed'), parts: PARTS.map(() => b.add('field')), kept: PARTS.map(p => (p.kind === 'memory' ? [b.add('strip'), b.add('said')] : null)), ribs: PARTS.map(p => (p.kind === 'field' ? [b.add('rib'), b.add('rib'), b.add('rib')] : [])) })), roads = [-1, 0, 1, 2].map(() => b.add('board'));
  const refused = Array.from({ length: LANES }, () => b.add('refused')), tiles = Array.from({ length: STAGES * MOST }, () => b.add('tile')), mark = Array.from({ length: 4 }, () => b.add('mark'));
  b.done();
  const balls = createBalls(stage, group, LANES * 4, 'moves', 0.3);

  /* gone: how many chips the first answer has come through, each chip half before and half after its middle; here: which chip is seen; slid: how far the picture still has to go to it */
  let gone = -0.62, here = 0, slid = 0, want = 1, chips = CHIPS[0], asked = 1, lies = spread.run({ chips, answers: 1 }).values, mind = lies.mind, said = lies.said, pale = 0, quiet = null, tells = null, held = false, rests = 0, shown = 0, small = false, close = null, hurry = 0, seen = 0, each = 0, deep = 1, stands = false, moving = false;
  let hand = null, mine = 0, took = false, came = 0;   // hand: where it wants the row, mine: where the row is that it took, both in groups from the middle; took: that row is still where the hand left it; came: for how long it is still said that they have come to another group
  const lit = new Float32Array(STAGES), wrap = v => ((v % STAGES) + STAGES) % STAGES, off = f => wrap(f - here + STAGES / 2) - STAGES / 2;   // from the middle of the chip that is seen, in groups
  const now = () => fronts(gone, want).map(off), near = () => now().reduce((a, d) => (Math.abs(d) < Math.abs(a) ? d : a), 99);
  const EDGE_ON = 0.44, EDGE = (SEEN - 1.2) / PITCH, FAR = SEEN / PITCH + 0.02;       // so far from the middle a row of numbers is still in the picture
  function step(dt) {
    if (held) return;
    if (rests > 0) { rests -= dt; return; }
    took = false;
    const on = now().some(d => d > -FAR && d < FAR), ahead = Math.min(...now().map(d => wrap(-FAR - d)));   // how far the next one still is from coming in
    hurry = on ? 0 : Math.min(HURRY, hurry + dt * 60);
    gone += on ? dt / CROSS : Math.min(ahead + 1e-4, dt * Math.max(0.6, hurry));
    if (gone > STAGES * 1e4) gone -= STAGES * 1e4;
  }
  const go = i => { slid = 0; took = false; hand = null; came = 0; here = i; gone = i - 0.62; rests = 0; };

  /* state: places/own.js */
  function update({ zoom, level, made, style, dt, still, held: paused, room, unit, set, pull, small: narrow, size, wider = 1, close: near_ }) {
    const by = made === MADE && Math.abs(zoom - HERE) < 0.004 && level < 2.5 ? smooth(1.25, 1.9, level) : 0;
    shown = by; small = narrow; close = near_ ?? null; chips = set.chips ?? CHIPS[0]; asked = Math.max(1, set.answers ?? 1); lies = spread.run({ chips, answers: asked }).values; want = lies.written; tells = pull;
    { const soft = still ? 1 : 1 - Math.exp(-dt / 0.25); mind += (lies.mind - mind) * soft; said += (lies.said - said) * soft; }
    group.visible = by > 0;
    if (!by) return null;
    veil.material.color.setRGB(...style.sky, THREE.SRGBColorSpace); veil.material.opacity = smooth(1.3, 1.68, level);
    moving = level > 1.95 && !paused && !still;
    if (still && !stands) { gone = here - 0.18; stands = true; } else if (moving) { stands = false; step(Math.min(dt, 0.1)); }
    slid = held ? slid : slid * (still ? 0 : Math.exp(-dt / 0.22)); if (Math.abs(slid) < 1e-3) slid = 0;
    /* the row comes to the hand, and stays with it. Let go over the edge, the chip there comes to the middle, and the numbers with it */
    if (hand !== null) { const by_ = (hand - mine) * (still || Math.abs(hand - mine) < 1e-3 ? 1 : 1 - Math.exp(-dt / 0.06)); gone += by_; mine += by_; if (hand === mine && !held) hand = null; }
    came = Math.max(0, came - dt);
    if (quiet !== null && !held && (quiet += dt) > 0.3) { quiet = null; hand = null; const to = mine > OVER ? 1 : mine < -0.54 ? -1 : 0; if (to && here + to >= 0 && here + to < STAGES) { here += to; slid += to; mine -= to; took = false; came = 5; hand = to * Math.max(to * mine, -EDGE_ON); } /* from the gap they go on to where that chip begins */ }
    const v = view(room, unit, small), list = now(), rise = smooth(1.3, 1.8, level); if (deep !== v.deep) { deep = v.deep; each = 0; }
    /* the chips: a strip is lit while the numbers are over it */
    for (const c of three) {
      const x = (c.j + slid) * PITCH, at = here + c.j, there = at >= 0 && at < STAGES;
      b.set(c.bed, there ? cut([x - WIDE / 2, x + WIDE / 2, 0, 0.12, BACK, BACK + DEEP]) : null);
      PARTS.forEach((p, k) => {
        const mid = (p.x0 + p.x1) / 2, half = (p.x1 - p.x0) / 2, h = 0.12 + TALL[p.kind] * rise;
        let on = 0, was = 0; if (there) for (const d of list) { const far = (d - c.j) * PITCH - mid; on = Math.max(on, smooth(half + 1.5, half - 0.1, Math.abs(far))); if (far > 0) was = Math.max(was, TRAIL * smooth(1.2, 0.7, d - c.j)); }
        const glow = Math.max(on * 0.92, was);
        /* memory is a tray: the mind's piece from the back, then what the answers have said, then room */
        const keeps = c.kept[k], put = (i, z0, z1) => b.set(i, there && z1 - z0 > 0.02 ? cut([x + p.x0, x + p.x1, 0.14, h + 0.42 * on, z0, z1]) : null), long = p.z1 - p.z0, to = p.z0 + long * mind;
        b.set(c.parts[k], there ? cut([x + p.x0, x + p.x1, 0.12, keeps ? 0.3 : h, p.z0, p.z1]) : null);
        if (keeps) { put(keeps[0], p.z0, to); put(keeps[1], to + 0.05, to + long * said); b.tint(keeps[0], 'strip', 'memory', glow); } else b.tint(c.parts[k], TONE[p.kind], LIT[p.kind], p.kind === 'edge' ? on * 0.5 : glow);
        c.ribs[k].forEach((r, i) => { const w = (p.x1 - p.x0) / 4; b.set(r, there ? cut([x + p.x0 + (i + 1) * w - 0.05, x + p.x0 + (i + 1) * w + 0.05, h, h + 0.03, p.z0 + 0.15, p.z1 - 0.15]) : null); b.tint(r, 'rib', 'work', on * 0.5); });
      });
    }
    roads.forEach((r, i) => { const x = (i - 1 - 0.5 + slid) * PITCH, k = here + i - 1; b.set(r, k > 0 && k < STAGES ? cut([x - GAP / 2, x + GAP / 2, 0.02, 0.2, BACK + 1.2, BACK + DEEP - 1.2]) : null); b.tint(r, 'board', 'moves', 0.55 * Math.max(...list.map(d => smooth(2.4, 0.5, Math.abs((d + slid) * PITCH - x))))); });
    /* one that finds no room waits at the edge, and stays there */
    pale += ((asked > want ? 1 : 0) - pale) * (still ? 1 : 1 - Math.exp(-dt / 0.3));
    refused.forEach((q, l) => { const x = -WIDE / 2 - GAP / 2, h = 0.42 * pale * rise; b.set(q, pale > 0.02 ? nm(x - h, x + h, 0.24, 0.24 + 2 * h, laneZ(l) - h / deep, laneZ(l) + h / deep) : null); });
    /* the numbers, a row across the way */
    let m = 0;
    for (const d of list) {
      const x = (d + slid) * PITCH, first_ = here + d;
      if (Math.abs(x) > SEEN + 0.6 || m >= LANES * 4) continue;
      const show = smooth(SEEN + 0.5, SEEN - 0.8, Math.abs(x)) * rise * (first_ < -0.5 || first_ > STAGES ? 0 : 1);
      for (let l = 0; l < LANES; l++) balls.put(m++, x * N, UP + RIDE * N, laneZ(l) * deep * N, 0.46 * show * N);
    }
    const drawn = m; while (m < seen) balls.put(m++, 0, 0, 0, 0); seen = drawn; balls.send();
    /* the chain */
    lit.fill(0); for (const f of fronts(gone, want)) lit[Math.floor(f + 0.5) % STAGES] = 1;
    const n = Math.round(chips / STAGES), one = (TILE - 0.36) / n;
    if (each !== n) { each = n; tiles.forEach((t, i) => { const [x, z] = tileAt(Math.floor(i / MOST)), k = i % MOST; b.set(t, k < n ? nm(x + 0.18 + k * one + 0.04, x + 0.18 + (k + 1) * one - 0.04, 0, 0.2, z, z + STEP - 0.3) : null); }); }
    tiles.forEach((t, i) => b.tint(t, 'tile', 'work', lit[Math.floor(i / MOST)]));
    const [tx, tz] = tileAt(here), w = 0.13; [[tx, tx + TILE, tz - w - 0.06, tz - 0.05], [tx, tx + TILE, tz + STEP - 0.25, tz + STEP - 0.12], [tx, tx + w, tz - w, tz + STEP - 0.2], [tx + TILE - w, tx + TILE, tz - w, tz + STEP - 0.2]].forEach(([a, c, d, e], i) => b.set(mark[i], nm(a, c, 0, 0.42, d, e)));
    b.send();
    return { by, span: v.span / wider, center: v.center, tilt: v.tilt, turn: v.turn, aside: [v.at[0] / size[0] - 0.5, v.at[1] / size[1] - 0.5], alone: 1, bent: true };
  }
  const holds = (zoom, level, made) => made === MADE && Math.abs(zoom - HERE) < 0.004 && level > 1.35 && level <= 2.4;

  const say = (id, more) => word(`flows.chain.${id}`, more), percent = v => `${Math.round(100 * v)}%`, fill = () => ({ chips: PULL.chips.show(chips), groups: String(STAGES), inGroup: String(lies.each), at: String(here + 1), chipsWork: String(lies.work), chipsWait: String(chips - lies.work), n: String(want), asked: String(asked), mindTakes: percent(lies.mind), saidTakes: percent(lies.said) });
  /* the next larger machine, while there is one */
  const more = () => CHIPS[CHIPS.indexOf(chips) + 1];
  /* what happens now, for the chip that is seen */
  const telling = () => { const d = near(), on = Math.abs(d * PITCH) < WIDE / 2; return { on, text: say(took ? (mine > OVER && here < STAGES - 1 ? 'let' : 'used') : asked > want ? 'full' : came ? 'came' : small ? 'all' : on ? 'on' : 'waits', { ...fill(), k: String(USED.filter(s => s.x1 < mine * PITCH).length), strips: String(USED.length), to: String(here + 2) }) }; };
  /* its things, each a list of boxes */
  const of = kind => PARTS.filter(p => p.kind === kind).map(p => nm(p.x0, p.x1, 0.12, 0.12 + TALL[p.kind], p.z0, p.z1));
  const rowBox = () => { const d = near(), x = Math.abs(d) < FAR ? (d + slid) * PITCH : -SEEN + 1.4; return nm(x - 0.75, x + 0.75, RIDE - 0.6, RIDE + 0.6, BACK + 0.2, BACK + DEEP - 0.2); };
  const things = () => ({ row: [rowBox()], field: of('field'), memory: of('memory'), said: MEMORY.map(p => nm(p.x0, p.x1, 0.12, 1.12, p.z0 + (p.z1 - p.z0) * mind, p.z1)), middle: of('middle'), next: [nm(WIDE / 2 - 0.8, SEEN, 0, 1.1, BACK, BACK + DEEP), nm(-SEEN, -WIDE / 2 + 0.8, 0, 1.1, BACK, BACK + DEEP)], chain: [nm(-SEEN, SEEN, 0, 0.35, CHAIN - 0.1, FRONT - 0.2)] });
  const lay = () => { const k = () => more() ?? CHIPS[0]; return { says: () => say('more', { k: String(k()) }), do: () => tells?.('chips', k()) }; };   // with the most of them, back to the fewest
  const INTO = { go: 'blocks/larger~flows' };
  const spots = () => Object.entries(things()).map(([id, boxes]) => ({ id, name: { said: null }[id] === null ? null : id, boxes: ['memory', 'said'].includes(id) ? [boxes.slice(0, 9), boxes.slice(9)].map(l => l.reduce((a, q) => a.map((v, k) => (k % 2 ? Math.max : Math.min)(v, q[k])))) : boxes, at: middle(id === 'next' ? boxes.slice(0, 1) : boxes), fill: { ...fill(), k: String(here + 1) }, act: id === 'field' ? INTO : ['memory', 'said'].includes(id) && more() ? lay() : null, now: id === 'row' ? () => [rowBox()] : undefined }));
  const tileOf = p => { const x = p[0] / N, z = p[2] / N / deep, r = Math.floor((z - CHAIN + 0.1) / STEP), k = Math.floor((x + SEEN) / TILE); if (r < 0 || r >= ROWS || k < 0 || k >= IN_ROW) return null; const i = r * IN_ROW + (r % 2 ? IN_ROW - 1 - k : k); return i < STAGES ? i : null; };
  function pick(o, d, v) {
    if (shown < 1) return null;
    const t = things(), give = (id, boxes, act = null, more = {}) => ({ ...part('chip', id, { ...v, ...fill(), ...more }, 'flows'), boxes, proud: 0.03 * N, act });
    if (first(o, d, t.row)) return give('row', []);
    const low = onLevel(o, d, UP + 0.28 * N), i = low && tileOf(low);
    if (i !== null && i !== undefined) { const [x, z] = tileAt(i); return give('chain', [nm(x, x + TILE, 0.28, 0.32, z - 0.05, z + STEP - 0.21)], i === here ? null : { do: () => go(i) }, { k: String(i + 1) }); }
    for (const id of ['field', 'middle', 'said', 'memory']) { const hit = first(o, d, t[id]); if (hit) { const q = t[id][hit.i]; return give(id, [[q[0], q[1], q[3], q[3] + 0.03 * N, q[4], q[5]]], id === 'field' ? INTO : null); } }
    return first(o, d, t.next) ? give('next', []) : null;
  }
  /* the row of numbers taken hold of, or anything on the chip: it goes with the hand. Let go over the edge, the picture goes on to that chip. On the chain the
     chip that is seen is moved along it */
  function grab({ o, d }) {
    const hit = pick(o, d, {}), on = !hit && onLevel(o, d, UP + TOP * N);   // between two strips it is still the chip
    if (shown < 1 || (!hit && !(on && Math.abs(on[0]) < SEEN * N && on[2] > BACK * deep * N && on[2] < (BACK + DEEP) * deep * N))) return null;
    if (hit?.key === 'chain') return ray => { const p = onLevel(ray.o, ray.d, UP + 0.28 * N), i = p && tileOf(p); if (i !== null && i !== undefined && i !== here) { go(i); gone = i - 0.18; rests = PAUSE; } };
    const where = ray => onLevel(ray.o, ray.d, UP + RIDE * N)?.[0] / N;
    const from = where({ o, d });
    held = whileHeld(() => { held = false; });
    return ray => {
      const to = where(ray); if (!Number.isFinite(to) || (hand === null && Math.abs(to - from) < 0.3)) return;   // a click is no pull
      if (hand === null || !took) { const x = to / PITCH - slid, all = now(); mine = all.reduce((a, d) => (Math.abs(d - x) < Math.abs(a - x) ? d : a), 99); if (Math.abs(mine) > FAR) { mine = Math.max(-EDGE, Math.min(EDGE, x)); gone = here + mine; } }   // the nearest one comes; if none is on it just now, one is there
      /* as far as the picture goes, and neither before the first group nor behind the last */
      hand = Math.max(-EDGE, -0.55 - here, Math.min(EDGE, STAGES - 0.45 - here, to / PITCH - slid)); took = true; came = 0; rests = PAUSE; quiet = 0;
    };
  }
  function labels() {
    if (shown < 1) return [];
    const names = labelsOf('chip', 'flows'), l = (id, x, y, z, more) => ({ id, text: names[id], at: [x * N, UP + y * N, z * deep * N], w: 1, ...more }), f = fill(), all = { id: 'chain', text: say('all', f) }, wider = asked > want && more() && { id: 'next', text: say('more', { k: String(more()) }), is: 'does', do: lay().do, w: 1 };
    /* the name goes with the numbers, and gives way where others stand at the edge */
    const x = (near() + slid) * PITCH, row = { ...l('row', x, RIDE + 0.5, BACK), w: (small && wider ? 0 : smooth(small ? 4.5 : 11.5, small ? 3.5 : 9.5, x) * smooth(wider ? -8 : -WIDE / 2, wider ? -6 : 1 - WIDE / 2, x)) };
    const rests_ = 1 - smooth(0.02, 0.2, Math.abs(slid)), on = [row, l('field', -11.1, 1, BACK + DEEP * 0.25, { on: true, w: rests_ }), l('memory', 5, 1, BACK + DEEP * 0.25, { on: true, w: rests_ }), { ...l('next', WIDE / 2 + GAP / 2, 0.4, small ? BACK : BACK + 2.2), w: rests_ }];   // while the chips go by no name stands on another's place
    const wants = wider ? [{ ...wider, at: [(small ? -12.5 : -(WIDE + GAP) / 2) * N, UP + 0.7 * N, (small ? BACK * deep : BACK + 2.2) * N] }] : [];   // over those that wait
    if (small) return [...wants, ...on];
    return [...wants, ...(1 - lies.mind > 0.12 ? [l('said', SEEN + 0.4, 0.3, BACK + DEEP * 0.82, { beside: true, on: true })] : []), ...on, { ...l('chain', SEEN + 0.4, 0.3, CHAIN + STEP * 2.5, { beside: true, on: true }), ...all }];
  }
  const place = { group, update, holds, pick, grab, labels, bars: () => [], telling, spots, values: () => { const { n, ...more } = fill(); return more; },
    /* for the look check and the tests */
    to(i, d = 0) { took = false; hand = null; came = 0; here = i; slid = 0; gone = i + d; rests = 1e3; }, after(s) { rests = 0; for (let k = 0; k < s; k += 0.05) step(0.05); }, now: () => ({ gone, here, lit: lit.reduce((a, v) => a + v, 0), on: Math.abs(near() * PITCH) < WIDE / 2 }) };
  group.name = 'across'; group.userData.place = place;
  return place;
}
