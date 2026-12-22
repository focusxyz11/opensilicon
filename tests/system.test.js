/* The system's own rules. A rule that only stands in a document is forgotten as the lab grows, so each is held here:
   one home for each kind of thing, every address whole, nothing visible written in code, and never too much to read. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLACES, ADDRESSES, FOLLOWED, FINDINGS, FOLLOWS, QUESTIONS, placesOf, find, standing } from '../lab/atlas.js';
import { startOf, elsewhere } from '../kit/visit.js';
import { map } from '../lab/map.mjs';
import { valuesAt, PULL } from '../lab/numbers.js';
import { ENGLISH, LANGUAGES, everyString, speak, word, wordsAt, labelsOf, part } from '../words/index.js';
import { FACTS } from '../engines/data/facts.js';
import { runEngine } from '../engines/contract.js';
import { index, search } from '../kit/find.js';
import { START, MEMORIES, JOB_IDS, codeOf, readCode, judged, worst, nameOf, kinOf, addsOf } from '../lab/machine.js';
import { plateAt } from '../kit/words.js';
import { LEVEL_IDS } from '../kit/levels.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const files = (dir = ROOT) => readdirSync(dir).filter(n => !['.git', 'node_modules', 'vendor', 'shots'].includes(n)).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? files(p) : [relative(ROOT, p)]; });
const read = p => readFileSync(join(ROOT, p), 'utf8');
const ALL = files(), KB = list => list.reduce((n, p) => n + statSync(join(ROOT, p)).size, 0) / 1024;
const V = valuesAt({ supply: 1.2, alive: 200, heat: 44, passes: true, reads: '0', least: 1.02, most: 1.15 });

test('every address is whole: it stands somewhere, says everything, asks and leads on', () => {
  for (const a of FINDINGS) {
    const w = wordsAt(a.address), at = a.address;
    assert.equal(standing(...a.at, a.follow), a, at);
    for (const k of ['name', 'lead', 'keeps', 'guess']) assert.ok(typeof w[k] === 'string' && w[k], `${at} has no ${k}`);
    assert.ok(w.body.length && w.lead.length < 130, at);
    assert.equal(w.asks.length, a.leads.length, `${at}: one place to lead to for each question`);
    assert.ok(a.leads.length, `${at} is a dead end`);
    a.leads.forEach((to, i) => { assert.notEqual(find(to), a); assert.match(w.asks[i], /\?$/); });
    w.sources.forEach(s => assert.ok(s, `${at}: a source with no name`));
  }
  const order = ADDRESSES.map(a => a.at[0] * 100 + a.at[1]);
  assert.deepEqual(order, [...order].sort((a, b) => a - b), 'in the order the dive meets them');
  for (const p of PLACES) { assert.ok(p.levels.real, `${p.id}: every visit starts at Real`); assert.deepEqual(Object.keys(ENGLISH[p.id].levels).sort(), Object.keys(p.levels).sort(), `${p.id}: words and atlas list the same levels`); }
  /* what can be followed can be followed everywhere, and at every level there is something to say */
  for (const f of FOLLOWS) for (const p of PLACES) { assert.ok(p.follow?.[f]?.real, `${f} is lost at ${p.id}`); for (const a of ADDRESSES.filter(a => a.place === p.id)) assert.equal(standing(...a.at, f).follow, f); assert.deepEqual(Object.keys(ENGLISH[p.id].follow[f]).sort(), Object.keys(p.follow[f]).sort(), `${p.id}: words and atlas follow ${f} at the same levels`); }
  assert.deepEqual(Object.keys(ENGLISH).sort(), ['lab', 'questions', ...PLACES.map(p => p.id)].sort(), 'one file of words a place');
});

test('no number is typed into a sentence, and every brace can be filled', () => {
  for (const a of FINDINGS) {
    const w = wordsAt(a.address);
    for (const t of [w.lead, ...w.body, w.turn ?? '', w.keeps, w.guess]) {
      for (const [, k] of t.matchAll(/\{(\w+)\}/g)) assert.ok(k in V || k in PULL, `${a.address}: {${k}}`);
      assert.doesNotMatch(t.replace('2 nm test chip', '').replace('27 °C', ''), /\d\s?(nm|V|mV|µA|pJ|%|°C)/, `${a.address} types a number`);
    }
  }
});

test('a word tied to a name on the picture is tied to one that is there', () => {
  for (const a of FINDINGS) for (const t of [wordsAt(a.address).lead, ...wordsAt(a.address).body, wordsAt(a.address).turn ?? '']) for (const [, w, id] of t.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) assert.ok((id ?? w) in labelsOf(a.place), `${a.address}: ${id ?? w}`);
  for (const p of PLACES) for (const k of Object.keys(ENGLISH[p.id].parts ?? {})) { const s = part(p.id, k, { ...V, supply: '1.20 V', n: 1, of: 2, volts: '1.10 V', need: '40%', width: '9 nm', pitch: 9 }); assert.doesNotMatch(s.name + s.line, /[{}]/, `${p.id}.${k}`); }
});

test('nothing visible is written in code: every word lives in words/', () => {
  for (const p of ALL.filter(p => /^(kit|places|lab)\/.*\.js$/.test(p))) {
    const code = read(p).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '').replace(/throw new \w+\([^;]*;/g, '');
    for (const [, s] of code.matchAll(/(?:text|name|line|title|placeholder|textContent)\s*[:=]\s*['"`]([^'"`]*)['"`]/g)) assert.doesNotMatch(s, /[A-Za-z]{3,} [a-z]{2,}|^[A-Z][a-z]{2,}/, `${p} writes "${s}"`);
    for (const [, s] of code.matchAll(/el\('\w+', '[^']*', ['"`]([^'"`]+)['"`]/g)) assert.fail(`${p} writes "${s}"`);
  }
});

test('a language may be partial and never breaks what it does not translate', async () => {
  for (const code of LANGUAGES.filter(c => c !== 'en')) for (const f of readdirSync(join(ROOT, 'words', code))) {
    const own = (await import(`../words/${code}/${f}`)).default, base = ENGLISH[f.replace('.js', '')];
    const walk = (a, b, at) => { for (const [k, v] of Object.entries(a)) { assert.ok(b?.[k] !== undefined, `${code}/${f}: ${at}${k} is not in English`); if (typeof v === 'object') walk(v, b[k], `${at}${k}.`); else assert.deepEqual([...v.matchAll(/\{\w+\}/g)].map(String).sort(), [...b[k].matchAll(/\{\w+\}/g)].map(String).sort(), `${code}/${f}: ${at}${k} lost a number`); } };
    walk(own, base, '');
  }
  await speak('test');
  assert.match(wordsAt('gate/idea').name, /^⟦.*⟧$/);
  await speak('xx');
  assert.equal(wordsAt('gate/idea').name, ENGLISH.gate.levels.idea.name, 'a language we do not have is English');
  await speak('en');
  assert.equal(JSON.stringify(everyString(ENGLISH, s => s)), JSON.stringify(ENGLISH), 'strings only');
});

test('there is no way laid out: from anywhere everything can be reached, and no visit has to begin like the last', () => {
  for (const a of FINDINGS) { const seen = new Set([a.address]), next = [a.address]; while (next.length) for (const to of find(next.pop()).leads) if (!seen.has(to)) { seen.add(to); next.push(to); } assert.ok(seen.size >= FINDINGS.length * 0.7, `from ${a.address} the questions lead to only ${seen.size} of ${FINDINGS.length}`); }
  let n = 0; const roll = () => (n = (n * 16807 + 11) % 2147483647) / 2147483647, met = [], starts = [];
  assert.equal(startOf({ met, starts }, roll), 'chips/real', 'the first visit begins among the chips');
  for (let i = 0; i < 40; i++) { const s = startOf({ met, starts: ['chips/real', ...starts] }, roll); assert.equal(find(s).level, 'real'); assert.ok(!starts.slice(-5).includes(s)); starts.push(s); }
  assert.ok(new Set(starts).size > 8);
  assert.ok(!elsewhere(['gate/idea'], ['gate/real'], 3, roll).includes('gate/idea'), 'what is not met yet comes first');
  assert.equal(new Set(elsewhere([], [], 3, roll).map(a => find(a).place)).size, 3);
});

test('no question owns a place: several wait in each, most are met in several, and none is ever answered', async () => {
  const ids = QUESTIONS.map(q => q.id);
  assert.deepEqual(Object.keys(ENGLISH.questions).sort(), [...ids].sort(), 'words and atlas list the same questions');
  assert.deepEqual(ALL.filter(f => f.startsWith('questions/')).sort(), ids.map(i => `questions/${i}.js`).sort(), 'one picture a question');
  for (const p of PLACES) {
    const at = Object.entries(p.asks);
    assert.ok(at.length >= 2 && at.length <= 4, `${p.id}: a few questions, never one and never a wall of them`);
    for (const [q, [x, y]] of at) { assert.ok(ids.includes(q), q); assert.ok(Math.abs(x) <= 0.42 && y >= -0.12 && y <= 0.38, `${p.id}: ${q} lies on the caption or off the page`); }
    for (const [a, [x, y]] of at) for (const [b, [u, v]] of at) assert.ok(a === b || Math.hypot(x - u, y - v) > 0.12, `${p.id}: ${a} and ${b} lie on each other`);
  }
  assert.ok(ids.filter(q => placesOf(q).length > 1).length >= ids.length * 0.6);
  for (const q of QUESTIONS) {
    assert.ok(placesOf(q.id).length, `${q.id} is felt nowhere`);
    for (const m of q.meets) assert.ok(ids.includes(m) && m !== q.id);
    const say = k => word(`questions.${q.id}.${k}`), card = (await import(`../questions/${q.id}.js`)).default;
    assert.match(say('ask'), /\?$/); assert.match(say('open'), /\?$/);
    /* its challenge can be met, is not met at the start, and is judged by an engine or by nobody */
    const judge = i => (card.engine ? runEngine(card.engine, i) : card.run(i)), first = judge(card.input(...card.start)), grid = [...Array(41).keys()].map(k => k / 40);
    assert.ok(!first.passes, `${q.id} is won before it is touched`);
    const won = (card.two ? grid.flatMap(u => grid.map(v => [u, v])) : grid.map(u => [u, 0.5])).filter(([u, v]) => judge(card.input(u, v)).passes);
    assert.ok(won.length, `${q.id} cannot be met`);
    for (const [u, v] of [card.start, won[0]]) { const i = card.input(...[u, v].concat(0.5).slice(0, 2)), r = card.read(judge(i), (k, f) => word(`questions.${q.id}.${k}`, f), i); assert.ok(r.reads.length && typeof r.said === 'string', q.id); for (const [n, k] of r.reads) { assert.ok(n); say(`reads.${k}`); } }
  }
});

test('a machine of one\'s own is an idea, never Real; no machine is best at every job, and one can be found that runs them all', () => {
  for (const p of PLACES) if (p.invent) { assert.equal(p.invent, 'idea'); assert.ok(p.levels.idea); assert.match(wordsAt(`${p.id}/idea`).guess, /nobody has built/); }
  const every = []; for (let cells = 0; cells < 2 ** MEMORIES.length; cells++) for (const currents of [0, 1]) for (const nearer of [0, 1, 2]) for (const outAdds of [0, 1]) for (const skip of [0, 1]) every.push({ cells, currents, nearer, outAdds, skip });
  for (const m of every) { assert.deepEqual(readCode(codeOf(m)), m, 'an address is the whole machine'); assert.doesNotMatch(nameOf(m), /[{}]| {2}/); }
  for (const bad of ['', 'zz0000', 'ff0000', '1f0300', undefined]) assert.equal(readCode(bad), null);
  const all = every.map(m => ({ m, r: judged(m) })), best = JOB_IDS.map(j => all.filter(x => x.r[j].passes).reduce((a, b) => (b.r[j].values.energy < a.r[j].values.energy ? b : a)));
  assert.equal(new Set(best.map(x => codeOf(x.m))).size, JOB_IDS.length, 'every job wants another machine');
  for (const x of best) assert.ok(JOB_IDS.some(j => !x.r[j].passes || x.r[j].values.energy > 2 * Math.min(...all.filter(y => y.r[j].passes).map(y => y.r[j].values.energy))), 'the best at one job is poor at another');
  const fair = all.map(x => worst(x.r)).filter(v => v !== null);
  assert.ok(Math.min(...fair) < 40 && fair.filter(v => v < 40).length < all.length / 10, 'one for all three is there, and has to be looked for');
  assert.ok(JOB_IDS.every(j => judged(START)[j].passes && Math.abs(judged(START)[j].values.energy - 100) < 1e-9), 'it begins as today\'s');
  assert.ok(Math.abs(addsOf({ ...START, cells: 2 ** MEMORIES.length - 1 }) - 1) < 1e-9);
  /* removing a cost makes another the largest */
  assert.ok(new Set(all.flatMap(x => JOB_IDS.map(j => x.r[j].most))).size >= 4);
  for (const k of ['currents', 'outAdds', 'nearer1', 'nearer2', 'skip']) assert.match(kinOf(k), /\d/, `${k}: somebody has tried it, and measured`);
});

test('the page is one even sheet: nothing glows, fades or lies behind the words, and the picture never touches them', () => {
  const css = read('kit/style.css'), from = css.indexOf("/* reading: the visitor's own page"), page = css.slice(from, css.indexOf('/* find:', from));
  assert.ok(from > 0);
  assert.doesNotMatch(page, /gradient|mask|blur|shadow|::before/, 'no light, no haze and no soft edge on the page');
  for (const [W, H] of [[1280, 720], [1440, 900], [1920, 1080], [2560, 1440]]) {
    const right = plateAt(W, H, 1, 0), left = plateAt(W, H, -1, 0);
    for (const size of [18, 20.5, 23.5]) { const margin = Math.max(56, Math.min(W / 2 - 640, W / 2 - size * 33)), words = Math.min(size * 33, W * 0.41);
    assert.ok(margin + words < right[0] - 20 && W - margin - words > left[2] + 20, `${W}: the words reach the picture`); }
    assert.ok(plateAt(W, H, 1, 1)[3] < H * 0.62, 'the question stands under the open plate');
  }
});

test('search finds a place by its name, by a part, and by a word in its text', () => {
  const list = index(), top = t => search(list, t)[0]?.address;
  assert.equal(top('city of blocks'), 'blocks/real');
  assert.equal(top('cutaway gate'), 'gate/cutaway');
  assert.equal(top('distance is heat'), 'wiring/real+heat');
  assert.match(top('oxide') ?? top('insulating skin'), /^switch\//);
  assert.match(top('red blood cell'), /^wiring\//);
  assert.ok(search(list, "moore's law").some(f => f.ask === 'moore'));
  assert.deepEqual(search(list, 'zebra'), []);
  assert.deepEqual(search(list, '  '), []);
});

test('every fact the page cites has a name in words', () => FACTS.forEach(f => assert.ok(word(`lab.facts.${f.id}`), f.id)));

test('the map is the lab as it is now', () => assert.equal(read('MAP.md'), map(), 'MAP.md is behind: npm run map'));

test('there is little to read, and it stays little', () => {
  const docs = ALL.filter(p => p.endsWith('.md')).sort();
  assert.deepEqual(docs, ['CLAUDE.md', 'MAP.md', 'README.md'], 'direction lives in the core page, what is built in MAP.md; a new document needs the owner');
  assert.ok(KB(['CLAUDE.md']) < 2.5 && KB(['README.md']) < 4, 'CLAUDE.md and README.md stay short');
  /* to work on one place: the rules, the atlas, its words and its own code */
  const folder = { chips: 'chip', chip: 'chip', blocks: 'chip', topwires: 'chip', wiring: 'chip', lowwires: 'chip', gate: 'gate', switch: 'switch' };
  for (const p of PLACES) {
    const need = ['CLAUDE.md', 'lab/atlas.js', `words/en/${p.id}.js`, ...ALL.filter(f => f.startsWith(`places/${folder[p.id] ?? p.id}/`))];
    assert.ok(KB(need) < 60, `${p.id} takes ${KB(need).toFixed(0)} KB to read before a change; split it`);
  }
  const own = ['CLAUDE.md', 'lab/atlas.js', 'words/en/blocks.js', 'lab/machine.js', 'engines/machine.js', 'kit/bench.js', ...ALL.filter(f => f.startsWith('places/invent/'))];
  assert.ok(KB(own) < 60, `Invent takes ${KB(own).toFixed(0)} KB to read before a change; split it`);
  /* a file or a page named in a comment is really there */
  for (const f of ALL.filter(f => /\.(js|mjs|css)$/.test(f))) for (const [, named] of read(f).matchAll(/\b((?:docs|kit|places|engines|words|lab|tests)\/[\w./-]+\.(?:js|mjs|md|css))\b/g)) assert.ok(existsSync(join(ROOT, named)) || /Old repo|before-zero|old lab|focusxyz11/i.test(read(f)), `${f} names ${named}, which is not there`);
});
