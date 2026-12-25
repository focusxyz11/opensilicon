/* Who learns in the machine's Mind once the brain's web lies there (engines/learns.js), and what is seen of it: how sure it is of every link on the day
   that is looked at, and one sentence after another that somebody begins and it ends, in turn one it knew before and one of the boy's. ease, rest: 0 to 1;
   day: 0 to DAYS. What it says is worked out from its contacts as they are on that day, so a muddle is one it really makes. */

import { createMind, easeAt, DAYS, DREAMS } from '../engines/learns.js';
import { random } from '../places/brain/look.js';

const WORD = 0.5, STAYS = 2.6, GIVEN = 2;   // seconds for a word, and for a sentence once it is said; how many words are given
export function createLearner({ old, his, seed }) {
  const mind = createMind({ old, his, seed }), [knew, new_] = mind.links, r = random(seed), known = new Map(), dayOne = new Set(old.flat()), of = new Set(his.flat());
  /* where the words lie: those that follow each other are drawn together, the boy's to the right */
  const pairs = [...knew, ...new_].map(([, b, c]) => [b, c]), n = mind.words.length, at = Array.from({ length: n }, (_, i) => { const w = mind.words[i], side = dayOne.has(w) ? (of.has(w) ? 0 : -1) : 1; return [7 + side * 15 + (r() - 0.5) * 38, 0, (r() - 0.5) * 22]; });
  for (let k = 0; k < 420; k++) {
    const hot = 1 - k / 420, push = at.map(() => [0, 0]);
    for (let i = 1; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = at[i][0] - at[j][0], dz = (at[i][2] - at[j][2]) * 1.5, d = Math.hypot(dx, dz) + 0.01, f = d < 16 ? 9 / (d * d) + (d < 5 ? (5 - d) * 0.5 : 0) : 0; push[i][0] += dx / d * f; push[j][0] -= dx / d * f; push[i][1] += dz / d * f; push[j][1] -= dz / d * f; }
    for (const [i, j] of pairs) { const dx = at[j][0] - at[i][0], dz = at[j][2] - at[i][2], d = Math.hypot(dx, dz) + 0.01, f = (d - 6.5) * 0.045; push[i][0] += dx / d * f; push[j][0] -= dx / d * f; push[i][1] += dz / d * f; push[j][1] -= dz / d * f; }
    at.forEach((p, i) => { if (!i) return; p[0] = Math.max(-29, Math.min(44, p[0] + push[i][0] * (0.35 + hot))); p[2] = Math.max(-17.5, Math.min(5.5, p[2] + push[i][1] * (0.35 + hot))); });
  }
  at.forEach((p, i) => { p[1] = i ? 1.5 + 1.8 * r() : -9; });

  let ease = -1, rest = -1, day = 0, run = null, turn = 0, clock = 0, line = [], begun = null, waits = null;
  const state = { key: `${seed}`, words: mind.words, at, links: [...knew.map(l => ({ l, his: false })), ...new_.map(l => ({ l, his: true }))].map(({ l, his }) => ({ from: l[1], to: l[2], step: l, his, sure: 0 })), lit: [], said: [] };
  const begins = [old, his].map(list => list.filter(s => s.length > GIVEN).map(s => s.slice(0, GIVEN)));
  const today = () => run[Math.round(day)];
  function read() { const { at } = today(); for (const l of state.links) l.sure = mind.sure(at, l.step); }
  /* the next sentence, or the same one again as it is said now */
  function say(given, by) { begun = { given, by }; clock = 0; line = [...given.map(word => ({ word, own: false, right: null })), ...mind.goOn(today().at, given).map(w => ({ ...w, own: true }))]; }
  function another() { const l = begins[turn % 2]; say(l[(Math.floor(turn / 2) * 3 + seed) % l.length], turn % 2 ? 'his' : 'old'); turn++; }
  const change = () => { read(); if (begun) say(begun.given, begun.by); else another(); };
  return {
    state, DAYS, all: { old: mind.all[0], his: mind.all[1] },
    /* what the hand says; a mind that has not been run yet is run once the hand rests, for that takes a moment */
    set(e, q, d) {
      const key = `${e.toFixed(2)}|${q.toFixed(2)}`;
      if (e !== ease || q !== rest) { ease = e; rest = q; waits = known.has(key) || !run ? 0 : 0.12; }
      if (Math.round(d) !== Math.round(day)) { day = d; if (run) { read(); waits ??= 0.6; } }   // what it is sure of is seen at once, and what it says once the days stand still
    },
    get knows() { const q = run ? today() : { old: 0, his: 0 }; return { old: q.old, his: q.his }; },
    get ready() { return !!run; }, get said() { return state.said; }, get by() { return begun?.by; },
    /* from a word that somebody points at, it goes on by itself */
    from(i) { if (i > 0) say([mind.words[i]], 'asked'); },
    tick(dt, still) {
      if (waits !== null && (waits -= dt) <= 0) { const key = `${ease.toFixed(2)}|${rest.toFixed(2)}`; if (!known.has(key)) { if (known.size > 40) known.clear(); known.set(key, mind.days(easeAt(ease), Math.round(rest * DREAMS))); } run = known.get(key); waits = null; change(); }
      if (!run) return;
      clock += dt; const shown = still ? line.length : Math.min(line.length, begun.given.length + Math.floor(clock / WORD));
      state.said = line.slice(0, shown).filter(w => w.word); state.lit = state.said.map(w => mind.id.get(w.word));
      if (clock > (line.length - begun.given.length) * WORD + STAYS * (still ? 2 : 1)) another();
    }
  };
}
export { DAYS };
