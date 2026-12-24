/* The check-up: every place and every question at three sizes of window, always measured the same way, and one table at
   the end, so that two days can be laid side by side. It finds what can be measured: words, small text, texts that
   touch, what runs off the page, a picture too busy for the eyes, errors. It cannot say whether a page is good. Needs
   Playwright with Chromium:
     node tests/check.mjs [out dir] [--before old/check.json]       (npm run check) */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { ADDRESSES, MADE, QUESTIONS } from '../lab/atlas.js';

const flag = process.argv.indexOf('--before'), out = resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'check');
const before = flag > 0 ? JSON.parse(await readFile(process.argv[flag + 1], 'utf8')) : null;
const SIZES = [[1440, 900], [1100, 800], [390, 844]], WAIT = 240000;
/* from fine to worth a look, and from there to needs work */
export const LIMITS = { words: [70, 100], small: [0, 3], touch: [0, 1], off: [0, 0], busy: [5, 10] };
const HEADS = { words: 'words', small: 'small texts', touch: 'texts that touch', off: 'off the page', busy: 'busy picture' };

const load = async () => { try { return await import('playwright'); } catch { return createRequire('/opt/npm-tools/')('playwright'); } };
const { chromium } = await load(), server = await serve(), home = server.url.split('#')[0];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await mkdir(out, { recursive: true });

/* every line of text a visitor can see just now: a question's page covers the lab, so there only its own words count */
const texts = root => {
  const seen = e => { let o = 1; for (let p = e; p && p.nodeType === 1; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden') return 0; o *= +c.opacity; } return o; };
  const shrunk = e => { const s = e.offsetHeight ? e.getBoundingClientRect().height / e.offsetHeight : 1; return s < 0.95 ? s : 1; };   // a height is a whole number there, so it is never exactly 1
  const list = [], walk = document.createTreeWalker(root ? document.querySelector(root) : document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode, s = n.textContent.trim(), e = n.parentElement;
    if (!s || /^(SCRIPT|STYLE)$/.test(e.tagName) || seen(e) < 0.3) continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    for (const b of r.getClientRects()) if (b.width > 2 && b.height > 2 && b.bottom > 0 && b.top < innerHeight) list.push({ s, x: b.x, y: b.y, w: b.width, h: b.height, size: parseFloat(getComputedStyle(e).fontSize) * shrunk(e) });
  }
  return list;
};
/* how much of the picture, outside the words, is a sharp edge, in percent */
const edges = async ({ png, list }) => {
  const im = new Image();
  im.src = `data:image/png;base64,${png}`;
  await im.decode();
  const W = im.width, H = im.height, c = new OffscreenCanvas(W, H).getContext('2d');
  c.drawImage(im, 0, 0);
  const d = c.getImageData(0, 0, W, H).data, g = new Float32Array(W * H), skip = new Uint8Array(W * H);
  for (let i = 0; i < g.length; i++) g[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2];
  for (const t of list) for (let y = Math.max(0, t.y - 3 | 0); y < Math.min(H, t.y + t.h + 3); y++) skip.fill(1, y * W + Math.max(0, t.x - 3 | 0), y * W + Math.min(W, t.x + t.w + 3 | 0));
  let n = 0, all = 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    if (skip[i]) continue;
    const a = g[i - W - 1], b = g[i - W], e = g[i - W + 1], f = g[i - 1], h = g[i + 1], j = g[i + W - 1], k = g[i + W], l = g[i + W + 1];
    all++;
    if (Math.hypot(e + 2 * h + l - a - 2 * f - j, j + 2 * k + l - a - 2 * b - e) > 90) n++;
  }
  return +(100 * n / all).toFixed(1);
};
const judge = (list, [W, H], page) => {
  const by = [...new Map(list.map(t => [t.s, t])).values()], touch = new Set(), off = new Set();
  list.forEach((a, i) => list.slice(i + 1).forEach(b => {
    const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    if (a.s !== b.s && w > 3 && h > 4 && w * h > 0.12 * Math.min(a.w * a.h, b.w * b.h)) touch.add(`${a.s.slice(0, 40)} / ${b.s.slice(0, 40)}`);
  }));
  for (const t of list) if (t.x < -1 || t.x + t.w > W + 1 || (!page && t.y < H - 2 && t.y + t.h > H + 2)) off.add(t.s.slice(0, 40));
  return { words: by.reduce((n, t) => n + t.s.split(/\s+/).length, 0), small: [...new Set(by.filter(t => t.size < 12.9).map(t => t.s.slice(0, 40)))], touch: [...touch], off: [...off] };
};

const rows = new Map(), errors = [], eye = await browser.newPage();
const add = (id, W, r) => { const o = rows.get(id) ?? { id, words: 0, busy: 0, small: [], touch: [], off: [] }; if (W === 1440) Object.assign(o, { words: r.words, busy: r.busy, small: r.small }); for (const k of ['touch', 'off']) o[k].push(...r[k].map(s => `${W}: ${s}`)); rows.set(id, o); };
for (const [W, H] of SIZES) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', e => errors.push(`${W}: ${e.message}`));
  /* measured once every fade has come to rest: the slowest one, the question's, takes about twenty frames */
  const measure = async (id, root) => {
    const list = await page.evaluate(texts, root);
    const shot = await page.screenshot({ path: join(out, `${id.replace(/[/~+]/g, '-')}-${W}.png`), timeout: WAIT });
    add(id, W, { ...judge(list, [W, H], !!root), busy: W === 1440 ? await eye.evaluate(edges, { png: shot.toString('base64'), list }) : 0 });
    console.log(`${W} ${id}`);
  };
  await page.goto(`${home}?batch=1#stack`);
  await page.waitForFunction(() => window.__lab?.ready, null, { timeout: WAIT });
  for (const a of [...new Set([...ADDRESSES, ...MADE].map(a => a.address))]) {
    const from = await page.evaluate(x => { window.__lab.be(x); return window.__lab.frames; }, a);
    await page.waitForFunction(n => window.__lab.frames >= n, from + 24, { timeout: WAIT });
    await measure(a, '');
  }
  for (const { id: q } of QUESTIONS) {
    await page.goto('about:blank');
    await page.goto(`${home}?batch=1#ask-${q}`);
    await page.waitForFunction(i => window.__lab?.ready && window.__lab.question.now() === i && document.querySelector('.ask-reads b') && !document.querySelector('.ask-inside.away'), q, { timeout: WAIT });
    const from = await page.evaluate(() => window.__lab.frames);   // it opens frame by frame, and a slow machine draws few in a second
    await page.waitForFunction(n => window.__lab.frames >= n && window.__lab.dials.value('ask') === 1, from + 12, { timeout: WAIT });
    await page.waitForTimeout(900);
    await measure(`ask-${q}`, '.ask-page');
  }
  await page.close();
}

/* one table, and beside each number the one of the day before, where there is one */
const list = [...rows.values()], val = (r, k) => (Array.isArray(r[k]) ? r[k].length : r[k]), grade = (k, v) => (v <= LIMITS[k][0] ? 0 : v <= LIMITS[k][1] ? 1 : 2), old = new Map((before?.rows ?? []).map(r => [r.id, r]));
const COLOURS = [['#dfe9dc', '#2c4a2c'], ['#f4dca6', '#5a4310'], ['#cf6b4b', '#ffffff']];
const table = part => `<table><tr><th></th>${Object.values(HEADS).map(h => `<th>${h}</th>`).join('')}</tr>${part.map(r => `<tr><td class="id">${r.id}</td>${Object.keys(HEADS).map(k => { const v = val(r, k), w = old.has(r.id) ? val(old.get(r.id), k) : null, [b, c] = COLOURS[grade(k, v)]; return `<td style="background:${b};color:${c}">${w !== null && w !== v ? `<s>${w}</s> ` : ''}${v}</td>`; }).join('')}</tr>`).join('')}</table>`;
const third = [list.filter(r => /stack/.test(r.id)), list.filter(r => !/stack|ask-/.test(r.id)), list.filter(r => /^ask-/.test(r.id))];
await eye.setViewportSize({ width: 1720, height: 900 });
await eye.setContent(`<style>body{margin:32px;background:#faf8f3;color:#1d2330;font:15px system-ui,"DejaVu Sans",sans-serif;width:max-content}h1{font-size:24px;margin:0 0 4px}p{margin:0 0 18px;color:#565b66}main{display:flex;gap:34px;align-items:flex-start}table{border-spacing:6px 4px}th{font-weight:400;font-size:13px;color:#565b66;width:74px;vertical-align:bottom}td{text-align:center;border-radius:5px;padding:6px 4px;font-weight:600}td.id{text-align:left;font-weight:400;padding-right:14px;white-space:nowrap}s{font-weight:400;opacity:.65}</style><h1>The check-up, ${new Date().toISOString().slice(0, 10)}</h1><p>Green is fine, yellow is worth a look, red needs work.${before ? ' Struck through: before.' : ''} Errors: ${errors.length}.</p><main>${third.map(table).join('')}</main>`);
await (await eye.$('body')).screenshot({ path: join(out, 'check.png') });
await writeFile(join(out, 'check.json'), JSON.stringify({ on: new Date().toISOString(), rows: list, errors }, null, 1));
for (const k of Object.keys(HEADS)) console.log(`${HEADS[k]}: ${[0, 1, 2].map(g => list.filter(r => grade(k, val(r, k)) === g).length).join(' fine, ')}`.replace(/, (\d+) fine, (\d+)$/, ', $1 to look at, $2 to work on'));
for (const e of errors) console.log(`error ${e}`);
await browser.close();
server.close?.();
process.exit(errors.length ? 1 : 0);
