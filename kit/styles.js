/* One level, one style (the owner, 13 December 2026): each level of visualization has one style set, and every
   place at that level is drawn with it. A place never names a colour: it asks for a material by role ('silicon',
   'metal', 'gate'...) and the style set at the current level says what that role looks like. This file is the only
   one in the lab that holds colours (tests/structure.test.js).

   The fields are the framework. The values are a first draft from the references in docs/LEVELS.md (Machine
   Skill's studio for Real, Anatomy's paper and ink for Idea). What each level keeps and gives up was decided on
   14 December 2026 (docs/LEVELS.md, Standard, #32); the values themselves are a detail: settled 13 December 2026,
   can be changed. Every set has the same fields, so the level dial can blend one into the next. */

import { LEVEL_IDS } from './levels.js';

const SHARED = {
  /* the frame above the world: the same at every level */
  frame: { ink: '#1b1d22', muted: '#636a75', panel: '#ffffff', line: '#d6d3cb', accent: '#d85a30' },
  /* each thing that flows looks the same at every level where it appears */
  flows: { electron: '#2f8fe0', heat: '#e2662f', signal: '#2fa36b' },
  /* an editorial serif for questions and numbers, a clear sans for names, a mono for kickers and units */
  type: {
    serif: "'Instrument Serif', 'Crimson Text', Georgia, serif",
    sans: "Inter, 'Helvetica Neue', Arial, sans-serif",
    mono: "'JetBrains Mono', 'DejaVu Sans Mono', ui-monospace, monospace"
  }
};

export const STYLES = {
  real: {
    sky: '#e9e7e1', floor: '#dcd9d2',
    light: { sky: '#f4f1ea', ground: '#8a8270', hemi: 0.6, sun: '#fff4e2', sunI: 2.2, exposure: 0.95, shadows: 1 },
    surface: { finish: 1, roughness: 0.55, metalness: 0.35 }, glow: 0,
    ink: { line: 0, color: '#1b1b19' },
    roles: {
      silicon: '#56627a', oxide: '#c9d4e2', metal: '#b7bec8', copper: '#c07a3e', gate: '#7b818c', doped: '#a3a19c',
      contact: '#c9ccd1', package: '#2a2f38', board: '#2f5a3a', plain: '#dedbd3', accent: '#d85a30'
    }
  },
  cutaway: {
    sky: '#ecebe6', floor: '#e2e0da',
    light: { sky: '#f7f5f0', ground: '#9a9384', hemi: 0.7, sun: '#ffffff', sunI: 1.9, exposure: 0.95, shadows: 1 },
    surface: { finish: 0, roughness: 0.8, metalness: 0 }, glow: 0.2,
    ink: { line: 0.25, color: '#1b1b19' },
    roles: {
      silicon: '#9aa6b8', oxide: '#e4ebf3', metal: '#c2c7ce', copper: '#d9a066', gate: '#5b8def', doped: '#f2d3a8',
      contact: '#a8a6a0', package: '#6b7280', board: '#8fb59a', plain: '#e8e6e0', accent: '#d85a30'
    }
  },
  larger: {
    sky: '#e3e6ec', floor: '#d8dce3',
    light: { sky: '#f2f4f8', ground: '#8a8f9a', hemi: 0.75, sun: '#ffffff', sunI: 1.6, exposure: 0.95, shadows: 1 },
    surface: { finish: 0, roughness: 0.85, metalness: 0 }, glow: 1,
    ink: { line: 0.25, color: '#1b1b19' },
    /* what happens is the subject here: the structure recedes into soft greys, so what flows stands out */
    roles: {
      silicon: '#d9dfe8', oxide: '#f2f5fa', metal: '#c8ccd2', copper: '#e2c6a8', gate: '#b4bccb', doped: '#ece4d6',
      contact: '#c9c7c2', package: '#9aa0ab', board: '#c5d6c9', plain: '#f1f0ec', accent: '#d85a30'
    }
  },
  idea: {
    sky: '#f7f6f2', floor: '#f1efe9',
    light: { sky: '#ffffff', ground: '#d8d4ca', hemi: 1.1, sun: '#ffffff', sunI: 0.9, exposure: 1, shadows: 0 },
    surface: { finish: 0, roughness: 1, metalness: 0 }, glow: 0,
    ink: { line: 1, color: '#1b1b19' },
    roles: {
      silicon: '#fbfaf7', oxide: '#fbfaf7', metal: '#fbfaf7', copper: '#fbfaf7', gate: '#fbfaf7', doped: '#fbfaf7',
      contact: '#fbfaf7', package: '#fbfaf7', board: '#fbfaf7', plain: '#fbfaf7', accent: '#d85a30'
    }
  }
};

export const shared = () => SHARED;

const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const toHex = rgb => '#' + rgb.map(c => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, '0')).join('');

/* blend two style sets of the same shape: colours mix, numbers move, anything else switches half way */
export function blend(a, b, t) {
  if (typeof a === 'string' && /^#[0-9a-f]{6}$/i.test(a)) {
    const [x, y] = [hex(a), hex(b)];
    return toHex(x.map((c, i) => c + (y[i] - c) * t));
  }
  if (typeof a === 'number') return a + (b - a) * t;
  if (a && typeof a === 'object') return Object.fromEntries(Object.keys(a).map(k => [k, blend(a[k], b[k], t)]));
  return t < 0.5 ? a : b;
}

/* the style at a level dial's value: exactly a level's set on a whole number, a blend between neighbours */
export function styleAt(value, ids = LEVEL_IDS) {
  const v = Math.max(0, Math.min(ids.length - 1, value));
  const i = Math.min(Math.floor(v), ids.length - 2), t = v - i;
  if (ids.length === 1) return STYLES[ids[0]];
  return blend(STYLES[ids[i]], STYLES[ids[i + 1]], t);
}

/* the frame's colours and type as CSS variables on the page */
export function applyShared(root) {
  const { frame, flows, type } = SHARED;
  for (const [k, v] of Object.entries(frame)) root.style.setProperty(`--${k}`, v);
  for (const [k, v] of Object.entries(flows)) root.style.setProperty(`--flow-${k}`, v);
  for (const [k, v] of Object.entries(type)) root.style.setProperty(`--${k}`, v);
}
