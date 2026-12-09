/* The rule as code (README.md): one level, one visual system; one row, one place on the island; a question is a
   light across cells; nothing outside the grid. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { LEVELS, LEVEL_IDS, SYSTEMS, SYSTEM_IDS } from '../kernel/levels.js';
import { PLACES, PLACE_IDS, PLACE_KINDS } from '../kernel/places.js';
import { CELLS, CELL_STATES } from '../kernel/cells.js';
import { QUESTIONS, QUESTION_IDS } from '../kernel/questions.js';
import { cell, cells, systemOf } from '../kernel/grid.js';

const root = new URL('..', import.meta.url).pathname;
const unique = xs => new Set(xs).size === xs.length;

test('five levels, each with one judge and one visual system', () => {
  assert.equal(LEVELS.length, 5);
  assert.ok(unique(LEVEL_IDS));
  for (const l of LEVELS) {
    assert.ok(l.judge.endsWith('?'), `${l.id}: a judge is a question`);
    assert.ok(SYSTEMS[l.system], `${l.id}: unknown system ${l.system}`);
  }
});

test('one level, one visual system: no system draws two levels', () => {
  assert.ok(unique(LEVELS.map(l => l.system)));
  assert.deepEqual([...SYSTEM_IDS].sort(), LEVELS.map(l => l.system).sort());
  for (const [id, s] of Object.entries(SYSTEMS)) assert.equal(systemOf(s.level), id);
});

test('places are unique and of a known kind; exactly one bar', () => {
  assert.ok(unique(PLACE_IDS));
  for (const p of PLACES) assert.ok(PLACE_KINDS.includes(p.kind), `${p.id}: unknown kind ${p.kind}`);
  assert.equal(PLACES.filter(p => p.bar).length, 1);
});

test('every place × level is exactly one cell, and nothing else is', () => {
  assert.deepEqual(Object.keys(CELLS).sort(), [...PLACE_IDS].sort());
  for (const p of PLACE_IDS) assert.deepEqual(Object.keys(CELLS[p]).sort(), [...LEVEL_IDS].sort(), p);
  assert.equal(cells().length, PLACE_IDS.length * LEVEL_IDS.length);
});

test('a cell never names its own visual system; its level does', () => {
  for (const p of PLACE_IDS) for (const l of LEVEL_IDS) {
    const c = CELLS[p][l];
    assert.ok(CELL_STATES.includes(c.state), `${p}/${l}: unknown state ${c.state}`);
    for (const k of Object.keys(c)) assert.ok(['state', 'from', 'note'].includes(k), `${p}/${l}: no field "${k}" in a cell`);
    assert.equal(cell(p, l).system, systemOf(l));
  }
});

test('a filled cell says where it comes from; frontier only at Exact, and only for a machine', () => {
  for (const p of PLACES) for (const l of LEVEL_IDS) {
    const c = CELLS[p.id][l];
    if (c.state === 'filled') assert.ok(Array.isArray(c.from) && c.from.length, `${p.id}/${l}: filled needs from`);
    if (c.state === 'frontier') {
      assert.equal(l, 'exact', `${p.id}/${l}: frontier is the missing real tool`);
      assert.equal(p.kind, 'machine', `${p.id}: frontier belongs to a new machine`);
    }
  }
});

test('the bar machine reaches every level', () => {
  const bar = PLACES.find(p => p.bar);
  for (const l of LEVEL_IDS) assert.equal(CELLS[bar.id][l].state, 'filled', `${bar.id}/${l}`);
});

test('seventeen questions; each light falls on a real cell', () => {
  assert.equal(QUESTIONS.length, 17);
  assert.ok(unique(QUESTION_IDS));
  for (const q of QUESTIONS) {
    assert.ok(q.text.endsWith('?'), `${q.id}: a question ends with ?`);
    assert.ok(Array.isArray(q.lights));
    for (const [p, l] of q.lights) assert.ok(cell(p, l), `${q.id}: light on ${p}/${l} is not a cell`);
  }
});

/* nothing outside the grid, in the folders too */
const ALLOWED_DIRS = ['kernel', 'stage', 'columns', 'places', 'island', 'sandbox', 'tests', 'docs', 'assets', '.github', '.git', 'node_modules'];
const dirs = d => existsSync(d) ? readdirSync(d).filter(n => statSync(join(d, n)).isDirectory()) : [];

test('top-level folders are only the README\'s', () => {
  for (const d of dirs(root)) assert.ok(ALLOWED_DIRS.includes(d), `folder "${d}" is outside the structure (README.md); put it in sandbox/`);
});

test('columns/ holds one folder per visual system, nothing else', () => {
  for (const d of dirs(join(root, 'columns'))) assert.ok(SYSTEM_IDS.includes(d), `columns/${d} is not a visual system (${SYSTEM_IDS.join(', ')})`);
});

test('places/ holds one folder per place, nothing else', () => {
  for (const d of dirs(join(root, 'places'))) assert.ok(PLACE_IDS.includes(d), `places/${d} is not a place (${PLACE_IDS.join(', ')})`);
});
