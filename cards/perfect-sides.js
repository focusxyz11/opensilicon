/* One machine three times and today's once (machines/index.js): the same page as the four worlds of the card, and the hand has every sum made more often. In physics that adds a sum
   is the current of a wire. Ten columns stand for a hundred hard sums, and each should end in the glass before it: how far they miss its middle is how far off that machine's sums are
   (engines/analog.js). The glass is as thick as what a mind can bear: those that end outside are wrong, and red, and that is as many as the engine says. All four stand on one shelf. Under it lies what each has burnt, by the law that judges the machines on
   the stack (engines/wait.js), in bars of gold that are all alike: a bar is what one more try costs, so each step of the hand lays down one more, and its joules stand below, as the words beside say them. Ours: which of them are red, how far a
   miss is drawn, and that only whole bars are. (cards/tools.js says how a scene is written.) */
import { runEngine } from '../engines/contract.js';
import wait from '../engines/wait.js';
import analog, { AGAIN, AGED, DOORS, FRESH, offBy, rightAt } from '../engines/analog.js';
import { figure } from '../engines/data/facts.js';
import { MACHINES } from '../machines/index.js';
import { whole } from '../kit/say.js';
import { word } from '../words/index.js';
import { INK, WHITE, BLUE, HOT, PALE, clamp, mix, ss, rnd, slab, boxes, sign, named } from './tools.js';

const MOST = AGAIN.at(-1), BEARS = offBy(figure('a-mind-in-currents', 'half').value, analog.inputs.bits.default).current;   // so far off, a mind has lost half of what it could do
export const againAt = u => AGAIN[Math.round((MOST - 1) * clamp(u))];
const law = (id, more) => runEngine(wait, { answers: 1, machine: MACHINES.findIndex(m => m.id === id), ...more }).values, TODAY = law('today').energy, takes = AGAIN.map(again => law('analog', { again }).energy), PER = 100, TRY = (takes.at(-1) - takes[0]) / (MOST - 1), digits = x => Number(x.toPrecision(2));   // TRY: what one more try costs for a word
/* age: how much more it is off than on its first day; null where every sum is right */
const AGE = { hand: null, chip: 1, ai: AGED, beyond: null };
const wrongOf = (scene, again) => (AGE[scene] ? 100 - rightAt(again, AGE[scene]) : 0), energyOf = (scene, again) => (scene === 'beyond' ? TODAY : takes[AGE[scene] ? again - 1 : 0]);
const joulesOf = (scene, again) => digits(energyOf(scene, again) * PER), barsOf = (scene, again) => Math.round(energyOf(scene, again) / TRY);
/* against what a mind bears */
export const missOf = (scene, again) => { if (!AGE[scene]) return 0; const { current, door } = offBy(FRESH * AGE[scene], DOORS); return Math.hypot(current / Math.sqrt(again), door) / BEARS; };
const works = Object.fromEntries(Object.keys(AGE).map(scene => [scene, u => { const again = againAt(u), wrong = wrongOf(scene, again); return { again, wrong, joules: joulesOf(scene, again), per: PER, more: digits(TODAY / energyOf('ai', again)) }; }]));
/* where on the stack each is met */
const to = { hand: 'blocks/stack~analog', chip: 'blocks/stack~analog', ai: 'mind/stack~analog', beyond: 'gate/stack' };

/* the columns stand in one row, and the glass is a thin sheet close before them, so that where one ends is seen as it is, though one looks down on them. By how much each misses, together as much as the engine says; how high the middle of the glass
   is over the shelf, and half of it, which is a miss that a mind can just bear. drawnOf: a miss near that edge is drawn clear of it, to its own side, for nobody sees a column that ends on a line; a larger one is always drawn larger */
export const HIGH = 24, FAR = 7, SHELF = 43, drawnOf = miss => (miss < 1 ? miss * (1 - 0.26 * ss(0.5, 0.94, miss)) : miss + 0.26 * ss(1, 1.03, miss));
const OFF = [-0.92, 1.05, -1.04, 0.85, -1.06, 1.03, -1.27, 0.8, -0.78, 1.05], TURN = 0.42, WIDE = 35, APART = 3.55, BAY = 26, THICK = 1.6;
/* the bars: so many in a row, each so wide, high and long. What is more than whole rows lies on them, further apart, to be counted: with the machine that adds by physics that is one for each try */
export const ROW = 22, BAR = [WIDE / ROW, 1.72, 13]; const OVER = 1.13, LOOSE = 4, GOLD = ['#cf9431', '#dba43f'], NEW = '#ffd877';   // no two next to each other of quite the same gold, and no gap between them: a wall of even seams would flicker
const temple = scene => h => {
  const g = h.group(), all = AGAIN.map(again => barsOf(scene, again)), r = rnd(7), tone = Array.from({ length: all.at(-1) }, () => h.blend(...GOLD, r())), bars = boxes(h, g, all.at(-1), { rough: 0.55 }), c = h.many(h.cyl, h.mat(WHITE, { rough: 0.7 }), OFF.length, g), under = Math.floor(all[0] / ROW) * ROW; let was = null;
  /* the shelf goes on from one to the next, and ends with the last */
  const from = scene === 'hand' ? -WIDE / 2 - 1 : -BAY, to = scene === 'beyond' ? WIDE / 2 + 1 : BAY, post = (x, w) => slab(h, g, x, SHELF / 2, -1, w, SHELF, 7, PALE); g.rotation.y = TURN; slab(h, g, (from + to) / 2, SHELF - THICK / 2, 0, to - from, THICK, 9, PALE); if (scene === 'hand') post(from + 0.6, 1.2); post(to - (scene === 'beyond' ? 0.6 : 0), 1.2);
  const glass = slab(h, g, 0, SHELF + HIGH, 1.9, WIDE + 1, 2 * FAR, 0.4, BLUE, { see: 0.3, rough: 0.25 }); glass.material.depthWrite = false;
  const says = AGAIN.map(again => sign(h, g, word('cards.perfect.sides.joules', { joules: whole(joulesOf(scene, again)) }), [0, -3, 0], 6.6, '#70460a'));
  return (u, t, dt) => {
    const to = againAt(u); was = was === null || !dt || Math.abs(to - was) < 0.004 ? to : was + (to - was) * (1 - Math.exp(-dt / 0.16)); const k = Math.min(MOST - 1, Math.floor(was)), at = of => mix(of(k), of(k + 1), was - k), miss = at(again => missOf(scene, again)), many = at(again => all[again - 1]), [w, hi, l] = BAR;
    let n = 0; for (let i = 0; i < many; i++) { const loose = i - under, s = Math.min(1, many - i), size = [w * OVER * s, hi * OVER * s, l * s]; if (loose < 0) bars.put(n++, [(i % ROW + 0.5) * w - WIDE / 2, (Math.floor(i / ROW) + 0.5) * hi, 0], size, null, tone[i]); else bars.put(n++, [(loose + 0.5) * LOOSE - WIDE / 2, under / ROW * hi + hi * (s / 2 + 2 * (1 - s)), 0], size, null, scene === 'beyond' ? tone[i] : NEW); } bars.done(n);   // a new one comes down on the others
    OFF.forEach((x, i) => { const m = Math.abs(x) * miss, top = SHELF + HIGH + Math.sign(x) * drawnOf(m) * FAR; c.put(i, [(i - 4.5) * APART, (SHELF + top) / 2, 0], [2.5, top - SHELF, 2.5], null, h.blend('#f6f3ec', HOT, ss(0.985, 1.015, m))); }); c.done();
    says.forEach((s, i) => s && (s.visible = i === Math.round(was) - 1));
  };
};
export default named('perfect', -12.5, {
  works, to,
  look: { field: ['#aeb7bd', '#cdd3d5'], zoom: 1, tilt: 0.2, turn: TURN, key: 2.2, show: 0 },
  ...Object.fromEntries(Object.keys(AGE).map(scene => [scene, temple(scene)]))
}, INK);
