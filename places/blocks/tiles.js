/* The city of blocks, as it lies on the chip (places/chip): a tile for each block of the plan, a little proud of the
   plate, the smaller ones on top of the larger, no two side by side of quite the same shade. While heat is followed each
   kind takes the colour of its share, and runners bring the numbers. While one adder is looked at (adder.js) the city it
   came out of is a pale and quiet ground under it. */

import { BLOCKS, hash } from '../chip/blocks.js';
import { createRunners } from './runners.js';
import { DIE } from '../chip/size.js';
import { onLevel } from '../../kit/touch.js';
import { part } from '../../words/index.js';
import { middle, mix, smooth, within } from '../stack/parts.js';

const KIND = { logic: 'copper', memory: 'contact', io: 'coat', other: 'doped' }, TONE = { logic: 0.5, memory: 0.8, io: 1.6, other: 1.25 };

const PARTS = BLOCKS.filter(b => b[5] === 2);   // what the cores are made of
/* top: the height of the thick wires over the blocks */
export function createTiles(stage, on, kit, top) {
  const { THREE } = stage, group = new THREE.Group(), looks = {}, meshes = {}, tone = new THREE.Color(), shade = new THREE.Color('#7d756c');
  on.add(group);
  const under = b => 1200 - Math.min(5, b[5]) * 200, runners = createRunners(group, kit, top + 260);   // how far under the thick wires a tile's top lies
  const boxOf = b => { const t = top + 200 - under(b); return [b[0], b[1], t - 190, t, b[2], b[3]]; }, up = b => [b[0], b[1], b[2] + group.position.y, b[3] + group.position.y, b[4], b[5]];
  /* of each kind the block it is named by: a fair-sized one, near [x, z], to one side of the middle */
  const fair = (kind, depth, x, z) => { const far = b => Math.hypot((b[0] + b[1]) / 2 - x, (b[2] + b[3]) / 2 - z); return boxOf(BLOCKS.filter(b => b[4] === kind && b[5] === depth && b[1] - b[0] > 2e5).reduce((a, b) => (far(b) < far(a) ? b : a))); };
  const FAIR = { logic: fair('logic', 2, 3e6, -3.6e6), memory: fair('memory', 2, -4.6e6, -0.4e6), io: fair('io', 0, 1.3e7, 0), other: fair('other', 0, 0, 1.3e7) };
  for (const [kind, name] of Object.entries(KIND)) {
    const list = BLOCKS.filter(b => b[4] === kind), look = looks[kind] = kit.copy(name);
    look.transparent = true;
    const m = meshes[kind] = kit.mesh(group, list.length, look, false);
    m.renderOrder = -0.5;
    list.forEach((b, i) => {
      const g = hash(b[0] / 100, b[2] / 100, 9), h = hash(b[0] / 100, b[2] / 100, 10);
      m.setColorAt(i, tone.setRGB(0.62 + 0.5 * g, 0.66 + 0.46 * (0.6 * g + 0.4 * h), 0.66 + 0.6 * (0.45 * g + 0.55 * h)));
      kit.set(m, i, boxOf(b));
    });
    kit.sent(m);
  }
  /* looked at by its name, a kind is all of it that its core has: the four parts that calculate, or the strip of memory along their back */
  const mates = kind => { const [x, , z] = middle([FAIR[kind]]), core = BLOCKS.find(b => b[4] === 'logic' && b[5] === 1 && x > b[0] && x < b[1] && z > b[2] && z < b[3]), of = core && PARTS.filter(b => b[4] === kind && b[0] >= core[0] && b[1] <= core[1] && b[2] >= core[2] && b[3] <= core[3]).map(boxOf); return of?.length ? of : [FAIR[kind]]; };
  const LIES = Object.fromEntries(Object.keys(FAIR).map(k => [k, mates(k)]));
  /* the heat of the plain job, by kind of block (lab/numbers.js, jobAt): bent a little, so a small share still shows */
  let jobKey = '';
  function warm(job) {
    const key = JSON.stringify(job);
    if (key === jobKey) return;
    jobKey = key;
    const v = { logic: job.adds, memory: job.near, io: job.away, other: 0 };
    for (const [kind, m] of Object.entries(meshes)) { const h = (v[kind] / 100) ** 0.75; kit.warm(m, () => h); }
  }
  /* the smallest block at a place */
  const blockAt = (x, z) => BLOCKS.filter(b => x > b[0] && x < b[1] && z > b[2] && z < b[3]).sort((a, b) => b[5] - a[5])[0];
  let wideAt = 0, widest = null;
  /* what is seen of a block from by the top wires, in a view `span` wide */
  const seen = (b, span) => { const far = span * 0.7; return within(up(boxOf(b)), [-far, far, -1e9, 1e9, -far, far]); };
  return {
    group,
    /* where the name of a kind stands, and where each kind lies (kit/things.js) */
    nameAt: kind => { const [x, , z] = middle([FAIR[kind]]); return [x, top, z]; },
    spots: () => Object.entries(LIES).map(([id, l]) => { const boxes = l.map(up); return { id, as: [`${id}Heat`], name: id === 'logic' || id === 'memory' ? id : null, boxes, at: middle(boxes), entire: true }; }),
    /* the block under the pointer */
    pick(o, d, span, v) {
      const y = group.position.y + top - 800, p = onLevel(o, d, y), half = DIE.side / 2;
      if (!p || Math.max(Math.abs(p[0]), Math.abs(p[2])) > half) return null;
      let b = blockAt(p[0], p[2]);
      if (!b) return null;
      /* in a lane inside a core nothing lies: what is meant is the part beside it, not the whole core with its memory */
      if (b[4] === 'logic' && b[5] < 2) { const away = q => Math.max(q[0] - p[0], p[0] - q[1], 0) + Math.max(q[2] - p[2], p[2] - q[3], 0); b = PARTS.reduce((a, q) => (away(q) < away(a) ? q : a)); }
      /* a number fetched from there: its way to the logic under the middle of the view, a corner and two runs */
      const cx = (b[0] + b[1]) / 2, cz = (b[2] + b[3]) / 2, w = span * 0.0022, h = span * 0.002, up = y + h, far = b[4] === 'io', fetched = far || b[4] === 'memory', edge = far ? Math.sign(cx) * half : cx;
      const way = fetched ? [[Math.min(0, edge), Math.max(0, edge), up, up + h, cz - w, cz + w], [-w, w, up, up + h, Math.min(0, cz) - w, Math.max(0, cz) + w]] : [];
      return { ...part('blocks', v.followed && b[4] !== 'other' ? `${b[4]}Heat` : b[4], v), boxes: [[b[0], b[1], y, y + h * 0.6, b[2], b[3]], ...way] };
    },
    /* the same from by the top wires, where all the blocks lie far below. None is lit, for each is as wide as the picture */
    below(o, d, span, v) { const p = onLevel(o, d, group.position.y + top - 800), b = p && blockAt(p[0], p[2]), box = b && seen(b, span); return box ? { ...part('topwires', 'below', v), boxes: [], whole: [box] } : null; },
    ground(span) {
      /* the one of which most is seen, with no smaller one on it */
      if (wideAt !== span) { wideAt = span; widest = BLOCKS.map(b => ({ b, q: seen(b, span) })).filter(({ b, q }) => q && !BLOCKS.some(c => c[5] > b[5] && c[0] > b[0] && c[1] < b[1] && c[2] > b[2] && c[3] < b[3])).map(({ b, q }) => ({ b, room: (q[1] - q[0]) * (q[5] - q[4]) })).reduce((a, c) => (c.room > a.room ? c : a)).b; }
      const boxes = [seen(widest, span)];
      return { id: 'below', name: null, boxes, at: middle(boxes) };
    },
    /* sunk: how far the wiring round the piece has gone down, 0 to 1; ours: how alive this chip is; rest: how far one adder
       has taken its place, over ground, the plate's look, and before sky */
    update({ shown, sunk, ours, span, dt, heat, job, rest, sky, ground }) {
      group.visible = shown;
      if (heat > 0 && job) warm(job);
      runners.update({ show: heat * (1 - rest) * smooth(3.8e7, 2.1e7, span) * smooth(2.4e5, 6e5, span) * (1 - sunk), span, dt, job });
      for (const [kind, look] of Object.entries(looks)) {
        look.color.multiplyScalar(TONE[kind]);
        if (kind === 'logic') look.color.lerp(shade, 0.3);
        look.color.multiplyScalar(ours);
        look.metalness *= 0.5;
        look.opacity = (1 - sunk) * mix(1, 0.07, smooth(0, 0.8, rest));
      }
      if (rest > 0) for (const m of [ground, ...Object.values(looks)]) { m.color.lerp(tone.setRGB(...sky, THREE.SRGBColorSpace).multiplyScalar(0.72), rest); m.userData.side.copy(m.color); m.metalness *= 1 - rest; }
    }
  };
}
