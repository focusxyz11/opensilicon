/* Standing close to a thing: the view goes nearer and to one side, never round it, and there are always several ways on. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pieceOf, leanTo, blend } from '../kit/near.js';
import { elsewhereOf, touches } from '../kit/closer.js';
import { within, kept, melt } from '../kit/carry.js';
import { ADDRESSES, MADE, asksOf, find } from '../lab/atlas.js';
import { alsoAt, linksOf, splitThing, thingsAt, whereIs } from '../lab/things.js';
import { storyOf } from '../words/index.js';
import { index, search } from '../kit/find.js';

test('the view goes to the piece that was meant, or to all of them where they lie together', () => {
  const left = [-40, -26, 0, 7, -16, 16], right = [26, 40, 0, 7, -16, 16];
  assert.deepEqual(pieceOf([left, right], [], [-30, 7, 0]).box, left);
  assert.deepEqual(pieceOf([[0, 1, 0, 1, 0, 10], [2, 3, 0, 1, 0, 10]], [], [0, 0, 5]).box, [0, 3, 0, 1, 0, 10]);
  assert.deepEqual(pieceOf([], [[1, 2, 3, 0.5]], [1, 2, 3]).box, [0.5, 1.5, 1.5, 2.5, 2.5, 3.5]);
});

test('it is seen from where it was seen before, only nearer and in the free part of the page; it never leaves its place', () => {
  const W = 1440, H = 900, room = [230, 96, 930, 830], unit = 800;
  for (const box of [[-1, 1, 0, 1, -1, 1], [-20, 20, 0, 5, -8, 8], [-5000, 5000, 0, 2, -1, 1]]) {
    const eye = { span: 100, center: [0, 0, 0], tilt: 0.6, turn: 0.4, aside: [0, 0], shade: 0.8 }, to = leanTo(eye, { box, at: [0, 1, 0] }, room, W, H, unit);
    assert.equal(to.tilt, eye.tilt); assert.equal(to.turn, eye.turn);
    assert.ok(to.span >= 24 - 1e-9 && to.span <= 135 + 1e-9, `${box}: ${to.span}`);
    assert.ok(Math.abs((to.aside[0] + 0.5) * W - 580) < 1e-6, 'in the middle of its room');
    assert.deepEqual(blend(eye, to, 0).center, eye.center);
    assert.ok(Math.abs(blend(eye, to, 1).span - to.span) < 1e-9);
  }
});

test('from every thing there are at least two ways on, and none of them is called the next', () => {
  for (const a of [...ADDRESSES, ...MADE]) for (const id of thingsAt(a.address)) {
    const story = storyOf(a.place, id, a.machine), also = elsewhereOf(a.address, id);
    assert.ok(also.length <= 2 && new Set(also.map(to => find(splitThing(to).address).place)).size === also.length, `${a.address}.${id}: where else, not twice at one place`);
    assert.ok(touches(story).length + also.length + (linksOf(a.address, id).asks || asksOf(a.place).length ? 1 : 0) + 1 >= 2, `${a.address}.${id} leads nowhere`);
  }
  assert.ok(alsoAt('switch/larger', 'oxide').includes('atom/real.skin'));
});

test('a thing is found by its name, and has an address', () => {
  const list = index(), top = t => search(list, t).map(f => f.address);
  assert.ok(top('oxide').some(a => /^switch\/.*\.oxide$/.test(a)));
  assert.ok(top('supply rail').some(a => a.endsWith('.supplyRail')));
  assert.equal(top('guest')[0], 'atom/real.other', 'what is typed is its very name');
  assert.ok(top('guest').some(a => a.startsWith('atom/') && a.endsWith('.other')));
});

test('a word in a story always leads somewhere: to its thing here, or in another picture of the same place', () => {
  for (const a of [...ADDRESSES, ...MADE]) for (const id of thingsAt(a.address)) for (const to of touches(storyOf(a.place, id, a.machine))) {
    const at = whereIs(to, a);
    assert.ok(at, `${a.address}.${id} names ${to}, which is in no picture of the ${a.place}`);
    if (thingsAt(a.address).includes(to)) assert.equal(at, `${a.address}.${to}`);
  }
  assert.equal(whereIs('silicon', find('package/stack')), 'package/real.silicon');
});

test('the same thing elsewhere is carried there in sight: only the piece that was meant, whole till the page ends, and never gone while one melts into the other', () => {
  const box = [-1, 1, 0, 1, -1, 1], got = within(box, [box, [3, 5, 0, 1, -1, 1], [-0.5, 0.5, 0.2, 0.4, 0, 1]], [[0, 0.5, 0, 0.3], [4, 0, 0, 1]]);
  assert.deepEqual(got, { boxes: [box, [-0.5, 0.5, 0.2, 0.4, 0, 1]], rounds: [[0, 0.5, 0, 0.3]] });
  for (const [W, H, to] of [[1440, 900, [930, 900]], [390, 844, [390, 363]]]) {
    const at = (x, y) => kept(x, y, W, H, to);
    assert.equal(at(to[0] * 0.5, to[1] * 0.5), 1, 'in its own room it is whole');
    for (const [x, y] of [[0, 200], [W, 200], [200, 0], [200, H]]) assert.equal(at(x, y), 0, 'it never ends with the page in a hard edge');
    assert.equal(at(Math.min(W, to[0] + 100), Math.min(H, to[1] + 60)), 0, 'and is not under the story');
  }
  assert.deepEqual([melt(0), melt(1)], [{ held: 1, out: 0 }, { held: 0, out: 1 }]);
  for (let t = 0, was = melt(0); t <= 1; t += 0.05) { const m = melt(t); assert.ok(Math.max(m.held, m.out) > 0.8 && m.held <= was.held && m.out >= was.out, `${t}`); was = m; }
});
