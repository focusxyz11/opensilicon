/* Vessels in a machine, as a brain has them between its folds: water comes in cool, runs past what gets warm, and leaves warmer. They are laid over
   plates of the lab that stay as they are; fit says how far they have come in, 0 to 1. where: `box`, over the coolers of the Machine, which can be
   flat then; `die`, over the big chip of today's Package; `piles`, between the pieces that lie on each other (places/stack/beneath.js), as
   high as they stand, and there the pieces make room for it: a pile with water in it is as much higher as the engine says. At the whole, where the next layer
   lies over it, it is drawn flatter, all of it alike, so that it fits; `stacks`, the same in memory that adds (places/brain/higher.js); `rim`, round a field of chips. What it does: engines/veins.js. The water is drawn: pale blue where it is cool, reddish where it takes heat away. */

import { chance, mix, smooth, wayOf } from '../stack/parts.js';
import { LOWEST, HIGHEST, MOST_WARM, ROOM } from '../../engines/warm.js';
import { tallOf } from '../../engines/veins.js';
import { plain } from './look.js';
import { FOOT as LOW, TALL as TWO } from './higher.js';

const COOL = '#a9cbd9', WARM = '#dfa48f', LIFT = { box: 0.72, die: 0.45, rim: 0.65 };   // how far out of its pipe a drop looks

/* bars: [x0, x1, y0, y1, z0, z1, how warm, which floor of a pile it lies on or -1, rises with the pile] ; ways: what the drops follow */
const LAID = {
  box: () => {
    const bars = [], ways = [], r = 0.62, y = 4.6;
    for (const s of [-1, 1]) {
      const near = s * 7.4, far = s * 12.2;
      bars.push([-31.5, 41, y - r, y + r, near - r, near + r, 0, -1], [-31.5, 41, y - r, y + r, far - r, far + r, 1, -1], [-32.7, -31.5, y - r, y + r, Math.min(near, far) - r, Math.max(near, far) + r, 0.5, -1]);
      for (const [z, w] of [[near, 0], [far, 1]]) bars.push([39.8, 41, 0.9, y, z - r, z + r, w, -1]);
      ways.push(wayOf([[40.4, 1, near], [40.4, y, near], [-32, y, near], [-32, y, far], [40.4, y, far], [40.4, 1, far]]));
    }
    return { bars, ways, at: [12, y + r, 12.2], size: 0.5 };
  },
  die: () => {
    const bars = [], ways = [], y = 5.1, r = 0.42;
    for (let k = 0; k < 6; k++) { const x = -13.2 + k * 5.28, w = k % 2; bars.push([x - r, x + r, y - r, y + r, -17, 17, 0.5, -1]); ways.push(wayOf([[x, y, 17], [x, y, -17]])); }
    bars.push([-15, 15, y - 0.7, y + 0.7, 16.4, 17.8, 0, -1], [-15, 15, y - 0.7, y + 0.7, -17.8, -16.4, 1, -1]);
    return { bars, ways, at: [8, y + 0.5, 12], size: 0.4 };
  },
  rim: () => {
    const bars = [], ways = [], y = 1.1, r = 0.55;
    for (const [z, w] of [[-21.6, 1], [21.6, 0]]) bars.push([-49.6, 49.6, y - r, y + r, z - r, z + r, w, -1]);
    for (const x of [-49.6, 49.6]) bars.push([x - r, x + r, y - r, y + r, -21.6, 21.6, 0.5, -1]);
    for (const s of [-1, 1]) ways.push(wayOf([[0, y, 21.6], [s * 49.6, y, 21.6], [s * 49.6, y, -21.6], [0, y, -21.6]]));
    return { bars, ways, at: [30, y + r, 21.6], size: 0.45 };
  },
  piles: (FOOT = 2.4, TALL = 1.72) => {
    const bars = [], ways = [];
    for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) {
      const cz = k * 11.4, x0 = s < 0 ? -41.6 : 26.4, x1 = x0 + 15.2, out = s < 0 ? x0 - 1.3 : x1 + 1.3;
      for (let f = 0; f <= HIGHEST; f++) bars.push([Math.min(x0, out) - 0.1, Math.max(x1, out) + 0.1, FOOT + f * TALL - 0.17, FOOT + f * TALL + 0.05, cz - 4.9, cz + 4.9, 0.5, f]);
      for (const [z, w] of [[-3.6, 0], [3.6, 1]]) { bars.push([out - 0.55, out + 0.55, 1.9, FOOT + 0.1, cz + z - 0.8, cz + z + 0.8, w, -1, true]); ways.push({ x: out, z: cz + z, up: !w }); }
    }
    return { bars, ways, at: [34, 0, -11.4], size: 0.46, FOOT, TALL };
  }
};
LAID.stacks = () => LAID.piles(LOW, TWO);

/* how much higher a pile is with water in it: a gap over each piece (engines/veins.js); and how high one may stand under the next layer */
const MORE = tallOf(1, true) / tallOf(1, false), ROOF = 16.2;

export const veined = (build, where) => (stage, group, b) => {
  const { THREE } = stage, coolers = [], { bars, ways, at, size, FOOT = 0, TALL = 0 } = LAID[where](), pile = !!TALL, mine_ = new Map();
  /* the pieces of a pile, moved apart: each keeps its form and rises with the gaps under it. step: from one piece to the next; flat: how flat it is drawn */
  let step = TALL, flat = 1;
  const apart = (y, f) => FOOT + f * step + (y - FOOT - f * TALL) * flat, moved = ({ box: q, f }) => q && [q[0], q[1], apart(q[2], f), apart(q[3], f), q[4], q[5]], inPile = q => q && Math.min(Math.abs(q[0]), Math.abs(q[1])) > 26 && q[2] >= FOOT - 0.01;
  const p = build(stage, group, where === 'box' ? { ...b, add(tone, ...q) { const n = b.add(tone, ...q); if (tone === 'spacer' && q[3] === 8.6) coolers.push([n, q]); return n; } }
    : !pile ? b : { ...b, add(tone, ...q) { const n = b.add(tone, ...q); if (inPile(q)) mine_.set(n, { box: q, f: Math.floor((q[2] - FOOT) / TALL + 0.02) }); return n; }, box: n => mine_.get(n)?.box ?? b.box(n), set(n, q) { const m = mine_.get(n); if (m) { m.box = q; b.set(n, moved(m)); } else b.set(n, q); } });
  const cool = new THREE.Color(COOL), warm = new THREE.Color(WARM), c = new THREE.Color(), m4 = new THREE.Matrix4(), all = new THREE.Group();
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), plain(THREE, '#ffffff'), bars.length), EACH = pile ? 4 : where === 'box' ? 16 : 5, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), plain(THREE, '#ffffff'), ways.length * EACH);
  for (const m of [mesh, drops]) { m.frustumCulled = false; m.castShadow = m === mesh; m.receiveShadow = true; all.add(m); }
  all.visible = false; group.add(all);
  const high_ = s => pile && s.boxes?.some(q => inPile([q[0], q[1], q[3]])), first = p.spots, spots = first.map(s => (high_(s) ? { ...s } : s)), door = p.door && { ...p.door }, mine = { id: 'veins', name: 'veins', boxes: [], at: [...at] }, hidden = spots.find(s => s.id === 'cooler');
  let was = '', stands = LOWEST, shrunk = 0, ran = 0, clock = 0, heat = -1;
  const rise = y => (y > FOOT ? FOOT + (y - FOOT) * step / TALL : y);
  /* the bars as they lie: they come in from above; between the pieces the water fills its gap */
  const lay = fit => {
    const e = smooth(0, 1, fit), up = pile ? 0 : (1 - e) * 9;
    mine.boxes = [];
    bars.forEach(([x0, x1, y0, y1, z0, z1, , f, rises], i) => {
      const on = f < 0 ? 1 : f ? smooth(-0.2, 0.6, stands - f + 0.4) : 0, top = rises ? FOOT + stands * step : f > 0 ? FOOT + f * step : y1, from = f > 0 ? top - Math.max(0.05, step - TALL * flat) : y0, thin = on > 0.01 ? 1 : 1e-4;
      mesh.setMatrixAt(i, m4.makeScale((x1 - x0) * thin, Math.max(1e-3, (top - from) * (on > 0 ? 1 : 0)), (z1 - z0) * thin).setPosition((x0 + x1) / 2, (from + top) / 2 + up, (z0 + z1) / 2));
      if (on > 0.5) mine.boxes.push([x0, x1, from, top, z0, z1]);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (pile) mine.at[1] = FOOT + stands * step;
  };
  return { ...p, spots, ...(door && { door }), update(t, state) {
    p.update(t, state);
    const { veins = 0, stream = 1, hottest = MOST_WARM, open = 1, still, dt = 0, piled: high = LOWEST } = state;
    if (Math.abs(high - stands) > 1e-3) stands += Math.sign(high - stands) * Math.min(Math.abs(high - stands), still ? 9 : Math.max(dt, 0.004) * 2.6);
    all.visible = veins > 0.01;
    const key = `${veins.toFixed(3)}|${stands.toFixed(3)}|${pile ? open.toFixed(3) : ''}`;
    if (key !== was) {
      was = key;
      if (pile) {
        const wide = TALL * mix(1, MORE, smooth(0, 1, veins)); flat = mix(Math.min(1, (ROOF - FOOT) / (stands * wide)), 1, open); step = wide * flat;
        for (const [n, m] of mine_) if (m.box) b.set(n, moved(m));
        b.send();
      }
      lay(veins);
    }
    if (pile) { first.forEach((s, i) => { if (spots.includes(s) || !high_(s)) return; const o = spots.find(q => q.id === s.id && q.name === s.name); if (o) { o.at = [s.at[0], rise(s.at[1]), s.at[2]]; o.boxes = s.boxes.map(q => [q[0], q[1], rise(q[2]), rise(q[3]), q[4], q[5]]); } }); if (door && Math.abs(door.at[0]) > 26) door.at = [p.door.at[0], rise(p.door.at[1]), p.door.at[2]]; }
    /* with water at work the tall coolers are not needed */
    if (coolers.length && Math.abs(shrunk - veins) > 1e-3) { shrunk = veins; const e = smooth(0, 1, veins); for (const [n, q] of coolers) b.set(n, [q[0], q[1], q[2], mix(q[3], q[2] + 0.9, e), q[4], q[5]]); b.send(); }
    const i = spots.indexOf(mine); if (veins > 0.5 && i < 0) { spots.unshift(mine); if (hidden) spots.splice(spots.indexOf(hidden), 1); } else if (veins <= 0.5 && i >= 0) { spots.splice(i, 1); if (hidden) spots.push(hidden); }
    ran += Math.max(0, Math.min(0.1, t - clock)) * mix(0.12, 1, stream); clock = t;
    if (!all.visible) return;
    /* the slower it runs, the warmer it leaves: as red as the engine says that it gets there */
    const red = mix(0.12, 1, smooth(ROOM, MOST_WARM, hottest));
    if (Math.abs(red - heat) > 0.01) { heat = red; bars.forEach((q, k) => mesh.setColorAt(k, c.copy(cool).lerp(warm, q[6] * red))); mesh.instanceColor.needsUpdate = true; }
    ways.forEach((w, k) => { for (let j = 0; j < EACH; j++) {
      const n = k * EACH + j, u = (ran * (w.at ? 9 / w.long : 0.4) + (j + 0.5 * chance(k, j)) / EACH) % 1, on = smooth(0.7, 1, veins) * smooth(0, 0.04, u) * smooth(1, 0.96, u);
      const [x, y, z] = w.at ? w.at(u) : [w.x + (w.x < 0 ? -0.55 : 0.55), mix(2, FOOT + stands * step, w.up ? u : 1 - u), w.z], s = Math.max(1e-4, size * on);
      drops.setMatrixAt(n, m4.makeScale(s, s, s).setPosition(x, y + (w.at ? LIFT[where] : 0), z)); drops.setColorAt(n, c.copy(cool).lerp(warm, (w.at ? u : w.up ? 0 : 1) * red).multiplyScalar(0.7));
    } });
    drops.instanceMatrix.needsUpdate = true; drops.instanceColor.needsUpdate = true;
  } };
};
