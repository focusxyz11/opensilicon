/* One machine three times and today's once (machines/index.js): the same page as the four worlds of the card, and the hand has every sum made more often. In physics that adds a sum
   is the current of a wire. Ten columns stand for a hundred hard sums, and each should end in the middle of its glass: how far they miss it is how far off that machine's sums are
   (engines/analog.js). The glass is as thick as what a mind can bear: those that end outside are wrong, and red, and that is as many as the engine says. Under each lies the energy it takes, by the law that judges the machines on the stack
   (engines/wait.js), in bars of gold that are all alike: one for each joule, as many as the words beside it say. Whole rows carry the columns, and what is left over lies loose before them. Ours: which of them are red, how far a miss is drawn, and that so many words are
   counted that one more try costs a joule: so each step of the hand lays down one bar more. (cards/tools.js says how a scene is written.) */
import { runEngine } from '../engines/contract.js';
import wait from '../engines/wait.js';
import analog, { AGAIN, AGED, DOORS, FRESH, offBy, rightAt } from '../engines/analog.js';
import { figure } from '../engines/data/facts.js';
import { MACHINES } from '../machines/index.js';
import { INK, WHITE, BLUE, HOT, PALE, clamp, mix, ss, rnd, slab, boxes, named } from './tools.js';

const MOST = AGAIN.at(-1), BEARS = offBy(figure('a-mind-in-currents', 'half').value, analog.inputs.bits.default).current;   // so far off, a mind has lost half of what it could do
export const againAt = u => AGAIN[Math.round((MOST - 1) * clamp(u))];
const law = (id, more) => runEngine(wait, { answers: 1, machine: MACHINES.findIndex(m => m.id === id), ...more }).values, TODAY = law('today').energy, takes = AGAIN.map(again => law('analog', { again }).energy), PER = Math.round((MOST - 1) / (takes.at(-1) - takes[0])), digits = x => Number(x.toPrecision(2));   // PER: the words for which one more try costs a joule
/* age: how much more it is off than on its first day; null where every sum is right */
const AGE = { hand: null, chip: 1, ai: AGED, beyond: null };
const wrongOf = (scene, again) => (AGE[scene] ? 100 - rightAt(again, AGE[scene]) : 0), energyOf = (scene, again) => (scene === 'beyond' ? TODAY : takes[AGE[scene] ? again - 1 : 0]);
/* against what a mind bears */
export const missOf = (scene, again) => { if (!AGE[scene]) return 0; const { current, door } = offBy(FRESH * AGE[scene], DOORS); return Math.hypot(current / Math.sqrt(again), door) / BEARS; };
const works = Object.fromEntries(Object.keys(AGE).map(scene => [scene, u => { const again = againAt(u), wrong = wrongOf(scene, again); return { again, wrong, joules: digits(energyOf(scene, again) * PER), per: PER, more: digits(TODAY / energyOf('ai', again)) }; }]));
/* where on the stack each is met */
const to = { hand: 'blocks/stack~analog', chip: 'blocks/stack~analog', ai: 'mind/stack~analog', beyond: 'gate/stack' };

/* five before and five behind. By how much each misses, together as much as the engine says; how high the middle of the glass is over the floor of the columns, and how far a miss is drawn that a mind can just bear: half of the glass */
export const HIGH = 29, FAR = 8; const N = 10, OFF = [-0.92, 1.07, -1.04, 0.85, -1.1, 0.985, -1.27, 0.71, -0.78, 1.01], TURN = 0.42, APART = 8.9, FLOOR = 1.6;
/* the bars: so many in a row, each so wide, high and long; the loose ones lie further apart, to be counted */
export const ROW = 22; const WIDE = 48, BAR = [WIDE / ROW, 2, 21], OVER = 1.13, LOOSE = 4.2, BACK = -9, GOLD = ['#d79b35', '#e6ae49'];   // no two next to each other of quite the same gold, and no gap between them: a wall of even seams would flicker
const temple = scene => h => {
  const g = h.group(), all = [...AGAIN].map(again => digits(energyOf(scene, again) * PER)), r = rnd(7), tone = Array.from({ length: all.at(-1) }, () => h.blend(...GOLD, r())), bars = boxes(h, g, all.at(-1), { rough: 0.55 }), up = h.group(g), c = h.many(h.cyl, h.mat(WHITE, { rough: 0.7 }), N, up), foot = boxes(h, up, N), glass = slab(h, up, 0, HIGH, BACK, WIDE + 1, 2 * FAR, 20, BLUE, { see: 0.3, rough: 0.25 }); let was = null;
  g.rotation.y = TURN; slab(h, up, 0, FLOOR / 2, BACK, WIDE, FLOOR, 22, PALE); glass.material.depthWrite = false;
  return (u, t, dt) => {
    const to = againAt(u); was = was === null || !dt || Math.abs(to - was) < 0.004 ? to : was + (to - was) * (1 - Math.exp(-dt / 0.16)); const k = Math.min(MOST - 1, Math.floor(was)), at = of => mix(of(k), of(k + 1), was - k), miss = at(again => missOf(scene, again)), many = at(again => all[again - 1]), rows = Math.floor(all[0] / ROW);
    up.position.y = rows * BAR[1];
    let n = 0; for (let i = 0; i < many; i++) { const loose = i - rows * ROW, s = Math.min(1, many - i), [w, hi, l] = BAR; if (loose < 0) bars.put(n++, [(i % ROW + 0.5) * w - WIDE / 2, (Math.floor(i / ROW) + 0.5) * hi, BACK], [w * OVER, hi * OVER, l], null, tone[i]); else bars.put(n++, [(loose + 1.8) * LOOSE - WIDE / 2, hi * s / 2, BACK + l + 4], [w * OVER * s, hi * OVER * s, l * s], null, tone[i]); } bars.done(n);
    OFF.forEach((x, i) => { const back = i >= N / 2, X = (i % 5 - 2) * APART + (back ? 1.7 : -1.7), Z = BACK + (back ? -5 : 5), top = HIGH + x * miss * FAR; c.put(i, [X, (FLOOR + top) / 2, Z], [4, top - FLOOR, 4], null, h.blend('#f6f3ec', HOT, ss(0.985, 1.015, Math.abs(x) * miss))); foot.put(i, [X, FLOOR + 0.7, Z], [5.4, 1.4, 5.4], null, '#e6e1d4'); }); c.done(); foot.done();
  };
};
export default named('perfect', -10, {
  works, to,
  look: { field: ['#aeb7bd', '#cdd3d5'], zoom: 1, tilt: 0.2, turn: TURN, key: 2.2, show: 0 },
  ...Object.fromEntries(Object.keys(AGE).map(scene => [scene, temple(scene)]))
}, INK);
