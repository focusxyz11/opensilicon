/* One style per level of visualization, written once; every place at a level uses it and nothing else (the core,
   "Levels of visualization"; the board's style sheet). A place never chooses a colour: it names a material, and the
   level says how that material looks. Because a level is a dial, the styles blend: styleAt(weights) is the look at
   any point between two levels, so a change of level is one continuous change of look.

   Real: true materials under studio light. Cutaway: one plain matte colour per material. Larger than life:
   what stands still goes pale, and only what moves or pushes has colour. Idea: paper-white solids, ink lines, one accent.
   At the two levels between, only what the place is about has colour: its neighbours rest (kit/boxes.js, rest).
   What flows keeps its colour at every level, so an electron looks the same wherever it appears. Pure: tested in node. */

import { LEVEL_IDS } from './levels.js';

/* every material a place may name */
export const MATERIALS = ['silicon', 'gate', 'sheet', 'oxide', 'doped', 'spacer', 'contact', 'copper', 'coat', 'sige'];

/* what flows, the same at every level */
export const FLOWS = { electron: '#14aee8', heat: '#f0642f' };

/* heat, from a little to the most, on a world gone quiet: the deeper, the more */
export const HEATS = ['#ecc09a', '#ea6a2c', '#a81e0a'];

export const INK = '#1f232b', PAPER = '#f5f2eb', ACCENT = '#3b74e6';

/* the parts of a machine by what they do, wherever it is drawn as a whole: what remembers, and metal that has got old. What works is the accent, and what is on its way is FLOWS.heat */
export const MATTER = { remembers: '#dcc590', old: '#7fa08f' };

const matte = color => ({ color, rough: 0.92, metal: 0 });
const PLAIN = {
  silicon: matte('#d9d5ca'), gate: matte(ACCENT), sheet: matte('#f3e8cf'), oxide: matte('#ffffff'),
  doped: matte('#e9c49a'), spacer: matte('#c6c4bd'), contact: matte('#a09e97'), copper: matte('#c98b58'), coat: matte('#8d8172'), sige: matte('#b7d3a4')
};
/* Larger than life answers how it works, so the parts turn to pale ghosts of their Cutaway colours; the gate, which
   pushes, keeps its own, and so does everything that flows */
const toward = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const GHOST = Object.fromEntries(Object.entries(PLAIN).map(([k, m]) => [k, k === 'gate' ? m : matte(toward(m.color, k === 'oxide' ? '#ffffff' : '#e9e7e2', 0.74))]));
const paper = Object.fromEntries(MATERIALS.map(m => [m, matte(PAPER)]));

export const STYLES = {
  real: {
    sky: '#d3d0c9', edge: '#b9b5ac', key: 2.6, fill: 0.6, rim: 1.3, env: 1.15, shadow: 0.5, glow: 0, line: 0, fog: 0.8, dof: 0.9, haze: 1, grain: 1, exposure: 1, rest: 0,
    materials: {
      silicon: { color: '#40444c', rough: 0.36, metal: 0.5 },
      gate: { color: '#2b2e34', rough: 0.62, metal: 0.45 },
      sheet: { color: '#4b5059', rough: 0.34, metal: 0.5 },
      oxide: { color: '#8b979f', rough: 0.55, metal: 0 },
      doped: { color: '#5d616a', rough: 0.55, metal: 0.35 },
      spacer: { color: '#74766f', rough: 0.62, metal: 0 },
      contact: { color: '#868a91', rough: 0.32, metal: 1 },
      copper: { color: '#d08650', rough: 0.4, metal: 0.82, side: '#4f4c49' },   // side: the thin dark liner a copper wire is made in, which covers its flanks
      coat: { color: '#3b3632', rough: 0.55, metal: 0.1 },
      sige: { color: '#6d6a62', rough: 0.5, metal: 0.25 }   // silicon-germanium, the p switch's source and drain
    }
  },
  cutaway: { sky: '#ece9e2', edge: '#d9d5cc', key: 2.3, fill: 0.95, rim: 0.4, env: 0.55, shadow: 0.3, glow: 0, line: 0.5, fog: 0.85, dof: 0.3, haze: 1, grain: 0, exposure: 0.84, rest: 1, materials: PLAIN },
  larger: { sky: '#e9e7e2', edge: '#d3d0c9', key: 2.1, fill: 1.0, rim: 0.3, env: 0.5, shadow: 0.26, glow: 1, line: 0.5, fog: 1, dof: 0.4, haze: 1, grain: 0, exposure: 0.84, rest: 1, materials: GHOST },
  idea: { sky: PAPER, edge: '#ebe7de', key: 1.9, fill: 1.25, rim: 0, env: 0.3, shadow: 0, glow: 0.4, line: 1, fog: 0, dof: 0, haze: 0, grain: 0, exposure: 1, rest: 1, materials: paper }
};

/* The stack is not a level: every plate stands at a scale of its own. It is drawn in Cutaway's plain colours, on the
   paper the reading page is made of, in a softer light. */
export const ON_STACK = { ...STYLES.cutaway, sky: '#f7f4ed', edge: '#ebe7de', key: 1.8, fill: 0.92, rim: 0.25, env: 0.32, shadow: 0.4, line: 0, fog: 0, dof: 0.1, haze: 0, exposure: 0.98 };

export const hexToRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const rgbToHex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');

const NUMS = ['key', 'fill', 'rim', 'env', 'shadow', 'glow', 'line', 'fog', 'dof', 'haze', 'grain', 'exposure', 'rest'];

/* the look at a mix of levels: colours as [r, g, b] in sRGB, 0 to 1 */
export const styleAt = weights => {
  const out = blend(LEVEL_IDS.map(id => [STYLES[id], weights[id] ?? 0]));
  out.exposure -= 0.4 * (weights.larger ?? 0) * (weights.idea ?? 0);   // on the way to paper what still stands is nearly white: the light waits, so that it never glares
  return out;
};
export const stackStyle = () => blend([[ON_STACK, 1]]);
function blend(list) {
  const out = { sky: [0, 0, 0], edge: [0, 0, 0], materials: {} };
  for (const n of NUMS) out[n] = 0;
  for (const m of MATERIALS) out.materials[m] = { color: [0, 0, 0], side: [0, 0, 0], rough: 0, metal: 0 };
  for (const [s, w] of list) {
    if (!(w > 0)) continue;
    for (const n of NUMS) out[n] += w * s[n];
    for (const k of ['sky', 'edge']) hexToRgb(s[k]).forEach((v, i) => { out[k][i] += w * v; });
    for (const m of MATERIALS) {
      const a = s.materials[m], b = out.materials[m];
      hexToRgb(a.color).forEach((v, i) => { b.color[i] += w * v; });
      hexToRgb(a.side ?? a.color).forEach((v, i) => { b.side[i] += w * v; });   // a material's flanks are its own colour unless a level says otherwise
      b.rough += w * a.rough;
      b.metal += w * a.metal;
    }
  }
  return out;
}

/* The same look with something followed through it, f from 0 to 1: every material goes pale and plain and keeps only a
   little of its own lightness, so nothing but what is followed has colour. The levels stay as they are: a cut is still
   a cut, and Idea is paper already. */
export function quieted(style, f) {
  if (!(f > 0)) return style;
  const pale = c => { const l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], v = 0.4 + 0.5 * l ** 1.5; return [v * 1.01, v * 0.99, v * 0.95].map((x, i) => c[i] + (x - c[i]) * f); };
  const materials = Object.fromEntries(Object.entries(style.materials).map(([k, m]) => [k, { color: pale(m.color), side: pale(m.side).map((v, i) => v * (1 - 0.18 * f * (style.materials[k].side[i] !== m.color[i] ? 1 : 0))), rough: m.rough + (0.9 - m.rough) * f, metal: m.metal * (1 - f) }]));
  return { ...style, materials, grain: style.grain * (1 - f) };
}
