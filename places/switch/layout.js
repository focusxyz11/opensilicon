/* The switch among its neighbours, as boxes: seven gates along the current, three stacks of sheets along each gate,
   on a block of silicon. Every part is a box [x0, x1, y0, y1, z0, z1] in nanometres, named by its material, with
   x along the current, y up and z along the gate; the switch in focus is the middle gate over the middle stack, at
   the origin. No two boxes overlap, so a flat cut at any z shows a clean section. The number of boxes never depends
   on the sizes, so the picture can ease from true size to the bent sizes of Larger than life without a part
   appearing or vanishing. Pure: tested in node. */

import { SIZE, BENT } from './size.js';

export const GATES = [-3, -2, -1, 0, 1, 2, 3];
export const ROWS = [-1, 0, 1];
export const DEPTH = 125;      // drawn: the block reaches this far along the gates, each side
export const PLINTH = 26;      // drawn: the thickness of the silicon block shown

/* the sizes at a bend from 0 (true size) to 1 (Larger than life) */
export function sizesAt(bend = 0) {
  const b = Math.max(0, Math.min(1, bend)), mix = k => SIZE[k] + (BENT[k] - SIZE[k]) * b;
  const s = { ...SIZE, oxide: mix('oxide'), sheetThick: mix('sheetThick'), sheetGap: mix('sheetGap') };
  s.sheetY = Array.from({ length: s.sheets }, (_, i) => s.sheetGap + i * (s.sheetThick + s.sheetGap));   // each sheet's underside
  s.sheetsTop = s.sheetY.at(-1) + s.sheetThick;
  s.gateTop = s.sheetsTop + 14;                 // drawn: the gate metal above the top sheet
  s.rise = s.sheetsTop + (SIZE.rise - (SIZE.sheets * (SIZE.sheetThick + SIZE.sheetGap)));
  s.half = s.gateLength / 2;                    // from a gate's middle to its edge
  s.reach = s.half + s.innerSpacer;             // and to where the source or drain begins
  s.side = s.sheetWidth / 2;
  return s;
}

export function layout(bend = 0) {
  const s = sizesAt(bend), ox = s.oxide;
  const parts = { silicon: [], gate: [], sheet: [], oxide: [], doped: [], spacer: [], contact: [], copper: [] };
  const end = GATES.at(-1) * s.gatePitch + s.gatePitch - s.reach;
  parts.silicon.push([-end, end, -PLINTH, 0, -DEPTH, DEPTH]);

  /* along a gate, the stretches with no sheets under it: before the first stack, between stacks, after the last */
  const rowZ = ROWS.map(r => r * s.rowPitch);
  const bare = [];
  let z = -DEPTH;
  for (const c of rowZ) { bare.push([z, c - s.side - ox]); z = c + s.side + ox; }
  bare.push([z, DEPTH]);
  const open = [];   // the same stretches for the spacers, which have no oxide skin
  z = -DEPTH;
  for (const c of rowZ) { open.push([z, c - s.side]); z = c + s.side; }
  open.push([z, DEPTH]);

  for (const g of GATES) {
    const X = g * s.gatePitch;
    for (const [z0, z1] of bare) parts.gate.push([X - s.half, X + s.half, 0, s.gateTop, z0, z1]);
    for (const dir of [-1, 1]) {
      const x0 = dir < 0 ? X - s.reach : X + s.half, x1 = dir < 0 ? X - s.half : X + s.reach;
      for (const [z0, z1] of open) parts.spacer.push([x0, x1, 0, s.gateTop, z0, z1]);
    }
    for (const c of rowZ) {
      /* the gate metal under, between and over the sheets */
      for (let i = 0; i <= s.sheets; i++) {
        const y0 = i === 0 ? 0 : s.sheetY[i - 1] + s.sheetThick + ox, y1 = i === s.sheets ? s.gateTop : s.sheetY[i] - ox;
        parts.gate.push([X - s.half, X + s.half, y0, y1, c - s.side - ox, c + s.side + ox]);
      }
      for (let i = 0; i < s.sheets; i++) {
        const y0 = s.sheetY[i], y1 = y0 + s.sheetThick;
        parts.sheet.push([X - s.reach, X + s.reach, y0, y1, c - s.side, c + s.side]);
        /* the oxide skin round the sheet, where the gate wraps it: under, over and on both sides */
        parts.oxide.push([X - s.half, X + s.half, y0 - ox, y0, c - s.side, c + s.side]);
        parts.oxide.push([X - s.half, X + s.half, y1, y1 + ox, c - s.side, c + s.side]);
        parts.oxide.push([X - s.half, X + s.half, y0 - ox, y1 + ox, c - s.side - ox, c - s.side]);
        parts.oxide.push([X - s.half, X + s.half, y0 - ox, y1 + ox, c + s.side, c + s.side + ox]);
      }
      for (const dir of [-1, 1]) {
        const x0 = dir < 0 ? X - s.reach : X + s.half, x1 = dir < 0 ? X - s.half : X + s.reach;
        /* the inner spacers between the sheets, and the gate's own spacer above the top sheet */
        for (let i = 0; i < s.sheets; i++) parts.spacer.push([x0, x1, i === 0 ? 0 : s.sheetY[i - 1] + s.sheetThick, s.sheetY[i], c - s.side, c + s.side]);
        parts.spacer.push([x0, x1, s.sheetsTop, s.gateTop, c - s.side, c + s.side]);
      }
    }
  }

  /* between each pair of gates, and past the last gate at each end: source or drain, its contact, the copper above */
  for (let g = GATES[0] - 1; g <= GATES.at(-1); g++) {
    const x0 = g * s.gatePitch + s.reach, x1 = (g + 1) * s.gatePitch - s.reach, mid = (x0 + x1) / 2;
    for (const c of rowZ) {
      parts.doped.push([x0, x1, 0, s.rise, c - s.side, c + s.side]);
      parts.contact.push([mid - 7, mid + 7, s.rise, s.rise + s.contact, c - 12, c + 12]);
    }
    parts.copper.push([mid - 9, mid + 9, s.rise + s.contact, s.rise + s.contact + s.wire, -DEPTH, DEPTH]);
  }
  return { parts, sizes: s };
}

/* a flat cut: everything in front of z = at is gone; a box wholly in front comes back as null */
export const cutBox = (b, at) => (b[4] >= at ? null : [b[0], b[1], b[2], b[3], b[4], Math.min(b[5], at)]);
