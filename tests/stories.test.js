/* The story of a thing (parts.<id> in words/): short, whole, and never a dead end. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGLISH, STORY, storyOf } from '../words/index.js';
import { MACHINES } from '../lab/atlas.js';
import { LINKS } from '../lab/things.js';
import { valuesAt, PULL } from '../lab/numbers.js';

const V = valuesAt({ supply: 0.8, alive: 200, heat: 44, passes: true, reads: '0', least: 0.6, most: 0.67 });
const ONE = ['wants', 'n', 'of', 'volts', 'need', 'start', 'width', 'pitch', 'ns', 'share'];   // filled by the thing itself (kit, places)
const today = Object.keys(ENGLISH).flatMap(place => Object.keys(ENGLISH[place].parts ?? {}).filter(k => typeof ENGLISH[place].parts[k].name === 'string').map(id => ({ place, id, machine: 'today', key: `${place}.${id}` })));
const others = MACHINES.slice(1).flatMap(m => Object.entries(ENGLISH[m.id].parts ?? {}).flatMap(([place, parts]) => Object.keys(parts).map(id => ({ place, id, machine: m.id, key: `${m.id}.${place}.${id}` }))));
const TOLD = [...today, ...others].map(p => ({ ...p, story: storyOf(p.place, p.id, p.machine) })).filter(p => Object.keys(p.story).length);
const TIE = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, plain = t => t.replace(TIE, '$1');

test('a story stands by itself, is short, and every number in it comes from an engine or a sourced fact', () => {
  assert.ok(TOLD.length);
  for (const { key, story } of TOLD) {
    assert.ok(story.is, `${key} never says what it is`);
    const all = Object.values(story).join(' '), long = plain(all).trim().split(/\s+/).length;
    assert.ok(long < 80, `${key} takes ${long} words`);
    for (const [, k] of all.matchAll(/\{(\w+)\}/g)) assert.ok(k in V || k in PULL || ONE.includes(k), `${key}: {${k}}`);
    for (const k of STORY.filter(k => story[k])) assert.doesNotMatch(story[k], /\d\s?(nm|V|mV|µA|pJ|%|°C)|—|!/, `${key}.${k}`);
  }
});

test('a story leads on: it names a thing it touches, each one there; and it invites the hand only where there is something to do', () => {
  for (const { key, place, id, machine, story } of TOLD) {
    const ties = Object.values(story).flatMap(t => [...t.matchAll(TIE)].map(([, w, to]) => to ?? w));
    assert.ok(ties.length, `${key} touches nothing`);
    for (const to of ties) assert.ok(to !== id && (ENGLISH[place].parts?.[to] || ENGLISH[machine]?.parts?.[place]?.[to]), `${key} leads to ${to}`);
    assert.equal(Boolean(story.try), Boolean(LINKS[key]?.tries), `${key}: try stands where lab/things.js says what can be tried`);
  }
});
