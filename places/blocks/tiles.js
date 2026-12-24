/* The city of blocks, as it lies on the chip (places/chip): a tile for each block of the plan, a little proud of the
   plate, the smaller ones on top of the larger, no two side by side of quite the same shade. While heat is followed each
   kind takes the colour of its share, and runners bring the numbers. While one adder is looked at (adder.js) the city it
   came out of is a pale and quiet ground under it. */

import { BLOCKS, hash } from '../chip/blocks.js';
import { createRunners } from './runners.js';
import { mix, smooth } from '../stack/parts.js';

const KIND = { logic: 'copper', memory: 'contact', io: 'coat', other: 'doped' }, TONE = { logic: 0.5, memory: 0.8, io: 1.6, other: 1.25 };

/* top: the height of the thick wires over the blocks */
export function createTiles(stage, on, kit, top) {
  const { THREE } = stage, group = new THREE.Group(), looks = {}, meshes = {}, tone = new THREE.Color(), shade = new THREE.Color('#7d756c');
  on.add(group);
  const under = b => 1200 - Math.min(5, b[5]) * 200, runners = createRunners(group, kit, top + 260);   // how far under the thick wires a tile's top lies
  for (const [kind, name] of Object.entries(KIND)) {
    const list = BLOCKS.filter(b => b[4] === kind), look = looks[kind] = kit.copy(name);
    look.transparent = true;
    const m = meshes[kind] = kit.mesh(group, list.length, look, false);
    list.forEach((b, i) => {
      const g = hash(b[0] / 100, b[2] / 100, 9), h = hash(b[0] / 100, b[2] / 100, 10), t = top + 200 - under(b);
      m.setColorAt(i, tone.setRGB(0.62 + 0.5 * g, 0.66 + 0.46 * (0.6 * g + 0.4 * h), 0.66 + 0.6 * (0.45 * g + 0.55 * h)));
      kit.set(m, i, [b[0], b[1], t - 190, t, b[2], b[3]]);
    });
    kit.sent(m);
  }
  /* the heat of the plain job, by kind of block (lab/numbers.js, jobAt): bent a little, so a small share still shows */
  let jobKey = '';
  function warm(job) {
    const key = JSON.stringify(job);
    if (key === jobKey) return;
    jobKey = key;
    const v = { logic: job.adds, memory: job.near, io: job.away, other: 0 };
    for (const [kind, m] of Object.entries(meshes)) { const h = (v[kind] / 100) ** 0.75; kit.warm(m, () => h); }
  }
  return {
    group,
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
