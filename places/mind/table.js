/* What the small mind is drawn as: a table with a row of places for words, a strip that is everything it could say, and a
   ball. Here is only where things lie, how the table is put on the page, and the looks back. What they do: places/mind/index.js.
   A place for a word is STEP wide. On a phone the row is broken in two, as a line of words is on a narrow page. */

import { FOV } from '../../kit/stage.js';
import { LAST } from '../../engines/next.js';
import { createBalls, mix, smooth } from '../stack/parts.js';

export const STEP = 11, TILE = [9.7, 1.9, 7.4], TOP = 1.15, FOOT = 6.6, DEEP = 1.35;   // TOP: how high the table's top lies; DEEP: how high a piece of the strip stands; FOOT: how far behind a word its looks come down

/* where things lie: at(i) the middle of place i of the row, counted from the oldest, BACK being the free one; strip [x0, x1, z0, z1];
   ball where it waits; table [x0, x1, z0, z1]; high: how high the looks go */
const wide = { small: false, at: i => [(i - 4) * STEP, 0], strip: [-49, 36.5, 9.4, 16.6], ball: [44, 13], table: [-52, 52, -10.4, 19.6], high: 17.5, tilt: 0.92 };
const narrow = { small: true, at: i => (i < 5 ? [(i - 2) * STEP, -18.6] : [(i - 6.5) * STEP, 0]), strip: [-27, 15.4, 9.4, 17], ball: [21.7, 13.2], table: [-28.4, 28.4, -24, 19.4], high: 1, tilt: 1.3 };
/* where the strip begins once it is looked at closely: it draws together, so that the thin pieces at its far end are not lost under the list of layers */
export const DRAWN = -26;
export const layoutOf = small => (small ? narrow : wide);
/* behind its word; but on a phone the older half's lie before them, so that all looks run between the two rows and cross no word */
const before = (lay, i) => lay.small && i < 5;
export const footOf = (lay, i) => { const [x, z] = lay.at(i); return [x, TOP + 0.5, before(lay, i) ? z + FOOT + 0.2 : z - FOOT]; };

/* how low the table may reach on a phone. There the page keeps the foot of the picture free for what is said once a machine has been changed (roomFor in kit/app.js),
   and here none is: so the table goes on nearly to its own words, where it does not reach them already, y1 being where it would have ended, H how high the page is, away how far it has drawn back for reading */
export const lowest = (y1, H, away = 0) => y1 + Math.max(0, H - 310 - y1) * smooth(H - 500, H - 484, y1) * (1 - away);

/* how the table is put on the page, so that all of it is seen in the room [x0, y0, x1, y1] the words leave it: the camera's
   span, center, tilt, turn and aside, and px, how many pixels a step of the table is about its middle. unit: how many pixels a
   span is; above, under: pixels kept free over and under it for names */
export function view(lay, [x0, y0, x1, y1], { size: [W, H], unit, above = 26, under = 30, most = 1e4 }) {
  const { tilt } = lay, turn = 0, f = H / (2 * Math.tan((FOV * Math.PI) / 360)), [a, b, c, d] = lay.table, center = [(a + b) / 2, 0, (c + d) / 2];
  const top = lay.small ? [[a, lay.high, -18], [b, lay.high, -18]] : [[a * 0.8, lay.high, -FOOT], [b * 0.6, lay.high, -FOOT]], ends = [[a, TOP, c], [b, TOP, c], [a, 0, d], [b, 0, d], ...top].map(p => p.map((v, k) => v - center[k]));
  const room = [Math.max(1, Math.min(x1 - x0, most)), Math.max(1, y1 - y0 - above - under)], n = [0, Math.sin(tilt), Math.cos(tilt)], up = [0, Math.cos(tilt), -Math.sin(tilt)], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  let span = 100, box = null;
  for (let k = 0; k < 8; k++) {
    const far = f * span / unit, seen = ends.map(p => { const by = f / (far - dot(p, n)); return [p[0] * by, -dot(p, up) * by]; }), of = j => seen.map(p => p[j]);
    box = [Math.min(...of(0)), Math.min(...of(1)), Math.max(...of(0)), Math.max(...of(1))];
    if (k < 7) span *= Math.max((box[2] - box[0]) / room[0], (box[3] - box[1]) / room[1]);
  }
  const at = [(x0 + x1) / 2 - (box[0] + box[2]) / 2, (y0 + above + y1 - under) / 2 - (box[1] + box[3]) / 2];
  return { span, center, tilt, turn, aside: [at[0] / W - 0.5, at[1] / H - 0.5], px: unit / span, box: [at[0] + box[0], at[1] + box[1], at[0] + box[2], at[1] + box[3]] };
}

/* the looks back: from the last word over the others down to each, as thick as it looks at it. put(i, w, seen, reach): w how much, seen
   0 to 1, away when its word is covered; reach 0 to 1, how far it has come from the last word */
const RINGS = 44, SIDES = 12;
export const thick = w => 0.09 + 0.9 * w;
export function createLooks(stage, group) {
  const { THREE } = stage, pale = new THREE.Color('#c9b3a2'), full = new THREE.Color('#f0642f'), balls = createBalls(stage, group, LAST, 'moves', 0.2), shown = [];
  const index = []; for (let r = 0; r < RINGS - 1; r++) for (let s = 0; s < SIDES; s++) { const a = r * SIDES + s, b = r * SIDES + (s + 1) % SIDES; index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES); }
  const tubes = Array.from({ length: LAST }, () => {
    const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(RINGS * SIDES * 3), 3)); g.setIndex(index);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: full, emissive: full, emissiveIntensity: 0.16, roughness: 0.7 }));
    m.frustumCulled = false; m.castShadow = true; group.add(m);
    return m;
  });
  let lay = null, ways = [];
  /* the middle of each look and the two ways across it, worked out once for a layout */
  function lie(l) {
    lay = l; shown.length = 0;
    ways = tubes.map((_, i) => {
      const a = footOf(l, LAST), b = footOf(l, i), long = Math.hypot(b[0] - a[0], b[2] - a[2]), flat = [(b[0] - a[0]) / long, 0, (b[2] - a[2]) / long], side = [-flat[2], 0, flat[0]], high = l.small ? 2.6 + long * 0.1 : 3.6 + long * 0.255;
      const c = [a, [mix(a[0], b[0], 0.1), a[1] + high, mix(a[2], b[2], 0.1)], [mix(a[0], b[0], 0.9), b[1] + high, mix(a[2], b[2], 0.9)], b];
      return Array.from({ length: RINGS }, (_, r) => {
        const t = r / (RINGS - 1), u = 1 - t, at = [0, 1, 2].map(k => u ** 3 * c[0][k] + 3 * u * u * t * c[1][k] + 3 * u * t * t * c[2][k] + t ** 3 * c[3][k]), to = [0, 1, 2].map(k => u * u * (c[1][k] - c[0][k]) + 2 * u * t * (c[2][k] - c[1][k]) + t * t * (c[3][k] - c[2][k])), n = Math.hypot(...to), [x, y, z] = to.map(v => v / n);
        return { at, side, up: [side[1] * z - side[2] * y, side[2] * x - side[0] * z, side[0] * y - side[1] * x] };
      });
    });
  }
  return {
    lie, ways: () => ways,
    put(i, w, seen, reach) {
      const key = `${w.toFixed(4)}${seen.toFixed(3)}${reach.toFixed(3)}`;
      if (shown[i] === key) return;
      shown[i] = key;
      const m = tubes[i], p = m.geometry.attributes.position.array, q = m.geometry.attributes.normal.array, r = (thick(w) + (lay.small ? 0.05 : 0)) * seen;
      m.visible = r > 0.004 && reach > 0.01;
      ways[i].forEach(({ at, side, up }, k) => {
        const by = r * smooth(0, 0.08, reach * 1.08 - k / (RINGS - 1));
        for (let s = 0; s < SIDES; s++) { const a = s / SIDES * 2 * Math.PI, c = Math.cos(a), d = Math.sin(a), o = (k * SIDES + s) * 3; for (let j = 0; j < 3; j++) { q[o + j] = up[j] * c + side[j] * d; p[o + j] = at[j] + by * q[o + j]; } }
      });
      m.geometry.attributes.position.needsUpdate = m.geometry.attributes.normal.needsUpdate = true;
      m.material.color.copy(pale).lerp(full, smooth(0, 0.25, w)); m.material.emissive.copy(m.material.color);
      const f = footOf(lay, i); balls.put(i, ...f, Math.max(0.42, r * 1.3) * seen * smooth(0.9, 1, reach)); balls.send();
    }
  };
}
/* how near a ray from o towards d comes to a look: from its skin, in the table's measure */
export function nearTo(way, o, d) {
  let best = Infinity;
  for (const { at } of way) { const q = at.map((v, k) => v - o[k]), t = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; best = Math.min(best, Math.hypot(...q.map((v, k) => v - t * d[k]))); }
  return best;
}
