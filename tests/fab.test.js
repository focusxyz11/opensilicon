/* The fab's own rules, while it is a track of its own: what is made here is the lab's own switch, nothing overlaps while it is
   made, one law judges every order of floors, and every word and number has one home. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STEPS, LAYERS, BEGINS, stepAt, standsAt, DONE, WIRE, doerOf } from '../engines/steps.js';
import pile, { FLOORS, KINDS, MOST, codeOf, orderOf, judgeOrder } from '../engines/pile.js';
import { runEngine, judge } from '../engines/contract.js';
import { MAKING, TOLD_BY, sourceOf } from '../engines/data/making.js';
import { build, COUNT, MATTER, HALF, BACK, START as AT, less } from '../places/fab/grow.js';
import { layout, cutBox } from '../places/switch/layout.js';
import { WAY as crystal } from '../places/fab/crystal.js';
import { WAY as wafer, DICE, BAD } from '../places/fab/wafer.js';
import { WAY as box } from '../places/fab/box.js';
import { WAY as join } from '../places/fab/join.js';
import { WAY as adds, ALONE } from '../places/fab/adds.js';
import made, { madeAs, START, MOST as WAYS_MOST, FEWEST } from '../engines/made.js';
import { WAY as mind, readAt } from '../places/fab/mind.js';
import { TEXT, WORDS, LAST, BEST, rightAt, saysFrom } from '../engines/learn.js';
import lap, { lapOf, whereAt, sameIn, linksOf, fasterBy, holdsOf, layersOf, FILMS, goodAfter, yearsToGood, codeOf as floorCode, floorOf, NAMES, TODAY } from '../engines/lap.js';
import { making } from '../engines/data/making.js';
import * as printer from '../engines/tools/print.js';
import * as carver from '../engines/tools/carve.js';
import * as coverer from '../engines/tools/cover.js';
import { TOOLS } from '../fab/tools.js';
import * as drawn from '../places/fab/inside/print.js';
import { waitAt } from '../lab/numbers.js';
import { DIE } from '../places/chip/size.js';
import { LAYERS as STACK } from '../lab/atlas.js';
import W from '../words/en/fab.js';
import TOLD from '../words/en/stories/fab.js';
import { THINGS as MADE, askedAt, madeAt, partsOf } from '../fab/things.js';
import { QUESTIONS } from '../lab/atlas.js';
import { THINGS } from '../lab/things.js';
import { plain } from '../fab/closer.js';
import PAGE from '../words/en/made.js';
import { CHAPTERS } from '../lab/made.js';

const solid = MATTER.filter(m => m !== 'light' && m !== 'mask');
const both = (a, b, k) => Math.max(0, Math.min(a[k + 1], b[k + 1]) - Math.max(a[k], b[k]));

test('nothing overlaps and nothing sticks out, at any moment of the making', () => {
  STEPS.forEach((s, i) => {
    for (const p of [0, 0.3, 0.6, 0.9, 1]) {
      const { boxes } = build(i, p), all = solid.flatMap(m => boxes[m].map(b => [m, b]));
      for (const m of MATTER) assert.ok(boxes[m].length <= COUNT[m], `${s.id}: more ${m} than there is room for`);
      for (const [m, b] of all) assert.ok(b[0] >= -HALF && b[1] <= HALF && b[4] >= BACK && b[5] <= 0 && b[3] > b[2], `${s.id}: ${m}`);
      for (let a = 0; a < all.length; a++) for (let c = a + 1; c < all.length; c++) assert.ok(both(all[a][1], all[c][1], 0) * both(all[a][1], all[c][1], 2) * both(all[a][1], all[c][1], 4) < 1, `${s.id} at ${p}: ${all[a][0]} lies in ${all[c][0]}`);
    }
  });
});

test('the mask beside the chip throws its light as the one in the machine does: light lies only under what is bright, and there the film stays', () => {
  const meet = (a, b) => both(a, b, 0) * both(a, b, 4), area = b => (b[1] - b[0]) * (b[5] - b[4]), prints = STEPS.flatMap((s, i) => (build(i, 0.6).boxes.light.length ? [i] : []));
  assert.ok(prints.length >= 6);
  for (const i of prints) {
    const { boxes: { light, bright, mask, lit } } = build(i, 0.6);
    for (const l of light) { assert.ok(bright.some(b => Math.abs(meet(l, b) - area(l)) < 1 && l[3] <= b[2]), `${STEPS[i].id}: light that no mirror throws`); assert.ok(mask.every(m => meet(l, m) < 1), `${STEPS[i].id}: light from the dark`); assert.ok(lit.some(f => Math.abs(meet(l, f) - area(l)) < 1 && l[2] >= f[3] - 1e-6)); }
  }
  /* and what the light has changed is what is there when the carving begins */
  const last = build(AT.rowsPrint, 1).boxes, next = build(AT.rowsCarve, 0).boxes, sum = list => list.reduce((n, b) => n + area(b), 0);
  assert.ok(Math.abs(sum(last.lit) - sum(next.lit)) < 1 && sum(last.lit) > 0 && !next.resist.length);
});

test('a step ends where the next begins, so time can be dragged either way', () => {
  const volume = b => (b[1] - b[0]) * (b[3] - b[2]) * (b[5] - b[4]);
  for (let i = 0; i < STEPS.length - 1; i++) { const [a, b] = [build(i, 1).boxes, build(i + 1, 0).boxes]; for (const m of solid.filter(m => m !== 'resist' && m !== 'lit')) { const [x, y] = [a, b].map(s => s[m].reduce((n, q) => n + volume(q), 0)); assert.ok(Math.abs(x - y) < 1500, `${STEPS[i].id} to ${STEPS[i + 1].id}: ${m} jumps by ${Math.round(x - y)}`); } }
  BEGINS.forEach((t, i) => assert.equal(stepAt(t + 1e-9).i, i));
});

test("what is made is the lab's own switch, cut through its middle", () => {
  const { parts } = layout(0), { boxes } = build(STEPS.length - 1, 1), inside = b => b && b[0] >= -HALF - 0.01 && b[1] <= HALF + 0.01 && b[4] >= BACK && b[5] - b[4] > 0.01;
  /* how much of each matter lies in the spot, in the lab and here */
  const much = list => list.reduce((n, b) => n + both(b, [-HALF, HALF], 0) * (b[3] - b[2]) * Math.max(0, Math.min(b[5], 0) - Math.max(b[4], BACK)), 0);
  for (const m of ['gate', 'sheet', 'oxide', 'doped', 'contact']) {
    const there = [...parts[m], ...(m === 'doped' || m === 'contact' ? layout(0).far[m] : [])].map(b => cutBox(b, 0)).filter(Boolean).filter(b => m !== 'contact' || inside([Math.max(b[0], -HALF), Math.min(b[1], HALF), b[2], b[3], Math.max(BACK, b[4]), b[5]]));
    /* the lab draws three rows of sheets round the middle; two and a half lie in the spot, the one behind only outside */
    const near = l => l.filter(b => b[4] >= -101), a = much(near(there)), c = much(near(boxes[m]));
    assert.ok(Math.abs(a - c) < Math.max(20, a * 0.02), `${m}: ${Math.round(c)} here, ${Math.round(a)} in the lab`);
  }
});

test('a chip is made from the hottest step to the coolest: no step is hotter than what is there can stand', () => {
  STEPS.forEach((s, i) => assert.ok((s.heat ?? 0) <= standsAt(i), s.id));
  assert.equal(standsAt(STEPS.findIndex(s => s.id === 'wire-cover')), DONE);
  assert.equal(standsAt(STEPS.length - 1), WIRE);
  assert.equal(STEPS.filter(s => s.kind === 'polish').length, LAYERS);
});

test('one law judges every order of floors; more than one way wins, and none is won before it is touched', () => {
  const says = (...o) => judgeOrder(o).why;
  assert.equal(says('switches', 'wires'), 'noMemory');
  assert.equal(says('switches', 'wires', 'pits'), 'ruined', 'memory made hot ruins the wires under it');
  assert.equal(says('switches', 'wires', 'switches'), 'ruined');
  assert.equal(says('film', 'switches', 'wires'), 'ruined', 'and a film that comes too early is ruined by the switches');
  for (const o of [['pits', 'switches', 'wires'], ['switches', 'wires', 'film'], ['switches', 'wires', 'film', 'cold', 'wires'], ['cold', 'film', 'wires']]) { assert.equal(judgeOrder(o).why, 'works', o.join(' ')); assert.ok(judge(pile, { order: codeOf(o) }).passes); assert.deepEqual(orderOf(codeOf(o)), o); }
  assert.ok(!runEngine(pile).passes);
  /* the law itself, over every order of up to four floors */
  const all = n => (n ? all(n - 1).flatMap(o => KINDS.map(k => [...o, k])) : [[]]);
  for (const o of [1, 2, 3, 4].flatMap(all)) { const r = judgeOrder(o); assert.equal(r.whole, o.every((k, i) => o.slice(i + 1).every(j => FLOORS[j].made <= FLOORS[k].stands)), o.join(' ')); assert.ok(W.pile[r.why] && (!r.made || r.made === 'today' || W.made[r.made])); }
  assert.ok(codeOf(Array(MOST).fill(KINDS.at(-1))) <= pile.inputs.order.range[1]);
});

test('every step, matter and floor has its words, no number is typed into them, and every fact has a source', () => {
  for (const s of STEPS) assert.ok((s.layer === undefined ? W.steps[s.id] : W.loops[s.kind])?.lead, s.id);
  for (const m of MATTER.filter(m => m !== 'light')) assert.ok(TOLD.spot[m]?.is, m);
  for (const k of KINDS) assert.ok(W.floors[k]?.tells, k);
  const app = ['../fab/app.js', '../fab/line.js', '../fab/tools.js', '../fab/adds.js', '../lab/made.js'].map(f => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n'), known = new Set([...app.matchAll(/(\w+)(?=: |,| \}|\})/g)].map(m => m[1]));
  const walk = (o, at = '') => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'object') { walk(v, `${at}${k}.`); continue; } assert.doesNotMatch(v.replace('2 nm test chip', '').replace("Intel 4's", '').replace('2022', ''), /\d/, `${at}${k} types a number`); for (const [, b] of v.matchAll(/\{(\w+)\}/g)) assert.ok(known.has(b), `${at}${k}: {${b}}`); if (/\.lead$/.test(at + k)) assert.ok(plain(v).split(/\s+/).length <= 18, `${at}${k} is long`); } };
  walk(W); walk(TOLD); walk(PAGE);
  for (const f of MAKING) { assert.ok(W.sources[f.id], f.id); assert.match(f.url, /^https:/); assert.ok(f.source && f.verified && f.kind); }
});

test('what is made can be looked at closely: a short story for every thing, and every way on leads somewhere', () => {
  const ways = { crystal, wafer, box, join, adds, mind }, TIE = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, tiesIn = t => [...t.matchAll(TIE)].map(([, w, id]) => (id ?? w).toLowerCase());
  const steps = [...STEPS.map(s => s.id + (s.layer === undefined ? '' : `-${s.layer + 1}`))], isStep = (room, h) => (room === 'spot' ? steps.includes(h) : ways[room].ids.includes(h));
  assert.deepEqual(Object.keys(MADE), Object.keys(TOLD));
  for (const [room, things] of Object.entries(MADE)) {
    assert.deepEqual(Object.keys(things).sort(), Object.keys(TOLD[room]).sort(), room);
    for (const [id, { by, of, from, ways: on }] of Object.entries(things)) {
      const at = `${room}.${id}`, story = TOLD[room][id], said = ['is', 'now', 'without', 'guess'].filter(k => story[k]).map(k => story[k]).join(' ');
      assert.ok(story.is && (story.name || W.line.kinds[id] || W.line.houses[id]), at);
      assert.ok(plain(said).split(/\s+/).length < 60, `${at} is long`);
      assert.ok(tiesIn(said).length || /^\{/.test(said), `${at} touches nothing`);
      for (const to of tiesIn(said)) assert.ok(to !== id && things[to], `${at} leads to ${to}`);
      if (by) assert.ok(isStep(room, by), `${at} comes in ${by}`);
      if (of) assert.ok(W.line.kinds[of], at);
      /* who says so; only what is our own sum or our own drawing has nobody */
      if (['wafer.rim', 'box.road', 'mind.number'].includes(at)) assert.ok(!from, at); else { const s = sourceOf(from); assert.ok(s && /^https:/.test(s.url) && s.source && s.verified, `${at}: who says so?`); }
      assert.ok(on.length, `${at} leads nowhere`);
      for (const to of on) {
        if (!to.startsWith('#')) { const [a, k] = to.split('.'); assert.ok(THINGS[a] && (!k || THINGS[a].split(' ').includes(k)), `${at}: ${to}`); continue; }
        const p = partsOf(to);
        if (p.room === 'line') assert.ok(!p.id || MADE.line[p.id], `${at}: ${to}`); else if (p.room !== 'order') assert.ok(isStep(p.room, p.step) && (!p.id || MADE[p.room][p.id]), `${at}: ${to}`);
      }
    }
  }
  for (const f of TOLD_BY) assert.ok(Object.values(MADE).some(o => Object.values(o).some(s => s.from === f.id)) || CHAPTERS.some(c => Object.values(c.parts).some(p => p.cite.includes(f.id))), `${f.id} is not used`);
  /* the lab and the factory lead to each other: a thing of the lab has one place where it is made, and both are there */
  const same = Object.values(MADE).flatMap(o => Object.values(o).flatMap(s => (s.lab ?? '').split(' ').filter(Boolean)));
  assert.equal(new Set(same).size, same.length);
  for (const k of same) { const [place, id] = k.split('.'), p = partsOf(madeAt(place, id)); assert.ok(Object.entries(THINGS).some(([a, l]) => a.startsWith(`${place}/`) && l.split(' ').includes(id)), k); assert.ok(isStep(p.room, p.step) && MADE[p.room][p.id], `${k}: ${madeAt(place, id)}`); }
  /* and every thing that a sentence under the picture names is there */
  for (const [room, own] of [['crystal', W.crystal.steps], ['wafer', W.wafer.steps], ['box', W.box.steps], ['join', W.join.steps], ['adds', { ...W.adds.steps, memory: W.adds.memory, old: W.adds.old, own: W.adds.own }], ['adds', W.adds.alone], ['mind', W.mind.steps], ['spot', { ...W.steps, ...W.loops }]]) for (const [k, s] of Object.entries(own)) for (const to of tiesIn(s.lead)) assert.ok(MADE[room][to], `${room}.${k} leads to ${to}`);
});

test('the factory asks the questions that are about making, each at a thing that is there', () => {
  const asked = Object.values(MADE).flatMap(o => Object.values(o).map(t => t.asks)).filter(Boolean);
  for (const q of asked) assert.ok(QUESTIONS.some(x => x.id === q), q);
  for (const q of ['build', 'perfect', 'whole', 'trust', 'compute']) assert.ok(asked.includes(q), `nothing here raises ${q}`);
  for (const q of new Set(asked)) for (const at of askedAt(q)) { const p = partsOf(at); assert.equal(MADE[p.room][p.id].asks, q, at); }
  assert.ok(asked.length < Object.values(MADE).flatMap(Object.keys).length / 4, 'most things ask nothing');
});

test('the page tells of every step, in short paragraphs, and what it names is in the picture beside it', () => {
  const room = { atom: 'crystal', switch: 'spot', gate: 'spot', blocks: 'spot', chip: 'wafer', package: 'join', machine: 'box', mind: 'mind', line: 'line' }, order = { crystal: crystal.ids, wafer: wafer.ids, join: join.ids, box: box.ids, adds: adds.ids, mind: mind.ids, spot: STEPS.map(s => s.id + (s.layer === undefined ? '' : `-${s.layer + 1}`)) }, seen = {};
  assert.deepEqual(CHAPTERS.map(c => c.id), [...STACK.map(l => l.id).reverse(), 'line'], 'from the ground up, and the factory last');
  assert.deepEqual(Object.keys(PAGE.chapters), CHAPTERS.map(c => c.id));
  for (const { id, parts } of CHAPTERS) {
    const said = PAGE.chapters[id];
    assert.deepEqual(Object.keys(said.parts), Object.keys(parts), id);
    assert.ok(said.open.length > 1 && /\?$/.test(said.turn), `${id} opens, and ends with something to try`);
    for (const [k, p] of Object.entries(parts)) {
      const { name, body } = said.parts[k], at = `${id}.${k}`;
      assert.ok(name && body.length, at);
      for (const b of body) { assert.ok(plain(b).split(/\s+/).length <= 75, `${at}: a paragraph is long`); assert.doesNotMatch(b, /—|!/, at); for (const [, w, to] of b.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) assert.ok(MADE[p.room ?? room[id]][(to ?? w).toLowerCase()], `${at} leads to ${to ?? w}`); }
      for (const c of p.cite) assert.ok(sourceOf(c), `${at}: ${c}`);
      if (p.thing) assert.ok(MADE.line[p.thing], at);
      if (p.opens) assert.ok(TOOLS[p.opens] && p.thing === p.opens && TOLD.line[p.opens].is, `${at}: the sentence beside the machine opens it here too`);
      if (p.picks) {
        const told = said.parts[k].picks;
        assert.deepEqual(Object.keys(told), Object.keys(p.picks), at);
        for (const [n, things] of Object.entries(p.picks)) {
          assert.ok(things.length && things.every(t => MADE.line[t]), `${at}.${n}: what stands forward is in the factory`);
          assert.ok(plain(told[n].line).split(/\s+/).length <= 40, `${at}.${n} is short`);
          for (const [, w, to] of told[n].line.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) assert.ok(things.includes((to ?? w).toLowerCase()), `${at}.${n}: ${to ?? w} stands forward too`);
        }
      }
      if (!p.steps) continue;
      const all = order[p.room ?? room[id]], [a, b] = p.steps.map(s => all.indexOf(s));
      assert.ok(a >= 0 && b >= a, at);
      for (let i = a; i <= b; i++) (seen[p.room ?? room[id]] ??= []).push(all[i]);
    }
    for (const b of [...said.open, said.turn]) assert.doesNotMatch(b, /\[\[/, `${id}: the whole stack stands beside its beginning`);
  }
  for (const [r, all] of Object.entries(order)) assert.deepEqual(seen[r], all, `every step of ${r}, each once and in order`);
});

test('a rectangle with holes keeps its size', () => {
  const area = r => (r[1] - r[0]) * (r[3] - r[2]), out = less([0, 100, 0, 50], [[10, 20, 10, 20], [90, 130, -5, 60]]);
  assert.equal(out.reduce((n, r) => n + area(r), 0), 5000 - 100 - 500);
});

test('every layer of the lab is made too: words for each, and a way between the two that stays at the same layer', () => {
  for (const { id } of STACK) assert.ok(W.layers[id]?.lead && W.layers[id].much && W.layers[id].of, id);
  assert.deepEqual(Object.keys(W.doors).sort(), STACK.map(l => l.id).sort(), 'every layer can be watched while it is made');
  for (const p of ['../kit/app.js', '../fab/app.js']) assert.match(readFileSync(new URL(p, import.meta.url), 'utf8'), /createWays\(/);
  for (const [w, way] of [['crystal', crystal], ['wafer', wafer], ['join', join], ['box', box], ['mind', mind]]) { assert.deepEqual(Object.keys(W[w].steps), way.ids); way.begins.forEach((t, i) => assert.equal(way.at(t + 1e-9).i, i)); assert.ok(Math.abs(way.at(1).p - 1) < 1e-9); }
});

test('the chips on a wafer are whole, apart from each other, and as large as the lab says', () => {
  const side = DIE.side / 1e6;
  for (const d of DICE) assert.ok(Math.hypot(Math.abs(d.x) + side / 2, Math.abs(d.z) + side / 2) <= 150);
  DICE.forEach((a, i) => DICE.slice(i + 1).forEach(b => assert.ok(Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z)) > side)));
  assert.ok(DICE.length > 55 && DICE.length < 70 && BAD.filter(Boolean).length < DICE.length / 4);
});

test('the small mind really learns: it gets better, never better than one word back allows, and speaks only what it read', () => {
  assert.equal(W.mind.words.length, WORDS);
  assert.ok(rightAt(0) < 0.25 && rightAt(LAST) > 0.65 && rightAt(LAST) <= BEST);
  for (let s = 0; s + 100 <= LAST; s += 100) assert.ok(rightAt(s + 100) > rightAt(s), `after ${s} words`);
  const read = new Set(TEXT.map((w, i) => `${w} ${TEXT[(i + 1) % TEXT.length]}`));
  for (let start = 0; start < WORDS; start++) { const said = saysFrom(LAST, start); said.slice(1).forEach((w, i) => assert.ok(read.has(`${said[i]} ${w}`), `from ${W.mind.words[start]}`)); }
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4]]) assert.equal(readAt(a, 1), readAt(b, 0), 'no word is read twice or left out where two steps meet');
});

test('a lap of the factory: near what is published, one kind sets the pace, and more than one way to learn in time', () => {
  const line = more => lapOf({ ...TODAY, ...more }).parts.line.days, near = (a, b, by) => assert.ok(Math.abs(a / b - 1) < by, `${a}, published ${b}`), put = (...swaps) => { const floor = [...TODAY.floor]; for (const [i, k] of swaps) floor[i] = k; return floor; };
  near(line(), making('one-at-a-time', 'usual'), 0.1);
  /* what is promised for one wafer at a time lies between a calm line and one as busy as it can be */
  assert.ok(line({ together: 1, start: 0.3 }) < making('one-at-a-time', 'promised') && line({ together: 1, start: 0.38 }) > making('one-at-a-time', 'promised'));
  /* the parts are the whole, and every wafer is worked on for as long, however long it waits */
  for (const s of [TODAY, { start: 0.6, together: 4, masks: 0, pack: 0.5, floor: put([4, 'print']) }]) { const l = lapOf(s); near(l.work + l.box + l.queue + l.road, l.days, 1e-9); near(l.work, lapOf(TODAY).work, 1e-9); }
  for (let u = 0.35; u < 1.05; u += 0.05) assert.ok(line({ start: u }) > line({ start: u - 0.05 }));
  /* the busiest kind has the longest wait, and no more comes out than it can take */
  const today = lapOf(TODAY), full = lapOf({ ...TODAY, start: 1.2 });
  assert.equal(today.worst, 'print'); assert.equal(NAMES.reduce((a, k) => (today.waits[k] > today.waits[a] ? k : a)), 'print');
  assert.ok(full.held && full.wafers < 1.1 && full.busy.print <= 0.98 + 1e-9);
  /* one machine that prints for one that covers: the wait before printing falls, the wait before covering grows */
  const swapped = lapOf({ ...TODAY, floor: put([4, 'print']) });
  assert.ok(swapped.waits.print < today.waits.print && swapped.waits.cover > today.waits.cover && swapped.days < today.days);
  assert.deepEqual(lapOf({ ...TODAY, floor: TODAY.floor.map(k => (k === 'fill' ? 'print' : k)) }).missing, ['fill']);
  assert.deepEqual(floorOf(floorCode(put([4, 'print'], [19, 'fill']))), put([4, 'print'], [19, 'fill']));
  assert.ok(Math.abs(goodAfter(yearsToGood(100) * 365 / 100) - 0.8) < 1e-9);
  /* no single change is enough; and these all win */
  const says = more => { const s = { ...TODAY, ...more }; return runEngine(lap, { ...s, floor: floorCode(s.floor) }).why; };
  for (const o of [{}, { masks: 0, pack: 0 }, { together: 1 }, { together: 8 }, { start: 0.6 }, { floor: put([4, 'print']) }]) assert.notEqual(says(o), 'works', JSON.stringify(o));
  for (const o of [{ start: 0.7, masks: 0, pack: 0 }, { start: 0.55, together: 8, pack: 0 }, { start: 0.55, together: 8, masks: 0 }, { start: 0.8, together: 12, masks: 0, pack: 0, floor: put([4, 'print']) }]) assert.equal(says(o), 'works', JSON.stringify(o));
});

test('one wafer meets its lap in order: all of the days are in it, each wait as long as it is said to be, and it goes on without a gap', () => {
  const rows = [...NAMES, ...NAMES, ...NAMES, ...NAMES];
  for (const s of [TODAY, { ...TODAY, floor: rows, together: 4, masks: 0 }, { ...TODAY, together: 1, start: 1.2, pack: 0 }]) {
    const l = lapOf(s), days = (does, kind) => l.course.filter(q => q.does === does && (!kind || q.kind === kind)).reduce((a, q) => a + q.days, 0);
    for (const k of ['work', 'box', 'queue', 'road']) assert.ok(Math.abs(days(k) - l[k]) < 1e-6, k);
    for (const k of NAMES) assert.ok(Math.abs(days('queue', k) - l.waits[k]) < 1e-9);
    /* a hand that goes through time goes through all of it, once, and the next lap is as this one */
    let was = -1; for (let d = 0; d < l.days; d += 0.05) { const q = whereAt(l, d); assert.ok(q.i === was || q.i === was + 1, `${d}: from ${was} to ${q.i}`); was = q.i; assert.ok(q.into >= 0 && q.into <= q.days); }
    assert.equal(was, l.course.length - 1); assert.equal(whereAt(l, l.days * 2 + 20).i, whereAt(l, 20).i);
  }
  /* when the lap changes the wafer stays where it is, in the same lap, and as far through */
  const was = lapOf(TODAY), now = lapOf({ ...TODAY, start: 0.6, masks: 0 });
  for (const d of [30, 54, 75.2, 150, was.days * 2 + 60]) { const a = whereAt(was, d), b = whereAt(now, sameIn(was, now, d)); assert.deepEqual([a.at, a.kind, a.does], [b.at, b.kind, b.does]); assert.ok(Math.abs(a.into / a.days - b.into / b.days) < 1e-6); assert.equal(Math.floor(d / was.days), Math.floor(sameIn(was, now, d) / now.days)); }
  /* each part of the way has its words */
  for (const q of lapOf(TODAY).course) assert.ok(W.line.follow[q.at][q.does], `${q.at} ${q.does}`);
});

test('less light: a quicker printer, a shorter wait before it, rougher edges; and with too little no chip works', () => {
  const at = (light, more = {}) => lapOf({ ...TODAY, ...more, light }), says = (light, more = {}) => runEngine(lap, { ...TODAY, ...more, light, floor: floorCode(TODAY.floor) }).why, { LIGHT, speedAt, straysAt, breaksAt } = printer;
  assert.equal(TODAY.light, LIGHT.usual); assert.deepEqual(at(LIGHT.usual).waits, lapOf({ ...TODAY, light: undefined }).waits, 'today stays today');
  for (let q = LIGHT.least + 1; q <= LIGHT.most; q++) assert.ok(at(q).waits.print > at(q - 1).waits.print - 1e-9 && at(q).wafers < at(q - 1).wafers + 1e-9, `${q}`);
  /* the printers are as much less busy as they are quicker; nobody else notices */
  assert.ok(Math.abs(at(20).busy.print / at(30).busy.print - speedAt(30).hour / speedAt(20).hour) < 1e-9);
  for (const k of NAMES.filter(k => k !== 'print')) assert.ok(Math.abs(at(20).waits[k] - at(30).waits[k]) < 1e-9);
  assert.ok(at(20).waits.print < at(30).waits.print / 3 && straysAt(20) > straysAt(30) && at(45).held, 'much is won at first, and with more light the line is stopped up');
  assert.ok(at(30).days - at(20).days > 4 * (at(20).days - at(10).days), 'and after that almost nothing');
  /* light alone is not enough, and too little is too little */
  for (const q of [10, 20, 30]) { assert.equal(breaksAt(q), 0); assert.equal(says(q), 'slow'); }
  assert.ok(breaksAt(LIGHT.least) > 0); assert.equal(says(LIGHT.least, { start: 0.7, masks: 0, pack: 0 }), 'ragged');
});

test('the same machines, standing another way, are another factory: joined ones need no box, and stop together', () => {
  const rows = [...NAMES, ...NAMES, ...NAMES, ...NAMES], more = (o = {}) => lapOf({ ...TODAY, floor: rows, ...o });
  assert.equal(linksOf(TODAY.floor).length, 0, 'today no wafer goes straight on');
  assert.deepEqual(linksOf(rows).slice(0, 4), [[0, 1], [1, 2], [2, 3], [3, 4]]);
  for (const floor of [rows, [...rows].reverse()]) { const l = linksOf(floor); assert.equal(l.length, 16); assert.equal(new Set(l.map(q => q[0])).size, 16); assert.equal(new Set(l.map(q => q[1])).size, 16); }
  /* less waiting for the box and less road; and the price: such a line can take less */
  assert.ok(more().box < lapOf(TODAY).box / 2 && more().road < lapOf(TODAY).road && more({ start: 1.2 }).wafers < lapOf({ ...TODAY, start: 1.2 }).wafers);
  const says = o => runEngine(lap, { ...TODAY, ...o, floor: floorCode(o.floor ?? TODAY.floor) }).why;
  assert.equal(says({ floor: rows }), 'slow'); assert.equal(says({ masks: 0, pack: 0, start: 0.9 }), 'slow'); assert.equal(says({ floor: rows, masks: 0, pack: 0, start: 0.9 }), 'works');
});

test('memory made on the chip is near, and dear: a faster machine, a longer line, and more that can fail', () => {
  const rows = [...NAMES, ...NAMES, ...NAMES, ...NAMES], says = o => runEngine(lap, { ...TODAY, ...o, floor: floorCode(o.floor ?? TODAY.floor) });
  assert.ok(Math.abs(fasterBy(0) - 1) < 1e-9 && fasterBy(FILMS) < 30 / 3 && holdsOf(FILMS) === holdsOf(FILMS + 5), 'the sums and the rest stay, however near the memory is');
  for (let n = 1; n <= FILMS; n++) { assert.ok(fasterBy(n) > fasterBy(n - 1)); assert.ok(layersOf(n) > layersOf(n - 1) && goodAfter(5, n) < goodAfter(5, n - 1)); }
  assert.ok(lapOf({ ...TODAY, films: 5 }).days > lapOf(TODAY).days && lapOf({ ...TODAY, films: 5 }).parts.pack.days < lapOf(TODAY).parts.pack.days);
  assert.ok(Math.abs(goodAfter(yearsToGood(100, 10) * 365 / 100, 10) - 0.8) < 1e-9);
  /* a little is easy, much can be won with few wafers, all of it by nobody yet */
  const best = { floor: rows, masks: 0, pack: 0 };
  assert.equal(says({ ...best, films: 5, start: 0.7 }).why, 'works'); assert.equal(says({ ...best, films: 26, start: 0.26, together: 4 }).why, 'works'); assert.equal(says({ films: 5 }).why, 'slow');
  for (const start of [0.2, 0.3, 0.5]) for (const together of [1, 4, 8, 25]) assert.notEqual(says({ ...best, films: FILMS, start, together }).why, 'works');
});

test('every step of the making has its machine in the factory, whatever the visitor has made of the floor', () => {
  const kinds = STEPS.map(doerOf);
  STEPS.forEach((s, i) => (i === 0 || i === STEPS.length - 1 ? assert.equal(kinds[i], null) : assert.ok(NAMES.includes(kinds[i]), s.id)));
  for (const k of NAMES) assert.ok(kinds.includes(k), `${k} is never used`);
  for (const h of ['crystal', 'pack', 'hall', 'taught']) assert.ok(W.beside.houses[h]);
});

test('memory that adds is another machine when it is made another way, and no way wins always', () => {
  const says = (where, answers, more = {}) => runEngine(made, { where, answers, ...more }).why, line = { line: 40, houses: 20 };
  /* one answer: in the memory; many: only on a chip of their own, from the finest line; today's machine is beaten by neither for nothing */
  assert.equal(says(0, 1), 'works'); assert.equal(says(0, START.answers), 'slow'); assert.equal(says(2, START.answers), 'works'); assert.equal(says(1, 16), 'works'); assert.equal(says(1, START.answers), 'slow');
  const words = (where, answers, ways = WAYS_MOST) => runEngine(made, { where, answers, ways }).values.words;
  assert.ok(words(0, 1) > words(2, 1) && words(2, 1) > words(1, 1), 'for one answer the memory itself is best');
  assert.ok(words(1, 1, WAYS_MOST) > words(1, 1, WAYS_MOST / 2) && words(1, 16, WAYS_MOST) < words(1, 16, WAYS_MOST / 2), 'more ways read faster, and take the room of adders');
  assert.ok(words(1, 16, FEWEST) < words(1, 16, WAYS_MOST / 2), 'and too few are too few');
  /* the finest pieces cost wafers: worth it while the line is still learning, less so once it is good */
  assert.equal(says(2, START.answers, line), 'dear');
  const m = o => madeAs({ ...START, where: 2, line: 119, houses: 57, ...o });
  /* piled higher it writes faster and takes more chips beneath; an old line's chips take nothing of the finest wafers */
  assert.ok(m({ high: 8 }).words > m({}).words && m({ high: 8 }).machines < m({}).machines && m({ high: 8, where: 1 }).machines === m({ where: 1 }).machines);
  assert.ok(m({ tried: 1 }).good > m({ tried: 0 }).good && m({ tried: 1 }).machines > m({ tried: 0 }).machines && m({ line: 40 }).days < m({}).days);
  /* and it is the machine that the lab knows by the same law */
  assert.equal(m({ answers: 8 }).words, waitAt(8, 2).words);
  for (const [way, own] of [[adds, W.adds.steps], [ALONE, W.adds.alone]]) for (const s of way.ids.filter(s => s !== 'works')) assert.ok(own[s].lead, s);
});

test('the machine that prints: what moves and what is said comes from a few sourced numbers', () => {
  const { speedAt, EACH, REST, PLACES, BOUNCES, ARRIVES, DROPS, LIGHT, GIVEN, grains, TAKEN, straysAt, spotAt, SPOT } = printer;
  /* the two speeds its maker gives come out again, and both a wait and a price of light are left between them */
  assert.ok(Math.abs(speedAt(making('print-speed', 'little')).hour - making('print-speed', 'fast')) < 1e-6 && Math.abs(speedAt(making('print-speed', 'much')).hour - making('print-speed', 'slow')) < 1e-6);
  assert.ok(EACH > 0 && REST > 0 && GIVEN[0] > LIGHT.least && GIVEN[1] < LIGHT.most);
  for (const q of [LIGHT.least, 20, LIGHT.most]) { const v = speedAt(q); assert.ok(v.lit < v.place && Math.abs(v.place * PLACES - v.wafer) < 1e-9 && Math.abs(v.drops - v.lit * DROPS) < 1e-9); }
  assert.ok(ARRIVES > 0.01 && ARRIVES < 0.03, 'about two in a hundred arrive');
  assert.ok(Math.abs(grains(15) - 10.2) < 0.1, 'the grains that a study at Berkeley counts at 15 mJ (EECS-2017-125)');
  /* fewer grains, rougher edges: half the light, the square root of two times as far, as chance has it */
  const s = [7.5, 15, 30, 60].map(straysAt); s.slice(1).forEach((v, i) => assert.ok(Math.abs(s[i] / v - Math.SQRT2) < 0.16, `${s}`));
  assert.deepEqual(spotAt(20), spotAt(20), 'the same spot every time');
  const stays = spotAt(30).filter(v => v >= 1).length / (SPOT.wide * SPOT.high); assert.ok(stays > 0.45 && stays < 0.55, 'half of it lines, half of it gaps');
  assert.ok(TAKEN > 0.1 && TAKEN < 0.3);
});

test('inside it: as many mirrors as the light is thrown by, every place on the wafer once, and nothing in the way of the light', () => {
  const { WAY, MASK, GRID } = drawn;
  assert.equal(WAY.length - 2, printer.BOUNCES); assert.equal(WAY.filter(p => p[3]).length, printer.BOUNCES - 1, 'all of them mirrors but the mask'); assert.equal(MASK, printer.MIRRORS[0] + 1);
  assert.equal(new Set(GRID.map(g => g.slice(0, 2).map(v => v.toFixed(3)).join())).size, printer.PLACES);
  /* no beam passes through a mirror it is not meant for */
  for (let n = 0; n < WAY.length - 1; n++) for (let m = 1; m < WAY.length - 1; m++) {
    if (m === n || m === n + 1 || !WAY[m][3]) continue;
    const [a, b, c] = [WAY[n], WAY[n + 1], WAY[m]], d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((c[0] - a[0]) * d[0] + (c[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))), far = Math.hypot(a[0] + d[0] * t - c[0], a[1] + d[1] * t - c[1]);
    assert.ok(far > 0.45, `the light from ${n} to ${n + 1} passes mirror ${m} at ${far.toFixed(2)}`);
  }
});

test('the machine that carves: more volts, straighter and quicker; too few, and the walls are hollowed out', () => {
  const { leanAt, rateAt, digAt, filmLasts, VOLTS, CUT, startsAs, GLASSY, FILMED } = carver, near = (a, b, by) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);
  near(leanAt(100), 4, 0.1); near(rateAt(making('glass-a-minute', 'volts')), making('glass-a-minute', 'rate'), 1e-6); near(filmLasts(making('glass-a-minute', 'volts')), making('film-lasts', 'times'), 1e-6);
  const way = [VOLTS.least, 20, 50, 100, 250, VOLTS.usual, 1000, VOLTS.most].map(digAt);
  way.slice(1).forEach((d, i) => { assert.ok(d.seconds < way[i].seconds, 'quicker with every volt more'); assert.ok(d.film <= way[i].film, 'and the film wears more'); });
  assert.ok(way.every(d => d.done && d.shots.length === d.when.length && d.when.every((t, i) => !i || t >= d.when[i - 1]) && d.film > 0));
  assert.ok(way[0].widest > 1.4 * CUT.open && Math.abs(way[5].widest - CUT.open) < 1, 'a weak pull hollows the walls, a usual one leaves them');
  /* what is taken is gone for good; the wire below stays */
  const d = way[0]; d.shots.slice(1).forEach((s, i) => assert.ok(s.every((v, k) => v <= d.shots[i][k])));
  const kinds = new Set(), wire = CUT.sky + CUT.film + CUT.deep; for (let y = 0; y < CUT.high; y++) for (let x = 0; x < CUT.wide; x++) { kinds.add(startsAs(x, y)); if (y >= wire) assert.equal(d.shots.at(-1)[y * CUT.wide + x], 1); }
  assert.ok(kinds.has(GLASSY) && kinds.has(FILMED)); assert.equal(CUT.pitch, printer.SPOT.pitch, 'the lines are those that Print has left');
});

test('the machine that covers: a turn stops by itself, as much everywhere; wait too short, and dust falls', () => {
  const { WAIT, TURNS, SEAT, CUT, FILMED, GLASS, coverAt, leftAfter, turnOf, startsAs } = coverer, near = (a, b, by) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`), good = coverAt(WAIT.usual);
  /* what a turn lays down is not put in: it comes out near the measured one, for each molecule covers the places beside it */
  near(good.top / TURNS, making('turn-of-gas', 'lays'), 0.02); near(good.lays * SEAT, making('turn-of-gas', 'lays'), 0.02); assert.ok(good.none > 0.99 && good.lays < 0.5, 'those that come last find no place');
  for (const t of [good.wall, good.low]) near(t, good.top, 0.15 * good.top);
  assert.ok(good.grains.length === 0 && good.seconds === TURNS * turnOf(WAIT.usual) && WAIT.usual / turnOf(WAIT.usual) > 0.49, 'nearly all of it is waiting');
  /* less waiting leaves more of one gas to the other, and more waiting gains nothing */
  const way = [2, 1.5, 1, 0.5].map(coverAt); way.forEach((r, i) => assert.ok(r.dust > (way[i - 1] ?? good).dust && r.grains.length > 0));
  assert.deepEqual(coverAt(WAIT.most).cells, good.cells); assert.ok(leftAfter(0.1) > 0.7 && leftAfter(WAIT.usual) < 0.001);
  assert.ok(way.at(-1).top > 1.5 * way.at(-1).wall, 'dust falls on the rim, gas gets to the wall');
  for (const r of [good, way.at(-1), coverAt(WAIT.least)]) {
    const seen = new Set(); r.at.forEach((t, n) => { const [x, y, z] = r.cells.slice(n * 4, n * 4 + 3); assert.ok(!n || t >= r.at[n - 1]); assert.ok(x >= 0 && x < CUT.wide && y >= 0 && y < CUT.high && z >= 0 && z < CUT.deep && startsAs(x, y) !== GLASS); seen.add(`${x},${y},${z}`); });
    assert.equal(seen.size, r.at.length, 'two are never in one place');
  }
  /* in one turn no molecule touches another */
  const turn = []; good.at.forEach((t, n) => { if (Math.floor(t) === 7 && good.cells[n * 4 + 3] === FILMED) turn.push(good.cells.slice(n * 4, n * 4 + 3)); });
  turn.forEach((a, i) => turn.slice(i + 1).forEach(b => assert.ok(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 1)));
});

test('whoever reads meets every machine that is cut open, by the sentence that stands beside it', () => {
  assert.deepEqual(Object.values(CHAPTERS.at(-1).parts).map(p => p.opens).filter(Boolean), Object.keys(TOOLS));
});

test('every machine that is cut open has its hand, its numbers and its words', () => {
  for (const [k, t] of Object.entries(TOOLS)) { assert.ok(t.on.includes(k)); for (const id of t.on) assert.ok(id === k || MADE.line[id].of === k, id); }
  for (const [id, { of }] of Object.entries(MADE.line)) if (TOOLS[of]) assert.ok(TOLD.line[id].short, `${id} has a name on the picture`);
});
