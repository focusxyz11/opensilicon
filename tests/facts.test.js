/* Every figure keeps its source (CONTRIBUTING.md, "Truth"): each fact is whole, and a place draws from facts by id. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FACTS, KINDS, fact, figure } from '../engines/data/facts.js';

const DAY = /^\d{4}-\d{2}-\d{2}$/;

test('every fact is whole: a label, a value, a kind, a source, a link and the day it was checked', () => {
  const ids = new Set();
  for (const f of FACTS) {
    assert.ok(!ids.has(f.id), `the id "${f.id}" is used twice`);
    ids.add(f.id);
    for (const k of ['label', 'value', 'source', 'detail', 'topic']) assert.ok(typeof f[k] === 'string' && f[k].trim(), `${f.id}: ${k}`);
    assert.ok(KINDS[f.kind], `${f.id}: kind "${f.kind}" is not one of ${Object.keys(KINDS)}`);
    assert.match(f.url, /^https?:\/\//, `${f.id}: a link to its source`);
    assert.match(f.verified, DAY, `${f.id}: the day it was checked`);
    assert.ok(!Number.isNaN(Date.parse(f.verified)), `${f.id}: ${f.verified} is a day`);
  }
  assert.ok(FACTS.length >= 360);
});

test('a figure is a number with its unit, and says when it is only an estimate', () => {
  for (const f of FACTS.filter(f => f.figures)) {
    for (const [name, g] of Object.entries(f.figures)) {
      assert.ok(Number.isFinite(g.value), `${f.id}.${name}: a number`);
      assert.ok(typeof g.unit === 'string' && g.unit, `${f.id}.${name}: its unit`);
      if (g.kind) assert.ok(KINDS[g.kind], `${f.id}.${name}: kind "${g.kind}"`);
      if (g.kind === 'estimate') assert.ok(g.note, `${f.id}.${name}: an estimate says whose`);
    }
  }
  assert.equal(figure('ibm-2nm-nanosheet', 'gatePitch').value, 44);
  assert.equal(figure('ibm-2nm-nanosheet', 'sheetGap').kind, 'estimate');
  assert.throws(() => fact('nothing'));
  assert.throws(() => figure('ibm-2nm-nanosheet', 'nothing'));
});
