/* Chip: a strip across the same city of blocks that stands at Real (places/chip/blocks.js). Grey calculates and is blue while it
   works, cream remembers.

   How much it keeps on itself (`keeps` in lab/sliders.js) is how far its memory has come: from both ends it takes the
   place of one core after another, and the adders that are left draw back round the block that is gone into (engines/keeps.js).
   That they go from the outside in is drawn so, for then it is seen how few are left. A hand pulls the memory on the right by its edge.

   One adder at least is always blue, as one window is lit in a dark town: the light goes calmly from one to another. When
   more are at work, the others join it */

import { chance, mix, smooth, wayOf, createBalls, works } from '../stack/parts.js';
import { BLOCKS } from '../chip/blocks.js';
import { DIE } from '../chip/size.js';
import { first, onLevel } from '../../kit/touch.js';
import { runEngine } from '../../engines/contract.js';
import keep, { TODAY, MOST } from '../../engines/keeps.js';

const SMALL = 0.42, PACE = 6.5, NEAR = 2, AIM = 0.5, EASE = 0.08, STAY = 3.4;   // drawn: a number's size, its pace, how near it a hand must come, and s that a hand which has just stopped may wait for one; of the cores, how many are on the way at once; s that the one light stays

export function chip(stage, group, b) {
  const s = 96 / DIE.side, deep = 20.5, base = 1.2, air = base + 3.6, all = [], io = [], stores = [];
  b.add('dark', -49, 49, 0, base, -21, 21);
  const list = BLOCKS.filter(k => k[5] <= 2 && Math.min(k[1] - k[0], k[3] - k[2]) * s > 1.1 && k[3] * s > -deep && k[2] * s < deep);
  list.forEach((k, i) => {
    const x0 = k[0] * s, x1 = k[1] * s, z0 = Math.max(-deep, k[2] * s), z1 = Math.min(deep, k[3] * s);
    if (z1 - z0 < 0.8) return;
    const y0 = base + k[5] * 0.9, h = 0.5 + 0.5 * chance(i, 4) + (k[4] === 'logic' ? 0.25 : 0), box = [x0, x1, y0, y0 + h + (k[5] === 0 ? 0.4 : 0), z0, z1];
    const n = b.add({ logic: 'wait', memory: 'memory', io: 'contact', other: 'spacer' }[k[4]], ...box);
    if (k[4] === 'logic') all.push({ n, i: all.length, box, deep: k[5] });
    if (k[4] === 'memory') stores.push(box);
    if (k[4] === 'io') io.push(box);
  });
  b.done();
  const wide = q => q[1] - q[0], long = q => q[5] - q[4], midX = q => (q[0] + q[1]) / 2, midZ = q => (q[4] + q[5]) / 2;
  const big = all.map(k => k.box).filter(k => wide(k) > 5 && long(k) > 5 && wide(k) < 16).sort((a, c) => Math.hypot(2 * midX(a), 2 * midZ(a) - 8) - Math.hypot(2 * midX(c), 2 * midZ(c) - 8))[0], cx = midX(big), cz = midZ(big);
  /* when each core goes: by how far it lies from that block, 0 to 1 by the room they take, and that block's never; its parts go with it */
  const far = k => Math.hypot(midX(k.box) - cx, midZ(k.box) - cz), inside = (x, z, q) => x > q[0] && x < q[1] && z > q[4] && z < q[5], room = q => wide(q) * long(q);
  const cores = all.filter(k => k.deep === 1).sort((a, c) => far(c) - far(a)), whole = cores.reduce((a, k) => a + room(k.box), 0);
  let sum = 0; for (const k of cores) { k.goes = inside(cx, cz, k.box) ? 1 : sum / whole; sum += room(k.box); }
  for (const k of all) k.goes ??= cores.find(c => k.deep > 1 && inside(midX(k.box), midZ(k.box), c.box))?.goes ?? 1;
  /* the block that is gone into, with all that stands on it */
  const parts = all.filter(k => k.deep > 1), block = big.map((v, i) => (i === 3 ? Math.max(v, ...parts.filter(k => inside(midX(k.box), midZ(k.box), big)).map(k => k.box[3])) : v));
  /* where a name is put: the middle of the largest box near a place */
  const on = (l, x, z) => { const k = l.filter(q => wide(q) > 2.5).sort((a, c) => Math.hypot(midX(a) - x, midZ(a) - z) - Math.hypot(midX(c) - x, midZ(c) - z))[0]; return [midX(k), k[3], midZ(k)]; };
  const n = 36, run = createBalls(stage, group, n, 'moves'), ways = Array.from({ length: n }, (_, i) => { const x = i % 2 ? 48 : -48, z = (chance(i, 1) - 0.5) * 38, to = [(chance(i, 2) - 0.5) * 70, (chance(i, 3) - 0.5) * 34], y = air; return wayOf([[x, y, z], [to[0], y, z], [to[0], y, to[1]]]); });
  /* looked at closely, the numbers are the air over the blocks, where nothing else is; in pieces, so that the view can go to one */
  const sky = Array.from({ length: 9 }, (_, i) => [(i % 3) * 33 - 49.5, (i % 3) * 33 - 16.5, air - 0.25, air + 0.25, Math.floor(i / 3) * 14 - 21, Math.floor(i / 3) * 14 - 7]);
  const spots = [
    { id: 'logic', name: 'logic', now: () => spots[0].boxes }, { id: 'memory', name: 'memory', at: on(stores, -36, 2), now: () => spots[1].boxes }, { id: 'io', name: 'io', boxes: io, at: on(io, 46, -4) },
    { id: 'blocks', boxes: [block], at: [cx, big[3], cz], door: true, now: () => [[...block.slice(0, 3), air + 0.45, ...block.slice(4)]] },
    { id: 'coming', balls: ways.map(() => [0, air, 0, SMALL]), at: [cx, air, cz], hit, now: () => sky }
  ];
  /* a number is met by a hand that comes near it, or that has just stopped before it, and stays met wherever it goes. One that comes by
     much later is not meant, nor one over an adder: the larger thing is what the hand is on */
  const coming = spots.at(-1); let hand = '', met = false, came = 0;
  function hit(o, d) {
    const ray = [...o, ...d].join(), now = performance.now() / 1000, p = first(o, d, spots[0].boxes) ? null : onLevel(o, d, air), moved = ray !== hand;
    if (moved) { hand = ray; came = now; met = false; }
    if (!met && p && now - came < AIM) met = coming.balls.some(q => Math.hypot(q[0] - p[0], q[2] - p[2]) < (moved ? NEAR : NEAR / 2));
    return met && p ? (air - o[1]) / d[1] : Infinity;
  }
  /* gone: how much of its adders has become memory */
  let gone = 0, said = -1;
  const say = () => { said = gone; const stays = k => k.goes + EASE / 2 >= gone * (1 + EASE), left = all.filter(k => k.deep && stays(k)).map(k => k.box); spots[0].boxes = left; spots[0].down = gone > 0.12; spots[0].at = on(all.filter(k => k.deep && k.goes >= gone * (1 + EASE)).map(k => k.box), spots[0].down ? cx - 4 : mix(-20, 0, gone), spots[0].down ? 40 : 14); spots[1].boxes = [...stores, ...all.filter(k => !stays(k)).map(k => k.box)]; };
  /* where its edge is on the right with so much gone: as far out as the nearest core that is still there, and always a little further in, so that a hand feels every step. The hand goes along it as it is seen, for the plate is seen aslant */
  const HAND = 13, goneAt = keeps => 1 - runEngine(keep, { keeps }).values.left, FULL = goneAt(MOST), out = Math.max(...cores.map(k => k.box[1])), EDGE = Array.from({ length: 101 }, (_, i) => { const g = FULL * i / 100, r = far(cores.find(k => k.goes >= g) ?? cores.at(-1)); return mix(Math.min(out, cx + Math.sqrt(Math.max(0, r * r - (HAND - cz) ** 2)) + 3), mix(out, cx + 9, i / 100), 0.5); });
  for (let i = 1; i < EDGE.length; i++) EDGE[i] = Math.min(EDGE[i], EDGE[i - 1] - 0.05);
  const edgeAt = g => { const u = Math.max(0, Math.min(1, g / FULL)) * 100, i = Math.min(99, Math.floor(u)); return mix(EDGE[i], EDGE[i + 1], u - i); }, goneTo = p => { const x = p[0] - 0.15 * (p[1] - HAND); if (x >= EDGE[0]) return 0; const i = EDGE.findIndex(v => v <= x); return i < 0 ? FULL : FULL * (i - (x - EDGE[i]) / (EDGE[i - 1] - EDGE[i])) / 100; };
  let pulled = null;
  say();   // when few are left they lie round the way down, and their name hangs in front of them
  return {
    grip: { k: 'keeps', way: 'floor', at: () => [edgeAt(gone), base + 1.8, HAND], to: p => TODAY + (MOST - TODAY) * goneTo(p) / FULL, hold: p => { pulled = p && goneTo(p); } },
    update(t, { busy, set = {}, dt = 0, still }) {
      const to = pulled ?? (set.keeps ? goneAt(set.keeps) : 0);
      if (gone !== to) { gone = still || Math.abs(gone - to) < 0.004 ? to : mix(gone, to, 1 - Math.exp(-Math.max(dt, 0.004) / (pulled === null ? 0.22 : 0.06))); }
      if (Math.abs(said - gone) > 0.01 || (gone === to && said !== gone)) say();
      for (let i = 0; i < n; i++) { const w = ways[i], p = w.at((t * PACE / w.long + chance(i, 7)) % 1); run.put(i, ...p, SMALL); coming.balls[i] = [...p, SMALL]; }
      run.send();
      /* where the one light is; what has become memory has none */
      const stays = k => k.goes >= gone * (1 + EASE), turn = Math.floor(t / STAY), others = busy - 1 / all.filter(k => k.deep && stays(k)).length;
      let lit = null; for (let i = 0; !lit && i < 99; i++) { const k = parts[Math.floor(chance(turn, 11 + i) * parts.length)]; if (stays(k)) lit = k; }
      for (const k of all) {
        k.light = mix(k.light ?? 0, k === lit ? 1 : 0, still ? 1 : 1 - Math.exp(-dt / 0.45));
        const kept = smooth(k.goes, k.goes + EASE, gone * (1 + EASE));
        /* what calculates stands up from its core; what remembers lies flat */
        if (k.deep > 1 && k.kept !== kept) { k.kept = kept; b.set(k.n, k.box.map((v, i) => (i === 3 ? mix(v, k.box[2] + 0.3, kept) : v))); }
        if (kept > 0) b.tint(k.n, 'wait', 'memory', kept); else if (k.deep) b.tint(k.n, 'wait', 'work', Math.max(k.light, works(k.i, t, others))); else b.tint(k.n, 'wait');
      }
      b.send();
    },
    spots, door: { at: [cx, big[3], cz], wide: wide(big) }
  };
}
