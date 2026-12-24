/* The questions whose pictures have more than one thing to hold (lab/hands.js): each can be met in more than one way, on
   every visit, is never met before it is touched, and every way out of the picture leads somewhere. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import wafer, { WAFERS } from '../engines/wafer.js';

const run = (e, i) => runEngine(e, i), ok = (e, i) => assert.ok(run(e, i).passes, `${e.id} ${JSON.stringify(i)}`), no = (e, i) => assert.ok(!run(e, i).passes, `${e.id} ${JSON.stringify(i)}`);

test('every way out of a question\'s picture leads to a thing that is there', () => {
  for (const q of ['perfect']) {
    const ways = [...readFileSync(new URL(`../questions/${q}.js`, import.meta.url), 'utf8').matchAll(/h\.way\(.*?'([\w-]+\/[\w~]+)(?:\.(\w+))?'/g)];
    assert.ok(ways.length, `${q}: no way out of its picture`);
    for (const [, at, thing] of ways) { assert.ok(has(at), `${q}: ${at}`); if (thing) assert.ok(thingsAt(find(at).address).includes(thing), `${q}: ${at}.${thing}`); }
  }
});

test('a wafer: more voltage, or fewer copies, and every wafer another', () => {
  for (let w = 0; w < WAFERS; w++) { no(wafer, { wafer: w }); no(wafer, { wafer: w, clock: 1.15 }); ok(wafer, { wafer: w, clock: 1.15, volts: 1.35 }); }
  ok(wafer, { clock: 1.15, volts: 1.1, cut: 0.7 });
});
