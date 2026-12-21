/* The system's own rules. A rule that only stands in a document is forgotten as the lab grows, so each is held here:
   one home for each kind of thing, every address whole, nothing visible written in code, and never too much to read. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLACES, ADDRESSES, ROUTES, find, standing } from '../lab/atlas.js';
import { map } from '../lab/map.mjs';
import { valuesAt, PULL } from '../lab/numbers.js';
import { ENGLISH, LANGUAGES, everyString, speak, word, wordsAt, labelsOf, part } from '../words/index.js';
import { FACTS } from '../engines/data/facts.js';
import { index, search } from '../kit/find.js';
import { LEVEL_IDS } from '../kit/levels.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const files = (dir = ROOT) => readdirSync(dir).filter(n => !['.git', 'node_modules', 'vendor', 'shots'].includes(n)).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? files(p) : [relative(ROOT, p)]; });
const read = p => readFileSync(join(ROOT, p), 'utf8');
const ALL = files(), KB = list => list.reduce((n, p) => n + statSync(join(ROOT, p)).size, 0) / 1024;
const V = valuesAt({ supply: 1.2, alive: 200, heat: 44, passes: true, reads: '0' });

test('every address is whole: it stands somewhere, says everything, asks and leads on', () => {
  for (const a of ADDRESSES) {
    const w = wordsAt(a.address), at = a.address;
    assert.equal(standing(...a.at), a, at);
    for (const k of ['name', 'lead', 'keeps', 'guess']) assert.ok(typeof w[k] === 'string' && w[k], `${at} has no ${k}`);
    assert.ok(w.body.length && w.lead.length < 130, at);
    assert.match(word(`lab.questions.${a.q}`), /\?$/, at);
    assert.equal(w.asks.length, a.leads.length, `${at}: one place to lead to for each question`);
    assert.ok(a.leads.length, `${at} is a dead end`);
    a.leads.forEach((to, i) => { assert.notEqual(find(to), a); assert.match(w.asks[i], /\?$/); });
    w.sources.forEach(s => assert.ok(s, `${at}: a source with no name`));
  }
  const order = ADDRESSES.map(a => a.at[0] * 100 + a.at[1]);
  assert.deepEqual(order, [...order].sort((a, b) => a - b), 'in the order the dive meets them');
  for (const p of PLACES) { assert.ok(p.levels.real, `${p.id}: every visit starts at Real`); assert.deepEqual(Object.keys(ENGLISH[p.id].levels).sort(), Object.keys(p.levels).sort(), `${p.id}: words and atlas list the same levels`); }
  for (const r of Object.values(ROUTES)) r.forEach(find);
  assert.deepEqual(Object.keys(ENGLISH).sort(), ['lab', ...PLACES.map(p => p.id)].sort(), 'one file of words a place');
});

test('no number is typed into a sentence, and every brace can be filled', () => {
  for (const a of ADDRESSES) {
    const w = wordsAt(a.address);
    for (const t of [w.lead, ...w.body, w.turn ?? '', w.keeps, w.guess]) {
      for (const [, k] of t.matchAll(/\{(\w+)\}/g)) assert.ok(k in V || k in PULL, `${a.address}: {${k}}`);
      assert.doesNotMatch(t.replace('2 nm test chip', '').replace('27 °C', ''), /\d\s?(nm|V|mV|µA|pJ|%|°C)/, `${a.address} types a number`);
    }
  }
});

test('a word tied to a name on the picture is tied to one that is there', () => {
  for (const a of ADDRESSES) for (const t of [wordsAt(a.address).lead, ...wordsAt(a.address).body, wordsAt(a.address).turn ?? '']) for (const [, w, id] of t.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) assert.ok((id ?? w) in labelsOf(a.place), `${a.address}: ${id ?? w}`);
  for (const p of PLACES) for (const k of Object.keys(ENGLISH[p.id].parts ?? {})) { const s = part(p.id, k, { ...V, supply: '1.20 V', n: 1, of: 2, volts: '1.10 V', width: '9 nm', pitch: 9 }); assert.doesNotMatch(s.name + s.line, /[{}]/, `${p.id}.${k}`); }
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

test('search finds a place by its name, by a part, and by a word in its text', () => {
  const list = index(), top = t => search(list, t)[0]?.address;
  assert.equal(top('city of blocks'), 'blocks/real');
  assert.equal(top('cutaway gate'), 'gate/cutaway');
  assert.match(top('oxide') ?? top('insulating skin'), /^switch\//);
  assert.match(top('red blood cell'), /^wiring\//);
  assert.ok(search(list, "moore's law").some(f => f.address === 'switch/idea'));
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
  /* a file or a page named in a comment is really there */
  for (const f of ALL.filter(f => /\.(js|mjs|css)$/.test(f))) for (const [, named] of read(f).matchAll(/\b((?:docs|kit|places|engines|words|lab|tests)\/[\w./-]+\.(?:js|mjs|md|css))\b/g)) assert.ok(existsSync(join(ROOT, named)) || /Old repo|before-zero|old lab|focusxyz11/i.test(read(f)), `${f} names ${named}, which is not there`);
});
