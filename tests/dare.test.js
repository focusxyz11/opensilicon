/* The dare over the race: put only where it can be met, met by the engine's word alone, and what a change gives up is said. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dareAt, goalOf, isMet, pricePaid, spanOf, waysTo, wonAs } from '../lab/dare.js';
import { MEASURES, judged } from '../lab/measures.js';
import { MACHINES, LAYERS } from '../lab/atlas.js';
import { PULL, asItIs, changes, valueAt } from '../lab/sliders.js';
import { waitAt } from '../lab/numbers.js';
import { takesOf, word } from '../words/index.js';

const dare = (o, by = {}, layer = null, won = []) => { const { id = 'speed', made = 0, answers = 1 } = o; return dareAt({ id, made, now: waitAt(answers, made, by), was: waitAt(answers, made), moved: by, by: layer, won }); };

test('nothing is won before a hand has changed the machine, and more work is not a better machine', () => {
  for (const { id } of MEASURES) for (const made of MACHINES.keys()) for (const answers of [1, 8, 32, 95]) { const d = dare({ id, made, answers }); if (d) assert.ok(!d.met && d.goal > 0 && /\?$/.test(d.text), `${id} ${made} ${answers}`); }
  assert.ok(waitAt(8).all > 7 * waitAt(1).all && !isMet('speed', waitAt(8), waitAt(8)));
});

test('a wider road doubles the words, at a price that is said; just short of it, it does not', () => {
  const was = waitAt(1), at = road => dare({}, { road }, 'package');
  assert.ok(waysTo('speed', 0, 1).includes('package'));
  assert.ok(!at(5).met && at(6).met && at(22).met);
  /* every bit more has its price, so it asks whether less would do, until it is just enough; and then for another layer, if one is left */
  const says = k => word(`lab.dare.${k}`, { has: word('lab.dare.has.speed') });
  assert.equal(at(22).text, says('less')); assert.equal(at(5.5).met, true); assert.notEqual(at(5.5).text, says('less'));
  assert.equal(dare({}, { road: 5.5 }, 'package', waysTo('speed', 0, 1).map(l => wonAs('speed', 0, l))).text, says('done'));
  assert.equal(goalOf('speed', was), 2 * was.all); assert.ok(Math.abs(goalOf('cost', was) * 2 - judged(MEASURES.find(m => m.id === 'cost'), was).v) < 1e-9);
  assert.match(PULL.road.tells(null, { ...asItIs(), road: 22 }).text, /\d+ layers/); assert.equal(PULL.road.tells(null, asItIs()), null);
  /* chips that die have won nothing */
  assert.ok(!isMet('speed', { ...waitAt(1, 0, { road: 22 }), none: true }, was) && !isMet('speed', { ...waitAt(1, 0, { road: 22 }), limit: 'dies' }, was));
});

test('which layers can do it is never told, only that there is another; and whatever does it says what it gives up', () => {
  const ids = LAYERS.map(p => p.id);
  for (const { id } of MEASURES) for (const [made, x] of MACHINES.entries()) for (const answers of [1, 32]) {
    const ways = waysTo(id, made, answers), was = waitAt(answers, made);
    assert.ok(ways.every(l => ids.includes(l)));
    for (const [k, layer] of Object.entries(changes(x.id))) for (const v of PULL[k].among ?? [PULL[k].min, PULL[k].max]) {
      const now = waitAt(answers, made, { [k]: v });
      if (v === PULL[k].start || !isMet(id, now, was)) continue;
      assert.ok(ways.includes(layer));
      assert.ok(PULL[k].tells?.(now, { ...asItIs(), [k]: v, alive: 240, fates: [], passes: true }) ?? pricePaid(id, now, was), `${x.id}: ${k} wins by ${id} and gives up nothing? Say what (tells, in lab/sliders.js)`);
      const d = dare({ id, made, answers }, { [k]: v }, layer), all = dare({ id, made, answers }, { [k]: v }, layer, ways.map(l => wonAs(id, made, l)));
      assert.ok(d.met && all.met);
      for (const l of ids) assert.doesNotMatch(d.text.toLowerCase(), new RegExp(`\\b${l}\\b`));
    }
  }
});

test('a move that made it worse is not called done, and the mark lies where it had been; and a slider nobody has touched has not met anything', () => {
  const was = waitAt(1), road = { road: 10 }, few = { bits: 2 }, both = { bits: 2, share: 8 }, at = (o, moved, by) => dareAt({ id: 'speed', made: 0, now: waitAt(1, 0, moved), was, moved, by, won: [], ...o });
  const worse = at({ before: waitAt(1, 0, few) }, both, ['mind', 'machine']);
  assert.ok(waitAt(1, 0, both).all < waitAt(1, 0, few).all && !worse.met && worse.goal === waitAt(1, 0, few).all); assert.ok(!worse.text.includes(word('lab.dare.has.speed'))); assert.ok(worse.text.includes(String(Number(waitAt(1, 0, few).words.toPrecision(2)))), worse.text);
  assert.ok(at({ before: was }, road, 'package').met, 'one that helped is judged as ever');
  for (const here of [true, false]) { const d = at({ here }, road, 'package'); assert.equal(d.met, here, d.text); assert.ok(d.text.startsWith(word('lab.dare.has.speed')), d.text); if (!here) assert.ok(d.goal === 4 * was.all && !d.price); }
});

test('a layer of another machine says what a word takes there as a sentence of its own, not as the middle of a chain', () => {
  for (const m of MACHINES.slice(1)) for (const p of LAYERS) assert.doesNotMatch(takesOf(p.id, m.id, {}, 'alone').much, /^(so|but|and|or|then)\b/, `${m.id}, ${p.id}: words/en/${m.id}.js, alone`);
});

test('the same work is all of it: twice the words with answers left out is not done, and it is said how many fit', () => {
  const was = waitAt(95, 3), at = chips => { const now = waitAt(95, 3, { chips }); return { now, d: dareAt({ id: 'speed', made: 3, now, was, moved: { chips }, by: 'machine', won: [] }) }; };
  const some = at(360), all = at(480);
  assert.ok(some.now.all > 2 * was.all && some.now.written < 95 && !some.d.met && !some.d.won); assert.ok(some.d.text.includes(`${some.now.written} of 95`), some.d.text);
  assert.ok(all.now.written === 95 && all.d.met); assert.ok(all.d.text.startsWith(word('lab.dare.has.speed')));
});

test('from layer to layer it is one dare: what is reached and asked reads the same wherever nobody has moved anything, and only the layer whose hand did it has it as met', () => {
  const was = waitAt(1), at = (id, moved, by, here) => dareAt({ id, made: 0, now: waitAt(1, 0, moved), was, moved, by, won: [], here });
  for (const { id } of MEASURES) for (const [moved, by] of [[{ road: 10 }, ['package']], [{ bits: 4 }, ['mind']], [{ road: 10, bits: 4 }, ['package', 'mind']]]) {
    const there = at(id, moved, by, false), own = at(id, moved, by, true); if (!there) continue;
    assert.ok(!there.met && !there.price, `${id}: ${there.text}`);
    if (isMet(id, waitAt(1, 0, moved), was)) assert.ok(there.won && own.won && !/^same/i.test(there.text), there.text);
    if (own.met && by.length < 2) assert.ok(own.text.startsWith(word(`lab.dare.has.${id}`)), own.text);
    if (by.length > 1) assert.equal(there.text, own.text);
  }
});

test('beside itself only, today\'s machine and what a hand made of it are lines and not dots: nothing on the way of the slider runs past the end, and every mark that is put lies on it', () => {
  for (const { id, less, undared } of MEASURES) for (const rest of [{}, { road: 5 }, { bits: 4 }, { road: 15, share: 8 }]) for (const k of Object.keys(changes('today')).filter(k => !(k in rest))) for (const answers of [1, 40]) {
    const m = MEASURES.find(x => x.id === id), was = waitAt(answers, 0), full = spanOf(id, answers, { ...asItIs(), ...rest }, k), where = `${id} ${k} ${JSON.stringify(rest)}`;
    assert.equal(full, spanOf(id, answers, { ...asItIs(), ...rest, [k]: valueAt(k, 1) }, k), `${where}: the scale stays while it is pulled`);
    assert.ok(judged(m, was).v / full > 0.05 && judged(m, was).v <= full * 1.0001, `${where}: today's is seen`);
    if (!less && !undared) for (const t of [0, 0.5, 1]) { const moved = { ...rest, [k]: valueAt(k, t) }, now = waitAt(answers, 0, moved); if (now.none) continue; assert.ok(judged(m, now).v <= full * 1.0001, where);
      const d = dareAt({ id, made: 0, now, was, moved, by: ['mind', 'package'].slice(0, Object.keys(moved).length), won: [] }); if (d && !d.met) assert.ok(d.goal <= full, `${where}: the mark at ${d.goal / full}`); }
  }
});

test('a voltage that lets the machine slow down, fail and stop is called worse all the way', () => {
  const was = waitAt(1, 0), said = v => dareAt({ id: 'speed', made: 0, now: waitAt(1, 0, { supply: v }), was, moved: { supply: v }, by: ['switch'], won: [], before: was }).text;
  for (const v of [0.8, 0.65, 0.6, 0.47]) assert.equal(said(v), word('lab.dare.worse', { was: '32' }), `${v} V`);
  const none = { ...waitAt(1, 0, { supply: 0.5 }), none: true }; assert.equal(dareAt({ id: 'speed', made: 0, now: none, was, moved: { supply: 0.5 }, by: ['switch'], won: [], before: was }).text, word('lab.dare.worse', { was: '32' }));
});
