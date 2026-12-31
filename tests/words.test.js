/* The numbers a reader can pull, the cost of fetching one, and the sums behind pointing at the world. What the words
   themselves must keep to is in tests/system.test.js. */

import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pulled, count, groupsAt, PULL, valuesAt } from '../lab/numbers.js';
import { ENGLISH, byFinger, everyString, opening, part, wordsAt } from '../words/index.js';
import { runEngine, checkEngine } from '../engines/contract.js';
import fetch from '../engines/fetch.js';
import { FACTS, BEHIND, figure } from '../engines/data/facts.js';
import { FINDINGS } from '../lab/atlas.js';
import outward from '../engines/outward.js';
import { meets, first, onLevel } from '../kit/touch.js';

test('a pulled number stays in its range and moves the way it is pulled', () => {
  assert.equal(pulled('supply', 1.05, 1), 1.05);
  assert.equal(pulled('supply', 1.05, -10), 0.95);
  assert.equal(pulled('years', 10, 1), 11);
  assert.ok(pulled('copies', 1e9, -10) < 1.01e8 && pulled('copies', 1e3, -5) === 1e3);
  assert.equal(count(1e9), 'a billion');
  assert.equal(count(1e3), '1,000');
});

test('fetching a number costs far more than adding it, and more the further away it is', () => {
  assert.deepEqual(checkEngine(fetch, 'fetch'), []);
  const { onChip, outside } = runEngine(fetch).values;
  assert.ok(onChip > 11 && onChip < 13 && outside > 380 && outside < 400);
});

test('pointing: a ray finds the nearest box, and the place it crosses a level', () => {
  const near = [-1, 1, 0, 2, 4, 5], far = [-1, 1, 0, 2, -5, -4];
  assert.equal(meets([0, 1, 10], [0, 0, -1], near), 5);
  assert.equal(meets([0, 5, 10], [0, 0, -1], near), null);
  assert.equal(meets([0, 5, 10], [0, 0, -1], near, 4), 5, 'a box raised with its layer');
  assert.equal(first([0, 1, 10], [0, 0, -1], [far, null, near]).i, 2);
  assert.deepEqual(onLevel([0, 10, 0], [0, -1, 0], 2), [0, 2, 0]);
  assert.equal(onLevel([0, 10, 0], [0, 1, 0], 2), null);
});

test('a number that is said in words begins a sentence with a large letter', () => {
  assert.equal(opening('They wait. ', 'less than 1 in 100'), 'Less than 1 in 100');
  assert.equal(opening('With ', 'less than 1 in 100'), 'less than 1 in 100');
  assert.match(part('chip', 'logic', { busy: 'less than 1 in 100' }).line, /(\. Less|[^.] less) than/);
});

test('no two numbers have one name: else a page says the other one, as "out of a hundred moments, 295"', () => {
  const met = new Map(), twice = [];
  groupsAt({ supply: 1.05, answers: 1, heat: 3, alive: 3, passes: true, reads: 1 }).forEach((group, i) => { for (const k of Object.keys(group)) { if (met.has(k)) twice.push(k); met.set(k, i); } });
  assert.deepEqual(twice, []);
  /* nor one name with a slider, which a sentence would show instead; the stacks are the same ones in both */
  assert.deepEqual([...met.keys()].filter(k => k in PULL), ['stacks']);
});

test('what sharing a word brings is said of the sharing, whatever else was changed', () => {
  const say = change => valuesAt({ supply: 1.05, answers: 1, heat: 3, alive: 3, passes: true, reads: 1, change }).sooner;
  assert.equal(say({ bits: 2 }), say({}));
  assert.match(say({ share: 8 }), /^[2-7]\.\d /);
  const kept = change => Number(valuesAt({ supply: 1.05, answers: 1, heat: 3, alive: 3, passes: true, reads: 1, change }).chipsNow.replace(',', ''));
  assert.ok(Math.abs(kept({ keeps: 650, bits: 2 }) - kept({ keeps: 650 }) / 8) <= 1);   // a smaller mind fits on fewer chips
  assert.equal(say({ share: 8, bits: 2 }), 'even later');   // and later is never called so many times as soon
});

test('from a word to a power plant: what the page says follows from its sources', () => {
  const { values: v } = runEngine(outward, { draws: 10, writes: 100 });
  assert.equal(Math.round(v.runs), Math.round(1e6 / 15.4), 'a gigawatt, over ten kilowatts and what their hall takes');
  assert.ok(Math.abs(v.together - v.runs * 100) < 1e-6);
  /* 485 TWh in the 8,760 hours of a year are 55 GW without a pause, and 950 are 108 */
  assert.equal(Math.round(v.plants), 55); assert.equal(Math.round(v.later), 108);
  assert.equal(figure('halls-of-the-world', 'will').kind, 'estimate', 'a year to come is a projection');
  assert.match(wordsAt('machine/real+heat').body.join(' '), /\{hallsThen\}[^.]*projected/, 'and is called one');
  const c = k => figure('package-cost', k).value;
  assert.ok(c('memory') > c('chips') && c('lost') > c('chips') && c('memory') + c('chips') + c('joining') + c('lost') < c('all') && c('low') < c('all') && c('all') < c('high'));
  assert.ok(figure('package-price', 'low').value > 4 * c('all'), 'each one earns several times what it takes');
  assert.match(wordsAt('package/cutaway').body.join(' '), /newer package/, 'it is not the one we draw');
});

test('where there is no mouse nothing asks for a click', () => {
  everyString({ ...byFinger(ENGLISH), lab: { ...byFinger(ENGLISH).lab, touch: {} } }, s => { assert.doesNotMatch(s, /\bclick/i); return s; });
});

/* a key that stands twice in one list is no error to the browser: the later one is said in the place of the first */
function twice(src) {
  const out = [], open = [];
  for (const [t, key] of src.matchAll(/\/\*[^]*?\*\/|\/\/.*|(?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|[\w$]+)(\s*:)?|[{}[\]]/g)) {
    if (t === '{' || t === '[') open.push(new Set());
    else if (t === '}' || t === ']') open.pop();
    else if (key) { const k = t.slice(0, -key.length).replace(/^['"]|['"]$/g, ''), here = open.at(-1); if (here?.has(k)) out.push(k); here?.add(k); }
  }
  return out;
}
test('no word is said in the place of another: every key stands once', () => {
  const files = dir => readdirSync(new URL(dir, import.meta.url), { withFileTypes: true }).flatMap(f => (f.isDirectory() ? files(`${dir}${f.name}/`) : [`${dir}${f.name}`]));
  assert.deepEqual(twice("{ a: 'b: c', d: { a: 1 }, a: 2 }"), ['a']);
  for (const f of files('../words/en/').filter(f => !f.endsWith('/fab.js'))) assert.deepEqual(twice(readFileSync(new URL(f, import.meta.url), 'utf8')), [], f);   // the factory's words are the owner's
});

test('behind everything a page says of its sources stand facts that can be opened, or it is our own work and says so', () => {
  const used = new Set(FINDINGS.flatMap(a => a.from));
  assert.deepEqual(Object.keys(BEHIND).sort(), Object.keys(ENGLISH.lab.sources).sort());
  for (const k of used) assert.ok(BEHIND[k].length || /\b(we|our own|modelled)\b/i.test(ENGLISH.lab.sources[k]), `${k}: nothing to open`);
  for (const ids of Object.values(BEHIND)) for (const id of ids) assert.ok(FACTS.some(f => f.id === id), id);
  for (const { id } of FACTS) assert.ok(ENGLISH.lab.facts[id], `${id}: without its sentence in words/en/lab.js the lab does not open`);
});

test('what the sums and their fetching are of a whole word: nothing for one answer, much for many, and far less with sixteen adders at one memory', () => {
  const at = answers => Object.assign({}, ...groupsAt({ supply: 1.05, answers, heat: 3, alive: 3, passes: true, reads: 1 })), n = t => (/less/.test(t) ? 0 : parseFloat(t));
  assert.equal(at(1).blockPart, 'less than 1%');
  assert.ok(n(at(95).blockPart) > 20 && at(1).blockMost === at(95).blockPart && n(at(1).blockBest) < n(at(1).blockMost) / 2);
});

test('the line under the name of a layer is said as it stands: no number is filled in there', () => {
  for (const [id, w] of Object.entries(ENGLISH)) for (const [layer, line] of Object.entries(w?.lines ?? {})) assert.doesNotMatch(String(line), /[{}]/, `${id}.lines.${layer}`);
});
