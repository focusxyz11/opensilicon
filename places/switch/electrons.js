/* The electrons of one switch, a few dozen standing for billions: the picture's model of the law, not a device
   simulation. Each electron jitters with heat, so its energy keeps changing; most have little, a few have a lot (the
   share with more than E falls as e^(−E/kT)). The gate sets the height of a hill between the source and the drain.
   An electron crosses only while its energy is above the hill. Lower the hill by kT · ln 10 (about 60 mV at room
   temperature, engines/swing.js) and ten times as many are above it: that is the law the Idea level shows, and the
   same electrons, at the same places along the current, are what Larger than life shows inside the sheets.

   Energies are in units of kT. Positions along the current (x) are in nanometres, the same at both levels; `u` is
   where an electron sits across the source or drain (0 to 1), used only by Larger than life. Pure and seeded:
   tested in node. */

export const HILL_OFF = 6.5;      // kT: the hill with the gate off; drawn to read, not a device's figure
export const HILL_ON = 0.2;       // kT: what is left of it with the gate fully on, at the highest supply
export const SUPPLY_TOP = 1.8;    // V

/* how hard the gate pushes the hill down at a supply voltage, 0 to 1, against the highest supply: a switch conducts
   in proportion to roughly (V − threshold)^1.3; rough, and the picture marks it so */
export const pushAt = (supply, threshold) => Math.max(0, (supply - threshold) / (SUPPLY_TOP - threshold)) ** 1.3;

/* the height of the hill, in kT, for a gate that is on by `on` (0 to 1) at a push of `push` (0 to 1): as low as it has to be for
   that share of the stream to get over it. The 2.3 is counted on these electrons (tests/switch.test.js): half the push, half
   as many across. So a weak push still brings the hill down a good way, and what is on is never drawn as nearly shut */
export const hillAt = (on, push) => HILL_OFF - on * (HILL_OFF - Math.min(HILL_OFF, HILL_ON + 2.3 * Math.sqrt(-Math.log(Math.max(push, 1e-9)))));

const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export const SOURCE = 0, CROSS = 1, DRAIN = 2, LEAVE = 3, ENTER = 4;

/* geo: { reach: from the gate's middle to where the source and drain begin, span: the length of the source and of
   the drain, lanes: how many sheets } */
export function createElectrons({ count = 64, seed = 7, geo }) {
  const rnd = mulberry(seed), thermal = () => -Math.log(Math.max(rnd(), 1e-9));
  const P = Array.from({ length: count }, (_, i) => {
    const drain = i % 5 === 0;
    return {
      state: drain ? DRAIN : SOURCE, x: 0, u: rnd(), vx: 0, vu: 0,
      e: thermal(), eTo: thermal(), lane: i % geo.lanes, phase: 0, t: rnd() * 10,
      spot: (drain ? 1 : -1) * (geo.reach + 1.5 + rnd() * (geo.span - 3))
    };
  });
  for (const p of P) p.x = p.spot;
  let crossed = 0;

  function step(dt, hill) {
    dt = Math.min(dt, 0.05);
    let crossing = 0;
    for (const p of P) if (p.state === CROSS) crossing++;
    for (const p of P) {
      p.t += dt;
      /* heat: the energy drifts toward a new draw every half second or so */
      if (rnd() < dt * 2.2) p.eTo = thermal();
      p.e += (p.eTo - p.e) * (1 - Math.exp(-dt / 0.22));
      if (p.state === SOURCE || p.state === DRAIN) {
        const sign = p.state === SOURCE ? -1 : 1, lo = geo.reach + 1.5, hi = geo.reach + geo.span - 1.5;
        p.vx += (rnd() - 0.5) * 90 * dt - p.vx * 3 * dt + (p.state === DRAIN ? 9 * dt : 0);
        p.vu += (rnd() - 0.5) * 5 * dt - p.vu * 3 * dt;
        let a = Math.abs(p.x) + sign * p.vx * dt;
        if (a < lo) { a = lo; p.vx *= -0.5; }
        if (a > hi) { if (p.state === DRAIN) { p.state = LEAVE; p.phase = 0; } a = hi; p.vx *= -0.5; }
        p.x = sign * a;
        p.u += p.vu * dt;
        if (p.u < 0.04) { p.u = 0.04; p.vu = Math.abs(p.vu); }
        if (p.u > 0.96) { p.u = 0.96; p.vu = -Math.abs(p.vu); }
        /* over the hill: only while its energy is above it, and only so many fit in the channel at once */
        if (p.state === SOURCE && p.e > hill && crossing < geo.lanes * 3 && rnd() < dt * 5) {
          p.state = CROSS; p.phase = 0; p.from = p.x; p.fromU = p.u; crossing++;
        }
      } else if (p.state === CROSS) {
        p.phase += dt / 0.75;
        if (p.phase >= 1) { p.state = DRAIN; p.x = geo.reach + 1.5; p.vx = 22; p.u = geo.laneU ? geo.laneU[p.lane] : (p.lane + 0.5) / geo.lanes; p.vu = 0; crossed++; }
      } else if (p.state === LEAVE) {
        p.phase += dt / 0.6;
        if (p.phase >= 1) { p.state = ENTER; p.phase = 0; p.e = thermal(); p.u = 0.2 + rnd() * 0.6; }
      } else {
        p.phase += dt / 0.6;
        if (p.phase >= 1) { p.state = SOURCE; p.x = -(geo.reach + geo.span * 0.5); p.vx = 0; }
      }
    }
  }
  return { list: P, step, crossed: () => crossed };
}
