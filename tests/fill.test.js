/* The machine that fills trenches with copper (engines/tools/fill.js), and what its picture makes of it. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CURRENT, CUT, EACH, IN_NM3, MIDDLES, ampsAt, atomsAt, fillAt, rateAt, trenchesAt } from '../engines/tools/fill.js';
import { HANDS } from '../places/fab/inside/index.js';
import * as carver from '../engines/tools/carve.js';
import { making } from '../engines/data/making.js';

const near = (a, b, by) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);

test('copper grows as quickly as Faraday’s law says: two charges for every atom', () => {
  near(rateAt(10) * 60, 220.5, 0.5);   // nm a minute at 10 mA on a square centimetre
  near(IN_NM3, 84.9, 0.1); near(ampsAt(3), 2.12, 0.01);
  /* the charges that go through a whole wafer in a second are twice the atoms that settle on it */
  near(ampsAt(3) / 1.602177e-19 / (atomsAt(3) * Math.PI * 1.5e8 ** 2) / EACH, 1, 1e-6);
  /* and as much copper lies in the piece as the current has brought in that time; only the pockets of a few atoms that close by themselves are more */
  for (const current of [1, 3, 8, 30]) {
    const d = fillAt(current), much = s => s.reduce((a, v) => a + v, 0); near((much(d.shots.at(-1)) - much(d.shots[0])) / (rateAt(current) * d.seconds * CUT.wide), 1, 0.015);
  }
});

test('the more current, the quicker; too much, and the trenches shut with a hole in them', () => {
  const way = [CURRENT.least, 2, CURRENT.usual, 5, 8, 14, CURRENT.most].map(c => fillAt(c));
  way.slice(1).forEach((d, i) => assert.ok(d.seconds < way[i].seconds));
  for (const d of way.slice(0, 3)) assert.ok(d.holed === 0 && d.shut === null && d.empty === 0, 'at the current that makers name every trench is full');
  for (const d of way.slice(4)) assert.ok(d.holed >= 3 && d.empty > 0.05 && d.shut < d.seconds);
  for (const d of way.slice(5)) assert.equal(d.holed, MIDDLES.length);
  for (const d of way) assert.ok(Math.min(...d.over) >= 7, 'there is too much of it everywhere, as Polish needs it');
});

test('at the usual current the bottom comes up first, and the helpers crowd there', () => {
  const d = fillAt(CURRENT.usual), { wide, sky, deep, open } = CUT, c = MIDDLES[1];
  const floorAt = s => { let y = sky + deep - 1; while (y > 0 && s[y * wide + c] >= 1) y--; return sky + deep - 1 - y; }, openAt = s => { let n = 0; for (let x = c - open / 2; x < c + open / 2; x++) if (s[(sky + 4) * wide + x] < 1) n++; return n; };
  const half = d.shots.find(s => floorAt(s) > deep / 2); assert.ok(openAt(half) >= 3, 'the mouth is still open when the bottom is half way up');
  const k = d.shots.indexOf(half), low = sky + deep - floorAt(half); let bottom = 0, wall = 0;
  for (let i = 0; i < d.helpers[k].length; i += 2) { const y = d.helpers[k][i + 1]; if (y < sky) continue; if (y > low - 6) bottom++; else wall++; }
  assert.ok(bottom / 6 > 1.5 * wall / (low - 6 - sky), `${bottom} at the bottom, ${wall} on the walls`);
});

test('what has settled stays, and glass and wire are as they were', () => {
  const d = fillAt(8), hard = trenchesAt(); d.shots.slice(1).forEach((s, i) => assert.ok(s.every((v, n) => v >= d.shots[i][n])));
  assert.ok(d.shots.length === d.when.length && d.shots.length === d.helpers.length && d.when.every((t, i) => !i || t > d.when[i - 1]));
  hard.forEach((v, i) => { if (v >= 0.5) assert.equal(d.shots.at(-1)[i], 0); }); assert.equal(CURRENT.usual, making('slowly-first', 'trenches'));
});

test('it gets the wafer that Carve has dug: its trenches, its hollow walls, and its hand', () => {
  assert.equal(CUT.pitch, carver.CUT.pitch); assert.equal(CUT.high, carver.CUT.high); assert.equal(HANDS.fill.after, HANDS.carve);
  const wideAt = volts => { const g = trenchesAt(volts), y = CUT.sky + CUT.deep / 2; let n = 0; for (let x = 0; x < CUT.wide; x++) if (g[y * CUT.wide + x] < 0.5) n++; return n / MIDDLES.length; };
  near(wideAt(), CUT.open, 2); assert.ok(wideAt(carver.VOLTS.least) > 1.4 * CUT.open, 'a weak pull has hollowed them out');
  const hollow = fillAt(CURRENT.usual, carver.VOLTS.least), good = fillAt(CURRENT.usual); assert.ok(hollow.seconds > 1.2 * good.seconds && hollow.holed === 0, 'these take longer to fill');
  assert.ok(fillAt(14, carver.VOLTS.least).holed > 0);
});
