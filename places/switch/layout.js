/* The switch among its neighbours, as boxes. Every part is a box [x0, x1, y0, y1, z0, z1] in nanometres, named by
   its material, with x along the current, y up and z along the gate; the switch in focus is the middle gate over the
   middle stack of sheets, at the origin. The neighbours go on in every direction: the eleven gates and three stacks
   round the middle are drawn in full (`parts`), and the field beyond them, out to FIELD each way, is drawn from
   outside only (`far`), since nothing ever looks inside it. No two boxes overlap, so a flat cut at any z shows a
   clean section. The number of boxes never depends on the sizes, so the picture can ease from true size to the bent
   sizes of Larger than life without a part appearing or vanishing. Pure: tested in node. */

import { SIZE, BENT } from './size.js';

export const GATES = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
export const ROWS = [-1, 0, 1];
export const FAR_GATES = 50, FAR_ROWS = 27;   // drawn: how many gates and stacks the field reaches, each way
export const FIELD = 2200;     // drawn: how far the field is drawn, each way; the haze takes it before its edge, on the way down too
export const DEPTH = 1190;     // where a cut starts from: in front of everything the picture shows at the switch
export const DEEP = 300;       // drawn: how much of the silicon under the switches is drawn
export const BARED = -140;     // drawn: the first copper wires are lifted off in front of here, so the switches show

/* the sizes at a bend from 0 (true size) to 1 (Larger than life). made: what the hand has changed in it, { skin, long } in nm (places/hold) */
export function sizesAt(bend = 0, { skin = SIZE.oxide, long = SIZE.gateLength } = {}) {
  const b = Math.max(0, Math.min(1, bend)), mix = k => SIZE[k] + (BENT[k] - SIZE[k]) * b;
  const s = { ...SIZE, gateLength: long, oxide: mix('oxide') * skin / SIZE.oxide, sheetThick: mix('sheetThick'), sheetGap: mix('sheetGap') };
  s.sheetY = Array.from({ length: s.sheets }, (_, i) => s.sheetGap + i * (s.sheetThick + s.sheetGap));   // each sheet's underside
  s.sheetsTop = s.sheetY.at(-1) + s.sheetThick;
  s.gateTop = s.sheetsTop + 14;                 // drawn: the gate metal above the top sheet
  s.rise = s.sheetsTop + (SIZE.rise - (SIZE.sheets * (SIZE.sheetThick + SIZE.sheetGap)));
  s.half = s.gateLength / 2;                    // from a gate's middle to its edge
  s.reach = s.half + s.innerSpacer;             // and to where the source or drain begins
  s.side = s.sheetWidth / 2;
  return s;
}

/* rows come in pairs that share a rail: n, p, p, n, and so on. Row 0, the switch's own, is an n row. */
export const isP = r => [1, 2].includes(((r % 4) + 4) % 4);

export function layout(bend = 0, made = {}) {
  const s = sizesAt(bend, made), ox = s.oxide;
  const mk = () => ({ silicon: [], gate: [], sheet: [], oxide: [], doped: [], sige: [], spacer: [], contact: [], copper: [] });   // no top coat here: places/chip
  const parts = mk(), far = mk();
  parts.silicon.push([-FIELD, FIELD, -DEEP, 0, -FIELD, FIELD]);

  /* along a gate, the stretches with no sheets drawn under it: before the first stack, between stacks, after the last */
  const rowZ = ROWS.map(r => r * s.rowPitch);
  const bare = [];
  let z = -FIELD;
  for (const c of rowZ) { bare.push([z, c - s.side - ox]); z = c + s.side + ox; }
  bare.push([z, FIELD]);
  const open = [];   // the same stretches for the spacers, which have no oxide skin
  z = -FIELD;
  for (const c of rowZ) { open.push([z, c - s.side]); z = c + s.side; }
  open.push([z, FIELD]);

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

  /* the gates of the field beyond, from outside: the metal and its two spacers, the whole length */
  for (let g = -FAR_GATES; g <= FAR_GATES; g++) {
    if (g >= GATES[0] && g <= GATES.at(-1)) continue;
    const X = g * s.gatePitch;
    far.gate.push([X - s.half, X + s.half, 0, s.gateTop, -FIELD, FIELD]);
    far.spacer.push([X - s.reach, X - s.half, 0, s.gateTop, -FIELD, FIELD], [X + s.half, X + s.reach, 0, s.gateTop, -FIELD, FIELD]);
  }

  /* between each pair of gates: source or drain, its contact, the copper above; in full round the middle, and the
     same from outside in the field */
  for (let g = -FAR_GATES - 1; g <= FAR_GATES; g++) {
    const x0 = g * s.gatePitch + s.reach, x1 = (g + 1) * s.gatePitch - s.reach, mid = (x0 + x1) / 2;
    const near = g >= GATES[0] - 1 && g <= GATES.at(-1);
    for (let r = -FAR_ROWS; r <= FAR_ROWS; r++) {
      const c = r * s.rowPitch, to = near && ROWS.includes(r) ? parts : far;
      to[isP(r) ? 'sige' : 'doped'].push([x0, x1, 0, s.rise, c - s.side, c + s.side]);
      to.contact.push([mid - 7, mid + 7, s.rise, s.rise + s.contact, c - s.plug, c + s.plug]);
    }
  }
  /* the first copper wires, the lowest layer of the wiring: they run across the gates, and those in front of BARED
     are lifted off with the rest of the wiring (places/chip) */
  for (let k = 0; BARED - s.wirePitch * (k + 0.75) > -FIELD; k++) {
    const zc = BARED - s.wirePitch * (k + 0.25);
    /* real wires come in pieces, and some tracks are empty for a stretch; every ninth is a rail, unbroken. Drawn */
    const put = (x0, x1) => far.copper.push([x0, x1, s.rise + s.contact, s.rise + s.contact + s.wire, zc - s.wirePitch / 4, zc + s.wirePitch / 4]);
    if (k % 9 === 0) { put(-FIELD, FIELD); continue; }
    const step = 420 + 90 * (Math.floor(k / 2) % 4), off = (Math.floor(k / 2) * 197) % step;
    for (let c = 0, x = -FIELD - off; x < FIELD; c++, x += step) {
      if ((Math.floor(k / 2) * 7 + c * 5) % 9 > 4) continue;
      const x0 = Math.max(-FIELD, x + (k * 53) % 60), x1 = Math.min(FIELD, x + step - 30 - (k * 31) % 70);
      if (x1 > x0) put(x0, x1);
    }
  }
  return { parts, far, sizes: s };
}

/* a level cut: everything above y = at is gone */
export const lidBox = (b, at) => (!b || b[2] >= at ? null : [b[0], b[1], b[2], Math.min(b[3], at), b[4], b[5]]);
/* a flat cut: everything in front of z = at is gone; a box wholly in front comes back as null */
export const cutBox = (b, at) => (b[4] >= at ? null : [b[0], b[1], b[2], b[3], b[4], Math.min(b[5], at)]);
