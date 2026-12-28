/* What each machine bets on. A big question is two things that pull against each other; a machine takes a side, and pays for it
   where it is held up. So the question behind a problem comes to the visitor there, on the plate where the problem lies: the
   first time they stand at it, or as soon as they have brought it about by hand; after that, others have their turn again.

   A line: the machine, what holds it up (its `troubles`, machines/index.js), the question behind that. What it says of the bet is in
   the question's own words, `bets` in words/en/questions.js: one line, never an answer. Only where it is true: a problem without a
   question has no line here, and a question without a machine is a machine that nobody has thought of yet. */

export const BETS = { today: { road: 'geometry' }, adds: { slow: 'geometry' }, beneath: { hot: 'geometry' } };

/* machine: its id; limit: what holds it up now; met: the bets this visitor has seen, `machine.limit`; moved: they brought it about,
   just now. Gives { key, q, again: another machine has bet on the same question before }, or null */
export function betAt(machine, limit, met, moved = false) {
  const q = BETS[machine]?.[limit], key = `${machine}.${limit}`;
  return q && (moved || !met.includes(key)) ? { key, q, machine, again: met.some(k => { const [m, l] = k.split('.'); return m !== machine && BETS[m]?.[l] === q; }) } : null;
}
