/* The switch, larger than life: a toy. Every figure is chosen to be read, not measured (the picture
   marks each ~): why a short channel leaks, never a device. The gate's grip on the hill is 1 − e^(−L/reach); the
   drain, close by, pulls the hill down by e^(−L/reach) times half its voltage; a hill thinner than a few nanometres
   is gone through, not over. A switch's speed is its on-current over the charge it moves, its energy that charge
   times the voltage, both said against where you begin (0.8 V, 30 nm), never in units. Its numbers are its own: no
   other level reads them. Old repo: src/engines/levelmodel.js intuition (#/level/transistor/intuition).

   The challenge is the toy's to judge: twice as fast as where you began, still off by four tenfolds, at the least
   energy you can. */

export const TOY = { reach: 10, hill: 0.4, tenfold: 0.06, tunnel: 0.05, ref: { voltage: 0.8, length: 30 } };
export const GOAL = { speed: 2, tenfolds: 4 };

const smooth = x => TOY.tenfold * Math.log10(1 + Math.pow(10, x / TOY.tenfold));
function toy(V, L) {
  const e = Math.exp(-L / TOY.reach), grip = 1 - e, pull = 0.5 * V * e;
  const over = TOY.hill - pull, through = TOY.tunnel * L, hill = Math.max(0, Math.min(over, through));
  const at = vg => smooth(grip * vg - hill), on = at(V), off = at(0);
  return { grip, pull, hill, top: Math.max(0, over), tunnels: through < over, on, off, speed: on / (L * V), energy: L * V * V };
}
const REF = toy(TOY.ref.voltage, TOY.ref.length);

export default {
  id: 'toy',
  about: 'Why a short channel leaks: a toy, larger than life, every figure marked rough',
  source: 'before-zero places/switch/engines/toy.js (old repo: src/engines/levelmodel.js intuition)',
  inputs: {
    voltage: { unit: 'V', range: [0.3, 1.2], default: TOY.ref.voltage },
    length: { unit: 'nm', range: [3, 50], default: TOY.ref.length }
  },
  outputs: {
    tenfolds: { unit: 'tenfolds', kind: 'modeled' },
    speed: { unit: '× start', kind: 'modeled' },
    energy: { unit: '× start', kind: 'modeled' },
    swing: { unit: 'mV per tenfold', kind: 'modeled' }
  },
  run({ voltage, length }) {
    const r = toy(voltage, length), tenfolds = Math.log10(r.on / r.off);
    const speed = r.speed / REF.speed, energy = r.energy / REF.energy;
    const clean = tenfolds >= GOAL.tenfolds, passes = clean && speed >= GOAL.speed;
    const n = v => '~' + v.toFixed(1), x = v => '~×' + +v.toPrecision(2);
    return {
      values: { tenfolds, speed, energy, swing: TOY.tenfold * 1000 / r.grip },
      verdict: passes ? `It works: ${n(tenfolds)} tenfolds apart, ${x(speed)} as fast, ${x(energy)} the energy.`
        : !clean ? `It leaks: only ${n(tenfolds)} tenfolds between off and on.`
          : `It turns off, but at ${x(speed)} it is not twice as fast yet.`,
      tradeoffs: ['A shorter channel switches faster and for less energy, until it no longer turns off.'],
      /* for the picture: the gate's grip (0 to 1), the eV the drain pulls the hill down, and whether it is gone through */
      passes, grip: r.grip, pull: r.pull, tunnels: r.tunnels
    };
  }
};
