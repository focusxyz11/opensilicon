/* What a machine is, in one file (machines/index.js): every file is whole, its layers build on each other, its law lives from what they promise, and a machine
   may do without a layer. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { MACHINES, IS, UNITS, belowOf, check, promises } from '../machines/index.js';
import { LAYERS } from '../lab/atlas.js';
import { ENGLISH } from '../words/index.js';
import { runEngine } from '../engines/contract.js';
import wait from '../engines/wait.js';
import { BANKS, reads, adds, MOST, FEWEST } from '../engines/data/beneath.js';

const IDS = LAYERS.map(p => p.id), beneath = MACHINES.find(m => m.id === 'beneath'), near = (a, b, what) => assert.ok(Math.abs(a / b - 1) < 1e-9, `${what}: ${a}, expected ${b}`);

test('every machine has one file, and nothing is missing in it', () => {
  assert.deepEqual(readdirSync(new URL('../machines/', import.meta.url)).filter(f => f !== 'index.js').sort(), MACHINES.map(m => `${m.id}.js`).sort());
  for (const m of MACHINES) { assert.deepEqual(check(m, IDS), [], m.id); assert.ok(Object.keys(m.hand).every(k => k in wait.inputs), `${m.id}: a hand can change it`); }
  for (const m of MACHINES.slice(1)) for (const a of [m.whole, ...Object.values(m.layers)]) for (const s of a.from ?? []) assert.ok(ENGLISH.lab.sources[s], `${m.id}: who is ${s}?`);
});

test('a layer lives from what the next one promises, and the law from what comes out on top', () => {
  for (const hand of [{}, { ways: FEWEST, own: 0 }, { high: 8, ways: 512 }]) {
    const p = promises(beneath, hand), { ways = MOST, own = 1, high = 4 } = hand;
    near(p.chip.reads, 16 * p.blocks.reads, 'sixteen banks to a piece'); near(p.package.reads, reads(ways) * high / 4, 'all pieces together read'); near(p.package.adds, adds(ways, own) * high / 4, 'and add'); assert.deepEqual(p.mind, p.package, 'the layers above pass it on');
  }
  assert.ok(promises(beneath, { high: 8 }).package.warms > promises(beneath, { high: 4 }).package.warms, 'a higher pile is a warmer one');
  /* a bank that promises twice as much makes the whole machine quicker, and nothing else had to be told */
  const input = { ...Object.fromEntries(Object.entries(wait.inputs).map(([k, i]) => [k, i.default])), answers: 1 }, time = m => Object.values(m.law(input, promises(m, input).mind).part).reduce((a, b) => a + b, 0), b = beneath.layers.blocks;
  const better = { ...beneath, layers: { ...beneath.layers, blocks: { ...b, gives: (...x) => { const p = b.gives(...x); return { ...p, reads: 2 * p.reads }; } } } };
  near(time(beneath) * 1000, runEngine(wait, { machine: MACHINES.indexOf(beneath) }).values.ms, 'the law reads the file'); assert.ok(time(better) < 0.8 * time(beneath));
  assert.ok(BANKS > 0 && Object.keys(promises(beneath).mind).every(k => UNITS[k]));
});

test('a machine may do without a layer: another one does its work, and the ones around it join; and what a file lacks is said in words', () => {
  const paper = { ...beneath, layers: { ...beneath.layers, gate: { is: 'gone', goes: 'switch' } } };
  assert.deepEqual(check(paper, IDS), []); assert.equal(belowOf(beneath, 'blocks'), 'gate'); assert.equal(belowOf(paper, 'blocks'), 'switch'); assert.equal(belowOf(paper, 'atom'), null);
  assert.ok(!('gate' in promises(paper))); assert.deepEqual(promises(paper).mind, promises(beneath).mind);
  const bad = l => check({ ...beneath, layers: { ...beneath.layers, ...l } }, IDS).join(' ');
  assert.match(bad({ gate: { is: 'gone' } }), /which layer does its work/); assert.match(bad({ gate: { is: 'gone', goes: 'gate' } }), /which layer/); assert.match(bad({ gate: { is: 'other', from: ['word'], leads: ['gate/real'] } }), /gate: is it same, new, gone\?/); assert.match(bad({ gate: { ...beneath.layers.gate, known: undefined } }), /how far is it known/);
  assert.match(bad({ blocks: { ...beneath.layers.blocks, gives: () => ({ hope: 1 }) } }), /needs a unit/); assert.match(check({ ...beneath, layers: { mind: beneath.layers.mind } }, IDS).join(' '), /all of mind/); assert.equal(IS.length, 3);
});
