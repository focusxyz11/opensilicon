/* One spot of a chip while it is made, as boxes, at any moment. The spot is the lab's own: the switch of
   places/switch/size.js among its neighbours, cut through the middle of its sheets as at Cutaway, and over it the three
   lowest layers of wire, whose sizes are published (places/chip/size.js). What stands here at the end is what stands there.

   A box is [x0, x1, y0, y1, z0, z1] in nanometres, x along the current, y up, z along the gate, and belongs to a material.
   build(i, p) gives all boxes while step i (engines/steps.js) is p done, 0 to 1. Every step is one of a few things a factory
   does: cover, print, carve, fill, polish. Pure: tested in node. */

import { sizesAt, isP } from '../switch/layout.js';
import { SIZE } from '../switch/size.js';
import { LAYERS as WIRING } from '../chip/size.js';
import { hash } from '../chip/blocks.js';
import { STEPS, LAYERS } from '../../engines/steps.js';

export const HALF = 110, BACK = -200, UNDER = -46;   // drawn: how large a spot is cut out: five gates, two and a half rows
const s = sizesAt(0), GATES = [-2, -1, 0, 1, 2].map(g => g * s.gatePitch), ROWS = [-160, -80, 0], GAPS = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map(g => g * s.gatePitch);
const TOP = s.rise + s.contact, SPILL = 7, RESIST = 8;   // drawn: how far a filling spills over, and how thick the film is that light changes
export const MASK_UP = 74;                              // drawn: how high the mask hangs. A real one is far away and four times as large
const AREA = [-HALF, HALF, BACK, 0];
const ease = x => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const span = (p, a, b) => ease((p - a) / (b - a));

/* the sizes of every layer of wire: from where its glass starts, where its trenches start, and its top */
export const WIRES = WIRING.slice(0, LAYERS).map((w, k) => ({ ...w, from: k ? WIRING[k - 1].y + WIRING[k - 1].tall : TOP, base: w.y, top: w.y + w.tall }));
export const FULL = WIRES.at(-1).top;

const clip = r => [Math.max(-HALF, r[0]), Math.min(HALF, r[1]), Math.max(BACK, r[2]), Math.min(0, r[3])];
const real = r => r[1] - r[0] > 0.01 && r[3] - r[2] > 0.01;
/* a rectangle of ground with holes in it, as rectangles */
export function less(area, holes) {
  const h = holes.map(r => [Math.max(area[0], r[0]), Math.min(area[1], r[1]), Math.max(area[2], r[2]), Math.min(area[3], r[3])]).filter(real), zs = [...new Set([area[2], area[3], ...h.flatMap(r => [r[2], r[3]])])].filter(z => z >= area[2] && z <= area[3]).sort((a, b) => a - b), out = [];
  for (let i = 0; i < zs.length - 1; i++) {
    const [z0, z1] = [zs[i], zs[i + 1]], mid = (z0 + z1) / 2, cut = h.filter(r => r[2] < mid && r[3] > mid).sort((a, b) => a[0] - b[0]);
    let x = area[0];
    for (const r of cut) { if (r[0] > x) out.push([x, r[0], z0, z1]); x = Math.max(x, r[1]); }
    if (x < area[1]) out.push([x, area[1], z0, z1]);
  }
  /* bands that are alike and touch are one */
  const joined = [];
  for (const r of out) { const m = joined.find(q => q[0] === r[0] && q[1] === r[1] && q[3] === r[2]); if (m) m[3] = r[3]; else joined.push([...r]); }
  return joined;
}

/* where the wires of a layer run, and where one stands on the layer under it */
export const tracks = WIRES.map((w, k) => {
  const out = [], half = w.wide / 2, along = w.along === 'x', [lo, hi] = along ? [BACK, 0] : [-HALF, HALF], way = along ? [-HALF, HALF] : [BACK, 0];
  for (let c = along ? 0 : -Math.floor(HALF / w.pitch) * w.pitch, j = 0; along ? c > lo - half : c <= hi + half; c += along ? -w.pitch : w.pitch, j++) {
    /* real wires come in pieces. The one along the cut is whole */
    const gap = j > 0 && hash(k, j, 1) < 0.55 ? way[0] + (0.25 + 0.5 * hash(k, j, 2)) * (way[1] - way[0]) : null;
    for (const [a, b] of gap === null ? [way] : [[way[0], gap - 9], [gap + 9, way[1]]]) out.push(clip(along ? [a, b, c - half, c + half] : [c - half, c + half, a, b]));
  }
  return out.filter(real);
});
const covers = (list, x, z) => list.some(r => x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3]);
export const vias = WIRES.map((w, k) => {
  if (!k) return [];
  const under = WIRES[k - 1], a = w.along === 'x' ? w : under, b = w.along === 'x' ? under : w, out = [], r = Math.min(w.wide, under.wide) / 2 - 1;
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 8; j++) {
    const x = i * b.pitch, z = -j * a.pitch;
    if (hash(k, i, j, 7) < (j ? 0.4 : 0.62) && covers(tracks[k], x, z) && covers(tracks[k - 1], x, z)) out.push(clip([x - r, x + r, z - r, z + r]));
  }
  return out.filter(real);
});
const plugs = GAPS.flatMap(x => ROWS.map(z => clip([x - 7, x + 7, z - s.plug, z + s.plug]))).filter(real);
const rowOf = c => [c - s.side, Math.min(0, c + s.side)], between = [[-180 - 20, -180], [-140, -100], [-60, -20]];
const LINES = GATES.map(x => [x - s.half, x + s.half, BACK, 0]);

export const MATTER = ['silicon', 'sige', 'sheet', 'standin', 'spacer', 'doped', 'glass', 'oxide', 'gate', 'contact', 'copper', 'resist', 'lit', 'mask', 'light'];
const at = Object.fromEntries(STEPS.filter(x => x.layer === undefined).map(x => [x.id, STEPS.indexOf(x)]));
const FIRST = STEPS.findIndex(x => x.layer === 0);

export function build(i, p) {
  const out = Object.fromEntries([...MATTER, 'bright'].map(m => [m, []]));
  const put = (m, r, y0, y1) => { const c = clip(r); if (real(c) && y1 - y0 > 0.02) out[m].push([c[0], c[1], y0, y1, c[2], c[3]]); };
  const done = id => (i > at[id] ? 1 : i === at[id] ? p : 0), D = id => ease(done(id)), past = id => i > at[id];
  /* light from a mask: the film goes on, the mask comes, and where its drawing is bright it throws light down. There the film stays, and the rest of it is
     washed off: as in the machine beside it (inside/print.js). open: where nothing shall stay. bright: what the mask is where it throws light */
  const print = (top, open, q) => {
    const film = span(q, 0, 0.18) * RESIST, gone = span(q, 0.78, 0.98), shine = span(q, 0.4, 0.5) * (1 - span(q, 0.7, 0.78)), hang = span(q, 0.16, 0.38) * (1 - span(q, 0.78, 1));
    const drawn = less(AREA, open);
    drawn.forEach(r => put(q > 0.44 ? 'lit' : 'resist', r, top, top + film));
    open.forEach(r => put('resist', r, top, top + film * (1 - gone)));
    if (hang > 0.01) { less([-HALF - 14, HALF + 14, BACK - 14, 14], drawn).forEach(r => out.mask.push([r[0], r[1], top + MASK_UP, top + MASK_UP + 7, r[2], r[3]])); drawn.forEach(r => out.bright.push([r[0], r[1], top + MASK_UP, top + MASK_UP + 6.4, r[2], r[3]])); }
    if (shine > 0.01) drawn.forEach(r => out.light.push([r[0], r[1], top + film, top + MASK_UP, r[2], r[3]]));
    return { hang, shine, from: top + MASK_UP };
  };
  const keep = (top, open, q) => { const h = RESIST * (1 - span(q, 0.8, 0.95)); less(AREA, open).forEach(r => put('lit', r, top, top + h)); };
  let show = { hang: 0, shine: 0 }, top = 0;

  put('silicon', AREA, UNDER, 0);

  /* the films, then the rows cut out of them, then their ends cut away between the gates */
  const films = s.sheetsTop * D('films'), low = films * (1 - D('rowsCarve')), ends = films * (1 - D('endsCarve')), tuck = s.innerSpacer * D('tuck'), free = span(done('free'), 0.06, 0.86);
  const stackOf = (r, h, core) => {
    for (let k = 0; k < s.sheets; k++) {
      const y = s.sheetY[k];
      /* every second film is only there to be taken out: first its ends, for the walls between, then all of it */
      if (!core) put('sige', r, y - s.sheetGap, Math.min(h, y));
      put('sheet', r, y, Math.min(h, y + s.sheetThick));
    }
  };
  if (i >= at.films) {
    for (const g of between) stackOf([-HALF, HALF, ...g], low);
    const cut = i >= at.endsCarve;
    for (const c of ROWS) {
      const z = rowOf(c);
      if (!cut) { stackOf([-HALF, HALF, ...z], films); continue; }
      for (const X of GAPS) stackOf([X - s.gatePitch / 2 + s.reach, X + s.gatePitch / 2 - s.reach, ...z], ends);
      for (const X of GATES) {
        stackOf([X - s.reach, X + s.reach, ...z], films, true);
        for (let k = 0; k < s.sheets; k++) {
          const y = s.sheetY[k], w = (s.side) * free, in_ = [X - s.reach + tuck, X + s.reach - tuck];
          if (free < 1) put('sige', [...in_, c - s.side + w, c + s.side - w], y - s.sheetGap, y);
          if (tuck > 0) { const f = span(done('tuck'), 0.5, 1) * s.innerSpacer; put('spacer', [X - s.reach, X - s.reach + f, ...z], y - s.sheetGap, y); put('spacer', [X + s.reach - f, X + s.reach, ...z], y - s.sheetGap, y); }
        }
      }
    }
    top = films;
  }

  /* the stand-in: a gate that is only there to keep the place, with a wall on each side */
  if (i >= at.standCover && !past('pull')) {
    const h = s.gateTop * D('standCover'), side = 1 - D('standCarve'), left = 1 - D('pull'), pour = (r, floor, to) => put('standin', r, floor, floor + Math.max(0, to - floor));
    const slab = (r, z) => { const floor = z === null ? 0 : s.sheetsTop; pour(r, floor, h * left); };
    for (const X of LINES) { between.forEach(g => slab([X[0], X[1], ...g], null)); ROWS.forEach(c => slab([X[0], X[1], ...rowOf(c)], c)); }
    if (side > 0) for (const X of less(AREA, LINES).map(r => [r[0], r[1]])) { between.forEach(g => pour([...X, ...g], 0, h * side)); ROWS.forEach(c => pour([...X, ...rowOf(c)], s.sheetsTop, s.sheetsTop + (h - s.sheetsTop) * side)); }
    top = Math.max(top, h);
  }
  if (i >= at.sides) {
    const h = s.gateTop * D('sides');
    for (const X of GATES) for (const e of [[X - s.reach, X - s.half], [X + s.half, X + s.reach]]) { between.forEach(g => put('spacer', [...e, ...g], 0, h)); ROWS.forEach(c => put('spacer', [...e, ...rowOf(c)], s.sheetsTop, h)); }
  }
  /* the two ends grow out of the sheets */
  if (i >= at.endsGrow) ROWS.forEach((c, r) => { for (const X of GAPS) put(isP(r - 2) ? 'sige' : 'doped', [X - s.gatePitch / 2 + s.reach, X + s.gatePitch / 2 - s.reach, ...rowOf(c)], 0, s.rise * D('endsGrow')); });

  /* glass in every gap, ground flat */
  if (i >= at.glass) {
    const q = done('glass'), h = q < 0.62 ? (s.gateTop + SPILL) * span(q, 0, 0.6) : s.gateTop + SPILL * (1 - span(q, 0.66, 0.94)), down = i === at.holes ? TOP - (TOP - s.rise) * span(p, 0.84, 1) : past('holes') ? s.rise : Infinity, hold = down < s.gateTop ? plugs : [];   // down: how deep the holes for the plugs have come
    for (const X of GAPS) {
      const e = [X - s.gatePitch / 2 + s.reach, X + s.gatePitch / 2 - s.reach];
      between.forEach(g => put('glass', [...e, ...g], 0, Math.min(h, s.gateTop)));
      ROWS.forEach(c => less([Math.max(-HALF, e[0]), Math.min(HALF, e[1]), ...rowOf(c)], hold).forEach(r => put('glass', r, s.rise, Math.min(h, s.gateTop))));
    }
    if (hold.length) plugs.forEach(r => put('glass', r, s.rise, down));
    if (h > s.gateTop + 0.2) put('glass', AREA, s.gateTop, h);
    top = Math.max(top, h);
  }

  /* the gate: a skin round every sheet, then metal in all that is left, over, under and between them */
  if (i >= at.wrap) {
    const q = done('wrap'), skin = s.oxide * span(q, 0, 0.25), h = q < 0.72 ? (s.gateTop + SPILL) * span(q, 0.2, 0.7) : s.gateTop + SPILL * (1 - span(q, 0.76, 0.95)), g = Math.min(h, s.gateTop);
    for (const X of GATES) {
      const e = [X - s.half, X + s.half];
      between.forEach(b => put('gate', [...e, b[0] + (b[0] > BACK ? skin : 0), b[1] - skin], 0, g));
      for (const c of ROWS) {
        const z = [c - s.side - skin, c + s.side + skin];
        for (let k = 0; k <= s.sheets; k++) put('gate', [...e, ...z], k ? s.sheetY[k - 1] + s.sheetThick + skin : 0, Math.min(g, k === s.sheets ? s.gateTop : s.sheetY[k] - skin));
        for (const y of s.sheetY) {
          put('oxide', [...e, ...rowOf(c)], y - skin, y); put('oxide', [...e, ...rowOf(c)], y + s.sheetThick, y + s.sheetThick + skin);
          put('oxide', [...e, z[0], c - s.side], y - skin, y + s.sheetThick + skin); put('oxide', [...e, c + s.side, z[1]], y - skin, y + s.sheetThick + skin);
        }
      }
    }
    if (h > s.gateTop + 0.2) put('gate', AREA, s.gateTop, h);
    top = Math.max(top, h);
  }

  /* the holes down to the ends, and metal in them */
  if (i >= at.holes) {
    const q = done('holes'), h = TOP * 1, cover = span(q, 0, 0.16), y1 = s.gateTop + (h - s.gateTop) * cover, deep = span(q, 0.84, 1);
    const cut = y1 - (y1 - s.rise) * deep;
    if (deep > 0) { less(AREA, plugs).forEach(r => put('glass', r, Math.max(s.gateTop, cut), y1)); if (cut > s.gateTop) put('glass', AREA, s.gateTop, cut); } else put('glass', AREA, s.gateTop, y1);
    if (!past('holes')) { const l = (q - 0.16) / 0.66; if (l > 0 && l < 1) show = print(y1, plugs, l); if (l >= 1) less(AREA, plugs).forEach(r => put('lit', r, y1, y1 + RESIST * (1 - deep))); }
    top = Math.max(top, y1);
  }
  if (i >= at.plugs) {
    const q = done('plugs'), f = span(q, 0, 0.6), over = SPILL * span(q, 0.45, 0.62) * (1 - span(q, 0.68, 0.94));
    plugs.forEach(r => put('contact', r, s.rise, s.rise + (TOP - s.rise) * f));
    if (over > 0.2) put('contact', AREA, TOP, TOP + over);
    top = Math.max(top, TOP + over);
  }

  /* and the wires: for every layer the same five things */
  for (let k = 0; k < LAYERS; k++) {
    const from = FIRST + k * 5;
    if (i < from) break;
    const w = WIRES[k], q = n => (i > from + n ? 1 : i === from + n ? p : 0), y1 = w.from + (w.top - w.from) * ease(q(0)), carved = ease(q(2)), full = ease(q(3)), flat = span(q(4), 0, 0.92);
    const bed = w.top - (w.top - w.base) * carved, pit = w.from + (w.base - w.from) * (1 - span(q(2), 0.6, 1));
    if (i <= from + 1) put('glass', AREA, w.from, y1);
    else {
      less(AREA, tracks[k]).forEach(r => put('glass', r, bed, w.top));
      less(AREA, k ? vias[k] : []).forEach(r => put('glass', r, w.from, Math.min(bed, k ? w.base : bed)));
      if (k) { vias[k].forEach(r => put('glass', r, w.from, pit)); if (bed > w.base) put('glass', AREA, w.base, bed); }
    }
    if (i === from + 1) show = print(w.top, tracks[k], p);
    if (i === from + 2) keep(w.top, tracks[k], p);
    if (full > 0) {
      const h = w.from + (w.top - w.from) * span(q(3), 0, 0.7), over = SPILL * span(q(3), 0.62, 1) * (1 - flat);
      vias[k].forEach(r => put('copper', r, w.from, Math.min(h, w.base)));
      tracks[k].forEach(r => put('copper', r, w.base, Math.max(w.base, h)));
      if (over > 0.2) put('copper', AREA, w.top, w.top + over);
      top = Math.max(top, w.top + over);
    }
    top = Math.max(top, y1);
  }

  if (i === at.rowsPrint) show = print(s.sheetsTop, between.map(g => [-HALF, HALF, ...g]), p);
  if (i === at.rowsCarve) keep(s.sheetsTop, between.map(g => [-HALF, HALF, ...g]), p);
  if (i === at.standPrint) show = print(s.gateTop, less(AREA, LINES), p);
  if (i === at.standCarve) keep(s.gateTop, less(AREA, LINES), p);
  return { boxes: out, top, ...show, hot: i === at.flash ? Math.sin(Math.PI * Math.min(1, p * 1.02)) : 0 };
}

/* the most boxes each material ever needs, so that each can be one mesh */
export const COUNT = (() => { const n = Object.fromEntries([...MATTER, 'bright'].map(m => [m, 1])); STEPS.forEach((_, i) => { for (const p of [0, 0.3, 0.45, 0.6, 0.9, 0.95, 1]) { const { boxes } = build(i, p); for (const m in n) n[m] = Math.max(n[m], boxes[m].length); } }); return n; })();
export const START = at;
export const HEIGHT = SIZE.rise;
