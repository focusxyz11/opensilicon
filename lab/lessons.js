/* What the net that teaches itself has learned from this visitor, and the hand that teaches it (engines/taught.js). There is one such net, wherever on the stack it is looked at: what it is taught at its Block,
   its Mind knows, and its Switch shows. It forgets all of it when the page is left.

   set.lesson: what the hand shows it, -1: the four things where the left lamp is brighter, 1: the four where the right one is, 0: nobody holds anything. set.turn: how many times a second it is shown the other
   four; 0: by the visitor's hand. A lesson is all four of a kind, one after the other, as in the laboratory: shown a single one of them it would lose far less of the other kind, and nobody would know why.

   And what comes of a hand on the charge of one piece (`came`): how many answers that costs; and, once the net was taught on, whether it found another way. That is judged as the machine is (taughtBy): by the worse
   of the last two turns, for just after a lesson it may know only what it was shown. */

import { KEEPS, MOST, ask, fresh, knows, taughtBy, teach, things, WANT } from '../engines/taught.js';

export const SLOWER = 3, FEELS = 0.25;   // times slower than it learns, so that an eye can follow; how far a hand has to pull before anybody feels it
/* by turns it is as slow as it has to be for each turn to last a second: no flicker, and one clock for all that is seen */
export const slowerAt = turn => Math.max(SLOWER, turn);
export const ALL = things();
const mean = of => [0, 1].map(j => of.reduce((a, t) => a + t.reads[j], 0) / of.length), mix = (a, b, t) => a + (b - a) * t, KINDS = { 1: ALL.slice(0, 4), [-1]: ALL.slice(4) }, LEFT = mean(KINDS[1]), RIGHT = mean(KINDS[-1]);
/* what the two lamps say to it, V each: the middle of the four that are shown */
export const readsAt = lamps => LEFT.map((v, i) => mix(v, RIGHT[i], (lamps + 1) / 2));
const STIRS = 0.1;   // V: a hand that moves the charge by more asks anew
const SURE = 0.04;   // as long as it is no surer than that of anything, it says nothing

export const createLesson = () => {
  const l = { net: fresh(), lamps: 0, held: 0, turn: 0, shows: 0, knows: null, asks: null, taught: false, pin: null, silent: true, says: i => l.knows.each[i] > 1e-9 };   // shows: 1 or -1, the kind it is shown just now, or 0; silent: it says nothing yet; says(i): whether it is right about one; pin: a piece that a hand holds open, [which, V]
  let owner = null, seen = 0, side = -1, rest = 0, knew = ALL.map(() => false), hand = null, ends = [];   // hand: { held, at: V, was: how many were right before, cost: how many of them it took, found: whether there was another way, over: what had come of it when it let go }; ends: how many are right at the end of each turn since
  const look = () => { l.knows = knows(l.net, ALL); l.silent = l.knows.each.every(s => Math.abs(s) < SURE); l.asks = ask(l.net, { reads: readsAt(l.lamps), want: WANT }); knew = knew.map((k, i) => k || l.knows.each[i] > SURE); return l; };
  const set = ([i, v]) => { const open = Float64Array.from(l.net.open); open[i] = v; l.net = { ...l.net, open }; l.taught = true; };
  const show = (kind, by, much = 1) => { const all = KINDS[kind].map(t => ({ ...t, want: WANT * much })); l.net = teach(l.lamps === -kind ? l.net : { ...l.net, next: 0 }, all, by); if (l.pin) set(l.pin); l.lamps = -kind; l.shows = kind; l.taught = true; };
  const worse = () => (ends.length > 2 ? Math.min(...ends.slice(-2)) : null);   // the first turn had begun before
  const came = () => {
    if (!hand || hand.over) return hand?.over ?? null; if (l.turn && l.turn < KEEPS) return hand.held ? { id: 'slow' } : null;   // what goes wrong then, the hand alone has not done
    const now = worse(), again = now === ALL.length;   // shown so quickly it can know all of them
    if (now === null) return { id: !hand.cost ? 'none' : !l.turn ? 'costs' : hand.held ? 'holds' : 'goesOn', n: hand.cost };
    return { id: !hand.held ? (again ? 'back' : 'notBack') : again ? (hand.cost ? 'found' : 'without') : hand.found ? 'slips' : 'yet', n: now, p: 10 * Math.round(10 * l.net.open[hand.which] / MOST) };
  };
  const feel = turn => {
    if (turn !== l.turn) { if (hand && !hand.held && (hand.over || l.turn)) hand = null; ends = []; }
    if (!l.pin) { if (hand?.held) { if (worse() !== null) hand.over = came().id === 'slow' ? null : came(); hand.held = false; } return; }
    const [which, at] = l.pin; if (hand?.held && Math.abs(at - hand.at) <= STIRS) return;
    hand = { held: true, which, at, was: hand ? Math.max(hand.was, hand.held ? 0 : worse() ?? 0) : worse() ?? l.right(), cost: 0, found: false }; ends = [];
  };
  look();
  return Object.assign(l, {
    came,
    anew() { hand = null; ends = []; l.net = fresh(); l.taught = false; l.lamps = l.shows = 0; l.pin = null; rest = 0; side = -1; knew = ALL.map(() => false); look(); },
    /* a moment more, s. who: the plate that asks. If several are in view one of them moves it on, or it would learn twice as fast */
    step(who, dt, { lesson = 0, turn = 0 } = {}) {
      const now = globalThis.performance?.now() ?? 0; if (owner !== null && owner !== who && now - seen < 120) return l; if (owner !== who && !l.pin) hand = null; owner = who; seen = now; feel(turn);
      const by = Math.min(0.05, dt) / slowerAt(turn); l.held = Math.abs(lesson) > FEELS ? lesson : 0; l.turn = turn; l.shows = 0; let ended = false;
      if (l.held) { hand = null; show(l.held < 0 ? 1 : -1, by, Math.abs(l.held)); }
      else if (turn) { let left = by; while (left > 1e-6) { if (rest <= 1e-6) { side = -side; rest = 1 / turn; } rest = Math.min(rest, 1 / turn); const d = Math.min(left, rest); show(side, d); rest -= d; left -= d; ended ||= rest <= 1e-6; } }
      else if (l.pin) set(l.pin);
      look(); if (ended) ends.push(l.right()); if (ends.length > 3) ends.shift();
      if (hand?.held) { const lost = Math.max(0, hand.was - l.right()); hand.cost = turn ? Math.max(hand.cost, lost) : lost; hand.found ||= came().id === 'found'; }
      return l;
    },
    /* of the eight, how many it says rightly; none, as long as it says nothing at all */
    right: () => (l.silent ? 0 : l.knows.right),
    /* and how many it once said rightly, and now says wrongly */
    lost: () => knew.filter((k, i) => k && !l.says(i)).length
  });
};
export const lesson = createLesson();
/* and how many it knows for good, if it is shown its two kinds by turns, so many times a second: worked out once for each */
const kept = new Map();
export const keepsAt = turn => kept.get(turn) ?? kept.set(turn, taughtBy(turn)).get(turn);
