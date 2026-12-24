/* What a hand can change in today's machine, by its engines: a coarser mind, packages that share a word, a stack of memory less
   (engines/today.js, fine.js, share.js). Each gives something and costs something, and each moves the problem somewhere else. */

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
