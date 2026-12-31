/* A thing that is taught by being shown. A net of pieces that conduct: each is one switch, and how far it is open is what it knows. What goes in is laid on some of its
   crossings as a voltage, and the rest settles by itself: where it settles is the answer. To teach it, the end where the answer stands is pulled towards the right one. Every piece
   feels only its own two ends, before and after the pull, and opens or shuts a little by that. No piece knows what is being learned, and nothing works it out for them.

   It fails as no machine before it: it cannot stop learning. A piece should come to rest once the answer is right, for then it feels the same before the pull and after it. But none
   of them measures that quite fairly. So each goes on opening a little, or shutting, for as long as learning is switched on. What the answer needs is held in place, and all the rest
   wanders. That is more than losing the old to the new, as any net does (engines/learns.js): it is no noise, and goes the same way every time. Shown its first kind of thing alone
   for a second and a half, this one calls everything by that name; its second kind takes three. Two ways out. One was built: always pull equally hard, and for a shorter time the nearer it
   is (`even`). It rests only where it can
   give the answer that is wanted; asked for more than it can, it is pulled for ever. So for things nearly alike it helps only if little is asked, and for some seconds. The other was only
   worked out, for nets of plain resistors that learn two things in two places: a piece that does
   not mind what it feels only weakly (`deaf`). Here it is the unfairness that is not minded: too little and it still wanders, too much and it learns badly.

   Its job: two readings, and which of them is the larger. Two lamps, and which is the brighter. What each layer is:
   - Mind: that one job, and how sure it is (`knows`). A thing it is quite sure of is WANT away from the middle; 1 is as sure as it was taught to be.
   - Block: PIECES, 32 of them between 16 crossings, four by four, and each side of the square is joined to the other. PLACE: six crossings are held, and between two the answer is read.
     Those eight lie as the dark squares of a board, each opposite its other, so every piece leads from one of them to one of the eight that are free. It is built twice, so that every piece
     can compare: 64 switches.
   - Switch: `piece()`: how far it is open, what it conducts, the current through it. It is never only on or off.
   - Atom: the charge that holds it open, in the same `piece()`. It lies on a store of its own beside the switch. It fades, and nobody has said how fast (`mayLeak`).
   Not needed: - Machine: there is one net, and no other for it to wait for. - Package: what it knows lies in the pieces that use it, so there is no memory to stand beside it. - Chip: 32 pieces
   of two switches each are the whole of it; the one that was built lies on boards for trying things out. - Gate: nothing is decided on the way, for a piece lets through more or less.

   One law works out both nets that were built (`net`), the large one here and the smallest, of two pieces that learn, whose way was measured closely: tests/taught.test.js holds it to
   both, and to the two other things the large one was taught, at places where it learns them. For telling like from unlike such places are rare, 22 of 700, and there it takes nearly three times the
   W that were measured. What an answer takes here (`ask`) is 320 to 460 µW, where curves took 345, give or take 72. The law of a piece, how fast it learns and how unfair:
   engines/data/facts.js, a-net-that-teaches-itself and it-never-settles.
   Ours, and so guesses:
   - which crossings are held and which are read (PLACE): the papers show theirs in a picture only. Laid like this it always learned as long as every piece was fair (60 of 60);
   - how unfair each of the 32 pieces is (UNFAIR): drawn by lot, as large as the part should make it that is most to blame, and always the same. Of 340 lots 271 learned all eight things; shown one
     kind for 1.5 s, 248 of those lost some of the other, and 145, as ours, all of it. An even pull let 335 of the 340 learn. Ours was picked from
     some hundreds more, for it does what the papers tell: steady with 0.1 s for each kind, one kind lost with 1.5, and cured by an even pull, for some seconds also where the things are
     nearly alike. In the one that was built it changes
     with what is shown;
   - that being deaf to what is weak helps here as it did there, and that a piece takes its own unfairness for something it felt. Of the 145 lots, 120 kept all eight at the best of five values;
   - how a piece is left before anything was shown (NEW); that 1 V is the least a piece can be set to; and how long the even pull lasts (SOON).
   Left out: what a piece forgets when nobody teaches it; and somebody still has to choose what is shown, and to switch learning on and off. */

import { figure } from './data/facts.js';

const N = k => figure('a-net-that-teaches-itself', k).value, B = k => figure('it-never-settles', k).value;
export const OPENS = B('opens'), LEAST = N('least'), MOST = N('most'), STEP = N('step') / 1e6;   // V where a piece begins to conduct; V between which it can be set; s that one thing is shown
const CONDUCTS = B('conducts'), STORE = B('holds') / 1e6, ELECTRON = 1.602176634e-19;   // for each V and ohm; farad; C, exact
const LEAK = 1e-3;   // V: what a shut piece still lets through, as if it were open by so little, so that a crossing between shut pieces has a voltage at all
const EVEN = B('pull'), SOON = STEP / 0.02;   // V: the even pull, as it was tried; s of it for each V that the answer is off

/* where a net settles, and what one showing does to it. fixed: pieces that cannot learn, [crossing, crossing, ohm]. A piece shuts by itself at an end that stands as high as it is open */
export function net({ crossings, pieces, unfair, learns, fixed = [], most = MOST }) {
  const count = pieces.length, from = pieces.map(p => p[0]), to = pieces.map(p => p[1]), still = fixed.map(([a, b, ohm]) => [a, b, 1 / (ohm * CONDUCTS)]), plans = new Map();
  const plan = held => { let p = plans.get(held); if (!p) { const at = new Int8Array(crossings).fill(-1), free = []; for (let i = 0; i < crossings; i++) if (!(held >> i & 1)) { at[i] = free.length; free.push(i); } plans.set(held, p = { at, free, m: new Float64Array(free.length ** 2), r: new Float64Array(free.length) }); } return p; };
  /* what comes in at every crossing that is not held goes out of it: Newton's way, from the volts it had */
  function settle(open, volts, held) {
    const { at, free, m, r } = plan(held), n = free.length; let low = Infinity, high = -Infinity; for (let i = 0; i < crossings; i++) if (at[i] < 0) { low = Math.min(low, volts[i]); high = Math.max(high, volts[i]); }
    for (let turn = 0; turn < 60; turn++) {
      m.fill(0); r.fill(0);
      const join = (a, b, flows, da, db) => { const p = at[a], q = at[b]; if (p >= 0) { r[p] -= flows; m[p * n + p] += da; if (q >= 0) m[p * n + q] -= db; } if (q >= 0) { r[q] += flows; m[q * n + q] += db; if (p >= 0) m[q * n + p] -= da; } };
      for (let e = 0; e < count; e++) { const g = open[e] - OPENS, a = from[e], b = to[e], da = Math.max(0, g - volts[a]), db = Math.max(0, g - volts[b]); join(a, b, (db * db - da * da) / 2 + LEAK * (volts[a] - volts[b]), da + LEAK, db + LEAK); }
      for (const [a, b, g] of still) join(a, b, g * (volts[a] - volts[b]), g, g);
      for (let k = 0; k < n; k++) for (let i = k + 1; i < n; i++) { const f = m[i * n + k] / m[k * n + k]; if (f) { for (let j = k + 1; j < n; j++) m[i * n + j] -= f * m[k * n + j]; r[i] -= f * r[k]; } }
      let far = 0; for (let k = n - 1; k >= 0; k--) { let s = r[k]; for (let j = k + 1; j < n; j++) s -= m[k * n + j] * r[j]; r[k] = s / m[k * n + k]; far = Math.max(far, Math.abs(r[k])); }
      for (let k = 0; k < n; k++) volts[free[k]] = Math.min(high, Math.max(low, volts[free[k]] + (turn < 8 ? r[k] : r[k] / 2)));   // no crossing can stand outside what is held
      if (far < 1e-4) break;   // the next step would be a ten thousandth of this one
    }
    return volts;
  }
  const mask = ends => ends.reduce((a, i) => a | 1 << i, 0), start = () => new Float64Array(crossings).fill(0.2);
  /* the volts everywhere for what is held ([crossing, V] each), and the answer: at one end, or between two */
  const lay = (held, volts) => { for (const [i, v] of held) volts[i] = v; return volts; }, read = (ends, volts) => volts[ends[0]] - (ends.length > 1 ? volts[ends[1]] : 0);
  const asked = (open, { held, ends }, volts = start()) => { settle(open, lay(held, volts), mask(held.map(h => h[0]))); return { volts, answer: read(ends, volts) }; };
  /* one showing, `open` is changed: held, ends, and want, V. enough: past what is wanted is right too. nudge: how much of the way it is pulled; bias: how unfair it is, 1 as measured; even: always
     equally hard; deaf: V a second, less than which a piece does not mind. No want: nothing pulls, and each piece only goes on by itself */
  function show(open, { held, ends, want = null, enough = false }, { nudge = 1, bias = 1, even = false, deaf = 0, time = STEP } = {}, before = start(), after = start()) {
    const { answer } = asked(open, { held, ends }, before), off = want === null || (enough && (answer - want) * Math.sign(want) > 0) ? 0 : want - answer, pull = even ? EVEN * Math.sign(off) : nudge * off, long = even && want !== null ? Math.min(time, SOON * Math.abs(off)) : time;
    if (pull) { lay(held, after); if (ends.length > 1) { after[ends[0]] = before[ends[0]] + pull / 2; after[ends[1]] = before[ends[1]] - pull / 2; } else after[ends[0]] = answer + pull; settle(open, after, mask([...held.map(h => h[0]), ...ends])); }
    for (let e = 0; e < count; e++) {
      const x = before[from[e]] - before[to[e]], y = pull ? after[from[e]] - after[to[e]] : x;
      const feels = learns * (x * x - y * y) + bias * unfair[e];
      if (Math.abs(feels) >= deaf) open[e] = Math.min(most, Math.max(LEAST, open[e] + long * feels));
    }
    return answer;
  }
  return { asked, show, start };
}

/* a piece, set to so many V, between two crossings: what it is as a switch (A for each V it conducts, 0 when it is shut; W; how far open, 0 to 1), and what holds it there (C, electrons) */
export function piece(open, a, b) {
  const g = open - OPENS, da = Math.max(0, g - a), db = Math.max(0, g - b), amps = CONDUCTS * (db * db - da * da) / 2;
  return { amps, watts: amps * (a - b), conducts: Math.abs(a - b) > 1e-9 ? amps / (a - b) : CONDUCTS * da, open: (open - LEAST) / (MOST - LEAST), charge: STORE * open, electrons: STORE * open / ELECTRON };
}
/* A that may leak from a piece, if it is to keep what it knows to within so many V for so many s */
export const mayLeak = (volts, seconds) => STORE * volts / seconds;

/* the large net, numbered row by row from 0 to 15: each crossing to its right and the one below it, the last to the first */
export const WIDE = 4, PIECES = Array.from({ length: WIDE * WIDE }, (_, i) => { const r = Math.floor(i / WIDE), c = i % WIDE; return [[i, r * WIDE + (c + 1) % WIDE], [i, (r + 1) % WIDE * WIDE + c]]; }).flat();
/* one: the first reading, and the same turned round; other: the second; what is always held; and the two between which the answer stands. Each lies two rows and two columns from its other */
export const PLACE = { one: [5, 15], other: [7, 13], low: 0, high: 10, reads: [2, 8] };
export const UNFAIR = [-3, 0, 4.4, 1.2, 3, 1.3, 4, 0, 1.4, 5.3, 0.2, -1.5, -0.5, -1, -0.1, -2, 1.5, 0.2, -2.6, 1.9, -2.8, 1, 2.7, -0.1, -0.5, 0.9, -1, -3.1, 0.2, 3, -5.6, -3.2];   // V a second by which each goes on by itself
export const NEW = 2.5, WANT = B('kinds') / 1000, TOP = B('top'), BOTTOM = B('bottom'), NEAR = B('near'), APART = B('apart');   // V each is set to at first; V that is quite sure; V between which a reading lies; V across the ring of things, at the least and at the most
const LARGE = net({ crossings: WIDE * WIDE, pieces: PIECES, unfair: UNFAIR, learns: B('large') });

/* eight things in a ring round the middle, four of each kind, two readings each. kind 1: the first reading is the larger; -1: the second is. The two in the middle of a kind differ most.
   want: V that counts as quite sure. The nearer the two kinds, the less may be asked for: what it cannot reach, it goes on being pulled for */
export const things = (apart = APART, want = WANT) => [-67.5, -22.5, 22.5, 67.5, 112.5, 157.5, 202.5, 247.5].map((turn, i) => { const a = (turn - 45) * Math.PI / 180, mid = TOP / 2; return { reads: [mid + apart / 2 * Math.cos(a), mid + apart / 2 * Math.sin(a)], kind: i < 4 ? 1 : -1, want }; });
const lesson = ({ reads: [a, b], kind, want }) => ({ held: [[PLACE.one[0], a], [PLACE.one[1], TOP - a], [PLACE.other[0], b], [PLACE.other[1], TOP - b], [PLACE.low, BOTTOM], [PLACE.high, TOP]], ends: PLACE.reads, want: kind ? kind * (want || WANT) : null, enough: true });

/* a net nobody has taught anything */
export const fresh = () => ({ open: Float64Array.from(PIECES, () => NEW), next: 0, rest: 0 });
/* what it says to a thing: the volts at all 16 crossings, every piece, how sure (above 0: the first is the larger; 1: as sure as it was taught to be), and W */
export function ask({ open }, thing) {
  const { volts, answer } = LARGE.asked(open, lesson(thing)), pieces = PIECES.map(([a, b], i) => piece(open[i], volts[a], volts[b]));
  return { volts, pieces, sure: answer / (thing.want || WANT), watts: pieces.reduce((s, p) => s + p.watts, 0) };
}
/* the net so many s later, while it is shown these things by turns, 100 µs each, each with the kind somebody says it is (kind 0: shown, and nobody says what it is). Shown nothing, learning is switched off and it stays as
   it is. The net that went in is not changed, and what is left of a showing is kept for the next frame. A second takes some 30 thousandths of one to work out, so a page can run it at its real
   speed; a page that slept should ask for no more than a moment of it */
export function teach({ open: was, next, rest }, shown, seconds, how = {}) {
  const open = Float64Array.from(was); if (!shown.length) return { open, next: 0, rest: 0 };
  const all = shown.map(lesson), before = all.map(LARGE.start), after = all.map(LARGE.start), due = rest + (seconds > 0 ? seconds : 0), times = Math.floor(due / STEP + 1e-6);
  for (let i = 0; i < times; i++) { const k = (next + i) % all.length; LARGE.show(open, all[k], how, before[k], after[k]); }
  return { open, next: (next + times) % all.length, rest: Math.max(0, due - times * STEP) };
}
/* what it knows: how sure it is of each thing, above 0 where it is right; of each kind, the mean, or null if there is none of it; and how many are right */
export function knows(state, all = things()) {
  const each = all.map(t => ask(state, t).sure * t.kind), of = kind => { const e = each.filter((_, i) => all[i].kind === kind); return e.length ? e.reduce((a, b) => a + b, 0) / e.length : null; };
  return { each, one: of(1), other: of(-1), right: each.filter(s => s > 1e-9).length };
}
/* how far it has wandered from what it was: V that a piece has moved, in the middle; and what it has lost of each kind, in parts of what it knew: 0 nothing, 1 all, more than 1: it now says the opposite; null: it never knew that kind */
export function wandered(then, now, all = things()) {
  const a = knows(then, all), b = knows(now, all), lost = k => a[k] > 0 ? Math.max(0, 1 - b[k] / a[k]) : null;
  return { moved: Math.sqrt(then.open.reduce((s, g, i) => s + (g - now.open[i]) ** 2, 0) / PIECES.length), one: lost('one'), other: lost('other'), right: b.right };
}

/* what the whole net takes: J while it is taught for a second, and for an answer, both as measured on its makers' tasks (what this one takes is in `ask`); and s until it had learned to tell like from unlike, as measured */
export const TEACHING = PIECES.length * N('teaching') / 1000, ANSWER = PIECES.length * N('answer') * 1e-12, SETTLES = N('settles') * 1e-6, LEARNED = N('learned');

const FIRST = 2;   // s that it is shown both kinds, before they come by turns
/* taught both kinds, then shown one after the other, `turn` seconds each, for some rounds: how it stands before that, and after each of the last two turns */
export function byTurns({ turn, apart, bias, even, deaf }, rounds = Math.max(3, Math.ceil(3 / turn))) {
  const all = things(apart), how = { bias, even, deaf }, first = teach(fresh(), all, FIRST, how); let a, b = first;
  for (let i = 0; i < rounds; i++) { a = teach({ ...b, next: 0 }, all.slice(0, 4), turn, how); b = teach({ ...a, next: 0 }, all.slice(4), turn, how); }
  return { all, first, a, b };
}

/* of the eight, how many it still says rightly after the worse of the two turns; for the law of the machines (machines/taught.js) */
export const taughtBy = often => { const { all, a, b } = byTurns({ turn: 1 / often, apart: APART, bias: 1, even: false, deaf: 0 }); return Math.min(knows(a, all).right, knows(b, all).right); };
export const OFTEN = [0, 0.7, 1.5, 3, 10, 20], KEEPS = 10;   // how many times a second it is shown the other kind, 0: by hand; and from where on it keeps both

export default {
  id: 'taught',
  about: 'A net that learns in what it is made of, taught to say which of two readings is the larger, then shown one kind after the other: how sure it still is of the kind it was not shown',
  source: 'Coupled learning: Dillavou, Beyer, Stern, Liu, Miskin and Durian, PNAS 2024; why it never settles: Dillavou, Guzman, Liu and Durian 2025 (facts.js, a-net-that-teaches-itself and it-never-settles); what is weak: Chatterjee, Guzman and Liu 2025 (deaf-to-what-is-weak)',
  inputs: {
    turn: { unit: 's that it is shown one kind before the other', range: [0.0004, 3], default: 1.5 },
    apart: { unit: 'V across the ring of things: the less, the more alike', range: [NEAR, APART], default: APART },
    bias: { unit: 'times as unfair as the pieces that were built', range: [0, 2], default: 1 },
    even: { unit: '1 if it is always pulled equally hard, and the shorter the nearer it is', range: [0, 1], default: 0 },
    deaf: { unit: 'V a second, less than which a piece does not mind', range: [0, 20], default: 0 }
  },
  outputs: {
    knew: { unit: 'of 8 things right, after both kinds together', kind: 'modeled' }, right: { unit: 'of 8 right, after the worse of the two turns', kind: 'modeled' },
    shown: { unit: 'of what is quite sure, for the kind it was just shown', kind: 'modeled' }, other: { unit: 'of what is quite sure, for the kind it was not; below 0: it says the opposite', kind: 'modeled' },
    walks: { unit: 'V that a piece moves in a turn, in the middle', kind: 'modeled' }
  },
  run({ turn, apart, bias, even, deaf }) {
    const { all, first, a, b } = byTurns({ turn, apart, bias, even: even >= 0.5, deaf }), knew = knows(first, all).right, x = knows(a, all), y = knows(b, all), right = Math.min(x.right, y.right), other = Math.min(x.other, y.one);
    return {
      values: { knew, right, shown: Math.min(x.one, y.other), other, walks: wandered(a, b, all).moved },
      verdict: knew < 8 ? 'It never learned to tell all of them.' : right === 8 ? 'It knows both kinds.' : right === 4 && Math.min(x.one, y.other) > 0 ? 'It calls everything by the name it was shown last.' : 'It mistakes some for the other kind.',
      tradeoffs: ['The longer it is shown one kind, the more it loses of the other.', 'While it learns it takes many thousand times as much as when it answers.', 'Pulled always equally hard it comes to rest, but only where it can give the answer that is wanted.', 'A piece that does not mind what is weak keeps more, and learns less well.'],
      passes: right === 8
    };
  }
};
