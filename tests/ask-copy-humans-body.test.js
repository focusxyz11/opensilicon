/* What the pictures of three questions rest on (engines/scribe.js, looking.js, grip.js): each can be met in more than one
   way on every visit, never by the first thing that is pulled as far as it goes, and what a way saves is paid elsewhere. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runEngine } from '../engines/contract.js';
import { mulberry } from '../engines/copies.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import grip, { FROM, HARD, KINDS, SHARE, SOFT, SQUEEZE, asInput as shape, feltAt, outlineOf, tooSoft } from '../engines/grip.js';
import looking, { ASKED, CROWD, MIDDLE, NAMES, WIDEST, fits, vaseAt, yoursFor } from '../engines/looking.js';
import scribe, { COPIES, FIRST, LESSONS, NEAR, armsOf, asInput, lineOf, strays } from '../engines/scribe.js';
import words from '../words/en/questions.js';
import { BEGIN, STEP, hidesAt } from '../questions/humans.js';
import copy from '../questions/copy.js';
import body, { feels, forgets, keeps, missing } from '../questions/body.js';

test('every way out of these pictures leads to a thing that is there', () => {
  for (const q of ['copy', 'humans', 'body']) {
    const ways = [...readFileSync(new URL(`../questions/${q}.js`, import.meta.url), 'utf8').matchAll(/h\.way\(.*?'([\w-]+\/[\w~]+)(?:\.(\w+))?'/g)];
    assert.ok(ways.length, `${q}: no way out of its picture`);
    for (const [, at, thing] of ways) { assert.ok(has(at), `${q}: ${at}`); if (thing) assert.ok(thingsAt(find(at).address).includes(thing), `${q}: ${at}.${thing}`); }
  }
});

test('every name in the pictures of humans and of nature has its words, and no word is left over from another picture', () => {
  for (const q of ['humans', 'nature']) {
    const text = readFileSync(new URL(`../questions/${q}.js`, import.meta.url), 'utf8'), said = new Set([...text.matchAll(/'labels\.(\w+)'/g)].map(m => m[1]));
    assert.deepEqual([...said].sort(), Object.keys(words[q].labels).sort(), q);
  }
});

const teach = (loose, l, more = {}) => { const [one, two, three, four, five] = [l].flat().length === 1 ? Array(COPIES).fill(l) : l; return runEngine(scribe, { loose, one, two, three, four, five, ...more }); };

test('a drawing comes apart into turning arms and is the same line again, a ring or not', () => {
  const ring = Array.from({ length: 50 }, (_, k) => [0.3 + Math.cos(k / 50 * 2 * Math.PI), 0.6 * Math.sin(k / 50 * 2 * Math.PI)]), wave = Array.from({ length: 50 }, (_, k) => [-1 + k / 25, 0.4 * Math.sin(k / 6)]);
  for (const [p, is] of [[ring, true], [wave, false]]) {
    const a = armsOf(p), line = lineOf(a.arms, a.ring).map(q => q.map((x, j) => x + a.middle[j]));
    assert.equal(a.ring, is);
    for (const q of line) assert.ok(Math.min(...p.map(r => Math.hypot(r[0] - q[0], r[1] - q[1]))) < 0.09, `${q} lies off the drawing`);
  }
});

test('five copies: exact bodies write at once and take too much; tighter ones with few lessons or looser ones with many do it, and nothing alone', () => {
  assert.ok(teach(0.01, 0).values.write === COPIES && !teach(0.01, 0).passes);
  for (let k = 0; k <= 40; k++) { assert.ok(!teach(0.01 * 60 ** (k / 40), 0).passes, 'no lessons'); assert.ok(!teach(0.5, Math.round(LESSONS * k / 40)).passes, 'as loose as at first'); }
  const few = teach(0.1, 10), many = teach(0.35, 30);
  assert.ok(few.passes && many.passes && many.values.energy < few.values.energy / 5 && many.values.lessons === 3 * few.values.lessons);
  assert.ok(teach(0.1, [5, 10, 5, 10, 5]).passes, 'only those that need them');
});

test('the few lessons they begin with are too few for any arms, and what is shown is never more than exact copies take', () => {
  copy.start; const at = (u, v) => runEngine(scribe, copy.input(u, v)), first = copy.input(...copy.start);
  for (let k = 0; k <= 60; k++) for (const row of [0, 1]) assert.ok(!runEngine(scribe, { ...first, loose: copy.input(k / 60, 0).loose, row }).passes, `${k}: by the arms alone`);
  for (let k = 0; k <= 60; k++) assert.ok(!at(copy.start[0], k / 60).passes, `${k}: by lessons alone`);
  assert.ok(first.one > 0 && at(0, 1).values.energy <= 1 + 1e-9);
});

test('a line drawn by anybody can be met too, and is not met at the start', () => {
  for (const f of [t => [Math.cos(6 * t) * 0.4 + t - 0.5, Math.sin(6 * t) * 0.5], t => [2 * t - 1, 0.3 * t * t], t => [Math.cos(2 * Math.PI * t), Math.sin(2 * Math.PI * t)]]) {
    const { arms } = armsOf(Array.from({ length: 60 }, (_, k) => f(k / 59))), more = asInput(arms);
    assert.ok(!teach(0.5, 0, more).passes && teach(0.2, 40, more).passes);
  }
  assert.equal(FIRST.ring, true);
});

test('a copy that does not write it shows where: some of its line lies off, and the nearer it comes the less', () => {
  const red = (loose, l, more) => { const o = teach(loose, l, more), free = NEAR * Math.hypot(...o.mind.flat()); return o.copies.map(c => ({ writes: c.writes, off: strays(lineOf(c.arms, true), lineOf(o.mind, true), free).filter(Boolean).length })); };
  for (const loose of [0.05, 0.08, 0.1, 0.2, 0.35, 0.6]) for (const l of [0, 5, 15, 40]) for (const row of [0, 1]) for (const c of red(loose, l, { row })) assert.ok(c.writes || c.off, `${loose}, ${l}`);
  const sum = cs => cs.reduce((t, c) => t + c.off, 0); assert.ok(sum(red(0.5, 0)) > 2 * sum(red(0.1, 0)));
});

test('when each learns from the one before it, what one got wrong the next learns too', () => {
  const row = teach(0.3, 40, { row: 1 }), first = teach(0.3, 40);
  assert.ok(row.copies[0].off === first.copies[0].off && row.copies[4].off > 2 * first.copies[4].off);
  assert.ok(!teach(0.35, 30, { row: 1 }).passes && teach(0.1, 20, { row: 1 }).passes && teach(0.2, LESSONS, { row: 1 }).passes);
  assert.ok(teach(0.2, [LESSONS, 40, 40, 40, 40], { row: 1 }).values.off < teach(0.2, [10, 40, 40, 40, 40], { row: 1 }).values.off, 'who comes first counts for all');
});

const look = i => runEngine(looking, { made: ASKED, halo: 0.13, ...i }), OTHERS = [{ foot: 0.29, belly: 0.29, high: 0.36, neck: 0.2 }, { foot: 0.31, belly: 0.33, high: 0.54, neck: 0.1 }];

test('the one among many: a stricter wish and people, a wish bent to it, or found by one hand; never by one thing alone', () => {
  for (let p = 1; p <= CROWD; p++) assert.ok(!look({ people: p }).passes, 'only more people');
  for (let k = 0; k <= 40; k++) assert.ok(!look({ halo: 0.02 + (WIDEST - 0.02) * k / 40 }).passes, 'only a stricter wish');
  const many = look({ halo: 0.1, people: 15 }), few = look({ halo: 0.07, people: 5 }), shut = look({ halo: 0.05, people: 15 });
  assert.ok(many.passes && few.passes && many.values.unseen < few.values.unseen && !shut.passes && !shut.inside, 'too strict, and it is ruled out');
  const v = vaseAt(yoursFor()), bent = look({ ...Object.fromEntries(NAMES.map(k => [k, v[k]])), halo: 0.03, people: 2 });
  assert.ok(bent.passes && bent.values.left < 40, 'who can say it needs hardly anybody');
  assert.ok(look({ own: 1, met: 1 }).passes && !look({ made: 100, own: 1, met: 1 }).passes && !look({ halo: 0.05, own: 1, met: 1 }).passes);
  for (const i of [{ halo: 0.1, people: 9, own: 20 }, { people: 3 }]) { const { left, seen, unseen, found } = look(i).values; assert.ok(Math.abs(found - seen / left) < 1e-12 && seen + unseen === ASKED, 'the numbers add up'); }
});

test('press by press it can be done as well: some steps stricter and a few more people, on every visit, and one step too many shuts it out', () => {
  for (const o of [null, ...OTHERS]) {
    const at = (k, people) => look({ halo: BEGIN / STEP ** k, people, ...(o ? { two: 1, yours: yoursFor(o), ...Object.fromEntries(NAMES.map(k => [`${k}2`, o[k]])) } : {}) }), last = [...Array(10).keys()].filter(k => at(k, 1).inside).at(-1);
    assert.ok(last >= 2 && last < 9 && !at(last + 1, 12).inside && !at(last, 1).passes && at(last, 12).passes, `${last} steps`);
  }
});

test('whoever looks alone has to come to it; and what the visitor has looked at the others need not', () => {
  const { left } = look({}).values; assert.ok(!look({ own: left - 1 }).passes && look({ own: left, met: 1 }).passes);
  const near = { halo: 0.1, people: 9 }, o = look(near); assert.ok(!o.passes && look({ ...near, own: Math.ceil(o.values.left * 0.4) }).passes, 'together sooner than either');
  assert.ok(!look({ ...near, people: 1, own: Math.ceil(o.values.left * 0.4) }).passes);
});

test('among many the blue one never lies where the ring first is, nor twice in the same place', () => {
  const lies = (n, turn) => { const k = hidesAt(n, turn); return [(0.5 + k * 0.7548776662466927) % 1, (0.5 + k * 0.5698402909980532) % 1]; };
  for (let n = 600; n <= 8000; n += 50) for (const turn of [0, 1, 2]) { const [a, d] = lies(n, turn); assert.ok(Math.hypot(a - 0.68, d - 0.4) > 0.4 && Math.min(a, 1 - a, d, 1 - d) > 0.08); }
  assert.ok(new Set([0, 1, 2, 3].map(t => lies(ASKED, t).join())).size === 4);
});

test('what is not made yet is not shut out by a wish', () => {
  const few = look({ made: 6 }), shut = look({ halo: 0.05 });
  assert.ok(!few.there && !few.inside && !few.passes && /not been made/.test(few.verdict) && shut.there && /rules it out/.test(shut.verdict));
});

test('two who wish: the one fits both from the start, and is ruled out when both are too strict', () => {
  for (const o of OTHERS) {
    const two = i => look({ two: 1, yours: yoursFor(o), ...Object.fromEntries(NAMES.map(k => [`${k}2`, o[k]])), ...i });
    assert.ok(two({}).inside && !two({}).passes && two({ halo: 0.115, people: 7 }).passes && two({ people: 12 }).passes && !two({ halo: 0.05, people: 12 }).inside);
  }
  const i = { ...Object.fromEntries(Object.entries(looking.inputs).map(([k, x]) => [k, x.default])), made: 500, halo: 0.12, two: 1 }, o = runEngine(looking, i);
  assert.equal(o.fits.reduce((a, b) => a + b, 0), o.values.left); o.fits.forEach((f, n) => assert.equal(!!f, fits(n, i)));
  assert.ok(NAMES.every(k => MIDDLE[k] === looking.inputs[k].default));
});

const START = { soft: 0.03, squeeze: 0.08, knows: 0 }, hand = (kind, i, points = outlineOf(kind)) => runEngine(grip, { ...START, kind, ...shape(points), ...i });

/* two lifts: what each of them had felt goes along to the next, as questions/body.js hands it on */
const lifts = (kind, ...ways) => ways.reduce((was, i) => hand(kind, { ...i, hardly: was.hardly, softly: was.softly }), { hardly: -1, softly: -1 });
/* of the edge, the least with which it rises so soft, however hard it is pressed and whichever way round it was felt */
const leastAt = (kind, soft) => { for (let k = 0; k <= 50; k++) for (const way of [1, -1]) for (let q = 0; q <= 30; q++) if (hand(kind, { soft, squeeze: SQUEEZE[0] + 0.649 * q / 30, knows: way * k / 50 }).held) return k / 50; return 2; };

test('lifted twice: hard fingers have to feel it and soft ones hardly, in more than one way and in any order; and by nothing alone, as far as it goes', () => {
  const blind = [[{ soft: 0.08, squeeze: 0.25 }, { soft: 0.1, squeeze: 0.35 }], [{ soft: 0.17, squeeze: 0.25 }, { soft: 0.2, squeeze: 0.4 }], [{ soft: 0.1, squeeze: 0.265 }, { soft: 0.14, squeeze: 0.4 }]], felt = [[{ knows: 1 }, { knows: -0.86 }], [{ knows: 1 }, { knows: -0.84 }], [{ knows: 0.8 }, { knows: -0.7 }]];
  assert.ok(START.soft < HARD && SHARE <= 1 / 4, 'they begin hard');
  KINDS.forEach((k, kind) => {
    assert.ok(!hand(kind, {}).held, k.id);
    for (const pull of [t => ({ soft: 0.025 * 9.99 ** t }), t => ({ squeeze: SQUEEZE[0] + (SQUEEZE[1] - SQUEEZE[0]) * 0.999 * t }), t => ({ knows: t }), t => ({ knows: -t })]) { let was = { hardly: -1, softly: -1 }; for (let j = 0; j <= 120; j++) { was = hand(kind, { ...pull((j <= 60 ? j : 120 - j) / 60), hardly: was.hardly, softly: was.softly }); assert.ok(!was.passes, `${k.id}, one thing alone, there and back`); } }
    for (const a of felt[kind]) for (const b of blind[kind]) {
      const one = lifts(kind, a), two = lifts(kind, b); assert.ok(one.held && one.stiff && !one.passes && two.held && !two.stiff && !two.passes, `${k.id}: once is not enough ${JSON.stringify([a, b])}`);
      assert.ok(lifts(kind, a, b).passes && lifts(kind, b, a).passes, `${k.id}: in any order`); assert.deepEqual([one.hardly, lifts(kind, a, b).softly], [Math.abs(a.knows), 0]);
      assert.ok(!lifts(kind, a, { ...b, squeeze: -0.1 }).passes, 'not while it lies there'); assert.ok(!lifts(kind, a, { ...b, knows: 1 }).passes && lifts(kind, a, { ...b, knows: 1 }, b).passes, 'soft ones that feel all of it have shown nothing, until they do with less');
      const may = Math.abs(a.knows) * SHARE; assert.ok(lifts(kind, a, { ...b, knows: may }).passes && !lifts(kind, a, { ...b, knows: may + 0.01 }).passes, `${k.id}: a quarter, and no more`);
    }
    const hard = Math.min(...[SOFT[0], 0.03, HARD].map(s => leastAt(kind, s))); assert.ok(hard >= 0.2, `${k.id}: hard fingers have to feel ${hard}`); assert.equal(leastAt(kind, 0.14), 0, `${k.id}: and soft ones nothing`);
    for (const to of [-1, 1]) assert.ok(hand(kind, { knows: to / 10 }).values.carried > 1.15 * hand(kind, {}).values.carried, `${k.id}, a tenth felt helps, either way round`);
  });
  assert.ok(hand(1, { soft: 0.1, squeeze: 0.35 }).values.hard && !hand(0, { soft: 0.1, squeeze: 0.35 }).values.hard, 'what lifts a stone crushes a fruit');
  assert.ok(feltAt(FROM + 1, 1 / 3) === 1 && feltAt(FROM + 3, 1 / 3) === 0 && feltAt(FROM - 0.1, 1) === 1 && feltAt(FROM + 0.1, 0) === 0 && feltAt(FROM - 1, -1 / 3) === 1 && feltAt(FROM + 1, -1 / 3) === 0, 'it knows what it has felt, and nothing else');
});

test('from the start on a softer finger counts: fewer press too hard, more of them reach, and too soft carries less', () => {
  KINDS.forEach((k, kind) => {
    const at = soft => { const o = hand(kind, { soft }); return { ...o.values, reach: o.fingers.filter(f => f.press > 0).length }; }, now = at(START.soft), softer = at(0.08), best = Math.max(...[0.045, 0.06, 0.08, 0.1, 0.13].map(x => at(x).carried)), most = at(0.25);
    assert.ok(now.hard > softer.hard && softer.reach > now.reach && best > now.carried * 1.15 && most.carried < best * 0.9, `${k.id} ${JSON.stringify([now, softer, most])}`);
  });
});

test('what is carried never jumps: a hand that moves by a pixel feels a little, and once hard fingers have lifted it, soft ones do by feeling their way in a few moves, by chance in many', () => {
  /* one pixel of the hand is some 1/150 of the thing, the squeeze that over 1.2, the bend over 0.83 (questions/body.js) */
  const at = (kind, s) => hand(kind, { soft: Math.min(0.25, 0.025 * 10 ** s.bend), squeeze: Math.min(0.5, s.squeeze), knows: s.knows, hardly: 0.84 }), PX = { bend: 1 / 125, squeeze: 1 / 180, knows: 1 / 900 }, LIMIT = { bend: [0, 1], squeeze: [-0.15, 0.5], knows: [-0.21, 0.21] }, FIRST = { bend: Math.log10(1.2), squeeze: 0.08, knows: 0 }, dials = Object.keys(PX);
  KINDS.forEach((k, kind) => {
    for (const d of dials) for (const other of [{}, { bend: 0.4 }, { squeeze: 0.25 }]) { let was = null; for (let x = LIMIT[d][0]; x <= LIMIT[d][1]; x += PX[d]) { const { carried } = at(kind, { ...FIRST, ...other, [d]: x }).values; if (was !== null) assert.ok(Math.abs(Math.min(1, carried) - Math.min(1, was)) < 0.05, `${k.id}, ${d} at ${x}: ${was} to ${carried}`); was = carried; } }
    /* takes one of the three, goes on while it helps, turns round if it does not, and leaves it where it was best */
    const r = mulberry(3), good = ({ values: v }) => v.carried - 0.06 * v.hard, feel = () => {
      const s = { ...FIRST }; let last = '';
      for (let m = 1; m <= 30; m++) {
        let d; do d = dials[Math.floor(r() * 3)]; while (d === last); last = d;
        for (const way of r() < 0.5 ? [1, -1] : [-1, 1]) { const from = s[d]; let best = good(at(kind, s)), stay = from, worse = 0; for (let x = from + way * 5 * PX[d]; x >= LIMIT[d][0] && x <= LIMIT[d][1] && worse < 4; x += way * 5 * PX[d]) { const o = at(kind, { ...s, [d]: x }), g = good(o); if (o.passes) return m; if (g > best + 1e-9) { best = g; stay = x; worse = 0; } else worse++; } s[d] = stay; if (stay !== from) break; }
      }
      return 99;
    }, chance = () => { const s = { ...FIRST }; for (let m = 1; m <= 30; m++) { const d = dials[Math.floor(r() * 3)]; s[d] = d === 'knows' ? 2 * r() - 1 : LIMIT[d][0] + (LIMIT[d][1] - LIMIT[d][0]) * r(); if (at(kind, s).passes) return m; } return 99; }, sorted = f => Array.from({ length: 300 }, f).sort((a, b) => a - b), [f, c] = [sorted(feel), sorted(chance)],
      soon = l => l.filter(m => m <= 8).length / 300; assert.ok(f[150] >= 2 && f[150] <= 5 && soon(f) > 0.8 && soon(c) < 0.45 && c[150] > 2 * f[150], `${k.id}: by feeling ${f[150]}, ${soon(f)}; by chance ${c[150]}, ${soon(c)}`);
  });
});

test('the edge begins at the back, far from both thumbs and from the hand that is pulled, and has a name there', () => {
  const far = a => Math.abs(Math.atan2(Math.sin(a - FROM), Math.cos(a - FROM)));
  for (const a of [-0.5 * Math.PI, 1.3 * Math.PI, -0.1 * Math.PI]) assert.ok(far(a) > 0.55 * Math.PI, `${a}`);
  assert.ok(words.body.labels.edge.includes('edge') && words.body.drag.includes('edge'));
});

test('fingers that are too soft are called too soft, and only when stiffer ones would carry more', () => {
  KINDS.forEach((k, kind) => {
    const i = m => ({ ...START, kind, ...shape(outlineOf(kind)), ...m });
    assert.ok(!tooSoft(i({})), 'not at the start'); assert.ok(Array.from({ length: 60 }, (_, b) => tooSoft(i({ soft: 0.25, squeeze: b / 120 }))).filter(Boolean).length >= 6, `${k.id}, as soft as they go`);
    let n = 0; for (let a = 0; a <= 20; a++) for (let b = 0; b <= 20; b++) { const at = i({ soft: 0.025 * 9.99 ** (a / 20), squeeze: SQUEEZE[0] + 0.649 * b / 20 }), o = runEngine(grip, at); if (!tooSoft(at)) continue; n++; assert.ok(!o.held && !o.values.hard && o.fingers.every(f => f.press > 0)); }
    assert.ok(n > 5, `${k.id}: ${n}`);
  });
  for (const w of [words.body.drag, words.body.labels.soften]) assert.match(w, /soften the fingers/i);
});

test('a stone that is turned is the same stone, felt where it was felt', () => {
  const a = 2 * Math.PI / 10, was = hand(0, { knows: 0.2 }), is = hand(0, { knows: 0.2, turned: a });
  was.fingers.forEach((f, k) => assert.ok(Math.abs(f.press - is.fingers[(k + 1) % 10].press) < 1e-6)); assert.ok(Math.abs(was.values.carried - is.values.carried) < 1e-9);
});

test('it rises when its weight is carried and nothing is pressed too hard, and for no other reason; to feel more is never worse', () => {
  for (const kind of [0, 1, 2]) for (let a = 0; a <= 12; a++) for (let b = 0; b <= 12; b++) {
    const i = { soft: 0.025 * 9.99 ** (a / 12), squeeze: 0.04 + 0.459 * b / 12 }; let was = { carried: 0, hard: Infinity };
    for (let k = 0; k <= 12; k++) { const { values, held, passes } = hand(kind, { ...i, knows: k / 12, hardly: 1 }); assert.equal(held, values.carried >= 1 && !values.hard); assert.equal(passes, held && i.soft > HARD && k / 12 <= SHARE + 1e-9); assert.ok(values.carried >= was.carried - 1e-9 && values.hard <= was.hard, `${kind} ${JSON.stringify(i)} ${k}`); was = values; }
  }
});

test('there is ground to stand on, for the second lift: near a good grip each hand may move by a fifth of the thing\'s size and more', () => {
  /* the finger goes over 0.83, the hoop over 0.78 of what the thing measures from its middle, as questions/body.js draws them */
  for (const kind of [0, 1, 2]) {
    const N = 60, won = Array.from({ length: N + 1 }, (_, a) => Array.from({ length: N + 1 }, (_, b) => hand(kind, { soft: Math.min(0.25, 0.025 * 10 ** (a / N)), squeeze: Math.min(0.5, -0.15 + 0.65 * b / N), hardly: 1 }).passes)), wide = f => { let most = 0, run = 0; for (let k = 0; k <= N; k++) { run = f(k) ? run + 1 : 0; most = Math.max(most, run); } return most / N; };
    let best = 0; for (let a = 0; a <= N; a++) for (let b = 0; b <= N; b++) if (won[a][b]) best = Math.max(best, Math.min(0.83 * wide(x => won[x][b]), 0.78 * wide(y => won[a][y])));
    assert.ok(best > 0.23, `${KINDS[kind].id}: ${best.toFixed(2)}`);
  }
});

test('what was felt stays felt when the hand goes back or over the start, until all of it is forgotten; and with what it was lifted stays then too', () => {
  const s = { at: 0, one: 0, other: 0, hardly: -1, softly: -1, band: null }, go = (...ds) => { ds.forEach(d => { for (let k = 0; k < 20; k++) feels(s, d / 20); }); return [s.at, s.one, s.other].map(x => Math.round(x * 1000) / 1000); };
  assert.deepEqual(go(0.13), [0.13, 0.13, 0]); assert.deepEqual(go(-0.13), [0, 0.13, 0]); assert.deepEqual(go(-0.1), [-0.1, 0.13, 0.1], 'over the start');
  assert.deepEqual(go(-0.2, 0.2), [-0.1, 0.13, 0.3], 'nothing is let go by going back'); go(0.1);
  assert.deepEqual(go(0.9), [0.7, 0.7, 0.3], 'all of it, and no more');
  keeps(s, { hardly: 1, softly: -1 }); assert.deepEqual(s.band.map(x => Math.round(x * 1000) / 1000), [0.7, 0.3], 'where hard fingers had felt it'); const { band } = s;
  go(-0.5); forgets(s); assert.deepEqual(go(0.1), [0.1, 0.1, 0], 'whoever felt too much, from wherever the hand is, can begin again'); keeps(s, { hardly: 1, softly: 0.1 }); assert.deepEqual([s.hardly, s.softly], [1, 0.1]); assert.equal(s.band, band, 'the mark of the hard ones stays where it was');
  for (const kind of [0, 1, 2]) for (const [a, b] of [[0.1, 0.1], [0.05, 0.25], [0.2, 0.13]]) {
    const at = { soft: 0.05, squeeze: 0.15 }, one = hand(kind, { ...at, knows: a }), two = hand(kind, { ...at, knows: a, also: b });
    assert.ok(two.values.carried >= one.values.carried - 1e-9 && two.values.hard <= one.values.hard && Math.abs(two.felt - a - b) < 1e-12);
    assert.deepEqual(hand(kind, { ...at, knows: a, also: b }).values, hand(kind, { ...at, knows: -b, also: a }).values, 'whichever way round came first');
  }
  const wet = { soft: 0.1, squeeze: 0.265, hardly: 0.8 }; assert.ok(hand(2, { ...wet, knows: 0.1, also: 0.1 }).passes && !hand(2, { ...wet, knows: 0.12, also: 0.1 }).passes, 'both ways round count');
});

test('Body: what is missing is said, also while it rises; never more than three numbers, and what hard fingers had felt is one of them once they have lifted it; and its dare names both', () => {
  const at = (i, was = {}) => hand(0, { ...i, ...was }), read = o => body.read(o, (k, f) => [k, f]), up = { soft: 0.1, squeeze: 0.35 }, hardly = 0.8;
  assert.equal(missing(at({})), 'labels.shape'); assert.equal(missing(at({ knows: 1 })), 'labels.soft', 'hard fingers have lifted it'); assert.equal(missing(at(up)), 'labels.now', 'soft ones came first'); assert.equal(missing(at({ ...up, knows: 0.5 }, { hardly })), 'labels.toofar', 'it rises, and too much was felt'); assert.equal(missing(at({ soft: 0.25, squeeze: 0.1, knows: 0.5 }, { hardly })), 'labels.toofar');
  for (const o of [at({}), at({ knows: 1 }), at(up, { hardly })]) { const { reads } = read(o); assert.equal(reads.length, 3); assert.equal(reads[2][1], o.hardly < 0 ? 'hard' : 'had'); for (const [, k] of reads) assert.ok(words.body.reads[k], k); }
  assert.deepEqual(read(at({ ...up, knows: 0.04 }, { hardly })).said, ['labels.gave', { hard: '80%', soft: '4%' }]); assert.equal(read(at({})).said, '');
  for (const w of ['twice', 'hard', 'soft', 'far less']) assert.ok(words.body.dare.includes(w), w); for (const k of ['soft', 'toofar']) assert.ok(words.body.labels[k].includes('{n}'), 'how much that is'); assert.match(words.body.won, /\{score\}.*\?$/);
  const text = readFileSync(new URL('../questions/body.js', import.meta.url), 'utf8'), said = new Set([...text.matchAll(/'labels\.(\w+)'/g)].map(m => m[1])); assert.deepEqual([...said].sort(), Object.keys(words.body.labels).sort(), 'every name has its words, and none is left over');
});
