/* The laws behind two questions: a crowd that votes (engines/vote.js), and a line between fixed and fluid that has to last
   twelve years (engines/fluid.js); and that the pictures of the second say so themselves. */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import { runEngine } from '../engines/contract.js';
import fluid, { asInput as built, BUILD, GAIN, idleOf, WORLDS, YEARS } from '../engines/fluid.js';
import loosen from '../engines/loosen.js';
import question from '../questions/fluid.js';
import card from '../cards/fluid.js';
import { word } from '../words/index.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';
import vote, { asInput, atLeast, FAILS, TRIES, tryOf } from '../engines/vote.js';

const crowd = (n, supplies = 1) => Array.from({ length: n }, (_, j) => Math.floor(j * supplies / n)), tryOfAll = (i, visit) => Array.from({ length: TRIES }, (_, t) => tryOf(t, i, visit)), says = (n, i = {}, supplies = 1, broken = [1]) => runEngine(vote, { ...asInput(crowd(n, supplies), broken), ...i });

test('a crowd that votes: by few good parts, by many plain ones with counters that vote, and never by more parts alone', () => {
  assert.ok(Math.abs(atLeast(2, 3, 0.1) - 0.028) < 1e-12);
  for (let n = 1; n <= 61; n += 2) assert.ok(!says(n).passes, `${n} plain parts and one counter`);
  assert.ok(says(5, { part: 0.03 }).passes && says(7, { part: 0.05 }).passes && says(9, { counters: 3 }).passes && says(41, { part: 0.3, counters: 3 }).passes);
  assert.ok(!says(9, { counters: 3 }, 1, []).passes, 'a part has to be broken');
  assert.ok(says(3, { part: 0.05 }).values.whole > 0.05, 'of three, one broken: worse than one alone');
});

test('what is said to be once in a hundred is never refused: the line lies where the number does', () => {
  let near = 0; for (const counters of [1, 3, 5]) for (let n = 5; n <= 61; n += 2) for (let part = 0.02; part < 0.3; part += 0.002) { const { passes, values: { whole } } = says(n, { part, counters }); assert.equal(passes, Math.round(1 / whole) >= 100, `${1 / whole}`); if (Math.round(1 / whole) === 100) near++; }
  assert.ok(near); for (let n = 1; n <= 61; n += 2) assert.ok(says(n).values.whole > 0.0115, 'and by more parts alone it does not even come close enough to be said so');
});

test('what the parts have in common no copy mends, and several supplies do', () => {
  const s = { shared: FAILS };
  for (const part of [0.01, 0.1]) for (const n of [9, 25, 61]) for (const supplies of [1, 2]) assert.ok(says(n, { ...s, part, counters: 5 }, supplies).values.whole > FAILS * 0.9);
  assert.ok(says(17, { ...s, counters: 3 }, 4).passes && says(13, { ...s, part: 0.03 }, 3).passes && says(7, { ...s, part: 0.02 }, 5).passes);
});

test('two supplies are worse than one: with a half gone, one part more that is wrong is enough; three and more are better', () => {
  const v = n => says(9, { shared: FAILS }, n, []).values.whole; assert.ok(v(2) > v(1) && v(3) < v(1) && v(4) < v(1));
});

test('the ground says so too: on every second visit the first cut turns more tries wrong than right, each of them where a supply failed', () => {
  for (const visit of [1, 3, 5, 7]) for (const broken of [[], [1], [7]]) for (const first of [4, 5]) {
    const i = { part: 0.1, counters: 1, shared: FAILS, broken }, whole = tryOfAll({ ...i, groups: crowd(9) }, visit), cut = tryOfAll({ ...i, groups: Array.from({ length: 9 }, (_, j) => (j < first ? 0 : 1)) }, visit);
    const wrong = cut.filter((o, t) => o.wrong && !whole[t].wrong), right = cut.filter((o, t) => !o.wrong && whole[t].wrong);
    assert.ok(wrong.length > right.length && wrong.every(o => o.out[0] || o.out[1]), `visit ${visit}: ${wrong.length} went wrong, ${right.length} came right`);
  }
});

test('the tries that are drawn follow the law, and a better part is never wrong where a worse one was right', () => {
  for (const [n, part, counters, shared, supplies] of [[5, 0.1, 1, 0, 1], [9, 0.3, 3, 0, 1], [9, 0.1, 1, FAILS, 1], [15, 0.2, 3, FAILS, 3]]) {
    const i = { part, counters, shared, groups: crowd(n, supplies), broken: [1] }, p = says(n, { part, counters, shared }, supplies).values.whole;
    let bad = 0; for (let v = 0; v < 8; v++) for (let t = 0; t < TRIES; t++) if (tryOf(t, i, v).wrong) bad++;
    const all = 8 * TRIES; assert.ok(Math.abs(bad / all - p) < 4 * Math.sqrt(p * (1 - p) / all), `${bad / all} drawn, ${p} by the law`);
    for (let t = 0; t < TRIES; t++) tryOf(t, { ...i, part: part / 2 }).parts.forEach((w, j) => assert.ok(!w || tryOf(t, i).parts[j]));
  }
});

const lasts = (world, at, fixed, jump = 7) => runEngine(fluid, { world, jump, ...built(at, Array.isArray(fixed) ? fixed : at.map(() => fixed)) }), evenly = n => Array.from({ length: n }, (_, k) => YEARS * k / n);

test('fixed and fluid: seldom built again with much left fluid, or often with much fixed, in every world, and not by one pull', () => {
  for (const world of WORLDS.keys()) {
    for (let f = 0; f <= 1.001; f += 0.05) for (const n of world === 1 ? [] : [1, 2]) assert.ok(!lasts(world, evenly(n), Math.min(1, f)).passes, `world ${world}, built ${n} times, ${f} fixed`);
    for (let g = 0; g <= 1.001; g += 0.05) assert.ok(!lasts(world, evenly(2), [0.8, Math.min(1, g)]).passes && !lasts(world, evenly(2), [Math.min(1, g), 0.8]).passes);
    assert.ok(lasts(world, evenly(8), 0.8).passes, `world ${world}`);
  }
  assert.ok(lasts(0, [0, 4.3, 6.5], [0.7, 0.45, 0.65]).passes && lasts(1, evenly(2), 0.6).passes && lasts(1, [0, 3, 6, 9], 0.7).passes && lasts(1, [0, 3, 6], 0.65).passes && lasts(2, [0, 2.5, 4], [0.8, 0.7, 0.7]).passes, 'fewer, each where it belongs');
});

test('the line has to move: where it lies at first no number of builds is enough, and once it moves there is more than one way', () => {
  const [, opens] = question.start;
  for (const world of WORLDS.keys()) {
    for (let n = 1; n <= 8; n++) assert.ok(!lasts(world, evenly(n), opens).passes, `world ${world}, built ${n} times`);
    assert.ok(lasts(world, evenly(8), 0.8).passes, `world ${world}: often, with much of it fixed`);
  }
  const seldom = (world, f) => Array.from({ length: 80 }, (_, k) => 1.2 + k / 10).some(t => lasts(world, [0, t], f).passes || Array.from({ length: 60 }, (_, m) => t + 1.2 + m / 10).some(z => z < 10.8 && lasts(world, [0, t, z], f).passes));
  assert.ok(seldom(0, 0.6) && lasts(1, evenly(2), 0.6).passes && seldom(2, 0.6), 'and seldom, with less of it fixed');
});

test('where the world jumps, every year counts, and the worst is the one right after it was built', () => {
  const { years, passes, values } = lasts(1, evenly(4), 0.8, 5.9), of = t => years[Math.floor(t * years.length / YEARS)].away;
  assert.ok(values.away < 0.05 && !passes, 'good in the year that is shown, and not in every one');
  assert.ok(of(3.2) > 0.05 && of(5.8) < 0.01 && of(3.2) > of(4.5) && of(6.2) > 0.05);
  for (const jump of [1.1, 6.1, 11]) assert.ok(Math.abs(lasts(1, evenly(4), 0.8, jump).values.away - of(jump)) < 0.006, 'the number is that of the year that is shown');
});

test('the line is the top of what is fixed: what is lost goes with the way the work moves, and every part of the energy is there', () => {
  assert.equal(lasts(0, [0], 0).values.energy, 1); assert.equal(lasts(0, [0], 0).values.away, 0);
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);
  near(idleOf(-0.4, 0.6), 0); near(idleOf(-0.5, 0.6), 0.1); near(idleOf(-3, 0.6), 0.6); near(idleOf(0.2, 0.6), 0.2); near(idleOf(3, 0.6), 0.6); near(idleOf(0, 1), 0);
  const { away, energy } = lasts(0, evenly(3), 0.7).values;
  near(energy, 0.3 + (0.7 - away) / GAIN + 3 * BUILD * 0.7 / YEARS);
  assert.ok(lasts(0, evenly(6), 0.7).values.away < lasts(0, evenly(2), 0.7).values.away);
});

test('every way out of the two pictures leads to a thing that is there', () => {
  for (const q of ['whole', 'fluid']) {
    const ways = [...readFileSync(new URL(`../questions/${q}.js`, import.meta.url), 'utf8').matchAll(/h\.way\([^;]*?'([\w-]+\/[\w~]+)\.(\w+)'/g)];
    assert.equal(ways.length, q === 'whole' ? 3 : 2);
    for (const [, at, thing] of ways) assert.ok(has(at) && thingsAt(find(at).address).includes(thing), `${q}: ${at}.${thing}`);
  }
});

test('In the age of AI: as many lamps shine as it takes times the power, the last one by the part that is there of it; and no pile goes aside while the hand pulls', () => {
  const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any }), set = card.ai({ T: any, blend: (a, b, t) => t, group: () => any, mat: () => any, mesh: () => any, many: () => { const m = []; made.push(m); return { put: (i, p, size, r, col) => { m[i] = { p, size, col }; }, done: (n = m.length) => { m.length = n; } }; } });
  const places = new Set(); set(0); const first = made[0].length; made[0].forEach(b => places.add(b.p[0].toFixed(4))); assert.ok(first > 100);
  let was = null; for (let k = 0; k <= 100; k++) {
    set(k / 100); const [blocks, lamps] = made, { power } = runEngine(loosen, { open: k / 100 }).values, on = lamps.map(l => l.col); assert.equal(lamps.length, 14);
    assert.ok(Math.abs(on.reduce((s, x) => s + x, 0) - power) < 1e-9 && on.filter(x => x === 1).length === Math.floor(power + 1e-9) && on.every((x, i) => !i || x <= on[i - 1]), `${k}`);
    assert.ok(blocks.every(b => places.has(b.p[0].toFixed(4))), 'every block in a column that was there'); const at = JSON.stringify(lamps.map(l => l.p)); assert.ok(was === null || was === at); was = at;
  }
});

/* in a real browser; where there is none it is skipped */
const browser = await open().catch(() => null), LONG = { timeout: 60000 }; after(() => browser?.close());
test('what one tries says what it is made of: the machine, the work and where it is built again are in the picture, under the same words as in the hint; the ring builds by a click, slides by a pull and answers the keys', { skip: browser ? false : 'no browser here' }, async () => {
  const L = k => word(`questions.fluid.${k}`), server = await serve();
  try {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      const page = await browser.newPage({ viewport: { width, height } }), builds = () => page.evaluate(() => +document.querySelector('.ask-reads p:nth-child(3) b').textContent), reads = () => page.evaluate(() => document.querySelector('.ask-reads').textContent);
      await page.addInitScript(() => { window.__said = []; const was = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, x, y) { if (this.canvas.classList.contains('ask-picture')) window.__said.push([t, x, y, this.textAlign, this.measureText(t).width]); return was.apply(this, arguments); };
        const C = CanvasRenderingContext2D.prototype, { arc, fillRect, clearRect } = C, mine = c => c.canvas.classList.contains('ask-picture'); window.__held = []; C.arc = function (x, y, r) { if (mine(this) && r === 7) window.__held.push([x - 7, y - 7, 14, 14]); return arc.apply(this, arguments); }; C.fillRect = function (x, y, w, h) { if (mine(this) && w === 12 && h > 20) window.__held.push([x, y, w, h]); return fillRect.apply(this, arguments); }; C.clearRect = function () { if (mine(this)) { window.__held = []; window.__now = window.__said.length; } return clearRect.apply(this, arguments); }; });
      await page.goto(`${server.url.split('#')[0]}#ask-fluid-read`); const here = id => page.waitForFunction(q => window.__lab?.ready && window.__lab.question.now() === q && window.__lab.question.whole(), id, LONG); await here('fluid'); await page.evaluate(() => { window.__lab.stage.render = () => {}; });
      for (const visit of [1, 2, 3]) {
        if (visit > 1) for (const q of ['physics', 'fluid']) { await page.evaluate(id => { window.__said = []; window.__lab.question.show(id); }, q); await here(q); }
        await page.evaluate(() => { const P = document.querySelector('.ask-pane'), e = P.querySelector('section[data-scene=try]'); P.scrollTop += e.getBoundingClientRect().top - P.getBoundingClientRect().top - P.clientHeight * (innerWidth <= 900 ? 0.62 : 0.3); });
        await page.waitForFunction(() => window.__lab.question.worlds.now().scene === 'try' && document.querySelector('.ask-reads b'), null, LONG); await page.waitForTimeout(900);
        const first = await builds(), at = `visit ${visit}, ${width}`, { said, box, hint, rows, won } = await page.evaluate(() => { const r = document.querySelector('.ask-picture').getBoundingClientRect(), v = document.querySelector('.ask-verdict'), range = document.createRange(); range.selectNodeContents(v); return { said: window.__said, box: [r.x, r.y, r.width, r.height], hint: document.querySelector('.ask-drag').textContent, rows: range.getClientRects().length, won: v.classList.contains('won') }; });
        assert.equal(first, visit === 2 ? 2 : 1, at); const of = k => said.findLast(([t]) => t === L(`labels.${k}`)); for (const k of ['fixed', 'fluid', 'again']) assert.ok(of(k), `${at}: ${L(`labels.${k}`)}`);
        assert.ok(hint.includes(L('labels.fixed')) && L('labels.again').split(' ').every(w => w === 'it' || hint.includes(w)), at); assert.equal(rows, 1, `${at}: what is missing takes one row`); assert.ok(!won);
        /* wherever it jumps, no name lies on a name or on what is held, and no handle on a handle */
        if (visit === 2) for (const year of [0.3, 1.5, 3, 4.6, 6, 7.5, 9, 10.4, 11.7]) {
          await page.evaluate(y => { const c = document.querySelector('.ask-picture'), g = window.__held.find(h => h[2] === 12), r = c.getBoundingClientRect(), side = 22, to = r.x + side + (r.width - 2 * side) * y / 12, at = { clientX: r.x + g[0] + 6, clientY: r.y + g[1] + g[3] / 2, pointerId: 1, pointerType: 'mouse', bubbles: true }; c.setPointerCapture = () => {}; for (const [k, x] of [['pointerdown', at.clientX], ['pointermove', to], ['pointerup', to]]) c.dispatchEvent(new PointerEvent(k, { ...at, clientX: x })); }, year);
          await page.waitForTimeout(700); const { names, held } = await page.evaluate(() => { const r = document.querySelector('.ask-picture').getBoundingClientRect(); return { held: window.__held, names: [...window.__said.slice(window.__now).map(([t, x, y, a, w]) => [t, a === 'right' ? x - w : a === 'center' ? x - w / 2 : x, y, w, 13]), ...[...document.querySelectorAll('.ask-field a')].map(e => { const b = e.getBoundingClientRect(); return [e.textContent, b.x - r.x, b.y - r.y + 4, b.width, b.height - 8]; })] }; });
          const on = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3], grip = held.find(b => b[2] === 12), X = 22 + (box[2] - 44) * year / 12; assert.ok(Math.abs(grip[0] + 6 - X) < 2, `${at}: it jumps in the year ${year}`); assert.ok(names.length > 6 && held.length > 4);
          names.forEach(([t, ...a], i) => { assert.ok(a[0] >= 0 && a[0] + a[2] <= box[2], `${at}, ${year}: ${t} is whole`); names.slice(i + 1).forEach(([q, ...b]) => assert.ok(!on(a, b), `${at}, ${year}: ${t} on ${q}`)); held.forEach(b => assert.ok(!on(a, b), `${at}, ${year}: ${t} on a handle`)); }); held.filter(b => b !== grip).forEach(b => assert.ok(!on(grip, b), `${at}, ${year}: a handle on a handle`));
        }
        const [, x, y] = visit === 2 ? await page.evaluate(t => window.__said.findLast(s => s[0] === t), L('labels.again')) : of('again'), ring = [box[0] + x, box[1] + y - 20]; await page.mouse.move(...ring); await page.mouse.down();
        if (width < 900) { await page.mouse.up(); await page.waitForTimeout(200); assert.equal(await builds(), first + 1, `${at}: a click on the ring builds it`); continue; }
        await page.mouse.move(ring[0] + 40, ring[1], { steps: 4 }); const there = await reads(); assert.equal(await builds(), first + 1, `${at}: a pull on the ring builds it`);
        await page.mouse.move(ring[0] + 60, ring[1], { steps: 4 }); assert.equal(await builds(), first + 1, 'once'); if (visit !== 2) assert.notEqual(await reads(), there, 'and it slides'); await page.mouse.up();
        await page.evaluate(() => document.querySelector('.ask-picture').focus({ focusVisible: true })); await page.keyboard.press('ArrowRight'); assert.equal(await builds(), first + 2, `${at}: and by the keys`);
        const then = await reads(); for (let k = 0; k < 3; k++) await page.keyboard.press('ArrowRight'); assert.equal(await builds(), first + 2, `${at}: the next press slides it`); if (visit !== 2) assert.notEqual(await reads(), then);
      }
      await page.close();
    }
  } finally { server.close(); }
});
