import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const lines = (path) => read(path).trimEnd().split('\n').length;

const TOP_LEVEL = new Set([
  '.git', '.github', '.gitignore', 'node_modules', 'package.json', 'package-lock.json',
  'LICENSE', 'README.md', 'CLAUDE.md', 'CONTRIBUTING.md', 'CNAME', 'index.html',
  'docs', 'engines', 'kit', 'places', 'sandbox', 'tests'
]);
const DOCS = ['ARCHITECTURE.md', 'DECISIONS.md', 'INVENTORY.md', 'LEVELS.md'];
const LIMITS = { 'README.md': 80, 'CLAUDE.md': 100, 'docs/DECISIONS.md': 600 };
const DOC_LIMIT = 250;
const STATUS = /\b(Standard|Proposal|Open|History)\b/;
const markdown = ['README.md', 'CLAUDE.md', 'CONTRIBUTING.md', ...DOCS.map((d) => `docs/${d}`)];

test('nothing stands outside the structure at the top level', () => {
  /* what git ignores (screenshots, installed packages) never reaches the repo, so it is not checked */
  const ignored = new Set(readFileSync(join(root, '.gitignore'), 'utf8').split('\n').map(l => l.trim().replace(/\/$/, '')).filter(Boolean));
  const extra = readdirSync(root).filter((name) => !TOP_LEVEL.has(name) && !ignored.has(name));
  assert.deepEqual(extra, [], `not part of the structure: ${extra.join(', ')} (README.md, "Layout")`);
});

test('docs holds exactly the four documents', () => {
  assert.deepEqual(readdirSync(join(root, 'docs')).sort(), DOCS);
});

test('documents stay short', () => {
  for (const path of markdown) {
    const limit = LIMITS[path] ?? DOC_LIMIT;
    assert.ok(lines(path) <= limit, `${path} has ${lines(path)} lines; the limit is ${limit}`);
  }
});

test('README is the front door: the picture, every document, and the bar kept in CONTRIBUTING.md', () => {
  const readme = read('README.md');
  for (const doc of DOCS) assert.ok(readme.includes(`(docs/${doc})`), `README.md does not link docs/${doc}`);
  for (const [, src] of readme.matchAll(/<img src="([^"]+)"/g)) assert.ok(existsSync(join(root, src)), `README.md shows ${src}, which does not exist`);
  assert.ok(readme.includes('(CONTRIBUTING.md)'), 'README.md points to CONTRIBUTING.md');
  assert.doesNotMatch(readme, /^#+ .*\b(rules|the bar)\b/im, 'the rules and the bar live in CONTRIBUTING.md, not in the README');
});

test('every relative link points at a file that exists', () => {
  for (const path of markdown) {
    for (const [, target] of read(path).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const file = resolve(root, dirname(path), target.split('#')[0]);
      assert.ok(existsSync(file), `${path} links ${target}, which does not exist`);
    }
  }
});

test('the direction keeps the standard, proposals and open questions apart', () => {
  for (const path of ['docs/ARCHITECTURE.md', 'docs/LEVELS.md']) {
    for (const [, heading] of read(path).matchAll(/^## (.+)$/gm)) {
      assert.match(heading, STATUS, `${path}: "${heading}" must say Standard, Proposal, Open or History`);
    }
  }
});

test('only kit/styles.js holds colours', () => {
  const scan = dir => readdirSync(join(root, dir), { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? (e.name === 'vendor' ? [] : scan(join(dir, e.name))) : /\.(js|css|html)$/.test(e.name) ? [join(dir, e.name)] : []);
  const files = ['kit', 'engines', 'places'].filter(d => existsSync(join(root, d))).flatMap(scan);
  if (existsSync(join(root, 'index.html'))) files.push('index.html');
  for (const file of files.filter(f => f !== join('kit', 'styles.js'))) {
    const found = read(file).match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\(|hsla?\(/i);
    assert.equal(found, null, `${file} names a colour (${found?.[0]}); colours live only in kit/styles.js`);
  }
});

test('every place has an entry file', () => {
  const places = join(root, 'places');
  if (!existsSync(places)) return;
  for (const name of readdirSync(places)) {
    if (!statSync(join(places, name)).isDirectory()) continue;
    assert.ok(existsSync(join(places, name, 'index.js')), `places/${name}/ has no index.js`);
  }
});

test('an issue form for each kind of work, labelled as CLAUDE.md names it', () => {
  const labels = readFileSync(join(root, 'CLAUDE.md'), 'utf8').match(/Labels: (.+)\./)[1];
  for (const [form, label] of [['task', 'task'], ['discuss', 'to-discuss'], ['decide', 'to-decide']]) {
    const src = readFileSync(join(root, '.github', 'ISSUE_TEMPLATE', `${form}.yml`), 'utf8');
    assert.match(src, new RegExp(`^labels: \\[${label}\\]$`, 'm'), `${form}.yml is labelled ${label}`);
    assert.ok(labels.includes('`' + label + '`'), `CLAUDE.md lists the label ${label}`);
  }
});
