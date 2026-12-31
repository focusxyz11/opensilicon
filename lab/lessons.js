/* What the net that teaches itself has learned from this visitor, and the hand that teaches it (engines/taught.js). There is one such net, wherever on the stack it is looked at: what it is taught at its Block,
   its Mind knows, and its Switch shows. It forgets all of it when the page is left.

   set.lesson: where the hand holds the needle, -1 at the left lamp, 1 at the right, 0: nobody holds it. set.lamps: which of the two lamps is brighter, -1 the left. set.turn: how many times a second it is
   shown the other kind; 0: by the visitor's hand. */

import { ask, fresh, knows, taughtBy, teach, things, WANT } from '../engines/taught.js';

export const SLOWER = 3, FEELS = 0.25;   // times slower than it learns, so that an eye can follow; how far the needle has to be pulled before anybody feels it
export const ALL = things();
const mix = (a, b, t) => a + (b - a) * t, [LEFT, RIGHT] = [ALL[1].reads, ALL[5].reads];
/* what the two lamps say to it, V each */
export const readsAt = lamps => LEFT.map((v, i) => mix(v, RIGHT[i], (lamps + 1) / 2));
const thingAt = lamps => { const reads = readsAt(lamps); return { reads, kind: reads[0] >= reads[1] ? 1 : -1, want: WANT }; };

export const createLesson = () => {
  const l = { net: fresh(), lamps: -1, held: 0, turn: 0, knows: null, asks: null, taught: false };
  let owner = null, seen = 0, side = 1, rest = 0;
  const look = () => { l.knows = knows(l.net, ALL); l.asks = ask(l.net, thingAt(l.lamps)); return l; };
  look();
  return Object.assign(l, {
    anew() { l.net = fresh(); l.taught = false; look(); },
    /* a moment more, s. who: the plate that asks. If several are in view one of them moves it on, or it would learn twice as fast */
    step(who, dt, { lesson = 0, lamps = -1, turn = 0 } = {}) {
      const now = globalThis.performance?.now() ?? 0; if (owner !== null && owner !== who && now - seen < 120) return l; owner = who; seen = now;
      const by = Math.min(0.05, dt) / SLOWER; l.held = Math.abs(lesson) > FEELS ? lesson : 0; l.turn = turn;
      if (l.held) { l.lamps = lamps; l.net = teach(l.net, [{ ...thingAt(lamps), kind: l.held < 0 ? 1 : -1, want: WANT * Math.abs(l.held) }], by); l.taught = true; }
      else if (turn) {
        let left = by; while (left > 1e-6) { if (rest <= 1e-6) { side = 1 - side; rest = 1 / turn; } rest = Math.min(rest, 1 / turn); const d = Math.min(left, rest); l.net = teach({ ...l.net, next: 0 }, side ? ALL.slice(4) : ALL.slice(0, 4), d); rest -= d; left -= d; }
        l.lamps = SLOWER / turn > 1 ? (side ? 1 : -1) : 0; l.taught = true;   // quicker than that the eye would only see them flicker: both stay lit
      } else l.lamps = lamps;
      return look();
    },
    /* of the eight, how many it says rightly; none, as long as it says nothing at all */
    right: () => (l.knows.each.every(s => Math.abs(s) < 0.04) ? 0 : l.knows.right)
  });
};
export const lesson = createLesson();
/* and how many it knows for good, if it is shown its two kinds by turns, so many times a second: worked out once for each */
const kept = new Map();
export const keepsAt = turn => kept.get(turn) ?? kept.set(turn, taughtBy(turn)).get(turn);
