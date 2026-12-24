/* Every box the machine is made of, in millimetres (size.js): { look, box, tone, heat, cooler }. look: a material of LOOKS;
   tone: how much lighter or darker than it; heat: which thing's heat it shows, and how much of it; cooler: which of the
   eight it lifts with. Seams, screws and connectors are drawn: they say how large it is. Pure: tested in node. */

import { BOX, BACK, FRONT, NEAR, FAR, FLOOR, LID, TOP, BOARD, MODULES, OPEN, PACKAGE, SWITCHES, PAIRS, SUPPLIES, SHELVES, MAIN, PROCESSORS, STICKS, CARDS, own, cooler } from './size.js';
import { chance } from '../stack/parts.js';

/* a cooler, `b` its outline: a foot that takes the heat up, fins that stand along the wind, and a plain cover over them.
   Few and thick: as many as the real one has would only shimmer */
export function coolerOf(b, { fins = 11, foot = 10, look = 'fin', cover = 'cover', copper = true } = {}) {
  const [x0, x1, y0, y1, z0, z1] = b, out = [], n = fins, w = (z1 - z0 - 3) / n;
  if (copper) out.push(['copper', [x0 + 1, x1 - 1, y0, y0 + 5, z0 + 1, z1 - 1], 0.85, 1]);
  out.push([cover, [x0 + 1, x1 - 1, y0 + (copper ? 5 : 0), y0 + foot, z0 + 1, z1 - 1], 0.92, 1]);
  for (let k = 0; k < n; k++) out.push([look, [x0 + 2, x1 - 2, y0 + foot, y1 - 1.6, z0 + 1.5 + (k + 0.5) * w - 1.5, z0 + 1.5 + (k + 0.5) * w + 1.5], 0.94 + 0.08 * chance(k, 9), 0.95]);
  /* the cover: a lid that leaves the fins' ends free, and a side to the left and the right */
  out.push([cover, [x0 + 13, x1 - 13, y1 - 1.6, y1, z0, z1], 1, 0.84], [cover, [x0, x1, y0 + foot + 3, y1 - 1, z0, z0 + 1.4], 0.84, 0.9], [cover, [x0, x1, y0 + foot + 3, y1 - 1, z1 - 1.4, z1], 0.84, 0.9]);
  return out;
}
/* a package as it lies under its cooler: its board with a metal frame, the chip, five stacks of memory and a blank */
export function packageOf(x, z) {
  const { side, under, frame, chip, thick, stack } = PACKAGE, h = side / 2, at = (a, b, y0, y1, c, d) => [x + a, x + b, y0, y1, z + c, z + d], out = [['substrate', at(-h, h, under, -thick - 0.5, -h, h), 1, 0.7]];
  const [w, l] = [chip[0] / 2, chip[1] / 2], s = w + 0.5;
  out.push(['silicon', at(-s - stack - 1, s + stack + 1, -thick - 0.5, -thick, -l - 3.5, l + 3.5), 0.62, 0.8], ['die', at(-w, w, -thick, 0, -l, l), 1, 1.55]);
  for (const k of [-1, 1]) for (let i = -1; i <= 1; i++) { const c = k * (s + stack / 2), d = i * (stack + 0.6); out.push(['silicon', at(c - stack / 2, c + stack / 2, -thick, -0.05, d - stack / 2, d + stack / 2), k > 0 && i < 0 ? 0.5 : 0.86, 0.55]); }
  for (const k of [-1, 1]) out.push(['metal', at(-h, h, -thick - 0.5, -0.1, Math.min(k * h, k * (h - frame)), Math.max(k * h, k * (h - frame))), 1, 0.4], ['metal', at(Math.min(k * h, k * (h - frame)), Math.max(k * h, k * (h - frame)), -thick - 0.5, -0.1, -h + frame, h - frame), 1, 0.4]);
  return out;
}

export function build() {
  const out = [], add = (look, box, tone = 1, heat = null, of = null) => out.push({ look, box, tone, heat, cooler: of });
  const [bx0, bx1, by0, by1, bz0, bz1] = BOARD, T = 2;

  /* the case: a floor, the far side, the back, thin edges where the lid and the near side were */
  add('case', [BACK, FRONT, FLOOR, FLOOR + T, FAR, NEAR], 1);
  add('inside', [BACK, FRONT, FLOOR + T, LID, FAR, FAR + T], 1);
  add('case', [BACK, FRONT, FLOOR, FLOOR + 8, NEAR - T, NEAR], 1.1);
  add('case', [BACK, FRONT, LID - 5, LID, FAR, FAR + 7], 1.1);
  add('case', [BACK, BACK + 12, FLOOR + 8, LID, NEAR - T, NEAR], 1.1);
  /* the back: a frame, and bars between which the air goes out */
  for (const y of [FLOOR + T, FLOOR + 72, SHELVES.packages - 4, LID - 6]) add('case', [BACK, BACK + T, y, y + 6, FAR, NEAR], 1);
  for (let k = 0; k < 22; k++) { const z = FAR + 10 + k * (NEAR - FAR - 20) / 21; add('case', [BACK, BACK + T, SHELVES.packages, LID, z - 4.5, z + 4.5], 0.9, ['air', 1]); }
  for (const k of [-1, 1]) { const z = (FAR + NEAR) / 2 + k * 150; add('metal', [BACK - 26, BACK - 20, TOP - 62, TOP - 54, z - 46, z + 46], 0.8); for (const e of [-1, 1]) add('metal', [BACK - 24, BACK, TOP - 62, TOP - 54, z + e * 43 - 3, z + e * 43 + 3], 0.8); }

  /* the far side is folded sheet: a rib now and then, and a row of rivets */
  for (let k = 0; k < 9; k++) { const x = BACK + 48 + k * 86; if (x < FRONT - 140) { add('inside', [x - 5, x + 5, SHELVES.packages + 8, LID - 14, FAR + T, FAR + T + 2.4], 1.18); add('metal', [x + 40, x + 44, LID - 22, LID - 18, FAR + T, FAR + T + 1.4], 0.7); } }

  /* two shelves: one for the computer, one for the packages */
  for (const [y, x1] of [[SHELVES.computer, FRONT - 128], [SHELVES.packages, FRONT - 128]]) { add('inside', [BACK + T, x1, y, y + T, FAR + T, NEAR - 6], 0.95); add('metal', [BACK + T, x1, y - 3, y + T + 1, NEAR - 6, NEAR - 4], 0.62); }

  /* the great board: what it is joined with at its two ends, small parts in rows, screws */
  add('board', BOARD, 1, ['board', 0.6]);
  for (let k = 0; k < 8; k++) { const z = bz0 + 28 + k * (bz1 - bz0 - 56) / 7; add('plastic', [bx1 - 22, bx1 - 6, by1, by1 + 12, z - 19, z + 19], 1.2, ['board', 0.4]); }
  for (const x of [bx0 + 4, bx0 + 180, bx1 - 34]) for (const z of [bz0 + 5, bz1 - 5]) add('metal', [x - 3, x + 3, by1, by1 + 2.4, z - 3, z + 3], 1.2);

  /* eight packages, each on a board of its own, with what feeds it before and behind it; seven under coolers */
  MODULES.forEach((m, i) => {
    const o = own(m), y = o[3], heat = ['package', 0.55], dx = x => m.x + x, dz = z => m.z + z;
    add('board', o, 1.12, ['package', 0.35]);
    for (const x of [-40, 40]) add('plastic', [dx(x) - 14, dx(x) + 14, by1, o[2], dz(-38), dz(38)], 0.9);
    if (i !== OPEN) for (const [look, b, tone, h] of packageOf(m.x, m.z)) add(look, b, tone, ['package', h]);
    for (const s of [-1, 1]) {
      for (let r = 0; r < 2; r++) for (let k = 0; k < 9; k++) { const x = dx(s * (39 + r * 13)), z = dz(-42 + k * 10.5); add('part', [x - 4.6, x + 4.6, y, y + 1.7, z - 4.2, z + 4.2], 0.9 + 0.25 * chance(k, r + 3), heat); }
      for (let k = 0; k < 12; k++) { const x = dx(s * 65), z = dz(-41 + k * 7.45); add('metal', [x - 2, x + 2, y, y + 1.2, z - 1.6, z + 1.6], 0.9, heat); }
      for (let k = 0; k < 2; k++) { const z = dz(k ? 45 : -45); add('metal', [dx(s * 76) - 3, dx(s * 76) + 3, y, y + 2, z - 3, z + 3], 1.25); add('part', [dx(s * 15) - 9, dx(s * 15) + 9, y, y + 1.2, dz(k ? 38 : -38) - 3, dz(k ? 38 : -38) + 3], 1.1, heat); }
    }
    if (i === OPEN) return;
    const c = cooler(m);
    for (const [look, b, tone, h] of coolerOf(c)) add(look, b, tone * (0.97 + 0.05 * chance(i, 2)), ['package', h], i);
    for (const x of [-1, 1]) for (const z of [-1, 1]) add('plastic', [m.x + x * 68 - 3.2, m.x + x * 68 + 3.2, TOP, TOP + 0.8, m.z + z * 38 - 3.2, m.z + z * 38 + 3.2], 1, null, i);
  });

  /* the four switches */
  SWITCHES.forEach((b, i) => {
    add('part', [b[0] + 40, b[1] - 40, by1, by1 + 4, b[4] + 14, b[5] - 14], 1, ['between', 1]);
    for (const [look, c, tone, h] of coolerOf([b[0], b[1], by1 + 4, b[3], b[4], b[5]], { fins: 9, foot: 6, look: 'dull', cover: 'dull', copper: false })) add(look, c, tone * (0.96 + 0.08 * chance(i, 7)), ['between', h]);
  });
  for (let i = 0; i < 26; i++) { const x = 90 + 3 + (i % 2) * 8, z = bz0 + 12 + i * 15.6; add('part', [x - 3, x + 3, by1, by1 + 3 + 3 * chance(i, 4), z - 4, z + 4], 1, ['board', 0.5]); }

  /* the fans' housings: walls between them, a plate behind; what turns is round (round.js) */
  PAIRS.forEach(([x0, x1, y0, y1, z0, z1], i) => {
    const mid = (x0 + x1) / 2, side = i % 4 === 0;
    for (const [a, b] of [[x0, mid - 2], [mid + 2, x1 - 3]]) {
      add('plastic', [a, b, y0, y0 + 3, z0, z1], 1, ['fans', 1]); add('plastic', [a, b, y1 - 3, y1, z0, z1], 1.05, ['fans', 1]);
      add('plastic', [a, b, y0 + 3, y1 - 3, z0, z0 + 3], 1, ['fans', 1]); add('plastic', [a, b, y0 + 3, y1 - 3, z1 - 3, z1], 1.05, ['fans', 1]);
    }
    add('plastic', [mid - 2, mid + 2, y0 + 3, y1 - 3, z0 + 3, z1 - 3], 0.5);
    add('plastic', [x0, x0 + 3, y0 + 3, y1 - 3, z0 + 3, z1 - 3], 0.7, ['fans', 1]);
    /* the uppermost are drawn out upward: each has a strap, a seam and two screws on it. On the side taken off one sees them end on */
    if (i >= 8) { add('metal', [mid - 34, mid + 34, y1 - 1, y1 + 0.5, (z0 + z1) / 2 - 8, (z0 + z1) / 2 + 8], 0.5); for (const e of [-1, 1]) add('metal', [mid + e * 46 - 3, mid + e * 46 + 3, y1 - 1, y1 + 0.5, (z0 + z1) / 2 - 3, (z0 + z1) / 2 + 3], 1); }
    if (side) for (const e of [-1, 1]) { add('case', [mid + e * 29 - 15, mid + e * 29 + 15, y0 + 26, y1 - 26, z1 - 0.4, z1 + 0.5], 1); add('metal', [mid + e * 53 - 2.5, mid + e * 53 + 2.5, y0 + 8, y0 + 13, z1 - 0.4, z1 + 0.6], 0.9); }
  });
  add('inside', [FRONT - 132, FRONT - 129, FLOOR + T, SHELVES.packages - 6, FAR + T, NEAR - 4], 0.8);

  /* the supplies: plain metal boxes, each with a fan's grille and a grip at the back */
  SUPPLIES.forEach(([x0, x1, y0, y1, z0, z1], i) => {
    add('metal', [x0, x1, y0, y1, z0, z1], 0.66 + 0.06 * chance(i, 6), ['supply', 1]);
    add('plastic', [x1, x1 + 12, y0 + 10, y1 - 12, z0 + 10, z1 - 10], 1, ['supply', 0.5]);
    add('case', [x0 - 20, x0 - 15, y0 + 12, y1 - 12, z1 - 14, z1 - 9], 1.2);
    if (i === 0) { for (let k = 0; k < 9; k++) add('plastic', [x0 + 24 + k * 9, x0 + 28 + k * 9, y0 + 16, y1 - 16, z1 - 0.4, z1 + 0.5], 0.8); add('part', [x1 - 86, x1 - 26, y0 + 18, y1 - 18, z1 - 0.4, z1 + 0.4], 1.6); }
  });
  /* and what carries their current forward and up to the board: thick bars of copper */
  const px = SUPPLIES[0][1] + 12, low = SUPPLIES[0][2];
  add('board', [px + 6, FRONT - 140, low + 4, low + 7, FAR + 10, NEAR - 10], 1, ['supply', 0.4]);
  for (let k = 0; k < 3; k++) { const z = NEAR - 34 - k * 40; add('copper', [px, bx1 - 2, low + 12 + k * 4, low + 18 + k * 4, z - 9, z + 9], 0.68, ['supply', 0.7]); }
  for (let k = 0; k < 7; k++) add('part', [px + 60 + k * 62, px + 92 + k * 62, low + 7, low + 24 + 10 * chance(k, 8), NEAR - 138, NEAR - 112], 1.1, ['supply', 0.5]);
  for (let k = 0; k < 2; k++) { const z = NEAR - 34 - k * 40; add('copper', [bx1 - 6, bx1 + 1, low + 12 + k * 4, BOARD[2], z - 9, z + 9], 0.7, ['supply', 0.7]); }

  /* the computer: its board, two processors under low coolers, their sticks, the cards at the back */
  add('board', MAIN, 1.05, ['board', 0.6]);
  PROCESSORS.forEach(b => { add('metal', [b[0] - 3, b[1] + 3, b[2], b[2] + 5, b[4] - 2, b[5] + 2], 0.8, ['processor', 1]); for (const [look, c, tone, h] of coolerOf([b[0], b[1], b[2] + 5, b[3], b[4], b[5]], { fins: 8, foot: 6 })) add(look, c, tone * 0.94, ['processor', h]); });
  STICKS.forEach((b, i) => {
    add('plastic', [b[0] - 5, b[1] + 5, MAIN[3], MAIN[3] + 7, b[4] - 1, b[5] + 1], 1.1);
    add('board', b, 1.3, ['stick', 1]);
    add('metal', [b[0] + 3, b[1] - 3, b[3] - 0.4, b[3] + 0.6, b[4] + 1, b[5] - 1], 0.7, ['stick', 1]);
    if (i % 16 === 0) return;
    if (i === 7) for (let k = 0; k < 10; k++) { const x = b[0] + 8 + k * 12.6 + (k > 4 ? 4 : 0); add('part', [x, x + 9, b[2] + 9, b[3] - 5, b[5] - 0.2, b[5] + 1], 0.8, ['stick', 1]); }
  });
  CARDS.forEach(([x0, x1, y0, y1, z0, z1], i) => {
    add('board', [x0 + 3, x1, y0, y1, z0 + 7, z0 + 9], 1.2, ['card', 0.7]);
    add('dull', [x0 + 40, x1 - 26, y0 + 12, y1 - 8, z0 + 9, z1], 0.95 + 0.1 * chance(i, 3), ['card', 1]);
    add('metal', [x0 + 2, x0 + 34, y0 + 16, y1 - 14, z0 + 9, z1 - 1], 0.9, ['card', 0.6]);
    add('metal', [x0 - 4, x0 - 1, y0 - 6, y1 + 6, z0 - 1, z1 + 1], 0.8);
    add('plastic', [x0 + 40, x1 - 12, MAIN[3], y0, z0 + 5, z0 + 11], 1);
  });
  /* what else such a board carries: plain blocks, few */
  for (let i = 0; i < 46; i++) {
    const x = -250 + Math.floor(i / 4) * 17 + 6 * chance(i, 1), z = MAIN[5] - 12 - (i % 4) * 20 - 8 * chance(i, 2), a = 2.5 + 3.5 * chance(i, 3), c = 2.5 + 4 * chance(i, 4);
    if (x > -34) break;
    add(i % 9 === 4 ? 'metal' : 'part', [x - a, x + a, MAIN[3], MAIN[3] + 1.5 + 5 * chance(i, 5) ** 2, z - c, z + c], 1, ['board', 0.5]);
  }
  add('dull', [-206, -158, MAIN[3], MAIN[3] + 16, MAIN[5] - 170, MAIN[5] - 122], 1, ['board', 1]);
  for (let k = 0; k < 6; k++) { const z = MAIN[5] - 24 - k * 14; add('plastic', [MAIN[1] - 40, MAIN[1] - 10, MAIN[3], MAIN[3] + 11, z - 5, z + 5], 1.15); }
  return out;
}
export const inBox = b => b[0] >= BOX[0] - 30 && b[1] <= BOX[1] + 1e-6 && b[2] >= BOX[2] - 1e-6 && b[3] <= BOX[3] + 1e-6 && b[4] >= BOX[4] - 1e-6 && b[5] <= BOX[5] + 1e-6;   // a grip stands out at the back
