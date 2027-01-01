/* Changes add up, and the lab says what the last one did (lab/why.js): worked out by the law, for every slider beside every other */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { together, whyAt } from '../lab/why.js';
import { MACHINES } from '../machines/index.js';
import { PULL, asItIs, changeOf, changes, settable, valueAt, withWhat } from '../lab/sliders.js';
import { dareAt, pricePaid, reach } from '../lab/dare.js';
import { MEASURES, judgedBeside } from '../lab/measures.js';
import { waitAt } from '../lab/numbers.js';
import { word } from '../words/index.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';

const move = (made, k, before, now, answers = 1) => ({ made, k, before: { answers, change: before }, now: { answers, change: now } });

test('what helps alone may harm beside another change, and it is said which one', () => {
  const at = c => waitAt(1, 0, c).words;
  assert.ok(at({ share: 8 }) > 2.5 * at({}) && at({ bits: 2, share: 8 }) < at({ bits: 2 }));
  const t = together(move(0, 'share', { bits: 2 }, { bits: 2, share: 8 })); assert.equal(t.by, 'bits'); assert.ok(t.alone > 2.5 && t.here < 1);
  const w = whyAt(move(0, 'share', { road: 15, bits: 8 }, { road: 15, bits: 8, share: 8 }));
  assert.ok(w.ms > w.was && w.parts.find(p => p.longest).id === 'talk' && w.parts.find(p => p.longest).layer === 'machine'); assert.match(w.says.join(' '), /As the only change it helps: 2\.\d times as fast\. Beside your road it does not/);
  assert.match(w.says[0], new RegExp(`^${word('lab.why.slower', { why: '' })}`), 'and that it is slower comes first'); assert.doesNotMatch(whyAt(move(0, 'road', {}, { road: 15 })).says[0], /Slower/);
  assert.equal(together(move(0, 'road', {}, { road: 15 })), null, 'alone there is nothing to compare');
});

test('every slider beside every other: the parts are the time, the words are whole and few, and the longest part lies at a layer', () => {
  for (const [m, x] of MACHINES.entries()) { const ks = Object.keys(changes(x.id)), end = k => [0, 1].map(t => valueAt(k, t)).filter(v => v !== PULL[k].start).at(-1);
    for (const answers of [1, 32]) for (const a of ks) for (const b of [null, ...ks.filter(b => b !== a)]) {
      const before = b ? { [b]: end(b) } : {}, now = { ...before, [a]: end(a) }, w = waitAt(answers, m, now), d = whyAt(move(m, a, before, now, answers));
      if (!d) { assert.ok(w.none || w.limit === 'lost' || waitAt(answers, m, before).limit === 'lost', `${x.id} ${a} ${b}`); continue; }
      if (!d.parts) { assert.equal(a, 'months', 'only time changes no part'); assert.doesNotMatch(d.says.join(' '), /undefined|NaN|[{}]/); continue; }
      assert.ok(Math.abs(d.ms - w.ms) < 1e-6 && Math.abs(d.parts.reduce((s, p) => s + p.ms, 0) - d.ms) < 0.01 * d.ms, `${x.id} ${a} ${b}`);
      const said = d.says.join(' '); assert.ok(d.says.length >= 1 && d.says.length <= 3 && said.split(' ').length <= 40, said); assert.doesNotMatch(said, /undefined|NaN|[{}]|\b0\.0 ms/, `${x.id} ${a} ${b}: ${said}`);
      for (const [, x1, x2] of said.matchAll(/([\d.,]+)(?: ms a word now| joules a word| joules), not ([\d.,]*\d)/g)) assert.notEqual(x1, x2, `${x.id} ${a} ${b}: ${said}`);
      assert.ok(d.parts.filter(p => p.longest).length === 1 && d.parts.find(p => p.longest).layer, `${x.id} ${a} ${b}`);
      if (w.limit === 'slows' && d.parts.some(p => p.id === 'hot')) assert.equal(d.parts.find(p => p.longest).id, 'hot', 'what is red is the problem that is named');
    }
    if (!x.job) for (const n of [2, 32]) { const d = whyAt({ made: m, k: 'answers', before: { answers: 1, change: {} }, now: { answers: n, change: {} } }); assert.ok(d && !/[{}]/.test(d.says.join(' '))); }
  }
});

/* "0.5 joules, not 0.5": whoever reads that takes the lab for broken. Every slider of every machine, a little and a lot, by itself and beside another, at several numbers of answers */
test('no sentence sets two numbers against each other that read the same: it is about as before, or there is one digit more', () => {
  const alike = [], look = (said, where) => { for (const s of said.split(/(?<=[.?!])\s/)) {
    const of = s.replace(/\b(all )?\d+ (are served|answers|at once|of \d+)|\ball \d+/g, '').match(/\d[\d.,]*\d|\d/g) ?? [];   // how many answers there are is no such number
    if (new Set(of.map(x => Number(x.replace(/,/g, '')))).size < of.length || /undefined|NaN|[{}]|\de[+-]/.test(s)) alike.push(`${where}: ${s}`); } };
  look('A word takes 0.5 joules, not 0.50.', ''); assert.equal(alike.length, 1, 'it would be found'); alike.length = 0;
  let seen = 0;
  for (const [m, x] of MACHINES.entries()) { const ks = Object.keys(changes(x.id)), at = [0, 0.03, 0.12, 0.35, 0.5, 0.7, 0.97, 1];
    for (const answers of [1, 2, 7, 32, 95]) for (const [i, k] of ks.entries()) for (const beside of [{}, { [ks[(i + 1) % ks.length]]: valueAt(ks[(i + 1) % ks.length], 0.8) }]) {
      const all = [...new Set([PULL[k].start, ...at.map(t => valueAt(k, t))])];
      for (const [n, v] of all.entries()) for (const u of new Set([PULL[k].start, all[(n + 1) % all.length]])) { if (u === v || (ks.length < 2 && Object.keys(beside).length)) continue;
        const of = v => (v === PULL[k].start ? beside : { ...beside, [k]: v }), before = waitAt(answers, m, of(u)), now = waitAt(answers, m, of(v)), was = waitAt(answers, m), where = `${x.id}, ${answers}, ${k} ${u} to ${v}, ${JSON.stringify(beside)}`;
        const d = whyAt(move(m, k, of(u), of(v), answers)); if (d) { seen++; [...d.says, `${d.all.replace('. Before', ', before')}`, d.strip].forEach(s => look(s, where)); }
        for (const { id } of MEASURES) { const measure = MEASURES.find(q => q.id === id), rows = judgedBeside(measure, [now, before]), bare = r => r.said?.replace('≈ ', '');
          look(pricePaid(id, now, was) ?? '', where);
          if (!now.none && !before.none && Math.abs(rows[0].v / rows[1].v - 1) > 0.015 && bare(rows[0]) === bare(rows[1])) alike.push(`${where}: in the race, ${id} ${rows[0].said} twice`);
          const dare = dareAt({ id, made: m, now, was, moved: of(v), by: ['mind'], won: [], before });
          if (rows[0].said !== null && dare?.text.startsWith(word('lab.dare.worse', { was: '' }).trim())) look(`${dare.text}, now ${rows[0].said.replace('≈ ', '')}`, where); }
      }
    }
    for (const a of [1, 2, 7, 8, 32, 33, 95]) for (const b of [1, 2, 7, 8, 32, 33, 95]) if (a !== b) { const d = whyAt({ made: m, k: 'answers', before: { answers: a, change: {} }, now: { answers: b, change: {} } }); if (d) [...d.says, d.all.replace('. Before', ', before'), d.strip].forEach(s => look(s, `${x.id}, answers ${a} to ${b}`)); }
  }
  assert.ok(seen > 1000, `${seen} moves`); assert.deepEqual(alike.slice(0, 12), [], `${alike.length} of them`);
});

test('with more than one layer changed it is the visitor\'s machine, and the dare asks for more for as long as there is a way', () => {
  const set = { ...asItIs(), road: 15, bits: 4 }, change = changeOf('today', set), now = waitAt(1, 0, change), was = waitAt(1);
  assert.equal(withWhat(Object.keys(change), set), word('lab.frame.yours')); assert.notEqual(withWhat(['road'], set), word('lab.frame.yours'));
  assert.ok(now.words > 6 * was.words && reach('speed', 0, 1) >= now.words / was.words);
  const dare = (c, by) => dareAt({ id: 'speed', made: 0, now: waitAt(1, 0, c), was, moved: c, by, won: [] });
  const two = dare({ road: 5, bits: 8 }, ['package', 'mind']); assert.ok(two.won && !two.met && two.goal === 4 * was.all, two.text); assert.match(two.text, /Four times/);
  const far = dare(change, ['package', 'mind']); assert.ok(far.won && far.met); assert.match(far.text, /6 times/);
});

test('what a browser kept is taken up again, and nothing that no slider can be set to', () => {
  assert.deepEqual(settable({ road: 15, bits: 4 }), { road: 15, bits: 4 });
  assert.deepEqual(settable({ road: 99, bits: 5, answers: 9, nonsense: 1, share: '8', supply: NaN }), {});
});

test('back at one answer nothing is said of several', () => {
  for (const [made] of MACHINES.entries()) { const w = whyAt({ made, k: 'answers', before: { answers: 4, change: {} }, now: { answers: 1, change: {} } }); if (w) assert.doesNotMatch(w.says.join(' '), /\b1 are|Each/); }
});

test('a pull that does next to nothing says why: what it shortens, and how little of a word that is; and one thing is said first', () => {
  const parts = Object.values({ road: 'reading', sums: 'adding', slow: 'slow adding', rest: 'other work', hot: 'cooling', slows: 'waiting for power', talk: 'meeting' });
  let vain = 0;
  for (const [m, x] of MACHINES.entries()) for (const k of Object.keys(changes(x.id))) if (k !== 'months') for (const answers of [1, 8, 40, 95]) for (const beside of m ? [{}] : [{}, { road: 15 }, { bits: 4 }]) for (const t of [0, 0.3, 0.6, 1]) {
    const v = valueAt(k, t); if (v === PULL[k].start || k in beside) continue;
    const d = whyAt(move(m, k, beside, { ...beside, [k]: v }, answers)); if (!d) continue;
    const where = `${x.id}, ${answers}, ${k} ${v}: ${d.says.join(' / ')}`, shorter = d.parts.filter(p => p.ms < p.was).sort((a, b) => a.ms - a.was - b.ms + b.was);
    if (Math.abs(d.ms / d.was - 1) < 0.015) { vain++; assert.doesNotMatch(where, /hardly matters/); }
    const only = where.match(/only shortens ([a-z ]+), and that is/); if (only) { assert.ok(parts.includes(only[1])); assert.equal(shorter[0].name, only[1], where); assert.ok(shorter[0].ms < 0.6 * d.ms && !shorter[0].longest, where); }
    if (/No part of/.test(where)) assert.ok(!shorter.length || shorter[0].was - shorter[0].ms < 0.001 * d.was, where);
    if (/as much longer/.test(where)) { const longer = Math.max(...d.parts.map(p => p.ms - p.was)), by = shorter[0].was - shorter[0].ms; assert.ok(longer > 0.6 * by && longer < 1.6 * by, where); }
    const only_ = where.match(/ is ([≈ \d.]+) ms shorter, and [a-z ]+ only ([\d.]+) ms longer/); if (only_) assert.ok(Number(only_[1].replace('≈ ', '')) > Number(only_[2]), where);   // "only" is less
  }
  assert.ok(vain > 20, `${vain} of them`);
  const { says: slower, asks } = whyAt(move(0, 'supply', {}, { supply: 0.8 })); assert.equal(asks, word('whole.asked.slower')); assert.equal(whyAt(move(0, 'road', {}, { road: 5 })).asks, null); assert.match(slower[0], /^Slower\. But \d+ joules/, 'what it is good for comes before why'); assert.equal(slower.length, 2);
});

const browser = await open().catch(() => null); after(() => browser?.close());
test('under the picture one thing is said and the rest is asked for: the answer comes in the place of the question', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    await page.goto(`${server.url}?batch=1#switch-stack`); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 120000 });
    await page.evaluate(() => window.__lab.pull('supply', 0.8));
    const ask = page.locator('.caption .did button.look'); await ask.waitFor({ timeout: 60000 });
    const first = await page.innerText('.caption .did p'); assert.match(first, new RegExp(`^Slower\\. But .*${word('whole.asked.slower').replace('?', '\\?')}$`)); assert.doesNotMatch(first, /Other work/);
    await ask.click(); const then = await page.innerText('.caption .did p'); assert.match(then, /^Slower\. But .*Other work takes/); assert.equal(await ask.count(), 0);
  } finally { await page.close(); server.close(); }
});
