/* The charge on a gate's output wire, as a few dozen electrons. The smallest gate, a NOT, is two switches that share
   one input and one output wire. With the input at 1 the n switch opens and electrons pour from the ground rail
   onto the output wire: full, the wire reads 0. With the input at 0 the p switch opens and they drain away to the
   supply rail: emptied, the wire reads 1. Either way the flow slows as the wire nears the level of the rail it is
   joined to, and a weaker push (a lower supply) makes it slower still, so the wire may not get there in time.
   A model drawn to be watched, not a device's figures. Pure: tested in node. */

export const FULL = 26, EMPTY = 3, GROUND = 14;   // electrons on the output wire when it reads 0 and 1; in the ground side's view
export const NS = 0, NX = 1, OUT = 2, PX = 3, PS = 4, AWAY = 5;   // in the n source, crossing the n switch, on the output, crossing the p switch, in the p source, out of the picture
const RATE = 11;      // crossings a second per waiting electron, at full push and an empty (or full) wire
const CROSS = 0.22;   // seconds to cross a switch, as drawn

export function createCharge({ count = 48, seed = 11 } = {}) {
  let a = seed >>> 0;
  const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const thermal = () => -Math.log(1 - rnd() * 0.98) * 0.6;
  const list = Array.from({ length: count }, (_, i) => ({
    state: i < GROUND ? NS : i < GROUND + EMPTY ? OUT : AWAY,
    u: rnd(), v: rnd(), uTo: rnd(), vTo: rnd(), side: i % 2, hop: 1, lane: i % 3, phase: 1, e: thermal(), t: rnd() * 3
  }));
  const countOf = s => list.reduce((n, p) => n + (p.state === s), 0);
  /* the electrons the wire holds or is about to: those on it and those already on their way in */
  const held = () => countOf(OUT) + countOf(NX);

  /* dt: seconds; on: the input, 0 or 1; push: how hard the supply drives a switch, 0 to 1 */
  function step(dt, on, push) {
    const n = held(), ns = countOf(NS);
    const sides = [0, 0];
    for (const p of list) if (p.state === OUT) sides[p.side]++;
    for (const p of list) {
      p.t -= dt;
      if (p.t < 0) { p.t = 0.6 + rnd() * 1.6; p.uTo = rnd(); p.vTo = rnd(); p.e = thermal(); }
      p.u += (p.uTo - p.u) * Math.min(1, dt * 1.6);
      p.v += (p.vTo - p.v) * Math.min(1, dt * 1.6);
      if (p.state === NS) {
        if (p.phase < 1) p.phase = Math.min(1, p.phase + dt * 4);
        else if (on > 0.5 && rnd() < dt * RATE * push * (GROUND / Math.max(1, ns)) * Math.max(0, FULL - n) / FULL) { p.state = NX; p.phase = 0; p.lane = Math.floor(rnd() * 3); }
      } else if (p.state === NX) {
        p.phase += dt / CROSS;
        if (p.phase >= 1) { p.state = OUT; p.side = 0; p.hop = 1; p.u = 0.05; p.uTo = rnd(); }
      } else if (p.state === OUT) {
        if (p.hop < 1) p.hop = Math.min(1, p.hop + dt * 3.2);
        /* the wire is one piece of metal: its electrons spread evenly over both ends */
        else if (sides[p.side] - sides[1 - p.side] > 1 && rnd() < dt * 6) { sides[p.side]--; p.side = 1 - p.side; sides[p.side]++; p.hop = 0; }
        else if (on < 0.5 && p.side === 1 && rnd() < dt * RATE * push * (GROUND / Math.max(1, sides[1])) * Math.max(0, n - EMPTY) / FULL) { p.state = PX; p.phase = 0; p.lane = Math.floor(rnd() * 3); }
      } else if (p.state === PX) {
        p.phase += dt / CROSS;
        if (p.phase >= 1) { p.state = PS; p.phase = 0; p.u = 0.95; }
      } else if (p.state === PS) {
        p.phase += dt * 1.8;
        if (p.phase >= 1) p.state = AWAY;
      } else if (ns + countOf(NX) < GROUND && rnd() < dt * 12) { p.state = NS; p.phase = 0; }
    }
  }
  /* how full the output wire is: 0 emptied (it reads 1), 1 full (it reads 0) */
  const level = () => Math.max(0, Math.min(1, (held() - EMPTY) / (FULL - EMPTY)));
  return { list, step, level, countOf };
}

/* what the wire reads, in words */
export const reads = level => (level > 0.8 ? '0' : level < 0.2 ? '1' : 'neither');
