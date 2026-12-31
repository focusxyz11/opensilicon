/* One machine three times and today's once (machines/index.js): the same page as the four worlds of the card, and the hand has every sum made more often. In physics that adds a sum
   is the current of a wire. Ten columns stand for a hundred hard sums, and each should end in the middle of the glass that lies over all four: how far they miss it is how far off that machine's sums are
   (engines/analog.js). The glass is as thick as what a mind can bear: those that end outside are wrong, and red, and that is as many as the engine says. The ball is the energy that a word takes, by the law that judges the machines on the stack (engines/wait.js). Ours: which of them are red, and how far a
   miss is drawn. (cards/tools.js says how a scene is written.) */
import { runEngine } from '../engines/contract.js';
import wait from '../engines/wait.js';
import analog, { AGAIN, AGED, DOORS, FRESH, offBy, rightAt } from '../engines/analog.js';
import { figure } from '../engines/data/facts.js';
import { MACHINES } from '../machines/index.js';
import { INK, WHITE, AMBER, BLUE, HOT, PALE, clamp, mix, ss, slab, boxes, named } from './tools.js';

const PER = 100, MOST = AGAIN.at(-1), BEARS = offBy(figure('a-mind-in-currents', 'half').value, analog.inputs.bits.default).current;   // so far off, a mind has lost half of what it could do
export const againAt = u => AGAIN[Math.round((MOST - 1) * clamp(u))];
const law = (id, more) => runEngine(wait, { answers: 1, machine: MACHINES.findIndex(m => m.id === id), ...more }).values, TODAY = law('today').energy, takes = AGAIN.map(again => law('analog', { again }).energy), digits = x => Number(x.toPrecision(2));
/* age: how much more it is off than on its first day; null where every sum is right */
const AGE = { hand: null, chip: 1, ai: AGED, beyond: null };
const wrongOf = (scene, again) => (AGE[scene] ? 100 - rightAt(again, AGE[scene]) : 0), energyOf = (scene, again) => (scene === 'beyond' ? TODAY : takes[AGE[scene] ? again - 1 : 0]);
/* against what a mind bears */
export const missOf = (scene, again) => { if (!AGE[scene]) return 0; const { current, door } = offBy(FRESH * AGE[scene], DOORS); return Math.hypot(current / Math.sqrt(again), door) / BEARS; };
const works = Object.fromEntries(Object.keys(AGE).map(scene => [scene, u => { const again = againAt(u), wrong = wrongOf(scene, again); return { again, wrong, joules: digits(energyOf(scene, again) * PER), per: PER, more: digits(TODAY / energyOf('ai', again)) }; }]));
/* where on the stack each is met */
const to = { hand: 'blocks/stack~analog', chip: 'blocks/stack~analog', ai: 'mind/stack~analog', beyond: 'gate/stack' };

/* five before and five behind. By how much each misses, together as much as the engine says; how high the middle of the glass is, and how far a miss is drawn that a mind can just bear: half of the glass */
export const HIGH = 52, FAR = 8; const N = 10, OFF = [-0.92, 1.07, -1.04, 0.85, -1.1, 0.985, -1.27, 0.71, -0.78, 1.01], TURN = 0.42, WIDE = 52, APART = 8.9, DEEP = 11, FLOOR = 1.6;
const temple = scene => h => {
  const g = h.group(), c = h.many(h.cyl, h.mat(WHITE, { rough: 0.7 }), N, g), foot = boxes(h, g, N), ball = h.mesh(new h.T.SphereGeometry(1, 40, 28), h.mat(AMBER, { rough: 0.45 }), g), glass = slab(h, g, 0, HIGH, 0, WIDE, 2 * FAR, DEEP * 2 + 1, BLUE, { see: 0.3, rough: 0.25 }); let was = null;
  g.rotation.y = TURN; slab(h, g, 0, FLOOR / 2, 3, 48, FLOOR, 34, PALE); glass.material.depthWrite = false;
  return (u, t, dt) => {
    const to = againAt(u); was = was === null || !dt || Math.abs(to - was) < 0.004 ? to : was + (to - was) * (1 - Math.exp(-dt / 0.16)); const k = Math.min(MOST - 1, Math.floor(was)), at = of => mix(of(scene, k), of(scene, k + 1), was - k), miss = at(missOf), size = 6.6 * Math.cbrt(at(energyOf) / 3);
    OFF.forEach((x, i) => { const back = i >= N / 2, X = (i % 5 - 2) * APART + (back ? 1.7 : -1.7), Z = back ? -DEEP / 2 : DEEP / 2, top = HIGH + x * miss * FAR; c.put(i, [X, (FLOOR + top) / 2, Z], [4, top - FLOOR, 4], null, h.blend('#f6f3ec', HOT, ss(0.985, 1.015, Math.abs(x) * miss))); foot.put(i, [X, FLOOR + 0.7, Z], [5.4, 1.4, 5.4], null, '#e6e1d4'); }); c.done(); foot.done();
    ball.scale.setScalar(size); ball.position.set(0, FLOOR + size, DEEP / 2 + 3 + size);
  };
};
export default named('perfect', -9, {
  works, to,
  look: { field: ['#aeb7bd', '#cdd3d5'], zoom: 1, tilt: 0.2, turn: TURN, key: 2.2, show: 0 },
  ...Object.fromEntries(Object.keys(AGE).map(scene => [scene, temple(scene)]))
}, INK);
