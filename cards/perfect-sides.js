/* One machine three times and today's once (machines/index.js): the same page as the four worlds of the card, and the hand has every sum made more often. In physics that adds a sum
   is the current of a wire. Each column is a hard sum and should just reach the roof that lies over all four: how far they miss it is how far off that machine's sums are, and as many of them are red as
   the engine says go wrong (engines/analog.js). The ball is the energy that a word takes, by the law that judges the machines on the stack (engines/wait.js). Ours: which of them are red, and how far a
   miss is drawn. (cards/tools.js says how a scene is written.) */
import { runEngine } from '../engines/contract.js';
import wait from '../engines/wait.js';
import analog, { AGAIN, AGED, DOORS, FRESH, offBy, rightAt } from '../engines/analog.js';
import { figure } from '../engines/data/facts.js';
import { MACHINES } from '../machines/index.js';
import { INK, WHITE, AMBER, BLUE, HOT, PALE, clamp, mix, slab, boxes, named } from './tools.js';

const PER = 100, MOST = AGAIN.at(-1), BEARS = offBy(figure('a-mind-in-currents', 'half').value, analog.inputs.bits.default).current;   // so far off, a mind has lost half of what it could do
export const againAt = u => AGAIN[Math.round((MOST - 1) * clamp(u))];
const law = (id, more) => runEngine(wait, { answers: 1, machine: MACHINES.findIndex(m => m.id === id), ...more }).values, TODAY = law('today').energy, takes = AGAIN.map(again => law('analog', { again }).energy), digits = x => Number(x.toPrecision(2));
/* age: how much more it is off than on its first day; null where every sum is right */
const AGE = { hand: null, chip: 1, ai: AGED, beyond: null };
const wrongOf = (scene, again) => (AGE[scene] ? 100 - rightAt(again, AGE[scene]) : 0), energyOf = (scene, again) => (scene === 'beyond' ? TODAY : takes[again - 1]);
/* against what a mind bears */
export const missOf = (scene, again) => { if (!AGE[scene]) return 0; const { current, door } = offBy(FRESH * AGE[scene], DOORS); return Math.hypot(current / Math.sqrt(again), door) / BEARS; };
const works = Object.fromEntries(Object.keys(AGE).map(scene => [scene, u => { const again = againAt(u), wrong = wrongOf(scene, again); return { again, wrong, joules: digits(energyOf(scene, again) * PER), per: PER, more: digits(TODAY / energyOf('ai', again)) }; }]));
/* where on the stack each is met */
const to = { hand: 'blocks/stack~analog', chip: 'switch/stack~analog', ai: 'mind/stack~analog', beyond: 'gate/stack' };

/* ten columns stand for a hundred hard sums, five before and five behind, under one roof of glass. By how much each misses it, as such misses mostly lie; how high it lies, and how far a miss is drawn that
   a mind can just bear */
const N = 10, OFF = [-0.67, 1.04, -0.13, 0.67, -1.04, 0.39, -1.8, 1.3, -0.39, 0.13], WORST = OFF.map((x, i) => [Math.abs(x), i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i), HIGH = 54, FAR = 7, TURN = 0.42, WIDE = 52, APART = 8.9, DEEP = 11, FLOOR = 1.6;
const redOf = (scene, again) => Math.round(wrongOf(scene, again) / 100 * N);
const temple = scene => h => {
  const g = h.group(), c = h.many(h.cyl, h.mat(WHITE, { rough: 0.7 }), N, g), foot = boxes(h, g, N), ball = h.mesh(new h.T.SphereGeometry(1, 40, 28), h.mat(AMBER, { rough: 0.45 }), g), roof = slab(h, g, 0, HIGH + 0.8, 0, WIDE, 1.6, DEEP * 2 + 1, BLUE, { see: 0.5, rough: 0.25 }); let was = null;
  g.rotation.y = TURN; slab(h, g, 0, FLOOR / 2, 3, 48, FLOOR, 34, PALE); roof.material.depthWrite = false;
  return (u, t, dt) => {
    const to = againAt(u); was = was === null || !dt || Math.abs(to - was) < 0.004 ? to : was + (to - was) * (1 - Math.exp(-dt / 0.16)); const k = Math.min(MOST - 1, Math.floor(was)), at = of => mix(of(scene, k), of(scene, k + 1), was - k), miss = at(missOf) * FAR, red = at(redOf), size = 6.6 * Math.cbrt(at(energyOf) / 3);
    OFF.forEach((x, i) => { const back = i >= N / 2, X = (i % 5 - 2) * APART + (back ? 1.7 : -1.7), Z = back ? -DEEP / 2 : DEEP / 2, top = HIGH + x * miss; c.put(i, [X, (FLOOR + top) / 2, Z], [4, top - FLOOR, 4], null, h.blend('#f6f3ec', HOT, clamp(red - WORST.indexOf(i)))); foot.put(i, [X, FLOOR + 0.7, Z], [5.4, 1.4, 5.4], null, '#e6e1d4'); }); c.done(); foot.done();
    ball.scale.setScalar(size); ball.position.set(0, FLOOR + size, DEEP / 2 + 3 + size);
  };
};
export default named('perfect', -9, {
  works, to,
  look: { field: ['#aeb7bd', '#cdd3d5'], zoom: 1, tilt: 0.2, turn: TURN, key: 2.2, show: 0 },
  ...Object.fromEntries(Object.keys(AGE).map(scene => [scene, temple(scene)]))
}, INK);
