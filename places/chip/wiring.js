/* The chip's wiring, laid out: where every wire and via of the stack lies, near a point, as plain boxes. Pure, so it
   is tested in node (tests/wiring.test.js); places/chip/index.js draws what it lays.

   A real stack is routed: each track carries wires that end and start again, with room between them. The layout
   here is the same: each track is cut into pieces ten pitches long, most of them wire, some left empty, and a wire
   stops half a pitch short of an empty piece. The dive at Real goes down through the real gaps (the owner, 14
   December 2026, #60): the wires are routed round the dive's path, so in every layer the tracks the path crosses
   are left empty for a few pitches round it, as a router leaves tracks free. Nothing is cut or thinned for the
   camera; the stack is laid that way. */

import { LAYERS, SIZE } from './size.js';

/* the switches' footprint at the dive's end, which the field leaves free for the switch to stand in */
export const KEEP = { x: 0.125, z: 0.026 };
/* below M0: the switches' gate lines, which M0's contacts land on (a gate line wherever the field has one) */
const GROUND = { name: 'gates', pitch: SIZE.gatePitch, width: SIZE.gateLine, y: 0, height: SIZE.gateHeight, run: 'z' };

const PIECE = 10;           // pitches: the length of a piece of track
const FILL = 0.8;           // drawn: how many pieces of a track carry wire
const VIAS = 0.35;          // drawn: how many pieces of wire drop a via to the layer below
const OPEN = { pitches: 2.5, cone: 0.22 };   // drawn: the free room round the dive's path, in pitches and as a cone

/* a number in [0, 1) that is always the same for the same three integers */
export function hash(a, b, c) {
  let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1) ^ Math.imul(c | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const filled = (i, track, piece) => hash(i + 1, track, piece) < FILL;

/* where the dive's path crosses each layer, and how much room is left round it there. The path is the camera's line
   at the end of the dive: from the point it looks at, up towards the camera, at the view's tilt and turn */
export function openings(target, { tilt, turn }) {
  return LAYERS.map(L => {
    const rise = L.y + L.height / 2 - target[1], run = rise / Math.tan(tilt);
    return { x: target[0] + Math.sin(turn) * run, z: target[2] + Math.cos(turn) * run, r: OPEN.pitches * L.pitch + OPEN.cone * Math.max(0, rise) };
  });
}

/* the stretch [a, b] of a track, along it, less what the room round the path takes */
function spans(a, b, across, hole) {
  if (!hole) return [[a, b]];
  const c = across - hole.across;
  if (Math.abs(c) >= hole.r) return [[a, b]];
  const half = Math.sqrt(hole.r * hole.r - c * c), h0 = hole.along - half, h1 = hole.along + half;
  return [[a, Math.min(b, h0)], [Math.max(a, h1), b]].filter(([u, v]) => v > u + 1e-9);
}

/* the wires of layer i within R of (cx, cz), cut at z = front, the room round the path left free.
   emit(x0, x1, y0, y1, z0, z1, d): a box, and its distance from (cx, cz) */
export function layWires(i, { cx = 0, cz = 0, R, front = Infinity, hole = null }, emit) {
  const L = LAYERS[i], p = L.pitch, len = PIECE * p, w = L.width / 2;
  const alongX = L.run === 'x';
  const [ac, lc] = alongX ? [cz, cx] : [cx, cz];   // across the tracks, and along them
  const H = hole && { across: alongX ? hole.z : hole.x, along: alongX ? hole.x : hole.z, r: hole.r };
  const t0 = Math.ceil((ac - R) / p), t1 = Math.floor((ac + R) / p);
  let n = 0;
  for (let t = t0; t <= t1; t++) {
    const across = t * p, reach = Math.sqrt(Math.max(0, R * R - (across - ac) ** 2));
    const g0 = Math.floor((lc - reach) / len), g1 = Math.floor((lc + reach) / len);
    for (let g = g0; g <= g1; g++) {
      if (!filled(i, t, g)) continue;
      const a = g * len + (filled(i, t, g - 1) ? 0 : p / 2), b = (g + 1) * len - (filled(i, t, g + 1) ? 0 : p / 2);
      for (const [u, v] of spans(Math.max(a, lc - reach), Math.min(b, lc + reach), across, H)) {
        const d = Math.hypot(across - ac, (u + v) / 2 - lc);
        if (alongX) {
          const z1 = Math.min(across + w, front);
          if (z1 > across - w + 1e-9) { emit(u, v, L.y, L.y + L.height, across - w, z1, d); n++; }
        } else {
          const v1 = Math.min(v, front);
          if (v1 > u + 1e-9) { emit(across - w, across + w, L.y, L.y + L.height, u, v1, d); n++; }
        }
      }
    }
  }
  return n;
}

/* whether layer i carries wire at a point, the room round the path included */
export function wireAt(i, x, z, hole = null) {
  if (i < 0) {
    const t = Math.round(x / GROUND.pitch);
    return Math.abs(x - t * GROUND.pitch) <= GROUND.width / 2 && !(Math.abs(x) < KEEP.x && Math.abs(z) < KEEP.z);
  }
  const L = LAYERS[i], p = L.pitch, len = PIECE * p, alongX = L.run === 'x';
  const [across, along] = alongX ? [z, x] : [x, z];
  const t = Math.round(across / p);
  if (Math.abs(across - t * p) > L.width / 2) return false;
  const g = Math.floor(along / len);
  if (!filled(i, t, g)) return false;
  const a = g * len + (filled(i, t, g - 1) ? 0 : p / 2), b = (g + 1) * len - (filled(i, t, g + 1) ? 0 : p / 2);
  if (along < a || along > b) return false;
  if (hole && Math.hypot(x - hole.x, z - hole.z) < hole.r) return false;
  return true;
}

/* the vias from layer i down to layer i - 1 (from M0, the contacts down onto the switches' gate lines): one at most
   per piece of wire, only where a wire of the layer below runs under it, so every via joins two wires */
export function layVias(i, { cx = 0, cz = 0, R, front = Infinity, holes = [] }, emit) {
  const L = LAYERS[i], B = i ? LAYERS[i - 1] : GROUND, p = L.pitch, len = PIECE * p, alongX = L.run === 'x';
  const side = Math.min(L.width, B.width), y0 = B.y + B.height, y1 = L.y;
  const [ac, lc] = alongX ? [cz, cx] : [cx, cz];
  const t0 = Math.ceil((ac - R) / p), t1 = Math.floor((ac + R) / p);
  let n = 0;
  for (let t = t0; t <= t1; t++) {
    const across = t * p, reach = Math.sqrt(Math.max(0, R * R - (across - ac) ** 2));
    for (let g = Math.floor((lc - reach) / len); g <= Math.floor((lc + reach) / len); g++) {
      if (!filled(i, t, g) || hash(i + 101, t, g) >= VIAS) continue;
      /* the track of the layer below under this piece, picked by the hash, at its centre line */
      const k = Math.floor(g * len / B.pitch) + 1 + Math.floor(hash(i + 201, t, g) * (len / B.pitch - 2));
      const along = k * B.pitch;
      if (Math.abs(along - lc) > reach) continue;
      const [x, z] = alongX ? [along, across] : [across, along];
      if (!wireAt(i, x, z, holes[i]) || !wireAt(i - 1, x, z, holes[i - 1] ?? null)) continue;
      if (z - side / 2 >= front) continue;
      emit(x - side / 2, x + side / 2, y0, y1, z - side / 2, Math.min(z + side / 2, front), Math.hypot(x - cx, z - cz));
      n++;
    }
  }
  return n;
}
