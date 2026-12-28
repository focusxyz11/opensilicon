/* What a hand can change in today's machine, by its engines: a coarser mind, packages that share a word, a stack of memory less,
   more memory on the chip, more adders at one memory (engines/today.js, fine.js, share.js, keeps.js, serves.js). Each gives something
   and costs something, and each moves the problem somewhere else. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import { figure } from '../engines/data/facts.js';
import fine, { BITS, coarser } from '../engines/fine.js';
import share, { SHARES, MEETING, meets } from '../engines/share.js';
import { PULL } from '../lab/sliders.js';
import { MEASURES, judged } from '../lab/measures.js';
import { valuesAt, waitAt } from '../lab/numbers.js';
import pack from '../engines/pack.js';
import keep from '../engines/keeps.js';
import serve, { ADDERS, FETCH } from '../engines/serves.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { createBoxes } from '../kit/boxes.js';
import { createBuilder } from '../places/stack/parts.js';
import { chip } from '../places/plates/chip.js';
import { block, layOf } from '../places/plates/block.js';
import { labelsOf } from '../words/index.js';

const all = (n, by) => waitAt(n, 0, by), cost = w => judged(MEASURES.find(m => m.id === 'cost'), w).v;

test('coarser numbers: a smaller mind, sooner over the road, and wrong more often', () => {
  let last = null;
  for (const bits of BITS) {
    const v = runEngine(fine, { bits }).values, w = all(1, { bits });
    assert.equal(v.size, figure('one-mind', 'size').value * bits / 16);
    if (last) assert.ok(v.off > last.v.off && w.words > last.w.words && w.energy < last.w.energy && w.room > last.w.room, `${bits}`);
    last = { v, w };
  }
  assert.equal(all(1).off, 0); assert.ok(runEngine(fine, { bits: 4 }).values.off < 4 && runEngine(fine, { bits: 2 }).values.off > 10, 'four bits cost little, two a lot');
  assert.equal(all(1).limit, 'road'); assert.equal(all(1, { bits: 2 }).limit, 'rest', 'in the end the road is not the trouble any more');
  /* and really done to numbers: as many heights as the bits allow, none further off than half a step */
  const some = Array.from({ length: 400 }, (_, i) => Math.sin(i * 1.7) * (i % 7)), top = Math.max(...some.map(Math.abs));
  for (const bits of BITS.slice(1)) { const c = coarser(some, bits); assert.ok(new Set(c.map(v => v.toFixed(9))).size <= 2 ** bits); assert.ok(c.every((v, i) => Math.abs(v - some[i]) <= top / (2 ** bits - 1) + 1e-9), `${bits}`); }
  assert.equal(coarser(some, 16), some);
});

test('sharing a word: sooner said, never as many times sooner as there are packages, and dearer', () => {
  let last = all(1);
  for (const n of SHARES.slice(1)) {
    const w = all(1, { share: n });
    assert.ok(w.words > last.words && w.words < n * all(1).words * 0.8 && w.energy > last.energy && cost(w) > cost(last) && w.room > last.room, `${n}`);
    last = w;
  }
  assert.equal(last.limit, 'talk', 'with eight they wait for each other the longest');
  /* the measured machine comes out as it was measured: a mind of 70 billion numbers on eight, and how much sooner without a meeting */
  const M = k => figure('eight-that-meet', k).value, alone = M('numbers') * 2 / (M('packages') * figure('h100-measured', 'road').value) + figure('one-mind', 'rest').value / 1000 * M('layers') / figure('gemma-4-31b', 'layers').value;
  assert.ok(Math.abs((alone + 2 * M('layers') * MEETING) / alone - 1 - M('gain') / 100) < 1e-9);
  assert.equal(meets(1), 0); assert.equal(runEngine(share, { packages: 1 }).values.ms, 0);
});

test('a stack of memory less: a narrower road and less room, and with two gone the mind has no place', () => {
  const full = PULL.stacks.start, one = all(1, { stacks: full - 1 }), two = all(1, { stacks: full - 2 });
  assert.ok(one.words < all(1).words && one.room < all(1).room / 3 && one.room >= 1 && !one.none);
  assert.equal(two.limit, 'lost'); assert.ok(two.none); for (const m of MEASURES) assert.equal(judged(m, two).said, null);
  assert.equal(all(95, { stacks: full - 1 }).limit, 'full'); assert.equal(all(95, { stacks: full - 1 }).written, one.room, 'who finds no room is not written');
  for (let s = 0; s <= full; s++) assert.equal(!all(1, { stacks: s }).none, !!runEngine(pack, { stacks: s }).values.fits, `${s}: the race and the Package say the same`);
  /* what each change takes away, another can give back */
  assert.ok(!waitAt(1, 0, { stacks: 1, bits: 4 }).none, 'a coarse mind fits into one stack');
  assert.ok(!waitAt(1, 0, { stacks: 3, share: 2 }).none, 'and two packages hold together what one cannot');
});

test('what the words say of a changed machine is what the race says', () => {
  const s = { supply: 1.05, alive: 240, heat: 100, passes: true, reads: '1' }, v = change => valuesAt({ ...s, change });
  assert.equal(v({ bits: 4 }).mindSize, '16 GB'); assert.equal(v({}).others, 'none'); assert.equal(v({ stacks: 4 }).stacks, '4');
  for (const by of [{}, { share: 4 }, { bits: 4 }]) { const x = v(by); assert.equal(parseFloat(x.packTakes), parseFloat(x.takesToday), 'a package and the race'); assert.doesNotMatch(Object.values(x).join(), /NaN|undefined/); }
});

test('more memory on the chip: a single answer hardly notices, many miss the calculators, and the mind never fits', () => {
  const { min, max } = PULL.keeps, v = keeps => runEngine(keep, { keeps }).values;
  assert.deepEqual({ left: v(min).left, kept: v(min).kept }, { left: 1, kept: 0 });
  assert.ok(v(max).left > 0.19 && v(max).left < 0.25 && v(max).share > 0.45 && v(max).share < 0.55);
  assert.equal(v(max).chips, Math.ceil(figure('one-mind', 'size').value * 1000 / max)); assert.ok(v(max).chips > 50);
  const one = all(1, { keeps: max }), many = all(95, { keeps: max });
  assert.ok(Math.abs(one.all / all(1).all - 1) < 0.02 && many.all < 0.7 * all(95).all);
  assert.equal(many.limit, 'sums'); assert.equal(one.limit, 'road');
  assert.ok(one.busy > 4 * all(1).busy, 'the few that are left work more');
});

test('one memory for more adders: they share a reading if answers are there, and wait if not', () => {
  const v = (serves, answers) => runEngine(serve, { serves, answers }).values;
  /* one row of adders, as today, never waits; and nothing changes however many answers there are */
  for (const n of [1, 7, 95]) assert.deepEqual(v(1, n), { readings: n, wait: 0, many: 1, takes: 1, longer: 1 });
  assert.equal(v(16, 1).wait, 15 / 16); assert.equal(v(16, 1).takes, 1); assert.equal(v(16, 16).wait, 0); assert.equal(v(16, 17).readings, 2);
  /* counted out, one use of a number after another: a reading, and then every answer that still needs the number takes it */
  for (const serves of ADDERS) for (const answers of [1, 3, 16, 40]) { let left = answers, read = 0, spent = 0; while (left > 0) { read++; spent += FETCH; for (let i = 0; i < serves && left > 0; i++) { left--; spent += 1 - FETCH; } } assert.equal(v(serves, answers).readings, read); assert.ok(Math.abs(v(serves, answers).takes - spent / answers) < 1e-9); }
  assert.ok(v(16, 96).many > 1.5 && v(16, 96).many < 2, 'more adders find room, never twice as many');
  const w = all(95, { serves: 16 }), was = all(95);
  assert.ok(w.all > was.all && w.energy < 0.85 * was.energy && all(1, { serves: 16 }).energy > all(1).energy, 'many answers gain, a single one loses');
  assert.match(PULL.serves.tells(all(1, { serves: 16 }), { serves: 16 }).text, /\b15 of 16\b/); assert.equal(PULL.serves.tells(was, { serves: 1 }), null);
  /* what the fetching takes was taken from one table: together with the sums it comes to what was measured on the chip itself */
  const e = k => figure('energy-moving-data', k).value; assert.ok(Math.abs((e('onChip') + e('multiply') + e('add')) / (2 * figure('sums-measured', 'perSum').value) - 1) < 0.25);
});

test('the two plates are what the engines say: as many calculators left, as many adders, and as many of them at work', () => {
  const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, kit = createBoxes(stage), step = { busy: 1, still: true, dt: 0.02 };
  const build = make => { const g = new THREE.Group(), tones = new Map(), b = createBuilder(stage, kit, g), tint = b.tint; b.tint = (i, a, to, t = 0) => { tones.set(i, t > 0.5 ? to : a); tint(i, a, to, t); }; return { ...make(stage, g, b), tones, b }; };
  const c = build(chip), area = l => l.reduce((a, q) => a + (q[1] - q[0]) * (q[5] - q[4]), 0), logic = () => area(c.spots[0].boxes);
  c.update(1, { ...step, set: { keeps: PULL.keeps.min } }); const full = logic();
  for (const keeps of [300, 700, PULL.keeps.max]) { c.update(1, { ...step, set: { keeps } }); assert.ok(Math.abs(logic() / full - runEngine(keep, { keeps }).values.left) < 0.04, `${keeps}`); assert.ok(c.spots[0].boxes.some(q => q[0] <= c.door.at[0] && q[1] >= c.door.at[0]), 'the block that is gone into goes on calculating'); }
  /* however few are at work, one of them is seen to be, always, another each time, and never one that has become memory */
  for (const keeps of [PULL.keeps.min, PULL.keeps.max]) { const met = new Set(); for (let t = 0; t < 60; t += 1.7) { c.tones.clear(); c.update(t, { ...step, busy: 0.002, set: { keeps } }); const on = [...c.tones].filter(([, tone]) => tone === 'work').map(([i]) => i); assert.equal(on.length, 1, `${keeps} at ${t}`); const q = c.b.box(on[0]); assert.ok(c.spots[0].boxes.some(b => b[0] === q[0] && b[4] === q[4])); met.add(on[0]); } assert.ok(met.size > 5); }
  const p = build(block), lit = () => { let n = 0; for (const [i, tone] of p.tones) if (tone === 'work' && p.b.box(i)[3] > 1) n++; return n / 32; };
  for (const serves of ADDERS) for (const answers of [1, 5, 16]) { p.update(0, { ...step, set: { serves, answers } }); p.tones.clear(); p.update(3.2 * 0.75, { ...step, set: { serves, answers } }); assert.equal(lit(), Math.min(serves, answers), `${serves} adders, ${answers} answers`); for (const s of p.spots) assert.ok(s.door || labelsOf('blocks')[s.name], `${s.name} has a word, or the page stands still`); assert.ok(p.door.at[0] > p.spots[2].boxes[0][0] && p.door.at[0] < p.spots[2].boxes[0][1]); }
  /* one that was put out of work stays dark, and what it did goes to another, as long as there is one (lab/cases.js) */
  for (const [answers, on] of [[5, 5], [6, 6], [8, 7]]) { p.update(0, { ...step, set: { serves: 8, answers, idle: true } }); p.tones.clear(); p.update(3.2 * 0.75, { ...step, set: { serves: 8, answers, idle: true } }); assert.equal(lit(), on, `${answers} answers, one of 8 idle`); const [x0, x1] = p.one()[0]; for (const [i, tone] of p.tones) { const b = p.b.box(i); assert.ok(tone !== 'work' || b[3] <= 1 || b[1] < x0 || b[0] > x1, 'it is the one that was told apart'); } }
  /* the piece of silicon stays as large: whatever the memory leaves, the adders fill */
  const l = ADDERS.map(layOf); assert.ok(l.every((q, i) => !i || (q.ends < l[i - 1].ends && q.wide < l[i - 1].wide))); for (const [i, q] of l.entries()) assert.ok(Math.abs(q.from + ADDERS[i] * q.step - l[0].from - l[0].step) < 1e-9);
});
