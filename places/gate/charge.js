/* The charge on a gate's output wire, as a few dozen electrons. The gate is a NAND: four switches, two inputs, one output
   wire. On the ground side two n switches stand one after the other, so electrons pour from the ground rail onto the
   output wire only while both inputs are 1: full, the wire reads 0. On the supply side two p switches stand side by
   side, so while either input is 0 they drain away to the supply rail: emptied, the wire reads 1. Either way the flow
   slows as the wire nears the level of the rail it is joined to, and a weaker push (a lower supply) makes it slower
   still, so the wire may not get there in time.
   A model drawn to be watched, not a device's figures. Pure: tested in node. */

export const FULL = 26, EMPTY = 3, GROUND = 14, HALFWAY = 7;   // electrons on the output wire when it reads 0 and 1; in the ground side's view; between the two n switches
/* where an electron is: in the ground side, crossing the first n switch, between the two, crossing the second, on the
   output, crossing a p switch (which: p.by), in the supply side, out of the picture */
export const NS = 0, N1 = 1, MID = 2, N2 = 3, OUT = 4, PX = 5, PS = 6, AWAY = 7;
const RATE = 15;      // crossings a second per waiting electron, at full push and an empty (or full) wire
const CROSS = 0.2;    // seconds to cross a switch, as drawn

export function createCharge({ count = 60, seed = 11 } = {}) {
  let a = seed >>> 0;
  const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const thermal = () => -Math.log(1 - rnd() * 0.98) * 0.6;
  const list = Array.from({ length: count }, (_, i) => ({
    state: i < GROUND ? NS : i < GROUND + EMPTY ? OUT : AWAY,
    u: rnd(), v: rnd(), uTo: rnd(), vTo: rnd(), side: i % 2, by: 0, hop: 1, lane: i % 3, phase: 1, e: thermal(), t: rnd() * 3
  }));
  const countOf = s => list.reduce((n, p) => n + (p.state === s), 0);
  /* the electrons the wire holds or is about to: those on it and those already on their way in */
  const held = () => countOf(OUT) + countOf(N2);

  /* dt: seconds; on: the two inputs, each 0 or 1; push: how hard the supply drives a switch, 0 to 1; out: what the hand has
     taken away: n and p, one switch of the two in a row and of the two side by side; ground and supply, the way to that rail */
  function step(dt, on, push, out = {}) {
    let n = held(), mid = countOf(MID) + countOf(N1), stock = countOf(NS) + countOf(N1);
    const ns = Math.max(1, countOf(NS)), sides = [0, 0], open = on.map((v, k) => v > 0.5 && !(out.n && k === 1)), ways = out.supply ? [] : [0, 1].filter(k => on[k] <= 0.5 && !(out.p && k === 1));
    for (const p of list) if (p.state === OUT) sides[p.side]++;
    const cross = (p, to) => { p.state = to; p.phase = 0; p.lane = Math.floor(rnd() * 3); };
    for (const p of list) {
      p.t -= dt;
      if (p.t < 0) { p.t = 0.6 + rnd() * 1.6; p.uTo = rnd(); p.vTo = rnd(); p.e = thermal(); }
      p.u += (p.uTo - p.u) * Math.min(1, dt * 1.6);
      p.v += (p.vTo - p.v) * Math.min(1, dt * 1.6);
      if (p.phase < 1 && (p.state === NS || p.state === MID)) p.phase = Math.min(1, p.phase + dt * 4);
      else if (p.state === NS) {
        if (open[0] && mid < HALFWAY && rnd() < dt * RATE * push * (GROUND / ns) * (1 - mid / HALFWAY + 0.15)) { cross(p, N1); mid++; }
      } else if (p.state === N1) {
        p.phase += dt / CROSS;
        if (p.phase >= 1) { p.state = MID; p.phase = 1; p.u = 0.05; p.uTo = rnd(); }
      } else if (p.state === MID) {
        /* on over the second one while there is less on the wire than here */
        const more = mid / HALFWAY - Math.max(0, n - EMPTY) / (FULL - EMPTY);
        if (open[1] && n < FULL && (more > 0 || (open[0] && n < FULL)) && rnd() < dt * RATE * push * Math.max(open[0] ? 0.3 : 0, more) * 1.7) { cross(p, N2); n++; mid--; }
      } else if (p.state === N2) {
        p.phase += dt / CROSS;
        if (p.phase >= 1) { p.state = OUT; p.side = 0; p.hop = 1; p.u = 0.05; p.uTo = rnd(); }
      } else if (p.state === OUT) {
        if (p.hop < 1) p.hop = Math.min(1, p.hop + dt * 3.4);
        /* the wire is one piece of metal: its electrons spread evenly over both ends */
        else if (sides[p.side] - sides[1 - p.side] > 1 && rnd() < dt * 14) { sides[p.side]--; p.side = 1 - p.side; sides[p.side]++; p.hop = 0; }
        else if (p.side === 1 && ways.length) {
          if (rnd() < dt * RATE * 1.3 * push * (GROUND / Math.max(1, sides[1])) * Math.max(0, n - EMPTY) / FULL) { cross(p, PX); p.by = ways[Math.floor(rnd() * ways.length)]; }
        }
      } else if (p.state === PX) {
        p.phase += dt / CROSS;
        if (p.phase >= 1) { p.state = PS; p.phase = 0; p.u = 0.95; }
      } else if (p.state === PS) {
        p.phase += dt * 1.8;
        if (p.phase >= 1) p.state = AWAY;
      } else if (p.state === AWAY && !out.ground && stock < GROUND && rnd() < dt * 14) { p.state = NS; p.phase = 0; stock++; }
    }
  }
  /* how full the output wire is, 0 emptied (it reads 1), 1 full (it reads 0); and how full the piece between the two */
  const level = () => Math.max(0, Math.min(1, (held() - EMPTY) / (FULL - EMPTY))), middle = () => Math.min(1, countOf(MID) / HALFWAY);
  return { list, step, level, middle, countOf };
}

/* what the wire reads, in words */
export const reads = level => (level > 0.8 ? '0' : level < 0.2 ? '1' : 'neither');
