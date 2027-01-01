/* The five kinds of machine on the floor of the factory, each known by its shape, and what goes on inside when it is opened.
   Drawn simply, and the wafer in them larger than it is; what each does to a wafer is what its real kind does. A machine is
   drawn round its own middle, its front toward +z, by a pen: box(tone, x0, x1, y0, y1, z0, z1) and round(tone, x, z, r, y0, y1).
   open: 0 shut, 1 with its cover off; t: seconds; busy: whether it works just now. */

const mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const chance = n => { const s = Math.sin(n * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); };
export const HALF = [6.6, 5.2], TOP = 5.4;

/* where boxes are handed in: the same on all, for the track serves all alike */
function front(pen, busy, low = 0) {
  if (low > 0.98) return;
  pen.box('shell', -5.6, 5.6, 0, mix(3.5, 0.1, low), 2.7, 4.5);
  pen.box('window', -4.9, 4.9, 2.2, 3, 4.5, 4.62, 1 - low);
  for (const x of [-3.3, 0, 3.3]) pen.box('grey', x - 0.95, x + 0.95, 0.8, 1.1, 4.5, 6, 1 - low);
  pen.round('dark', 5, 3.6, 0.12 * (1 - low), mix(3.5, 0.1, low), mix(4.2, 0.1, low) + 0.01); pen.round(busy ? 'blue' : 'grey', 5, 3.6, 0.26 * (1 - low), mix(4.2, 0.1, low), mix(4.75, 0.2, low));
}
const back = (pen, open, high) => pen.box('grey', -5.9, 5.9, 0, mix(high, 0.8, open), -5.2, -4.2);

export const DRAW = {
  /* gas falls on a hot wafer and becomes a layer of glass, everywhere alike */
  cover(pen, { open, t, busy }) {
    front(pen, busy); back(pen, open, 3);
    pen.round('dark', 0, 0.9, 1.2, 0, 1.7);
    for (const [n, x] of [-3, 3].entries()) {
      pen.round('grey', x, -1.3, 2.75, 0, 2.2); pen.round('shell', x, -1.3, 2.75, 2.2, 2.45);
      pen.round('shell', x, -1.3, 2.5 * (1 - open), 2.45, 3.9); pen.round('dark', x, -1.3, 0.55 * (1 - open), 3.9, 5.1);
      if (open <= 0.02) continue;
      const u = (t / 5 + n * 0.5) % 1, thick = 0.55 * smooth(0.05, 0.85, u);
      pen.round('wafer', x, -1.3, 2 * open, 2.45, 2.6); pen.round('film', x, -1.3, 1.95 * open, 2.6, 2.6 + thick);
      pen.round('dark', x, -1.3, 1.9 * open, 6, 6.35); pen.round('dark', x, -1.3, 0.3 * open, 6.35, 7.6);
      for (let i = 0; i < 16; i++) { const f = (t * 0.55 + chance(i + n * 40)) % 1, a = chance(i + 9) * 6.283, r = 1.7 * Math.sqrt(chance(i + 77)); pen.round('film', x + Math.cos(a) * r, -1.3 + Math.sin(a) * r, 0.1 * open, mix(5.9, 2.7 + thick, f), mix(5.9, 2.7 + thick, f) + 0.2); }
    }
  },
  /* shut, it is a long house with a yellow lamp on its roof; open, its shell sinks, and what stands in it is drawn by places/fab/inside/print.js */
  print(pen, { open, busy }) {
    front(pen, busy, open);
    pen.box('shell', -6.5, 3, 0, mix(4.9, 0.28, open), -5.2, 2.2); pen.box(open > 0.5 ? 'shell' : 'dark', open > 0.5 ? 2.95 : 3.2, 6.5, 0, mix(3.6, 0.28, open), -5.2, 2.2);
    pen.box('light', -5.4, 1.9, 4.9, 5, -4.2, 1.2, 1 - open);
  },
  /* charged atoms fall straight down and dig wherever nothing covers the glass */
  carve(pen, { open, t, busy }) {
    front(pen, busy); back(pen, open, 3);
    pen.round('dark', 0, 0.9, 1.2, 0, 1.7);
    for (const [n, x] of [-3.1, 3.1].entries()) {
      pen.box('grey', x - 2.6, x + 2.6, 0, 2.2, -3.9, 1.3); pen.box('shell', x - 2.6, x + 2.6, 2.2, 2.45, -3.9, 1.3);
      pen.box('shell', x - 2.2, x + 2.2, 2.45, 4.1, -3.5, 0.9, 1 - open); pen.box('plasma', x - 1.5, x + 1.5, 4.1, 4.3, -2.8, 0.2, 1 - open);
      if (open <= 0.02) continue;
      const u = (t / 5 + n * 0.5) % 1, deep = smooth(0.08, 0.85, u);
      pen.round('wafer', x, -1.3, 2.1 * open, 2.45, 2.6);
      for (let i = -3; i <= 3; i++) { const w = Math.sqrt(Math.max(0, 1.9 ** 2 - (i * 0.55) ** 2)); if (i % 2 === 0) pen.box('film', x + i * 0.55 - 0.27, x + i * 0.55 + 0.27, 2.6, 3.35, -1.3 - w, -1.3 + w, open); else pen.box('film', x + i * 0.55 - 0.27, x + i * 0.55 + 0.27, 2.6, 3.35 - 0.7 * deep, -1.3 - w, -1.3 + w, open); }
      pen.box('dark', x - 1.9, x + 1.9, 6.2, 6.5, -3.2, 0.6, open); pen.box('plasma', x - 1.8, x + 1.8, 5.95, 6.2, -3.1, 0.5, open);
      for (let i = 0; i < 14; i++) { const f = (t * 1.5 + chance(i + n * 50)) % 1, px = x + (chance(i + 5) - 0.5) * 3.2, pz = -1.3 + (chance(i + 31) - 0.5) * 3, y = mix(5.7, 3.1, f); pen.box('plasma', px - 0.05, px + 0.05, y, y + 0.55, pz - 0.05, pz + 0.05, open); }
    }
  },
  /* the wafer goes face down into a bath, and copper grows out of every trench */
  fill(pen, { open, t, busy }) {
    front(pen, busy);
    pen.box('grey', -5.9, 5.9, 0, 1.3, -5.2, -2.9); pen.box('dark', -5.4, -1, 1.3, mix(2.4, 1.4, open), -5, -3.6);
    for (let n = 0; n < 4; n++) {
      const x = -4.35 + n * 2.9; pen.round('shell', x, -0.9, 1.38, 0, 2.2); pen.round('copper', x, -0.9, 1.18, 2.2, 2.28);
      const u = (t / 6 + n * 0.25) % 1, down = smooth(0.12, 0.25, u) * (1 - smooth(0.7, 0.85, u)), y = mix(4.4, 2.35, down), done = u > 0.3;
      pen.round('dark', x, -0.9, 0.32, y + 0.35, y + 2.2); pen.round('grey', x, -0.9, 1.12, y + 0.15, y + 0.35); pen.round(done ? 'copper' : 'wafer', x, -0.9, 1.05, y, y + 0.15);
    }
  },
  /* pressed on a turning pad until it is flat again: what stands too high is gone */
  polish(pen, { open, t, busy }) {
    front(pen, busy);
    pen.box('grey', -5.9, 5.9, 0, 1.2, -5.2, -3.3); pen.box('dark', 1.4, 5.4, 1.2, mix(2.3, 1.3, open), -5, -3.8);
    for (let n = 0; n < 3; n++) {
      const x = -3.9 + n * 3.9, z = -0.8; pen.round('shell', x, z, 1.85, 0, 1.7); pen.round('pad', x, z, 1.7, 1.7, 1.9);
      const w = t * (busy || open > 0.5 ? 1.6 : 0) + n; for (let i = 0; i < 3; i++) pen.round('shell', x + Math.cos(w + i * 2.09) * 1.35, z + Math.sin(w + i * 2.09) * 1.35, 0.13, 1.9, 1.94);
      const s = Math.sin(t * 0.7 + n * 2) * 0.35, up = 0.9 * open * smooth(0.82, 0.95, (t / 7 + n / 3) % 1); pen.round('wafer', x - 0.4 + s, z, 0.92, 1.95 + up, 2.05 + up); pen.round('dark', x - 0.4 + s, z, 0.98, 2.05 + up, 2.65 + up); pen.round('grey', x - 0.4 + s, z, 0.3, 2.65 + up, 3.6 + up);
    }
  }
};
