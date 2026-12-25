/* The question behind a problem (lab/bets.js) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BETS, betAt } from '../lab/bets.js';
import { MACHINES, QUESTIONS } from '../lab/atlas.js';
import { ENGLISH, speak, word } from '../words/index.js';
await speak('en');

test('a bet is true: its machine is held up by that, and its question says so without answering', () => {
  for (const [id, on] of Object.entries(BETS)) {
    const m = MACHINES.find(x => x.id === id); assert.ok(m, id);
    for (const [limit, q] of Object.entries(on)) {
      assert.ok(limit in m.troubles, `${id} is never held up by ${limit}`); assert.ok(QUESTIONS.some(x => x.id === q), q);
      const said = word(`questions.${q}.bets.${id}`); assert.ok(said.split(' ').length <= 10, said); assert.doesNotMatch(said, /\?/);
    }
  }
  for (const [q, w] of Object.entries(ENGLISH.questions)) for (const id of Object.keys(w.bets ?? {})) assert.ok(Object.values(BETS[id] ?? {}).includes(q), `${q} speaks of a bet that ${id} never made`);
});

test('it comes the first time, and when a hand brings it about; then others have their turn, and the next machine meets it again', () => {
  const first = betAt('today', 'road', []); assert.equal(first.q, 'geometry'); assert.equal(first.again, false);
  assert.equal(betAt('today', 'road', [first.key]), null);
  assert.ok(betAt('beneath', 'hot', [first.key]).again); assert.ok(betAt('beneath', 'hot', ['beneath.hot'], true)); assert.equal(betAt('beneath', 'hot', ['beneath.hot']), null);
  assert.equal(betAt('today', 'full', []), null, 'a problem without a question behind it brings none');
});
