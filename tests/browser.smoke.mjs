/* The browser check: opens the real page in Chrome, checks home opens the first place, visits every cell, moves a
   level with the keys,
   and fails on any error in the page. `npm run smoke`. Node tests can't see what only breaks in a browser. */

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { chromium } from 'playwright-core';
import { PLACE_IDS } from '../kernel/places.js';
import { LEVEL_IDS } from '../kernel/levels.js';

const root = new URL('..', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    const body = await readFile(join(root, path === '/' ? 'index.html' : path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'text/html' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}/`;

const args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args } : { channel: 'chrome', args });
const failures = [];
for (const [width, height, scheme, tag] of [[1280, 820, 'dark', 'desktop'], [390, 844, 'light', 'phone']]) {
  const page = await browser.newPage({ viewport: { width, height }, colorScheme: scheme });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  page.on('pageerror', e => failures.push(`${tag}: ${e.message}`));
  await page.goto(base + '#/');
  await page.waitForFunction(() => location.hash === '#/switch/intuition');
  await page.waitForSelector('.where-place');
  if (!(await page.locator('canvas.world3d').count())) failures.push(`${tag}: no world canvas`);
  for (const p of PLACE_IDS) for (const l of LEVEL_IDS) {
    await page.evaluate(h => { location.hash = h; }, `#/${p}/${l}`);
    await page.waitForFunction(t => document.title.startsWith(t), (await placeName(page, p)));
  }
  await page.evaluate(() => { location.hash = '#/switch/principle'; });
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => location.hash === '#/switch/intuition');
  await page.click('.where-place');
  await page.click('.places-list a[href="#/fab/intuition"]');
  await page.waitForFunction(() => location.hash === '#/fab/intuition');
  await page.waitForTimeout(600);
  const canvases = await page.locator('canvas').count();
  if (canvases !== 1) failures.push(`${tag}: ${canvases} canvases, expected the one world`);
  await page.close();
}
await browser.close();
server.close();
if (failures.length) { console.error('Browser check failed:\n' + failures.join('\n')); process.exit(1); }
console.log(`Browser check passed: the world, home and ${PLACE_IDS.length * LEVEL_IDS.length} cells, desktop and phone.`);

async function placeName(page, id) {
  const { place } = await import('../kernel/grid.js');
  return place(id).name;
}
