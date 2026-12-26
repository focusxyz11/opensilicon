/* The law under the question of a machine that builds a machine: a line of six, one plan, and what is wrong handed on. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { judge, runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import line, { asInput, BEARS, FEWEST, FIRST, GOAL, LINE, MENDS, MOST, PLAN, partsOf, placeIn, slipOf } from '../engines/line.js';
import { mulberry } from '../engines/copies.js';
import build, { handed, hangs, meant, START, WORLDS } from '../questions/build.js';

const run = (parts, mended = [], world = WORLDS[0]) => runEngine(line, { ...asInput(parts, mended), lucky: world[0], world: world[1] }), near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
const redIn = (o, k) => [...o.made[k].how].filter(([, what]) => what === 'wrong').map(([id]) => id);
/* the mends that help most, one after the other */
function mend(parts, world, most = MENDS) {
  let mended = [], o = run(parts, mended, world);
  while (mended.length < most && !o.passes) { const tries = o.made.flatMap((m, k) => (m.how ? redIn(o, k).map(id => [...mended, [k + 1, id]]) : [])).map(to => [to, run(parts, to, world)]); if (!tries.length) break; [mended, o] = tries.reduce((a, b) => (b[1].passes - a[1].passes || b[1].values.works - a[1].values.works || a[1].values.wrong - b[1].values.wrong) > 0 ? b : a); }
  return [o, mended];
}
const WAYS = { even: [13, 20, 32, 50, 80], bold: [26, 42, 58, 70, 80], late: [10, 13, 18, 32, 80] };

test('every way out of its picture leads to a thing that is there', () => {
  const ways = [...readFileSync(new URL('../questions/build.js', import.meta.url), 'utf8').matchAll(/h\.way\(.*?'([\w-]+\/[\w~]+)(?:\.(\w+))?'/g)];
  assert.equal(ways.length, 2);
  for (const [, at, thing] of ways) { assert.ok(has(at), at); if (thing) assert.ok(thingsAt(find(at).address).includes(thing), `${at}.${thing}`); }
});

test('one plan for all: the parts of any machine fill its square, one part more changes one place, and all are about as large', () => {
  for (const n of [FEWEST, FIRST, 13, 50, MOST]) {
    const parts = partsOf(n), sizes = parts.map(id => PLAN[id].w * PLAN[id].h);
    assert.equal(parts.length, n); near(sizes.reduce((a, b) => a + b), 1); assert.ok(Math.max(...sizes) / Math.min(...sizes) < 3.2);
  }
  for (let n = FEWEST; n < MOST; n++) { const a = new Set(partsOf(n)), b = partsOf(n + 1); assert.equal(b.filter(id => !a.has(id)).length, 2); }
  for (const id of partsOf(40)) { assert.ok(partsOf(13).includes(placeIn(id, 13))); assert.equal(placeIn(id, 40), id); }
  for (const id of partsOf(10)) assert.ok(partsOf(40).includes(placeIn(id, 40)));
});

test('what is wrong is handed on at its place, haste makes more of it, and too much of it ends the line', () => {
  for (const world of WORLDS) {
    const o = run(WAYS.even, [], world);
    o.made.forEach((m, k) => { if (!k || !m.how) return; for (const [id, what] of m.how) { const from = o.made[k - 1].how.get(placeIn(id, o.made[k - 1].parts)); if (from === 'wrong' || from === 'better') assert.equal(what, from); } });
    for (const m of o.made) if (m.how) assert.equal(m.works, m.wrong <= BEARS);
    const stop = o.made.findIndex(m => !m.works); if (stop >= 0) assert.ok(o.made.slice(stop + 1).every(m => m.never));
    let last = -1; for (let n = 9; n <= 40; n++) { const red = [...run([n, 40, 50, 60, 80], [], world).made[1].how.values()].filter(Boolean).length; assert.ok(red >= last - 1, 'more parts in one life are never set with more care'); last = Math.max(last, red); }
  }
  assert.ok(slipOf(3) > 2 * slipOf(1.6) && slipOf(1.6, 1) > slipOf(1.6));
  judge(line, asInput(WAYS.even));
});

test('a mend helps all that come after; the earlier the more; and it takes nothing away', () => {
  const o = run(START), [id] = redIn(o, 1), after = run(START, [[2, id]]);
  assert.equal(after.made[1].how.get(id), 'mended'); assert.ok(after.made[2].wrong < o.made[2].wrong);
  const [late] = redIn(o, 2), there = run(START, [[3, late]]);
  assert.ok(o.made[2].wrong - after.made[2].wrong >= o.made[2].wrong - there.made[2].wrong);
  assert.equal(run(START, [[2, 1e2]]).values.mended, 0, 'what was not wrong is not mended');
  for (const world of WORLDS) for (const parts of [START, ...Object.values(WAYS)]) { const o = run(parts, [], world); for (const id of redIn(o, 1)) { const m = run(parts, [[2, id]], world); o.made.forEach((e, k) => { if (e.how) { const was = new Set(redIn(o, k)); assert.ok(redIn(m, k).every(p => was.has(p)), 'and no other part goes wrong for it'); } }); } }
});

test('it is met by a bold beginning, by an even line and by a jump at the end, and never by one pull or one click, in every world it opens in', () => {
  assert.equal(FIRST * GOAL, 80);
  for (const world of WORLDS) {
    const start = run(START, [], world); assert.ok(!start.passes && start.made.at(-1).parts >= 80 && start.values.works <= 3);
    for (const [n, parts] of Object.entries(WAYS)) assert.ok(mend(parts, world)[0].passes, `${n} in ${world}`);
    assert.ok(mend(START, world)[1].length > 1 && mend(START, world)[0].passes);
    for (let k = 0; k < LINE - 1; k++) for (let n = FEWEST; n <= MOST; n++) assert.ok(!run(START.map((x, j) => (j === k ? n : x)), [], world).passes, `${world}: ${k + 2} to ${n}`);
    /* and none at all has to be mended, for one who is patient */
    assert.ok([10, 11, 12, 13].some(a => [17, 20, 22].some(b => [32, 36].some(c => run([a, b, c, 52, 80], [], world).passes))), `patience in ${world}`);
  }
  const all = START.map((_, k) => k + 1).flatMap(k => (run(START).made[k].how ? redIn(run(START), k).map(id => [k + 1, id]) : []));
  assert.ok(!run(WAYS.even, all).passes || run(WAYS.even, all).values.mended <= MENDS, 'mending everything is no way');
});

test('the ground on which it is won is wide: whoever mends what is large and early, and takes smaller steps, gets there by rough hands', () => {
  for (const world of WORLDS) {
    const chance = mulberry(11), N = 120, wins = Array(8).fill(0);
    for (let j = 0; j < N; j++) {
      let parts = [...START], mended = [], o = run(parts, mended, world);
      for (let move = 0; move < 8 && !o.passes; move++) {
        const stop = o.made.findIndex(m => !m.works);
        if (stop > 0 && mended.length < MENDS && chance() < 0.5) { const k = o.made.findIndex((m, k) => m.how && redIn(o, k).length), red = redIn(o, k).sort((a, b) => a - b).slice(0, 4); mended = [...mended, [k + 1, red[Math.floor(chance() * red.length)]]]; }
        else if (stop > 0) { const k = chance() < 0.6 ? stop : 1 + Math.floor(chance() * stop); parts = parts.map((n, i) => (i === k - 1 && k < LINE - 1 ? Math.max(FIRST + 2, Math.round(n * (0.55 + 0.35 * chance()))) : n)); }
        o = run(parts, mended, world); if (o.passes) for (let z = move; z < 8; z++) wins[z]++;
      }
    }
    assert.ok(wins[0] === 0 && wins[7] > N / 3, `${world}: ${wins.map(w => (w / N).toFixed(2))}`);
  }
});

test('in the second world some of what nobody planned is better: it is handed on, and nothing it builds is wrong', () => {
  for (const world of WORLDS.filter(w => w[0])) { const o = run(WAYS.even, [], world), plain = run(WAYS.even, [], [0, world[1]]); assert.ok(o.values.better > 0.03); assert.equal(plain.values.better, 0); }
  assert.deepEqual(WORLDS.map(w => w[0]), [0, 1, 0, 1]);
  assert.equal(build.engine, line);
});

test('a click on gold mends nothing beside it, and one a little beside a red part still means that one', () => {
  const red = { what: 'wrong', x: 0, y: 0, w: 10, t: 10 }, gold = { what: 'better', x: 11, y: 0, w: 10, t: 10 }, done = { what: 'mended', x: 0, y: 11, w: 10, t: 10 };
  for (const all of [[red, gold, done], [done, gold, red]]) {
    for (const x of [11, 12, 16, 21]) assert.equal(meant(all, [x, 5], 7), null, `${x}`);
    assert.equal(meant(all, [5, 5], 7), red); assert.equal(meant(all, [-6, 5], 7), red); assert.equal(meant(all, [-8, 5], 7), null); assert.equal(meant(all, [5, 15], 7), done);
  }
});

test('the last pull is for a human hand: with sensible machines before it, it is won over at least 10 pixels of the way, on a desk and on a phone', () => {
  /* the pictures of a page of 1440 by 900, of 1280 by 720 and of 390 by 844, as kit/question.js frames them */
  for (const [W, H] of [[1440, 345], [1280, 283], [390, 350]]) {
    const side = W > 700 ? Math.max(40, (W - 1060) / 2) : 22, { topOf, partsAt, pulled, step } = hangs({ x: side, y: 30, w: W - 2 * side, h: H - 52 }), last = LINE - 1, there = (k, n, d) => partsAt(pulled(k, topOf(n, k), d), k);
    for (const world of WORLDS) for (const [n, parts] of Object.entries(WAYS)) for (const from of [40, START[last - 1]]) {
      const [, mended] = mend(parts, world), y = topOf(from, last); let row = 0, most = 0;
      for (let d = -y; d <= H - y; d++) { row = run([...parts.slice(0, 4), there(last, from, d)], mended, world).passes ? row + 1 : 0; most = Math.max(most, row); }
      assert.ok(most >= 10, `${W}, ${n} in ${world}, from ${from}: ${most} pixels`);
    }
    for (let k = 1; k < LINE; k++) for (let n = FEWEST; n <= MOST; n++) {
      assert.equal(there(k, n, 0), n, 'what is taken does not move by itself');
      if (n > FEWEST) assert.equal(there(k, n, step(k, n)), n - 1, `${W}: a key takes ${n} one part down`); if (n < MOST) assert.equal(there(k, n, -step(k, n)), n + 1, `${W}: a key takes ${n} one part up`);
      let was = pulled(k, topOf(n, k), -150); for (let d = -149; d <= 150; d++) { const y = pulled(k, topOf(n, k), d); assert.ok(y >= was - 1e-9 && y - was <= 1 + 1e-9, 'it never goes further than the hand'); was = y; }
    }
  }
});

test('the dot goes with the hand, pixel by pixel, until the machine has all the parts it can have, or the fewest', () => {
  for (const [W, H] of [[1440, 345], [1280, 283], [390, 350]]) {
    const side = W > 700 ? Math.max(40, (W - 1060) / 2) : 22, { topOf, partsAt, pulled, reach } = hangs({ x: side, y: 30, w: W - 2 * side, h: H - 52 });
    for (let k = 1; k < LINE; k++) for (const n of [FEWEST, 20, 60, 80, MOST]) for (let d = -300; d <= 300; d += 7) {
      const y = topOf(n, k), r = reach(k, y, d), at = partsAt(pulled(k, y, d), k);
      if (at > FEWEST && at < MOST) assert.equal(r, d, `${W}: machine ${k + 1} of ${n}`);
      assert.ok(Math.abs(pulled(k, y, r) - pulled(k, y, d)) < 1e-6, 'and where it stops the machine has stopped');
    }
  }
});

test('whether what is wrong in a machine was handed down is counted from its maker, and both cases are met', () => {
  assert.equal(handed(run([40, 50, 60, 70, 80]).made, 1), 0, 'the first has nothing wrong to hand on');
  let down = 0, own = 0;
  for (const world of WORLDS) for (const parts of [START, [13, 20, 32, 50, 110], [20, 30, 45, 60, 80], [10, 13, 18, 80, 80]]) {
    const { made } = run(parts, [], world), k = made.findIndex(m => !m.works); if (k < 1) continue;
    const share = handed(made, k); assert.ok(share >= 0 && share <= 1); if (share > 0.5) down++; else own++;
  }
  assert.ok(down && own, `${down} ${own}`);
});
