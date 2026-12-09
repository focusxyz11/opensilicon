/* Guards: what went wrong in the old repo, made impossible here.
   - Each view grew its own shell and style       → one stage, one column contract, colours only in the tokens.
   - 111 engines in many shapes, some duplicated   → one engine contract, every engine runs headless.
   - Rules lived in 900 KB of documents            → rules live in tests; documents and files stay short.
   - Drawing mixed with computing                  → the kernel draws nothing; columns never import engines. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { SYSTEM_IDS, LEVEL_IDS } from '../kernel/levels.js';
import { PLACE_IDS } from '../kernel/places.js';
import { checkEngine, runEngine, loadEngines, defaults } from '../kernel/engines.js';
import { checkColumn } from '../stage/contract.js';
import { parseAddress, addressOf, stepLevel } from '../stage/address.js';

const root = new URL('..', import.meta.url).pathname;
const walk = d => !existsSync(d) ? [] : readdirSync(d).flatMap(n => {
  const p = join(d, n);
  if (n === 'node_modules' || n.startsWith('.git')) return [];
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const files = (dir, exts) => walk(join(root, dir)).filter(f => exts.includes(extname(f)));
const rel = f => relative(root, f);

test('every column keeps the contract', async () => {
  for (const s of SYSTEM_IDS) {
    const f = join(root, 'columns', s, 'index.js');
    assert.ok(existsSync(f), `columns/${s}/index.js is missing`);
    assert.deepEqual(checkColumn(await import(f), s), [], `columns/${s}`);
  }
  assert.deepEqual(checkColumn(await import(join(root, 'island', 'index.js')), 'island'), [], 'island');
});

test('every place lists its engines, and every engine keeps the contract', async () => {
  for (const p of PLACE_IDS) {
    const f = join(root, 'places', p, 'index.js');
    assert.ok(existsSync(f), `places/${p}/index.js is missing`);
    const { engines } = await import(f);
    assert.ok(Array.isArray(engines), `places/${p}/index.js must export engines`);
    for (const e of engines) {
      assert.deepEqual(checkEngine(e), [], e?.id || p);
      assert.equal(e.place, p, `${e.id} is listed by places/${p} but says place "${e.place}"`);
    }
  }
  const all = await loadEngines();
  assert.equal(new Set(all.map(e => e.id)).size, all.length, 'engine ids are unique');
});

test('every engine runs headless at every level it declares, and refuses inputs out of range', async () => {
  for (const e of await loadEngines()) {
    for (const l of e.levels) {
      const out = runEngine(e, {}, l);
      assert.ok(Object.keys(out.values).length, `${e.id} at ${l}: no values`);
    }
    const [k, spec] = Object.entries(e.inputs)[0] || [];
    if (k) assert.throws(() => runEngine(e, { [k]: spec.range[1] + Math.abs(spec.range[1]) + 1 }), RangeError, `${e.id}: ${k} out of range must throw`);
    const undeclared = LEVEL_IDS.find(l => !e.levels.includes(l));
    if (undeclared) assert.throws(() => runEngine(e, defaults(e), undeclared), RangeError);
  }
});

test('the switch swings about 60 mV per tenfold at room temperature', async () => {
  const swing = (await import('../places/switch/engines/swing.js')).default;
  const { values } = runEngine(swing, { temperature: 300, ideality: 1 });
  assert.ok(Math.abs(values.swing - 59.5) < 0.1, `got ${values.swing}`);
});

test('the address: island, cells, unknown places, and the level move held at the ends', () => {
  assert.deepEqual(parseAddress(''), { view: 'island' });
  assert.deepEqual(parseAddress('#/'), { view: 'island' });
  assert.deepEqual(parseAddress('#/switch'), { view: 'cell', place: 'switch', level: 'intuition' });
  assert.deepEqual(parseAddress('#/fab/exact'), { view: 'cell', place: 'fab', level: 'exact' });
  assert.equal(parseAddress('#/nowhere/exact').view, 'island');
  assert.equal(addressOf('chip', 'ensemble'), '#/chip/ensemble');
  assert.equal(stepLevel('principle', -1), 'principle');
  assert.equal(stepLevel('exact', 1), 'ensemble');
  assert.equal(stepLevel('ensemble', 1), 'ensemble');
});

test('the kernel draws nothing and imports no drawing', () => {
  for (const f of files('kernel', ['.js'])) {
    const src = readFileSync(f, 'utf8');
    assert.ok(!/\bdocument\.|\bwindow\./.test(src), `${rel(f)} touches the page`);
    assert.ok(!/from ['"]\.\.\/(columns|stage|island)\//.test(src), `${rel(f)} imports drawing code`);
  }
});

test('one renderer: only stage/world.js makes one; columns, places and the island draw through ctx.world', () => {
  for (const f of [...files('columns', ['.js']), ...files('island', ['.js']), ...files('places', ['.js']), ...files('stage', ['.js'])]) {
    if (rel(f) === 'stage/world.js') continue;
    const src = readFileSync(f, 'utf8');
    assert.ok(!/WebGLRenderer|getContext\(['"](webgl|2d)/.test(src), `${rel(f)} makes a renderer of its own`);
    assert.ok(!/assets\/vendor\/three/.test(src) || rel(f) === 'stage/kit.js', `${rel(f)} imports three.js directly: use ctx.world.THREE`);
  }
});

test('columns and the island never import an engine: they get engines through ctx', () => {
  for (const f of [...files('columns', ['.js']), ...files('island', ['.js'])]) {
    assert.ok(!/places\/[^'"]*\/engines\//.test(readFileSync(f, 'utf8')), `${rel(f)} imports an engine directly`);
  }
});

test('colours live only in assets/tokens.css', () => {
  const hex = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])/;
  const css = [...files('assets', ['.css']), ...files('columns', ['.css']), ...files('stage', ['.css']), ...files('island', ['.css']), ...files('places', ['.css'])]
    .filter(f => rel(f) !== 'assets/tokens.css');
  for (const f of css) {
    readFileSync(f, 'utf8').split('\n').forEach((line, i) =>
      assert.ok(!hex.test(line) && !/rgba?\(/.test(line), `${rel(f)}:${i + 1} has a colour; name it in assets/tokens.css`));
  }
  const codeColour = /['"`]#[0-9a-fA-F]{6}['"`]|\b0x[0-9a-fA-F]{6}\b/;
  for (const f of [...files('columns', ['.js']), ...files('stage', ['.js']), ...files('island', ['.js']), ...files('places', ['.js'])]) {
    assert.ok(!codeColour.test(readFileSync(f, 'utf8')), `${rel(f)} has a colour; use a palette name from assets/tokens.css (kit.mat('metal'))`);
  }
});

test('documents stay short: the rules live in tests', () => {
  const lines = f => readFileSync(join(root, f), 'utf8').split('\n').length;
  assert.ok(lines('README.md') <= 80, 'README.md is the whole rulebook on one page (80 lines)');
  assert.ok(lines('CLAUDE.md') <= 100, 'CLAUDE.md stays under 100 lines');
  const docs = files('docs', ['.md']);
  assert.ok(docs.length <= 4, `docs/ holds at most 4 documents (has ${docs.length})`);
  for (const f of docs) assert.ok(readFileSync(f, 'utf8').split('\n').length <= 600, `${rel(f)} is over 600 lines`);
});

test('no source file grows into a monolith (800 lines)', () => {
  for (const f of [...files('kernel', ['.js']), ...files('stage', ['.js']), ...files('columns', ['.js', '.css']), ...files('island', ['.js', '.css']), ...files('places', ['.js'])]) {
    const n = readFileSync(f, 'utf8').split('\n').length;
    assert.ok(n <= 800, `${rel(f)} has ${n} lines: split it by what it draws or computes`);
  }
});

test('the lab never imports from the sandbox', () => {
  for (const f of [...files('kernel', ['.js']), ...files('stage', ['.js']), ...files('columns', ['.js']), ...files('island', ['.js']), ...files('places', ['.js']), join(root, 'index.html')]) {
    assert.ok(!/sandbox\//.test(readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')), `${rel(f)} reaches into sandbox/`);
  }
});
