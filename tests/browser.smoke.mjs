/* The browser check: opens every place at every level in headless Chrome, waits until the dials have settled, and
   fails on any error in the console or the page. With --out <dir> it also saves a screenshot of each, desktop and
   phone, for the pull request (CONTRIBUTING.md, "Review"). Needs Playwright with Chromium:
     node tests/browser.smoke.mjs [--out shots]                 (npm run smoke) */

import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { PLACES } from '../places/index.js';
import { LEVEL_IDS } from '../kit/levels.js';

const WAIT = 120000;   // generous: CI has no graphics chip

/* a name on the picture never covers the frame's words (kit/labels.js): the boxes of the labels showing, against the
   boxes the frame says its words take */
const COVERED = () => {
  const words = window.__lab.occupied();
  const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  return [...document.querySelectorAll('.label')]
    .filter(e => +getComputedStyle(e).opacity > 0.02)
    .map(e => { const r = e.getBoundingClientRect(); return { text: e.textContent, box: [r.left, r.top, r.right, r.bottom] }; })
    .filter(l => words.some(w => hit(l.box, w)))
    .map(l => l.text);
};
const out = process.argv.includes('--out') ? resolve(process.argv[process.argv.indexOf('--out') + 1]) : null;

const server = await serve();
const base = server.url;

const { chromium } = await import('playwright').catch(() => createRequire(import.meta.url)('playwright'));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const SIZES = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
const failures = [];
if (out) await mkdir(out, { recursive: true });

for (const [size, viewport] of Object.entries(SIZES)) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: size === 'phone' ? 2 : 1 });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  page.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)/.test(r.url())) errors.push(`failed to load ${r.url()}`); });
  for (const place of PLACES) {
    const levels = (await import(`../places/${place}/index.js`)).default.levels ?? LEVEL_IDS;
    for (const level of levels) {
      await page.goto(`${base}#/${place}/${level}`);
      await page.waitForFunction(() => window.__lab?.ready, null, { timeout: WAIT });
      /* straight to the level: this checks for errors, not easing, and a software renderer (CI) draws a frame or two a second */
      await page.evaluate(l => window.__lab.dials.jump('level', l), LEVEL_IDS.indexOf(level));
      await page.waitForFunction(() => window.__lab.dials.settled(), null, { timeout: WAIT });
      await page.waitForTimeout(400);
      if (out) await page.screenshot({ path: join(out, `${place}-${level}-${size}.png`), timeout: WAIT });
      const covered = await page.evaluate(COVERED);
      if (covered.length) errors.push(`a label covers the frame's words: ${covered.join(', ')}`);
      console.log(`${errors.length ? 'not ok' : 'ok'} ${place} at ${level}, ${size}`);
      if (errors.length) failures.push(`${place} at ${level}, ${size}: ${errors.splice(0).join(' | ')}`);
    }
    /* its challenge, on and off again */
    if (await page.evaluate(() => typeof window.__lab.challenge === 'function')) {
      await page.evaluate(() => window.__lab.challenge());
      await page.waitForTimeout(600);
      if (out) await page.screenshot({ path: join(out, `${place}-challenge-${size}.png`), timeout: WAIT });
      await page.evaluate(() => window.__lab.challenge());
      console.log(`${errors.length ? 'not ok' : 'ok'} ${place}, its challenge, ${size}`);
      if (errors.length) failures.push(`${place}, its challenge, ${size}: ${errors.splice(0).join(' | ')}`);
    }
  }
  /* one dive: from the first place's widest view into the place in its slot and on down, then back out */
  await page.goto(`${base}#/${PLACES[0]}/real`);
  await page.waitForFunction(() => window.__lab?.ready, null, { timeout: WAIT });
  const path = [];
  for (const way of [1, -1]) {
    const until = Date.now() + WAIT;
    while (Date.now() < until) {
      await page.evaluate(d => window.__lab.zoomBy(d), way * 0.12);
      await page.waitForTimeout(150);
      const at = await page.evaluate(() => window.__lab.place);
      if (path.at(-1) !== at) path.push(at);
      if (way > 0 && path.length >= 2 && await page.evaluate(() => window.__lab.dials.value('zoom') > 0.5)) break;
      if (way < 0 && at === PLACES[0] && await page.evaluate(() => window.__lab.dials.value('zoom') < 0.01)) break;
    }
    if (out) await page.screenshot({ path: join(out, `dive-${way > 0 ? 'in' : 'out'}-${size}.png`), timeout: WAIT });
  }
  console.log(`${errors.length ? 'not ok' : 'ok'} the dive, ${path.join(' → ')}, ${size}`);
  if (errors.length || path.length < 3) failures.push(`the dive, ${size}: ${path.join(' → ')} ${errors.splice(0).join(' | ')}`);
  await page.close();
}

await browser.close();
server.close();
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
