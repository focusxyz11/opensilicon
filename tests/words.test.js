/* The words and the world are one thing: every claim stands at a place the dive really stops at, every number comes
   from an engine or a fact, every name is on the picture, and every question leads somewhere. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CLAIMS, claim, claimAt } from '../words/claims.js';
import { QUESTIONS } from '../words/questions.js';
import { PARTS, say } from '../words/parts.js';
import { valuesAt, PULL, pulled, count } from '../words/values.js';
import { runEngine, checkEngine } from '../engines/contract.js';
import fetch from '../engines/fetch.js';
import { meets, first, onLevel } from '../kit/touch.js';
import { LEVELS } from '../kit/levels.js';
import { STOPS } from '../places/chip/size.js';

const STATE = { supply: 1.2, copies: 1e9, years: 10, alive: 200, heat: 44, passes: true, reads: '0' };
const texts = c => [c.lead, ...c.body, c.turn ?? ''];
const places = ['chip', 'gate', 'switch'].map(p => readFileSync(new URL(`../places/${p}/index.js`, import.meta.url), 'utf8')).join('\n');

test('the claims go down the dive in order, and the picture finds each one where it stands', () => {
  for (const c of CLAIMS) assert.equal(claimAt(...c.at), c, c.id);
  const order = CLAIMS.map(c => c.at[0] * 100 + c.at[1]);
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  for (const z of [STOPS.gate, 1]) assert.equal(CLAIMS.filter(c => c.at[0] === z).length, LEVELS.length, 'a place has a claim for each level');
  assert.equal(new Set(CLAIMS.map(c => c.id)).size, CLAIMS.length);
});

test('no number is typed into a claim: each comes from an engine, a fact, or is one the reader can pull', () => {
  const v = valuesAt(STATE);
  for (const c of CLAIMS) for (const t of texts(c)) {
    for (const [, k] of t.matchAll(/\{(\w+)\}/g)) assert.ok(k in v || k in PULL, `${c.id}: {${k}}`);
    assert.doesNotMatch(t.replace('2 nm test chip', ''), /\d\s?(nm|V|mV|µA|pJ|%)/, `${c.id} states a number with a unit itself`);
  }
  for (const [k, val] of Object.entries(v)) assert.ok(String(val).length && !/NaN|undefined/.test(val), k);
});

test('every name a claim points at is a name on the picture', () => {
  for (const c of CLAIMS) for (const t of texts(c)) for (const [, word, name] of t.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) assert.ok(places.includes(`text: '${name ?? word}'`), `${c.id}: ${name ?? word}`);
});

test('every claim carries an open question, and its own questions lead to a place', () => {
  for (const c of CLAIMS) {
    assert.match(QUESTIONS[c.q], /\?$/, c.id);
    assert.ok(c.source && c.lead.length < 130, c.id);
    for (const [q, to] of c.asks ?? []) { assert.match(q, /\?$/); assert.ok(claim(to) && to !== c.id, `${c.id} → ${to}`); }
  }
  assert.ok(CLAIMS.flatMap(c => c.asks ?? []).length >= CLAIMS.length);
});

test('a pulled number stays in its range and moves the way it is pulled', () => {
  assert.equal(pulled('supply', 1.8, 1), 1.8);
  assert.equal(pulled('supply', 1.8, -10), 1.7);
  assert.equal(pulled('years', 10, 1), 11);
  assert.ok(pulled('copies', 1e9, -10) < 1.01e8 && pulled('copies', 1e3, -5) === 1e3);
  assert.equal(count(1e9), 'a billion');
  assert.equal(count(1e3), '1,000');
});

test('fetching a number costs far more than adding it, and more the further away it is', () => {
  assert.deepEqual(checkEngine(fetch, 'fetch'), []);
  const { onChip, outside } = runEngine(fetch).values;
  assert.ok(onChip > 40 && onChip < 50 && outside > 3500 && outside < 3600);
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

test('everything that can be pointed at says its name and one line, with its numbers filled in', () => {
  const v = { ...valuesAt(STATE), supply: '1.20 V' };
  for (const k of Object.keys(PARTS)) { const { name, line } = say(k, v); assert.ok(name && line && !/[{}]/.test(line), k); assert.doesNotMatch(line, /  | ,|about  /, k); }
});
