/* A line of machines, each built by the one before it. All are the same square, divided into parts by one fixed plan: the
   largest part is cut in two, again and again, so that a machine of n parts is the first n - 1 cuts, and one part more
   changes one place only. What is wrong in a maker is wrong at the same place in all that comes from it, in finer parts. New
   parts go wrong as well: a machine has one life, and the more parts it sets in it, the less care each of them gets. A
   machine with more than a share of its square wrong builds nothing. A hand can mend a part, and then it is right in all that
   come after. In the second world some of what nobody planned is not wrong but better: that is handed on too, and what a
   better part builds is never wrong.

   Von Neumann lectured on this in 1949, and asked what threshold of complexity machines must cross to be able to evolve
   (Theory of Self-Reproducing Automata, finished by Burks in 1966). These rules are ours, a small set that has one. */

export const FIRST = 8, LINE = 6, GOAL = 10, FEWEST = 6, MOST = 110, BEARS = 0.25, MENDS = 3, HANDS = 12, WORLDS = 99;
const SLIPS = [0.025, 0.042], HASTE = 1.8, LUCKY = 0.3;   // parts set wrong by a machine that builds one as large as itself, in either world; how fast that grows with haste; how many of these are better
const frac = x => x - Math.floor(x), hash = (a, b = 0, c = 0) => frac(Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 3.7) * 43758.5453);

/* the plan: node 0 is the whole square, cut k makes the nodes 2k + 1 and 2k + 2: { x, y, w, h, up, cut } in shares of the square */
export const PLAN = [{ x: 0, y: 0, w: 1, h: 1, up: -1, cut: -1 }];
for (let k = 0, leaves = [0]; k < MOST - 1; k++) {
  const id = leaves.reduce((a, b) => (PLAN[b].w * PLAN[b].h > PLAN[a].w * PLAN[a].h * 1.0001 ? b : a)), n = PLAN[id], wide = n.w > n.h, part = 0.42 + 0.16 * hash(k + 1, 9), l = (wide ? n.w : n.h) * part;
  n.cut = k;
  PLAN.push({ x: n.x, y: n.y, w: wide ? l : n.w, h: wide ? n.h : l, up: id, cut: -1 }, { x: wide ? n.x + l : n.x, y: wide ? n.y : n.y + l, w: wide ? n.w - l : n.w, h: wide ? n.h : n.h - l, up: id, cut: -1 });
  leaves = leaves.filter(e => e !== id).concat(2 * k + 1, 2 * k + 2);
}
const isPart = (id, n) => (id === 0 || Math.floor((id - 1) / 2) < n - 1) && (PLAN[id].cut < 0 || PLAN[id].cut >= n - 1), area = id => PLAN[id].w * PLAN[id].h;
export const partsOf = n => { const all = []; for (let id = 0; id < 2 * n - 1; id++) if (isPart(id, n)) all.push(id); return all; };
/* where a part of one machine lies in another of n parts: the part it was cut out of, or, in a finer one, the part at its middle */
export function placeIn(id, n) {
  let k = id;
  while (k > 0 && Math.floor((k - 1) / 2) >= n - 1) k = PLAN[k].up;
  const x = PLAN[id].x + PLAN[id].w / 2, y = PLAN[id].y + PLAN[id].h / 2;
  while (!isPart(k, n)) { const a = 2 * PLAN[k].cut + 1, p = PLAN[a]; k = x <= p.x + p.w && y <= p.y + p.h ? a : a + 1; }
  return k;
}
const under = (id, up) => { for (let k = id; k >= 0; k = PLAN[k].up) if (k === up) return true; return false; };
export const slipOf = (haste, lucky = 0) => Math.min(0.9, SLIPS[lucky] * haste ** HASTE);

/* what the engine is given, from the parts of the machines after the first, and what a hand has mended: [[machine, part], ..] */
const NODES = 1000;
export const asInput = (parts, mended = []) => ({ ...Object.fromEntries(parts.map((n, k) => [`parts${k + 2}`, n])), ...Object.fromEntries(mended.slice(0, HANDS).map(([m, id], k) => [`mend${k}`, m * NODES + id])) });
/* a line where each machine is asked for so many times as many parts as its maker, and nobody mends it: for the picture and the words of its page (cards/build.js, lab/told.js). Nobody
   can ask for more than the plan has; in the world taken here one that was asked for more never works */
const EVEN = 71;
export const evenly = times => ({ ...asInput(Array.from({ length: LINE - 1 }, (_, k) => Math.min(MOST, Math.round(FIRST * times ** (k + 1))))), world: EVEN });

export default {
  id: 'line',
  about: 'What comes of a line of machines, each built by the one before: how many work, how many parts the last has, and how much of it is wrong',
  source: 'a model of ours, after the question von Neumann asked in 1949',
  inputs: {
    ...Object.fromEntries(Array.from({ length: LINE - 1 }, (_, k) => [`parts${k + 2}`, { unit: 'parts', range: [FEWEST, MOST], default: Math.round(FIRST * GOAL ** ((k + 1) / (LINE - 1))) }])),
    ...Object.fromEntries(Array.from({ length: HANDS }, (_, k) => [`mend${k}`, { unit: 'the machine and the part a hand has mended', range: [0, (LINE + 1) * NODES], default: 0 }])),
    lucky: { unit: 'whether some of what nobody planned is better', range: [0, 1], default: 0 },
    world: { unit: 'which world', range: [0, WORLDS], default: 0 }
  },
  outputs: { works: { unit: 'machines that work', kind: 'modeled' }, grew: { unit: 'parts of the last that works, against the first', kind: 'modeled' }, wrong: { unit: 'of the last one there is wrong', kind: 'modeled' }, better: { unit: 'of the last one there is better than planned', kind: 'modeled' }, mended: { unit: 'parts mended by hand', kind: 'modeled' } },
  run(input) {
    const mends = Array.from({ length: HANDS }, (_, k) => Math.round(input[`mend${k}`])).filter(Boolean).map(e => [Math.floor(e / NODES), e % NODES]), did = new Set(), lucky = Math.round(input.lucky);
    const made = [{ parts: FIRST, haste: 1, how: new Map(partsOf(FIRST).map(id => [id, null])), wrong: 0, better: 0, works: true }];
    for (let k = 1; k < LINE; k++) {
      const by = made[k - 1], parts = Math.round(input[`parts${k + 1}`]), haste = parts / by.parts;
      if (!by.works) { made.push({ parts, never: true, works: false }); continue; }
      const slip = slipOf(haste, lucky), how = new Map(), all = partsOf(parts), luck = id => hash(id, k, input.world);
      for (const id of all) { const from = by.how.get(placeIn(id, by.parts)); how.set(id, from === 'wrong' || from === 'better' ? from : null); }
      /* chance says which parts, and haste how many of them, whatever was wrong before: so a mend never makes another part wrong */
      const drawn = [...all].sort((a, b) => luck(a) - luck(b)).slice(0, Math.round(slip * all.length));
      drawn.filter(id => !how.get(id)).forEach(id => how.set(id, lucky && hash(id, k + 20, input.world) < LUCKY ? 'better' : 'wrong'));
      let wrong = 0, better = 0;
      for (const id of all) {
        if (how.get(id) === 'wrong') { const e = mends.findIndex(([m, up]) => m === k + 1 && under(id, up)); if (e >= 0) { did.add(e); how.set(id, 'mended'); } }
        if (how.get(id) === 'wrong') wrong += area(id); if (how.get(id) === 'better') better += area(id);
      }
      made.push({ parts, haste, slip, how, wrong, better, works: wrong <= BEARS });
    }
    const works = made.filter(m => m.works), last = works.at(-1), there = made.filter(m => !m.never).at(-1), grew = last.parts / FIRST, all = works.length === LINE;
    return {
      values: { works: works.length, grew, wrong: there.wrong, better: there.better, mended: did.size }, made,
      passes: all && grew >= GOAL && did.size <= MENDS,
      verdict: !all ? `Machine ${works.length + 1} is too broken to build.` : grew < GOAL ? 'All six work, and the sixth has too few parts.' : did.size > MENDS ? 'The sixth works, and a hand mended too much of it.' : `Six machines work, and the sixth has ${there.parts} parts.`,
      tradeoffs: ['More parts in one step, and each of them gets less care.', 'What is mended early is right in all that come after.']
    };
  }
};
