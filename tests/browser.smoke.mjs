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
    for (const level of LEVEL_IDS) {
      await page.goto(`${base}#/${place}/${level}`);
      await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 30000 });
      await page.evaluate(l => window.__lab.dials.set('level', l), LEVEL_IDS.indexOf(level));
      await page.waitForFunction(() => window.__lab.dials.settled(), null, { timeout: 30000 });
      await page.waitForTimeout(400);
      if (out) await page.screenshot({ path: join(out, `${place}-${level}-${size}.png`) });
      console.log(`${errors.length ? 'not ok' : 'ok'} ${place} at ${level}, ${size}`);
      if (errors.length) failures.push(`${place} at ${level}, ${size}: ${errors.splice(0).join(' | ')}`);
    }
    /* its challenge, on and off again */
    if (await page.evaluate(() => typeof window.__lab.challenge === 'function')) {
      await page.evaluate(() => window.__lab.challenge());
      await page.waitForTimeout(600);
      if (out) await page.screenshot({ path: join(out, `${place}-challenge-${size}.png`) });
      await page.evaluate(() => window.__lab.challenge());
      console.log(`${errors.length ? 'not ok' : 'ok'} ${place}, its challenge, ${size}`);
      if (errors.length) failures.push(`${place}, its challenge, ${size}: ${errors.splice(0).join(' | ')}`);
    }
  }
  await page.close();
}

await browser.close();
server.close();
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
