/* A mind in a tube of water. Nothing is wired: every part floats, and finds the one it belongs to because it fits. What goes in is a picture of a hundred dots, each dot a strand
   of its own kind. A strand that fits opens a small folded piece, which lets another strand go; that is the sum of what goes in. The sums of the two things it knows then take each
   other away, one for one, until only the larger is left, and that one lights its lamp.

   It fails as no machine before it: an answer uses it up. Every piece is like a mousetrap that was set: once it has sprung, it stays sprung. Ask again, and the lamp of before still
   shines, and soon both do. Left alone, it runs down too, for now and then a piece springs by itself. In hot water everything unfolds, and as it cools the pieces fold shut again. So
   heat sets it anew, but not for ever: each time it breaks some of the strands.

   What each part does, and how fast, is taken from the makers' own model: engines/data/facts.js, strands-that-swap. There every dot has its own strength, 720 kinds of part in all. Here
   each dot is as strong as the next, so that a few stand for all; the lamps come out within two hundredths of the long sum, which we worked out too. Against what was measured:
   engines/data/tube.js, tests/tube.test.js. Ours, and so guesses:
   - that each figure has its strands for itself, though the two share five of their dots;
   - that a second picture goes in while the first still lies there, and only those of its dots count that the first did not have;
   - that wear goes evenly with the time in the heat: worked back from a single part, and not this net, after 200, 500 and 1,000 minutes. At 500 that is rather too kind;
   - when an answer can be read (READS). */

import { figure } from './data/facts.js';

const F = k => figure('a-mind-in-a-tube', k).value, K = k => figure('strands-that-swap', k).value;
export const DOTS = F('each'), LASTS = F('lasts'), HEAT = F('heat'), SEEN = F('seen') / 100, READS = { bright: 0.4, dark: 0.3 };
const UNIT = F('unit') * 1e-9;   // moles in a litre: all amounts below are in it
const TOUCH = K('touch') * UNIT, BACK = K('back') * UNIT, SLIPS = K('slips') * UNIT, HOLDS = K('holds'), TIGHT = K('letsGo'), LOOSE = K('letsGoSoon');   // a second
const LITTLE = 1 / DOTS, KNOWS = ['six', 'seven'];

/* most sticky ends are held at any moment by something that only half fits. How many of them are free: of those a loose strand can hold, of those a folded piece can, of those either can */
const stuck = TOUCH / TIGHT, strands = K('strands'), pieces = K('pieces'), ends = K('ends');
let loose = strands; for (let i = 0; i < 60; i++) loose = strands / (1 + stuck * ends / (1 + stuck * loose));
const A = 1 / (1 + stuck * loose), B = 1 / (1 + stuck * pieces), AB = 1 / (1 + stuck * (loose + pieces));

/* a tube that is charged. charge: how much of what heat folds is folded again; dots: which part of what it knows has been asked about, group by group */
export const charged = (part = { takes: 1, sums: 1 }) => ({ has: { takes: K('takes') * part.takes, ...Object.fromEntries(KNOWS.flatMap(k => [[`sum ${k}`, 2 * part.sums], [`shut ${k}`, 1], [`more ${k}`, 2], [`lamp ${k}`, 2]])) }, groups: KNOWS.map(k => ({ k, share: 1, asked: false, has: { shut: LITTLE, more: 2 * LITTLE } })) });

/* what can happen in it: [what goes in, what comes out, how fast, how fast back] */
function happens(tube) {
  const all = [], many = g => g.share * DOTS, on = (a, b, fast, back = 0) => { all.push([a, b, fast]); if (back) all.push([b, a, back]); };
  tube.groups.forEach((g, i) => {
    if (g.share <= 0) return;
    const q = p => [`${i} ${p}`, 1], sum = [`sum ${g.k}`, many(g)], out = [g.k, many(g)];
    if (g.asked) {
      on([q('dot'), q('shut')], [q('met')], TOUCH * B, TIGHT); on([q('met')], [q('ajar')], K('opens'), K('shuts')); on([q('ajar')], [q('open')], K('swings'), K('swingsBack') * AB); on([q('open')], [q('bent')], K('bends') * AB, K('unbends') * B);
      on([q('open'), q('more')], [q('dot'), q('free')], TOUCH * AB, TOUCH * B * B); on([q('done'), q('more')], [q('dot'), q('spent')], TOUCH * A, TOUCH * B);
      on([q('bent'), sum], [q('almost'), out], TOUCH * A * B, BACK * B); on([q('almost')], [q('done')], K('closes'), HOLDS * A); on([q('open'), sum], [q('done'), out], TOUCH * A * AB);
    }
    on([q('shut'), q('more')], [q('free')], SLIPS); on([q('free'), sum], [q('spent'), out], TOUCH * A * B);
  });
  const [x, y] = KNOWS.map(k => [k, 1]), n = v => [v, 1];
  on([n('takes'), x], [n('one')], TOUCH * A * B, TIGHT); on([n('takes'), y], [n('other')], TOUCH * A * B, TIGHT); on([n('one'), y], [n('gone')], TOUCH * A * B); on([n('other'), x], [n('gone')], TOUCH * A * B);
  for (const k of KNOWS) {
    const q = p => [`${p} ${k}`, 1], s = [k, 1];
    on([s, q('shut')], [q('met')], TOUCH * B, LOOSE); on([q('met')], [q('ajar')], K('opens'), K('shuts')); on([q('ajar')], [q('open')], K(k), K('swingsBack') * AB); on([q('open')], [q('bent')], K('bends') * AB, K('unbends') * B);
    on([q('open'), q('more')], [s, q('free')], TOUCH * AB, TOUCH * B * B); on([q('done'), q('more')], [s, q('spent')], TOUCH * A, TOUCH * B); on([q('shut'), q('more')], [q('free')], SLIPS);
    on([q('bent'), q('lamp')], [q('almost'), q('lit')], TOUCH * A * B, BACK); on([q('almost')], [q('done')], K('closes'), HOLDS * A); on([q('open'), q('lamp')], [q('done'), q('lit')], TOUCH * A * AB); on([q('free'), q('lamp')], [q('spent'), q('lit')], TOUCH * A * B);
  }
  return all;
}

/* so many hours on: [the tube as it is at each of them]. Some parts change within a second and others within a day, so every step is solved for where it ends (Rosenbrock, second order) */
export function after(tube, hours, near = 2e-3) {
  const id = new Map(), y = [], at = p => { if (!id.has(p)) { id.set(p, y.length); y.push(0); } return id.get(p); };
  for (const [p, v] of Object.entries(tube.has)) y[at(p)] = v; tube.groups.forEach((g, i) => { for (const [p, v] of Object.entries(g.has)) y[at(`${i} ${p}`)] = v; });
  const all = happens(tube).map(([a, b, k]) => { const from = a.map(([p]) => at(p)), change = [...a.map(([p, m]) => [at(p), -m]), ...b.map(([p, m]) => [at(p), m])]; return { p: from[0], q: from[1], k, change }; });
  const n = y.length, f = new Float64Array(n), J = new Float64Array(n * n), M = new Float64Array(n * n), swap = new Int32Array(n), a = new Float64Array(n), b = new Float64Array(n), mid = new Float64Array(n), G = 1 + Math.SQRT1_2, out = [];
  const speed = v => { f.fill(0); for (const r of all) { const s = r.k * v[r.p] * (r.q === undefined ? 1 : v[r.q]); for (const [i, m] of r.change) f[i] += m * s; } };
  const bends = () => { J.fill(0); for (const r of all) { const by = (c, s) => { for (const [i, m] of r.change) J[i * n + c] += m * s; }; by(r.p, r.k * (r.q === undefined ? 1 : y[r.q])); if (r.q !== undefined) by(r.q, r.k * y[r.p]); } };
  const split = h => {
    for (let i = 0; i < n * n; i++) M[i] = -h * G * J[i]; for (let i = 0; i < n; i++) M[i * n + i] += 1;
    for (let c = 0; c < n; c++) {
      let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i * n + c]) > Math.abs(M[p * n + c])) p = i;
      swap[c] = p; if (p !== c) for (let j = 0; j < n; j++) { const z = M[c * n + j]; M[c * n + j] = M[p * n + j]; M[p * n + j] = z; }
      for (let i = c + 1; i < n; i++) { if (!M[i * n + c]) continue; const m = M[i * n + c] /= M[c * n + c]; for (let j = c + 1; j < n; j++) M[i * n + j] -= m * M[c * n + j]; }
    }
  };
  const solve = v => { for (let c = 0; c < n; c++) { const z = v[c]; v[c] = v[swap[c]]; v[swap[c]] = z; } for (let i = 1; i < n; i++) for (let j = 0; j < i; j++) v[i] -= M[i * n + j] * v[j]; for (let i = n - 1; i >= 0; i--) { for (let j = i + 1; j < n; j++) v[i] -= M[i * n + j] * v[j]; v[i] /= M[i * n + i]; } };
  const now = () => ({ has: Object.fromEntries([...id].filter(([p]) => !/^\d/.test(p)).map(([p, i]) => [p, y[i]])), groups: tube.groups.map((g, i) => ({ ...g, has: Object.fromEntries([...id].filter(([p]) => p.startsWith(`${i} `)).map(([p, j]) => [p.slice(p.indexOf(' ') + 1), y[j]])) })) });
  let t = 0, h = 1e-3;
  for (const end of hours.map(v => v * 3600)) {
    while (t < end - 1e-6) {
      bends(); let step = Math.min(h, end - t);
      for (;;) {
        split(step); speed(y); a.set(f); solve(a); for (let i = 0; i < n; i++) mid[i] = y[i] + step * a[i]; speed(mid); for (let i = 0; i < n; i++) b[i] = f[i] - 2 * a[i]; solve(b);
        let off = 0; for (let i = 0; i < n; i++) off = Math.max(off, Math.abs(step * (a[i] + b[i]) / 2) / (near * (0.1 + Math.abs(y[i])))); const next = Math.min(5, Math.max(0.2, 0.9 / Math.sqrt(off + 1e-9)));
        if (off <= 1) { for (let i = 0; i < n; i++) y[i] += step * (1.5 * a[i] + 0.5 * b[i]); t += step; h = step * next; break; } step *= next;
      }
    }
    out.push(now());
  }
  return out;
}

/* a picture goes in. meets: of all it knows of each figure, how much this picture has that none before it had */
export function ask(tube, meets) {
  const groups = [];
  for (const g of tube.groups) { const all = tube.groups.filter(o => o.k === g.k && !o.asked).reduce((s, o) => s + o.share, 0), part = g.asked ? 0 : Math.min(1, meets[KNOWS.indexOf(g.k)] / (all || 1)); if (part > 0) groups.push({ ...g, share: g.share * part, asked: true, has: { ...g.has, dot: LITTLE } }); if (part < 1) groups.push({ ...g, share: g.share * (1 - part) }); }
  return { has: tube.has, groups };
}
export const lamps = tube => KNOWS.map(k => SEEN * (tube.has[`lit ${k}`] ?? 0));   // of 1, how bright each is
/* and it is heated, so often. Not all of it folds again; and the longer it was hot, the less its lamps go by what was asked, until all shine alike */
export const recharged = () => charged({ takes: F('takesAgain') / 100, sums: F('sumsAgain') / 100 });
export const worn = (rounds, minutes = HEAT) => Math.min(1, rounds * minutes / LASTS);
const ALIKE = F('rose') / (F('rose') + F('fell')), wear = (lit, w) => lit.map(v => v + (ALIKE - v) * w);   // how bright they shine in the end: where the bright one that fell and the dark one that rose would meet

/* what it takes: J to heat the water once, and how many times the same answer is given at once */
export const LITRES = F('drop') * 1e-6, WARMING = LITRES * 1000 * 4.18 * (F('hot') - F('cool')), COPIES = UNIT * LITRES * 6.022e23;

export default {
  id: 'tube',
  about: 'A mind of DNA in a tube, that tells a six from a seven: how bright its two lamps are after some hours, and after a second question that came before it was charged again',
  source: 'Song and Qian, Nature 2025: their model and what they measured (facts.js, a-mind-in-a-tube and strands-that-swap; engines/data/tube.js)',
  inputs: {
    six: { unit: 'of all it knows of a six, how much this picture meets', range: [0, 1], default: 0.61 }, seven: { unit: 'of all it knows of a seven', range: [0, 1], default: 0.37 }, hours: { unit: 'h until one looks', range: [0.25, 48], default: 8 },
    thenSix: { unit: 'of all it knows of a six, what a second picture has that the first had not; it goes in without heat, and both 0 is none', range: [0, 1], default: 0 }, thenSeven: { unit: 'and for a seven', range: [0, 1], default: 0 },
    rounds: { unit: 'times it was charged by heat before', range: [0, 400], default: 0 }
  },
  outputs: { litSix: { unit: 'of 1, how bright the lamp for a six is', kind: 'modeled' }, litSeven: { unit: 'of 1, the lamp for a seven', kind: 'modeled' }, worn: { unit: '% of what tells the lamps apart, lost to heat', kind: 'modeled' } },
  run({ six, seven, hours, thenSix, thenSeven, rounds }) {
    const again = thenSix + thenSeven > 0; let tube = after(ask(rounds ? recharged() : charged(), [six, seven]), [hours])[0];
    if (again) tube = after(ask(tube, [thenSix, thenSeven].map((v, i) => Math.min(v, 1 - [six, seven][i]))), [hours])[0];
    const w = worn(rounds), lit = wear(lamps(tube), w), more = again ? thenSix - thenSeven : six - seven, asked = again || six + seven > 0, alike = Math.abs(more) < 0.01, wants = more >= 0 ? 0 : 1, bright = lit[wants], other = lit[1 - wants], right = asked && !alike && bright >= READS.bright && other <= READS.dark;
    return {
      values: { litSix: lit[0], litSeven: lit[1], worn: 100 * w }, tube,
      verdict: !asked ? (Math.max(...lit) > READS.dark ? 'Nobody asked, and its lamps light by themselves.' : 'Nobody asked, and it is dark.') : alike ? 'The picture is as much a six as a seven.'
        : right ? `It says ${wants ? 'seven' : 'six'}.` : Math.max(...lit) < READS.bright ? 'It is still too dark to tell.' : Math.min(...lit) > READS.dark ? 'Both lamps shine: nobody can tell.' : 'The wrong lamp shines.',
      tradeoffs: ['Every answer uses it up, and only heat charges it again.', 'The longer one waits, the brighter the lamp, and the brighter the wrong one too.', 'It gives the same answer ten million million times at once, and never two answers.'],
      passes: right
    };
  }
};
