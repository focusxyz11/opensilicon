/* A world that turns, and something that learns where it is. The memory is the one of engines/road.js: what it believes is all it has seen, with the old fading, an exponential average over so
   many steps. That one follows a road, look by look; here the world goes round and round at one pace, and what comes of it can be said at once. It is believed to be where it was a while ago:
   the faster it turns, the further behind, up to a quarter of a turn, for then the memory has seen it on every side alike. And the less is left of what was learned: seen on every side, it is nowhere.
   Worked out, not run: a believed direction that turns with the world and goes `part` of the way to it at every step can only lie there (tests/seventeen.test.js runs it, step by step).
   Left out: that a look is off, and takes time. */

export const FASTEST = 5;   // turns in a hundred steps

export default {
  id: 'turning',
  about: 'How far behind a world that goes round what was learned of it lies, and how much of that is left, against how fast it turns and how long it is remembered',
  source: 'the memory of engines/road.js, an exponential average, for a world that turns steadily',
  inputs: { pace: { unit: 'turns of the world in a hundred steps', range: [0, FASTEST], default: 0.5 }, memory: { unit: 'steps', range: [1, 60], default: 50 } },
  outputs: { behind: { unit: '° behind the world', kind: 'modeled' }, left: { unit: 'of what was learned, 1 for a world that stands still', kind: 'modeled' } },
  run({ pace, memory }) {
    const step = pace / 100 * 2 * Math.PI, part = 1 / memory, x = 1 - (1 - part) * Math.cos(step), y = (1 - part) * Math.sin(step), behind = Math.atan2(y, x) * 180 / Math.PI, left = part / Math.hypot(x, y);
    return { values: { behind, left }, verdict: `What was learned lies ${behind.toFixed(0)}° behind the world, and ${(left * 100).toFixed(0)}% of it is left.`, tradeoffs: ['A longer memory is steadier, and further behind.'] };
  }
};
