/* The Mind, Larger than life: a small mind that really learned, that looks where one would look, and a picture whose widths,
   looks and draws are its own. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, KINDS, BACK, LAST, FIRST, NUMBERS, row, kindOf, swapOf, thinks, chancesOf, landsOn, keptIn, teach, tells, dice } from '../engines/next.js';
import { LEARNED } from '../engines/data/next.js';
import { ENGLISH } from '../words/index.js';
import { createMind } from '../places/mind/index.js';
import { layoutOf, lowest, DRAWN, view } from '../places/mind/table.js';
import { createBoxes } from '../kit/boxes.js';
import { find } from '../lab/atlas.js';
import { leanTo, pieceOf } from '../kit/near.js';
import fine, { BITS } from '../engines/fine.js';
import { runEngine } from '../engines/contract.js';
import { mind } from '../places/stack/upper.js';
import { TEXT, WEIGHS, WRITES, BEAT, other } from '../places/plates/mind.js';
import { PULL } from '../lab/sliders.js';
import { createBuilder } from '../places/stack/parts.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';

const sum = l => l.reduce((a, b) => a + b, 0), widest = l => l.indexOf(Math.max(...l)), W = w => WORDS.indexOf(w), says = (words, covered, m) => WORDS[widest(thinks(row(words), covered, m).sums)];
const hide = i => Array.from({ length: BACK }, (_, k) => k === i);
/* what one expects of it: the words so far, the word it has to look at, and what comes next */
const CASES = [];
for (const go of ['runs home', 'walks home', 'runs away', 'walks away']) {
  for (const who of ['dog', 'cat', 'child']) for (const [how, does] of [['hungry', 'eats'], ['tired', 'sleeps'], ['cold', 'finds']]) CASES.push([`sleeps stop the ${how} ${who} ${go} and`, 3, does]);
  for (const how of ['hungry', 'tired', 'cold']) for (const [who, food] of [['dog', 'bone'], ['cat', 'fish'], ['child', 'bread']]) CASES.push([`the ${how} ${who} ${go} and eats the`, 2, food]);
}

test('the words it knows are the words it is said to know, and each has its kind', () => {
  assert.deepEqual([...WORDS].sort(), Object.keys(ENGLISH.mind.knows).sort());
  assert.equal(LEARNED.length, NUMBERS);
  assert.deepEqual(KINDS.flat().sort((a, b) => a - b), WORDS.map((_, i) => i), 'one kind a word');
  WORDS.forEach((_, w) => assert.ok(kindOf(w).length > 1, 'a click always changes it'));
  assert.ok(FIRST.length === BACK && !FIRST.includes(-1));
});

test('its looks and its chances are whole, whatever the row, whatever is covered, however daring', () => {
  const roll = dice(5);
  for (let n = 0; n < 200; n++) {
    const words = Array.from({ length: BACK }, () => Math.floor(roll() * WORDS.length)), covered = words.map((_, i) => i < LAST && roll() < 0.4), { looks, sums } = thinks(words, covered);
    assert.ok(Math.abs(sum(looks) - (covered.slice(0, LAST).every(Boolean) ? 0 : 1)) < 1e-9);
    assert.equal(looks[LAST], 0, 'it looks at the others');
    covered.forEach((c, i) => c && assert.equal(looks[i], 0));
    for (const d of [0, 0.1, 1, 3]) assert.ok(Math.abs(sum(chancesOf(sums, d)) - 1) < 1e-9);
  }
});

test('it looks at the word that counts, says what is sensible, and with that word covered it no longer knows', () => {
  for (const [words, at, right] of CASES) {
    const { looks, sums } = thinks(row(words)), p = chancesOf(sums)[W(right)];
    assert.equal(widest(looks), at, `${words}: it looks most at ${words.split(' ')[widest(looks)]}`);
    assert.ok(looks[at] > 0.6, `${words}: ${looks[at].toFixed(2)}`);
    assert.equal(says(words), right, words);
    assert.ok(p > 0.6 && p < 0.95, `${words}: likely, not sure: ${p.toFixed(2)}`);
    assert.ok(chancesOf(thinks(row(words), hide(at)).sums)[W(right)] < p - 0.15, `${words}: covered, nothing changes`);
  }
  assert.equal(says('the cold dog walks home and finds the'), 'fire');
  assert.equal(says('walks home and eats the bone stop the').length > 0 && kindOf(W(says('walks home and eats the bone stop the'))), KINDS[0], 'a sentence begins again');
});

test('more daring makes the chances more alike, none at all leaves only the widest', () => {
  for (const [words] of CASES) {
    const { sums } = thinks(row(words)); let top = 2, spread = -1;
    for (const d of [0, 0.3, 0.6, 1, 1.6, 2.3, 3]) { const c = chancesOf(sums, d), most = Math.max(...c), even = -sum([...c].map(v => (v ? v * Math.log(v) : 0))); assert.ok(most < top && even > spread, `${words} at ${d}`); assert.equal(widest(c), widest(sums), 'the order stays'); top = most; spread = even; }
    assert.deepEqual([...chancesOf(sums, 0)].filter(Boolean), [1]);
  }
});

test('a ball that falls anywhere draws each word as often as it is likely', () => {
  const c = chancesOf(thinks(FIRST).sums, 2), many = 20000, got = new Float64Array(WORDS.length);
  for (let i = 0; i < many; i++) got[landsOn(c, (i + 0.5) / many)]++;
  got.forEach((n, w) => assert.ok(Math.abs(n / many - c[w]) < 2e-4, WORDS[w]));
  assert.ok(landsOn(chancesOf(thinks(FIRST).sums, 0), 0.9999999) === widest(c));
});

test('it really learned: taught again from nothing, by the sentences alone, it comes to look and speak the same way', () => {
  const m = teach(), wrong = CASES.filter(([words, at, right]) => { const { looks } = thinks(row(words), [], m); return widest(looks) !== at || says(words, [], m) !== right; });
  assert.ok(wrong.length <= CASES.length * 0.05, `${wrong.length} of ${CASES.length} differ`);
  const text = tells(dice(99)), read = Array.from({ length: 3000 }, () => W(text.next().value)); let kept = 0, chance = 0;
  for (let i = BACK; i < read.length; i++) kept += -Math.log(chancesOf(thinks(read.slice(i - BACK, i)).sums)[read[i]]);
  for (let i = BACK; i < read.length; i++) chance += -Math.log(chancesOf(thinks(read.slice(i - BACK, i), [], m).sums)[read[i]]);
  assert.ok(kept / read.length < 0.25 * Math.log(WORDS.length), `sentences it never read surprise it little: ${(kept / read.length).toFixed(2)}`);
  assert.ok(Math.abs(kept - chance) / read.length < 0.02);
});

const make = () => { const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }; return createMind(stage, createBoxes(stage)); };
const STEP = { zoom: -0.3, level: 2, dt: 1 / 30, still: false, held: false, into: 1, size: [1440, 900], unit: 803, room: [255, 172, 1270, 595], small: false, set: { daring: 1 } };
const run = (m, seconds, more = {}) => { for (let t = 0; t < seconds; t += STEP.dt) m.update({ ...STEP, ...more }); }, said = m => m.now().row.join(' ');

test('left alone it writes on; a hand stops it, and then only the strip and the ball write', () => {
  const m = make(); m.update(STEP);
  const first = said(m); run(m, 7); assert.equal(said(m), first, 'first there is time to read'); run(m, 25); assert.notEqual(said(m), first);
  m.show(FIRST); const before = said(m); run(m, 30); assert.equal(said(m), before, 'nothing moves by itself');
  m.draw(); run(m, 1.8); m.draw(); m.draw(); run(m, 9); assert.equal(said(m).split(' ').slice(0, 6).join(' '), before.split(' ').slice(2).join(' '), 'two clicks, two words'); m.show(FIRST);
  m.turn(3); run(m, 1); assert.equal(m.now().row[3], 'tired'); assert.equal(WORDS[widest(m.now().chances)], 'sleeps');
  m.turn(3); m.turn(3); assert.equal(m.now().row[3], 'hungry', 'and round to what it was');
  m.cover(3); assert.ok(m.now().covered[3] && m.now().looks[3] === 0); m.cover(3); assert.ok(!m.now().covered[3] && m.now().looks[3] > 0.6);
  m.draw(); run(m, 8); assert.equal(said(m).split(' ').slice(0, 7).join(' '), before.split(' ').slice(1).join(' '), 'one word, and the row has moved up'); const one = said(m); run(m, 20); assert.equal(said(m), one);
  /* a word can be chosen for it: a click on its piece, however thin that is */
  const c = make(); c.update(STEP); c.show(FIRST); c.say(W('sleeps')); run(c, 9); assert.equal(c.now().row.at(-1), 'sleeps'); c.say(W('fish')); run(c, 9); assert.equal(c.now().row.at(-1), 'fish');
  /* the slider is a hand too */
  const n = make(); n.update(STEP); const was = said(n); run(n, 20, { set: { daring: 2 } }); assert.equal(said(n), was);
  /* gone from and come back to, it begins again */
  n.update({ ...STEP, zoom: 0.5 }); n.update(STEP); assert.ok(!n.now().mine); run(n, 14); assert.notEqual(said(n), was);
});

test('a click on a word says before what it makes of it, and after that it did: the old one goes, the new one comes, then the strip answers', () => {
  for (let w = 0; w < WORDS.length ** 2; w++) { const words = [W('runs'), Math.floor(w / WORDS.length), w % WORDS.length, W('home')], to = swapOf(words, 1); assert.ok(to !== words[1] && kindOf(words[1]).includes(to)); assert.ok(to !== words[2] || words[2] !== words[1] && kindOf(to).length < 3, 'no word twice in a row'); }
  const m = make(); m.update(STEP); m.show(FIRST); const over = i => { const b = m.spots()[0].boxes[i]; return m.pick([(b[0] + b[1]) / 2, 200, (b[4] + b[5]) / 2], [0, -1, 0], {}); }, tile = i => m.labels().filter(l => l.id === 'words')[i], wide = () => m.labels().filter(l => l.id === 'chances').map(l => l.at[0]).join();
  for (const i of [1, 3]) {
    const hit = over(i), to = WORDS[swapOf(m.now().row.map(W), i)], said_ = ENGLISH.mind.knows[to], was = tile(i).text, strip = wide(); assert.ok(hit.name.includes(`“${said_}”`), hit.name);
    hit.act.do(); m.update(STEP); assert.equal(m.now().row[i], to); assert.equal(tile(i).text, was); assert.ok(m.telling().on && m.telling().text.includes(said_)); assert.equal(wide(), strip, 'the strip waits for the word');
    run(m, 0.25); assert.ok(tile(i).w < 0.2, 'between the two there is none'); run(m, 0.3); assert.equal(tile(i).text, said_); assert.ok(tile(i).w > 0.9); if (i === 3) { run(m, 1); assert.notEqual(wide(), strip); }
  }
  m.cover(3); assert.ok(over(3).name.includes('“tired”')); over(3).act.do(); assert.ok(!m.now().covered[3] && m.now().row[3] === 'tired', 'a covered one is only shown again');
  const still = make(); still.update({ ...STEP, still: true }); still.turn(3); still.update({ ...STEP, still: true }); assert.equal(still.labels().filter(l => l.id === 'words')[3].text, 'tired');
});

test('a hand that comes while a word is on its way loses nothing, and means the word it touched', () => {
  for (const at of [0.3, 1.1, 1.8, 2.7, 3.2, 4, 4.5]) { const m = make(); m.update(STEP); m.show(FIRST, { at, falls: 0.5 }); const shifted = said(m) !== FIRST.map(w => WORDS[w]).join(' '); m.turn(shifted ? 2 : 3); run(m, 6); assert.ok(said(m).includes('the tired dog'), `${at} s: ${said(m)}`); assert.equal(m.now().step, null); }
});

test('with less motion a word is there at once and none comes by itself; held, time stands', () => {
  const m = make(), still = { ...STEP, still: true }; m.update(still); const was = said(m); for (let i = 0; i < 900; i++) m.update(still); assert.equal(said(m), was);
  m.draw(); m.update(still); assert.notEqual(said(m), was); assert.ok(m.telling().on);
  const h = make(); h.update(STEP); run(h, 20, { held: true }); assert.equal(said(h), was);
});

test('by keyboard a word is changed or covered, and a piece of the strip is said', () => {
  const m = make(); m.update(STEP); m.show(FIRST); const at = (id, k) => m.labels().filter(l => l.id === id && l.press)[k];
  at('words', 3).press('Enter'); run(m, 1); assert.equal(m.now().row[3], 'tired'); at('words', 3).press(' '); assert.ok(m.now().covered[3]);
  const was = said(m); at('chances', 0).press('Enter'); run(m, 9); assert.notEqual(said(m), was);
});

test('it stands at the Mind, and on every page all of it stands clear of the words', () => {
  assert.ok(make().holds(find('mind/larger').at.zoom));
  for (const [size, room, small] of [[[1440, 900], [255, 172, 1270, 595], false], [[1280, 720], [255, 172, 1110, 410], false], [[1100, 800], [255, 172, 930, 470], false], [[390, 844], [36, 142, 372, 437], true]]) {
    const v = view(layoutOf(small), room, { size, unit: Math.min(size[1] / 1.12, size[0] / 1.624) }), [x0, y0, x1, y1] = v.box;
    assert.ok(x0 >= room[0] - 2 && x1 <= room[2] + 2 && y0 >= room[1] && y1 <= room[3], `${size}: ${v.box.map(Math.round)}`);
    if (small) assert.ok(v.px * 9.7 > 48, 'a word is as wide as a finger');
  }
});

test('every part can be pointed at and looked at from nearer, and has its words', () => {
  const m = make(); m.update(STEP);
  assert.deepEqual(m.spots().map(s => s.id), ['words', 'looks', 'chances', 'next']);
  for (const s of m.spots()) { assert.ok([s.name].flat().every(n => n in ENGLISH.mind.labels) && s.id in ENGLISH.mind.parts); const b = s.id === 'looks' ? null : s.boxes[0], h = m.pick([b ? (b[0] + b[1]) / 2 : s.at[0], 200, s.at[2]], [0, -1, 0], {}); assert.ok(h?.name && h.line, s.id); }
  for (const l of m.labels()) assert.ok(l.id in ENGLISH.mind.labels && l.text && l.at.every(Number.isFinite), l.id);
});

test('with coarser numbers it really thinks otherwise: hardly at 8 bits, far more at 2, and every part keeps as many heights as the bits allow', () => {
  const rows = CASES.map(([words]) => row(words)), text = tells(dice(7)), read = Array.from({ length: 600 }, () => W(text.next().value)); for (let i = BACK; i < read.length; i++) rows.push(read.slice(i - BACK, i));
  const fine = rows.map(r => chancesOf(thinks(r).sums)), far = {};
  assert.equal(keptIn(16), LEARNED);
  for (const bits of BITS.slice(1)) {
    const m = keptIn(bits); assert.equal(m.length, NUMBERS); assert.equal(keptIn(bits), m, 'made once'); assert.ok(new Set([...m].map(v => v.toFixed(9))).size <= 10 * 2 ** bits, 'ten parts');
    const now = rows.map(r => chancesOf(thinks(r, [], m).sums));
    far[bits] = { moved: sum(now.map((c, k) => sum([...c].map((v, w) => Math.abs(v - fine[k][w]))) / 2)) / rows.length, other: now.filter((c, k) => widest(c) !== widest(fine[k])).length / rows.length };
  }
  assert.ok(far[8].moved < 0.01 && far[4].moved < 0.1 && far[2].moved > 3 * far[4].moved, JSON.stringify(far));
  assert.ok(far[2].other > 0.2 && far[8].other < 0.03, JSON.stringify(far));
});

test('one thin bar says what it would most likely have said with the numbers it learned, and only while they are coarser', () => {
  const m = make(), at = bits => ({ set: { daring: 1, bits } }), food = row('the hungry cat runs home and eats the'); m.update(STEP); m.show(food);
  const bar = () => m.labels().find(l => l.id === 'finer');
  run(m, 1); assert.ok(!bar() && !m.now().finer);
  run(m, 2, at(2)); const { finer, chances, mine } = m.now();
  assert.ok(mine, 'the slider is a hand'); assert.equal(finer.word, 'fish'); assert.notEqual(WORDS[widest(chances)], 'fish');
  assert.ok(Math.abs(finer.at[1] - finer.at[0] - Math.max(...chancesOf(thinks(food).sums))) < 1e-9, 'as wide as it was likely'); assert.ok(bar().w > 0.9 && bar().text.includes('fish') && m.telling().text.includes('2 bits'));
  for (const [size, room, small] of [[STEP.size, STEP.room, false], [[390, 844], [36, 142, 372, 437], true]]) { run(m, 1, { ...at(2), size, room, small, unit: Math.min(size[1] / 1.12, size[0] / 1.624) }); assert.ok(bar().at[0] > layoutOf(small).table[0] && bar().at[2] > layoutOf(small).at(LAST)[1] + 3.7, 'it lies on the table, before the words'); }
  run(m, 2); assert.ok(!bar() && !m.now().finer); assert.equal(WORDS[widest(m.now().chances)], 'fish', 'and back');
  for (const bits of [8, 6, 4, 2]) { run(m, 2, at(bits)); assert.equal(!!m.now().finer, WORDS[widest(m.now().chances)] !== 'fish', `${bits} bits: the same word is not said twice`); } run(m, 2);
  /* a hand that makes them coarser while a word is on its way loses nothing */
  for (const s of [0.3, 1.1, 1.8, 2.7, 3.2, 4]) { m.show(food, { at: s }); run(m, 7, at(2)); assert.equal(m.now().step, null); const c = chancesOf(thinks(m.now().row.map(W), [], keptIn(2)).sums); m.now().chances.forEach((v, w) => assert.ok(Math.abs(v - c[w]) < 1e-9, `${s} s`)); run(m, 1); }
});

test('on the stack its layers are as thick as its numbers are fine, and all that lies on them comes down with them, slowly', () => {
  const stage = { THREE, RoundedBoxGeometry }, group = new THREE.Group(), b = createBuilder(stage, createBoxes(stage), group), p = mind(stage, group, b), of = id => p.spots.find(s => s.id === id), layer = () => { const c = b.box(1); return c[3] - c[2]; }, stands = () => [of('layers').boxes[0][3], of('layers').at[1], of('looks').at[1], of('looks').boxes[0][2], group.children.find(m => m.geometry.type === 'TubeGeometry').position.y];
  const go = (bits, seconds) => { for (let t = 0; t < seconds; t += 1 / 60) p.update(t, { set: { bits }, dt: 1 / 60 }); };
  p.update(0, {}); const first = stands(), one = layer(); let last = first;
  for (const bits of BITS.slice(1)) {
    go(bits, 1 / 60); assert.ok(last[0] - stands()[0] < 0.6 && stands()[0] < last[0], 'it sinks, it does not jump');
    go(bits, 4); const now = stands(); assert.ok(Math.abs(layer() / one - bits / 16) < 1e-9, `${bits}`);
    now.forEach((v, k) => { assert.ok(v < last[k]); assert.ok(Math.abs((first[k] - v) - (first[0] - now[0])) < 1e-9, 'all of it by as much'); }); last = now;
  }
  assert.ok(of('next').boxes[0][3] >= 2.2);
  p.update(0, { set: { bits: 16 }, still: true }); assert.deepEqual(stands().map(v => v.toFixed(9)), first.map(v => v.toFixed(9)), 'and up again, at once with less motion');
});

const plate = () => { const stage = { THREE, RoundedBoxGeometry }, group = new THREE.Group(), b = createBuilder(stage, createBoxes(stage), group), p = mind(stage, group, b); return { p, tile: j => b.box(j * 7), row: () => p.says().map(l => l.n) }; };   // a column is its word and six layers
test('on the stack the word that was next takes its place in the row, the row moves up by one, and the text closes into itself', () => {
  const { words, others } = ENGLISH.mind;
  assert.ok(TEXT.length >= 12 && TEXT.length <= 16 && WEIGHS.length === TEXT.length); assert.deepEqual([...TEXT], Object.keys(words)); assert.deepEqual(Object.keys(others), Object.keys(words));
  for (const k of TEXT) assert.ok(others[k] !== words[k] && [words[k], others[k]].every(w => w.length <= 7), k);
  const { p, tile, row } = plate(), dt = 1 / 30, middle = j => { const c = tile(j); return c && (c[0] + c[1]) / 2; };
  let was = null;
  for (let t = 0; t < BEAT * (TEXT.length + 1); t += dt) {
    p.update(t, { dt });
    const at = new Map(row().map((n, j) => [n, middle(j)])), s = t % BEAT;
    if (was) for (const [n, x] of at) if (x !== null && was.get(n) != null) assert.ok(Math.abs(x - was.get(n)) < 1 && (s > WRITES || s < dt || x === was.get(n)), `word ${n} at ${t.toFixed(2)} s: it glides, and only once the next one is there`);
    was = at;
  }
  assert.deepEqual(row(), Array.from({ length: 8 }, (_, j) => TEXT.length + j), 'and there the row stands as it began');
  /* with less motion all of it stands there at once, and nothing glides */
  const q = plate(); q.p.update(BEAT - 0.5, { still: true }); const stood = [0, 1, 7].map(q.tile); q.p.update(0, { still: true }); assert.deepEqual([0, 1, 7].map(q.tile), stood); assert.ok(stood.every(Boolean));
});

test('of the words it writes as many are others as the engine says, at the same places every time, and a finer mind has none that a coarser one has not', () => {
  const many = 5000, at = bits => Array.from({ length: many }, (_, n) => other(n, bits));
  assert.ok(!at(16).some(Boolean));
  let finer = at(16);
  for (const bits of BITS.slice(1)) { const now = at(bits), { off } = runEngine(fine, { bits }).values; assert.ok(Math.abs(100 * now.filter(Boolean).length / many - off) < 0.06, `${bits} bits`); assert.ok(finer.every((o, n) => !o || now[n])); finer = now; }
  for (let n = 0; n < 500; n++) assert.ok(finer.slice(n, n + 13).some(Boolean), 'at 2 bits one does not wait long for it');
  /* the hand sees it at once, in the row that lies there */
  const { p } = plate(); p.update(0, {}); for (let k = 0; k < 90; k++) p.update(0, { set: { bits: 2 }, dt: 1 / 30 }); assert.deepEqual(p.says().filter(l => l.is).map(l => l.n), [3]);
  /* and the slider speaks of the line only while there is one to be seen, at any fineness and any beat */
  const q = plate().p, wrong = []; let with_ = 0, none = 0;
  for (const bits of BITS) for (let k = 0; k < 400; k++) { q.update(k * BEAT / 8, { set: { bits }, dt: 1 }); const seen = q.says().some((l, j, all) => l.is && l.w > 0.9 && j > 0 && j < all.length - 1), lined = q.lined(); if (lined && !q.says().some(l => l.is) || seen && !lined) wrong.push([bits, k]); if (lined) with_++; else none++; }
  assert.deepEqual(wrong, []); assert.ok(with_ > 100 && none > 400);
  for (const bits of BITS.slice(1)) { const { off } = runEngine(fine, { bits }).values, says = lined => PULL.bits.tells({ off }, { lined }).text; assert.match(says(true), /underlined/); assert.doesNotMatch(says(false), /underlined/); }
});

test('covered words are all named, or counted; and on a phone the table uses the room down to its words, but not while it is read about', () => {
  const m = make(); m.update(STEP); const says = hides => { m.show(FIRST, { hides }); return m.telling().text; };
  assert.ok(/“the”/.test(says([2])) && ['“the”', '“hungry”'].every(w => says([2, 3]).includes(w)) && says([2, 3, 4]).includes('3 words'));
  assert.equal(lowest(360, 844), 534); assert.equal(lowest(360, 844, 1), 360); assert.equal(lowest(300, 844), 300, 'where the words end higher it keeps clear of them'); assert.equal(lowest(546, 844), 546, 'and where the room goes that far by itself it is left as it is');
});

test('nothing moves under a hand: over the table the pointer holds the row, a press ends the writing for good, and a finger means the word it aimed at', () => {
  const at = m => m.spots()[0].boxes[3], down = m => { const b = at(m); return m.pick([(b[0] + b[1]) / 2, 200, (b[4] + b[5]) / 2], [0, -1, 0], {}); };
  const rest = (m, seconds) => { for (let t = 0; t < seconds; t += STEP.dt) { down(m); m.update(STEP); } };
  const m = make(); m.update(STEP); const was = said(m); rest(m, 40); assert.equal(said(m), was, 'the pointer rests on it');
  run(m, 6); assert.equal(said(m), was, 'and has just gone'); run(m, 8); assert.notEqual(said(m), was, 'left alone it writes');
  /* the pointer comes while a word is on its way: that word lies there and waits, and goes on once the pointer has gone or a hand has done something */
  for (const s of [8.4, 9.5, 10.6]) { const n = make(); n.update(STEP); run(n, s); assert.ok(n.now().step); rest(n, 15); assert.equal(said(n), was, `${s} s`); run(n, s > 9 ? 5 : 1); assert.equal(said(n) !== was, s > 9, `${s} s, and the pointer gone`); }
  const c = make(); c.update(STEP); run(c, 10); rest(c, 5); down(c).act.do(); run(c, 4); assert.ok(said(c).includes('the tired dog'), said(c)); assert.equal(c.now().step, null);
  /* a press anywhere on it */
  const p = make(); p.update(STEP); assert.equal(p.grab({}), null, 'a drag still turns the picture'); run(p, 60); assert.equal(said(p), was);
  /* a finger lands where "hungry" lay until just now */
  const f = make(); f.update(STEP); while (said(f) === was) f.update(STEP); f.turn(3); run(f, 2); assert.ok(said(f).includes('the tired dog'), said(f));
});

test('looked at closely nothing on the plate gets smaller, on a wide page or on a phone; and there the tiles are fewer and wider', () => {
  const eye = { center: [0, 0, 0], tilt: 0.42, turn: 0.3, aside: [0, 0] }, was = globalThis.innerWidth;
  try {
    for (const [W, H, unit, room, span] of [[1440, 900, 803, [230, 96, 930, 830], 103], [1100, 800, 677, [190, 96, 680, 730], 130], [390, 844, 240, [10, 60, 380, 363], 92]]) {
      globalThis.innerWidth = W;
      const { p, tile, row } = plate(); p.update(2, { need: { id: 'farm' } }); assert.equal(row().length, W > 900 ? 8 : 5); assert.ok(tile(0)[1] - tile(0)[0] > (W > 900 ? 9 : 17));
      for (const s of p.spots) { const boxes = s.now?.() ?? s.boxes, to = leanTo({ ...eye, span }, pieceOf(boxes, [], s.at, s.entire), room, W, H, unit); assert.ok(to.span < span, `${s.id} at ${W}: ${to.span}`); }
    }
  } finally { if (was === undefined) delete globalThis.innerWidth; else globalThis.innerWidth = was; }
});

test('looked at closely nothing on the table gets smaller, on any page, and what is new in it is in sight', () => {
  for (const [size, room, beside, small] of [[[1440, 900], STEP.room, [92, 96, 906, 830], false], [[1100, 800], [255, 172, 930, 470], [92, 96, 656, 730], false], [[390, 844], [36, 142, 372, 437], [10, 60, 380, 363], true]]) {
    const m = make(), unit = Math.min(size[1] / 1.12, size[0] / 1.624), eye = m.update({ ...STEP, size, room, unit, small });
    for (const s of m.spots()) {
      const to = leanTo(eye, pieceOf(s.boxes, [], s.at, s.entire), beside, ...size, unit), half = (beside[2] - beside[0]) / 2 * to.span / unit, end = { chances: layoutOf(small).ball[0] + 1.75, next: layoutOf(small).at(BACK)[0] }[s.id] ?? layoutOf(small).at(LAST)[0];
      assert.ok(to.span < eye.span * 0.9, `${s.id} at ${size[0]}: ${(eye.span / to.span).toFixed(2)}`); assert.ok(to.center[0] + half > end && to.center[0] - half < end, `${s.id} at ${size[0]}`);
      if (s.id === 'chances' && !small) assert.ok(to.center[0] - half < DRAWN, `the strip, drawn together, is seen to its far end at ${size[0]}`);
    }
  }
});

test('the looks stay whole for as long as they are looked at closely', () => {
  const stage = { THREE, RoundedBoxGeometry }, group = new THREE.Group(), p = mind(stage, group, createBuilder(stage, createBoxes(stage), group)), looks = p.spots.find(s => s.id === 'looks'), faint = () => Math.min(...group.children.filter(m => m.geometry.type === 'TubeGeometry').map(m => m.material.opacity));
  const go = close => { for (let t = 0; t < 3; t += 1 / 30) { p.update(t, { dt: 1 / 30 }); if (close) looks.now(); } };
  go(true); assert.ok(faint() > 0.95); go(false); assert.ok(faint() < 0.3);
});
