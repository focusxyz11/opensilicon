/* The visitor's machine and how it is used go along between the lab and the fab, and in a link (kit/visit.js) */
import test from 'node:test';
import assert from 'node:assert/strict';

const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)) }; };
globalThis.localStorage = store(); globalThis.sessionStorage = store();
globalThis.history = { state: null, replaceState: (_, __, to) => { globalThis.location = { href: String(to) }; } };
const { experiment, visitorsOwn, keepOwn, keepUse, needKept, keepNeed, takeUp, lendAgain, written, lentBy, load, save } = await import('../kit/visit.js');
const { waitAt } = await import('../lab/numbers.js');
const open = href => { globalThis.sessionStorage = store(); globalThis.location = { href }; takeUp(); };

test('what was made in the fab, and how many ask at once, are there in the lab', () => {
  open('https://x/'); assert.deepEqual(visitorsOwn(), {});
  keepOwn({ ways: 544, own: 1 }); keepUse({ answers: 71 });
  assert.deepEqual(experiment(), { ways: 544, own: 1, answers: 71, lent: null });
  save({ ...load(), met: ['gate/idea'] }); assert.equal(experiment().ways, 544, 'a visit goes on, and the machine stays');
  open('https://x/'); assert.deepEqual(experiment(), { ways: 544, own: 1, lent: null }, 'another day the machine is kept, and one answer is asked for');
});

test('a link brings the same machine and the same numbers to another browser, and leaves its owner his own', () => {
  const sent = { own: 0, ways: 928, answers: 71, high: 4 }, there = waitAt(71, 2, { ways: 928, own: 0 }).all;
  open(`https://x/?lang=en&made=${written(sent)}#stack-beneath`);
  assert.deepEqual(experiment(), { ...sent, lent: sent }); assert.equal(waitAt(71, 2).all, there);
  assert.equal(location.href, 'https://x/?lang=en#stack-beneath', 'the address is free again: loading the page anew undoes nothing');
  keepOwn({ ways: 256, own: 1 }); keepUse({ answers: 1 }); assert.deepEqual(experiment(), { own: 1, ways: 256, answers: 1, high: 4, lent: sent });
  lendAgain(experiment().lent); assert.deepEqual(experiment(), { ...sent, lent: sent });
  open('https://x/'); assert.equal(experiment().ways, 544);
});

test('and with the machine comes for whom it was built, and that is said to be sent; nobody by a name that is none', () => {
  open('https://x/?made=own-544-14-4&for=library#stack-beneath');
  assert.deepEqual(needKept(), { who: 'library', taken: true, sent: true }); assert.equal(location.href, 'https://x/#stack-beneath');
  keepUse({ high: 8 }); assert.deepEqual(needKept().who, 'library', 'whatever is changed, they stay'); keepNeed({ who: 'nurse', taken: true }); assert.deepEqual(needKept(), { who: 'nurse', taken: true });
  for (const to of ['?made=own-544-14-4&for=%3Cb%3E', '?made=own-544-14-4', '?for=library']) { open(`https://x/${to}`); assert.equal(needKept(), null, to); }
});

test('a link that says something else brings nothing', () => {
  for (const t of [null, '', 'own', 'own-544-71', 'own-9999-71-4', 'own-544-0-4', 'own-544-71-99', 'x-544-71-4', 'own-544-71-4<b>']) assert.equal(lentBy(t), null, String(t));
  open('https://x/?made=own-1-1-1'); assert.equal(experiment().lent, null); assert.equal(location.href, 'https://x/');
});
