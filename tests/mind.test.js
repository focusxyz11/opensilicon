/* The Mind, Larger than life: a small mind that really learned, that looks where one would look, and a picture whose widths,
   looks and draws are its own. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, KINDS, BACK, LAST, FIRST, NUMBERS, row, kindOf, thinks, chancesOf, landsOn, teach, tells, dice } from '../engines/next.js';
import { LEARNED } from '../engines/data/next.js';
import { ENGLISH } from '../words/index.js';
import { createMind } from '../places/mind/index.js';
import { layoutOf, view } from '../places/mind/table.js';
import { createBoxes } from '../kit/boxes.js';
import { find } from '../lab/atlas.js';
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

test('a hand that comes while a word is on its way loses nothing, and means the word it touched', () => {
  for (const at of [0.3, 1.1, 1.8, 2.7, 3.2, 4, 4.5]) { const m = make(); m.update(STEP); m.show(FIRST, { at, falls: 0.5 }); const shifted = said(m) !== FIRST.map(w => WORDS[w]).join(' '); m.turn(shifted ? 2 : 3); run(m, 6); assert.ok(said(m).includes('the tired dog'), `${at} s: ${said(m)}`); assert.equal(m.now().step, null); }
});

test('with less motion a word is there at once and none comes by itself; held, time stands', () => {
  const m = make(), still = { ...STEP, still: true }; m.update(still); const was = said(m); for (let i = 0; i < 900; i++) m.update(still); assert.equal(said(m), was);
  m.draw(); m.update(still); assert.notEqual(said(m), was); assert.ok(m.telling().on);
  const h = make(); h.update(STEP); run(h, 20, { held: true }); assert.equal(said(h), was);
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
