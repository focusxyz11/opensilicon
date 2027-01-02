/* Somebody needs a machine (lab/needs.js): the law can give it to every one of them, and never in one way only */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AGAIN, NEEDS, KINDS, lookAt, needOf, serves, wantsOf, whoComes, whoIs } from '../lab/needs.js';
import { MACHINES } from '../machines/index.js';
import { PULL, changes, valueAt } from '../lab/sliders.js';
import { CASES, complaint, drawnAt } from '../lab/cases.js';
import { waitAt } from '../lab/numbers.js';
import { lowestWith } from '../engines/copies.js';
import { part, storyOf, word } from '../words/index.js';

const some = k => PULL[k].among ?? [0, 0.25, 0.5, 0.75, 1].map(t => valueAt(k, t)), low = new Map(), lowest = g => low.get(g) ?? low.set(g, lowestWith(g)).get(g);
/* whether these changes leave chips that live: what the engine of the copies says (kit/app.js asks it for all of them) */
const lives = (m, c) => m > 0 || (c.supply ?? PULL.supply.start) > lowest(c.guests ?? PULL.guests.start) + 0.03;
const has = (x, m, c) => { if (!lives(m, c)) return false; try { return serves(x.id, waitAt(x.n, m, c)).met; } catch (e) { if (e instanceof RangeError) return false; throw e; } };

test('today\'s machine serves none of them as it is, and every one can be served in more than one way', () => {
  for (const x of [...NEEDS, ...AGAIN]) {
    assert.ok(!has(x, 0, {}), `${x.id} needs nothing`);
    const ways = MACHINES.flatMap((k, m) => {
      const ks = Object.keys(changes(k.id)); if (has(x, m, {})) return [k.id];
      const one = ks.filter(a => some(a).some(v => has(x, m, { [a]: v })));
      const two = ks.flatMap((a, i) => ks.slice(i + 1).filter(b => !one.includes(a) && !one.includes(b) && some(a).some(v => some(b).some(u => has(x, m, { [a]: v, [b]: u })))).map(b => `${a} and ${b}`));
      return [...one, ...two].map(w => `${k.id}: ${w}`);
    });
    assert.ok(ways.length >= 2 && new Set(ways.map(w => w.split(':')[0])).size >= 2, `${x.id}: ${ways.join(', ') || 'no way'}`);
  }
});

test('what they ask for pulls two ways, and what is shown is what is judged', () => {
  for (const x of [...NEEDS, ...AGAIN]) {
    assert.equal(x.asks.length, 2); assert.notEqual(x.asks[0][0], x.asks[1][0]);
    for (const [kind] of x.asks) assert.ok(KINDS[kind]);
    for (const k of ['is', 'comes', 'take', 'has', 'thanks', ...x.asks.map(a => a[0])]) assert.ok(word(`lab.needs.who.${x.id}.${k}`).split(' ').length <= 14, `${x.id}.${k}`);
    for (const [m] of MACHINES.entries()) for (const n of [1, x.n]) for (const a of serves(x.id, waitAt(n, m)).asks) assert.doesNotMatch(`${a.want} ${a.now}`, /[{}]|NaN|undefined|Infinity/);
  }
  /* the library is quick enough on a wide road, and still too warm: what would make it quicker is no matter of theirs. As long as an answer takes too long, or not all are heard, it is */
  const quick = (id, n, c) => serves(id, waitAt(n, 0, c)); { const r = quick('library', 14, { road: 9 }); assert.ok(!r.met && r.quick); } assert.ok(!quick('library', 14, {}).quick && !quick('library', 1, { road: 22 }).quick);
  assert.ok(serves('nurse', waitAt(1, 0)).asks.some(a => !a.ok && /14/.test(a.want)), 'one answer is not fourteen, and it says so');
  assert.ok(!serves('nurse', { ...waitAt(14, 2, { high: 8 }), limit: 'dies' }).met, 'chips that die serve nobody');
});

test('who has what they asked for is told what else it cost: words that were changed, unless they asked for those themselves', () => {
  const met = (id, c) => serves(id, waitAt(needOf(id).n, 0, c)), boy = met('voice', { bits: 2, road: 15 });
  assert.ok(boy.met); assert.match(boy.but, /≈\s12 in 100/); assert.equal(met('voice', { road: 15 }).but, '', 'nothing was rounded');
  /* a mind cast in metal is quick for one alone: of all of them it serves the boy, and says what he gives up */
  const metal = NEEDS.map(x => [x.id, serves(x.id, waitAt(x.n, MACHINES.findIndex(m => m.id === 'cast')))]).filter(([, s]) => s.met); assert.deepEqual(metal.map(([id]) => id), ['voice']); assert.match(metal[0][1].but, /ever change/);
  assert.ok(NEEDS.every(x => !x.asks.some(a => a[0] === 'changed') || !met(x.id, { bits: 2, road: 15 }).but));
});

test('whoever goes on after a repair does not get back what they had come about, and never comes by themselves', () => {
  for (const x of AGAIN) {
    const c = CASES.find(c => c.who === x.id), came = complaint(c.id).off, most = x.asks.find(([k]) => k === 'changed')[1];
    assert.ok(NEEDS.some(n => n.id === whoIs(x.id))); assert.equal(word(`lab.needs.who.${x.id}.is`), word(`lab.needs.who.${x.as}.is`)); assert.ok(most < came / 2, `${most} strange words are too near the ${came} they came with`);
    /* and the machine it goes on with is the one that was just put right: as many words a second, before and after */
    for (const [parts, change] of [[['bits'], {}], [[], { bits: drawnAt(c.id).bits }]]) assert.equal(complaint(c.id, parts).asks[1].now.match(/\d+/)[0], String(Math.round(waitAt(1, 0, change).words)));
    /* his numbers rounded as they were, on however wide a road: no */
    for (const bits of [4, 3, 2]) for (const road of [10, 22]) assert.ok(!has(x, 0, { bits, road })); assert.ok(has(x, 0, { bits: 8, road: 22 }), 'cut a little, and nobody notices');
    for (let b = 0; b < NEEDS.length; b++) { assert.notEqual(whoComes([], b), x.id); assert.notEqual(whoComes([x.id], b), x.as, 'nor as whoever comes for the first time, right after'); assert.notEqual(whoComes([], b, n => n.id === x.id), x.as); }
  }
});

test('whoever has a machine that is quick enough and still not what they need is told where that comes from, by the joules of a word, and never what to do', () => {
  const at = (id, m, c = {}) => serves(id, waitAt(needOf(id).n, m, c));
  const warm = at('library', 0, { road: 12 }); assert.ok(warm.quick && !warm.met); assert.deepEqual(warm.look.layers, ['machine', 'package', 'switch'], 'several ways on, from the top'); assert.ok(warm.look.is.includes(word('lab.why.parts.road')));
  assert.ok(at('library', 2).look.is.includes(word('lab.why.parts.sums')), 'under the memory reading is a short way, and adding is the most of it');
  assert.ok(at('farm', 2).look.is.includes(word('lab.needs.look.on'))); assert.deepEqual(at('farm', 3).look.layers, [], 'nothing takes much of that away'); assert.equal(at('library', 0).look, undefined, 'as long as it is too slow the problem is told as ever');
  for (const x of [...NEEDS, ...AGAIN]) for (const m of MACHINES.keys()) for (const c of [{}, ...Object.keys(changes(MACHINES[m].id)).flatMap(k => some(k).map(v => ({ [k]: v })))]) {
    const s = at(x.id, m, c), where = `${x.id}, ${MACHINES[m].id}, ${JSON.stringify(c)}`; if (!s.look) continue;
    assert.ok(s.quick && !s.met, where); assert.doesNotMatch(s.look.is, /[{}]|undefined/, where); assert.ok(s.look.layers.length < 4 && s.look.layers.every(l => MACHINES[m].layers[l]), where);
  }
  const w = waitAt(14, 0, { road: 12 }); assert.ok(Math.abs(w.being + w.summing - w.energy) < w.energy && w.summing > 0 && w.being > 0); assert.equal(lookAt('warm', { ...w, none: true }), null);
});

test('a machine that costs very much says so to whoever did not ask', () => {
  const flows = MACHINES.findIndex(m => m.id === 'flows'), s = serves('again', waitAt(1, flows)); assert.ok(s.met); assert.match(s.but, /110 dollars/); assert.equal(serves('again', waitAt(1, 0, { bits: 8, road: 22 })).but, '');
});

test('another one comes each time, and not one whose need is met already', () => {
  const met = []; for (let i = 0; i < NEEDS.length; i++) met.push(whoComes(met, 3)); assert.equal(new Set(met).size, NEEDS.length);
  assert.equal(whoComes(met, 3), met[0], 'then whoever was helped longest ago');
  assert.notEqual(whoComes([], 1), whoComes([], 2));
  assert.notEqual(whoComes([], 1, x => x.id === whoComes([], 1)), whoComes([], 1));
  assert.ok(whoComes([], 1, () => true));
});

test('each of them stands beside the Mind on their own sheet, with one thing that works once they are served', async () => {
  const { DRAWN, SIZE } = await import('../places/plates/caller.js');
  assert.deepEqual(Object.keys(DRAWN).sort(), NEEDS.map(x => x.id).sort());
  for (const [id, boxes] of Object.entries(DRAWN)) {
    assert.equal(boxes.filter(b => b[0] === 'on').length, 1, id); assert.ok(boxes.length <= 16, `${id}: a few boxes`);
    for (const [, x0, x1, y0, y1, z0, z1] of boxes) assert.ok(0 <= x0 && x0 < x1 && x1 <= SIZE[0] && 0 <= y0 && y0 < y1 && 0 <= z0 && z0 < z1 && z1 <= SIZE[1], id);
  }
});

test('the same change saves one machine and spoils another: for the old library an old line has to be piled high, and the finest one must not be', () => {
  const met = (own, high) => serves('library', waitAt(needOf('library').n, 2, { ways: 544, own, high })).met;
  assert.deepEqual([met(0, 4), met(0, 8), met(1, 4), met(1, 8)], [false, true, true, false]);
});

test('whoever stands beside the Mind can be asked who they are, and says what they need; where a machine writes no words, that is said once', () => {
  for (const x of NEEDS) { const s = storyOf('mind', x.id), at = part('mind', x.id); assert.equal(at.name, word(`lab.needs.who.${x.id}.is`)); assert.ok(at.line && s.is.includes('{wants}') && s.guess, x.id); for (const [kind] of x.asks) assert.ok(wantsOf(x.id).includes(word(`lab.needs.who.${x.id}.${kind}`))); }
  const net = MACHINES.findIndex(m => m.job), s = serves('farm', waitAt(1, net)); assert.equal(s.asks.length, 1); assert.equal(s.asks[0].now, word('lab.needs.now.none')); assert.equal(s.asks[0].want, wantsOf('farm')); assert.ok(!s.met);
});
