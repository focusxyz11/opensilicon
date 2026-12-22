/* The look check: opens the lab in headless Chrome at every level of visualization, fails on any error in the page,
   and saves a screenshot of each for the pull request. Needs Playwright with Chromium:
     node tests/shots.mjs [out dir] [--phone]                    (npm run shots) */

import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { LEVEL_IDS } from '../kit/levels.js';
import { ADDRESSES, QUESTIONS } from '../lab/atlas.js';

const out = resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'shots');
const phone = process.argv.includes('--phone');
const WAIT = 120000;
const server = await serve();
const load = async () => { try { return await import('playwright'); } catch { return createRequire('/opt/npm-tools/')('playwright'); } };
const { chromium } = await load();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await mkdir(out, { recursive: true });
const page = await browser.newPage({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: phone ? 2 : 1 });
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text() + m.location().url)) errors.push(m.text()); });
page.on('pageerror', e => errors.push(e.message));
page.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)/.test(r.url())) errors.push(`failed to load ${r.url()}`); });

await page.goto(`${server.url.split('#')[0]}?batch=1#chips-real`);   // the same visit every time
await page.waitForFunction(() => window.__lab?.ready, null, { timeout: WAIT });
const settle = async frames => {
  const from = await page.evaluate(() => window.__lab.frames);
  await page.waitForFunction(n => window.__lab.frames >= n, from + frames, { timeout: WAIT });
};
/* take the picture, and hold that no name on it lies on a control or on the status line */
const shot = async name => {
  const on = await page.evaluate(() => {
    const seen = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false; } return true; };
    const kept = [...document.querySelectorAll('.levels, .zoom, .control, .caption h1, .caption .lead, .big-ask, .need, .bench')].filter(seen).map(e => e.getBoundingClientRect());
    return [...document.querySelectorAll('.label')].filter(seen).filter(e => { const l = e.getBoundingClientRect(); return kept.some(r => l.left < r.right && l.right > r.left && l.top < r.bottom && l.bottom > r.top); }).map(e => e.textContent);
  });
  if (on.length) errors.push(`${name}: names lie on the controls: ${on.join(', ')}`);
  await page.screenshot({ path: join(out, `${name}${phone ? '-phone' : ''}.png`), timeout: WAIT });
};

/* the way down from the whole chip, at stops along the zoom */
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
for (const z of [0, 0.06, 0.12, 0.17, 0.25, 0.32, 0.37, 0.41, 0.46, 0.5, 0.54, 0.58, 0.64, 0.7, 0.76, 0.8, 0.83, 0.9]) {
  const name = `zoom-${String(Math.round(z * 100)).padStart(3, '0')}`;
  if (only && !only.includes(name) && !only.includes('zoom')) continue;
  await page.evaluate(v => { window.__lab.at(v, 0); window.__lab.dials.jump('supply', 1.8); }, z);
  await settle(4);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
/* the control at its lowest, where it shows in the world: the chips' fates, and the supply's own wire */
for (const [name, z] of [['low-chips', 0], ['low-blocks', 0.25], ['low-wiring', 0.6]]) {
  if (only && !only.includes(name) && !only.includes('low')) continue;
  await page.evaluate(v => { window.__lab.at(v, 0); const s = document.querySelector('input[type=range]'); s.value = 1.05; s.dispatchEvent(new Event('input')); window.__lab.dials.jump('supply', 1.05); }, z);
  await settle(z === 0 ? 60 : 6);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
await page.evaluate(() => { const s = document.querySelector('input[type=range]'); s.value = 1.8; s.dispatchEvent(new Event('input')); window.__lab.dials.jump('supply', 1.8); });
/* reading: the same claims as one page, the world beside the text */
for (const id of ['chips/real', 'blocks/real', 'blocks/idea', 'wiring/real', 'gate/larger', 'switch/idea']) {
  const name = `read-${id.replace('/', '-')}`;
  if (only && !only.includes(name) && !only.includes('read')) continue;
  await page.evaluate(i => { const l = window.__lab, w = l.words; w.still = true; if (!w.isOpen()) w.setOpen(true); w.go(i); const p = w.place(); l.dials.jump('read', 1); l.dials.jump('zoom', p.zoom); l.dials.jump('level', p.level); }, id);
  await settle(20);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
await page.evaluate(() => { window.__lab.words.setOpen(false); window.__lab.dials.jump('read', 0); });
/* every big question, open: its picture, its challenge */
for (const q of QUESTIONS.map(q => q.id)) {
  const name = `ask-${q}`;
  if (only && !only.includes(name) && !only.includes('ask')) continue;
  await page.evaluate(q => window.__lab.question.show(q, [0.3, 0.3]), q);
  await page.waitForFunction(q => document.querySelector('.ask-reads b') && window.__lab.question.now() === q && !document.querySelector('.ask-inside.away'), q, { timeout: WAIT });
  await page.waitForTimeout(900);
  const over = await page.evaluate(() => { const r = document.querySelector('.ask-page'); return r.scrollWidth - r.clientWidth; });
  if (over > 0) errors.push(`${name}: ${over} px too wide`);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
await page.evaluate(() => window.__lab.question.show(null));
/* heat followed through every place, and at the levels that show it moving */
for (const [name, z, level, t] of [['heat-chips', 0], ['heat-chip', 0.12], ['heat-blocks', 0.25], ['heat-topwires', 0.41], ['heat-wiring', 0.58], ['heat-lowwires', 0.74], ['heat-gate', 0.86], ['heat-gate-larger', 0.86, 2, 0.1], ['heat-switch', 1], ['heat-switch-larger', 1, 2, 0.1], ['heat-switch-idea', 1, 3, 0.4]]) {
  if (only && !only.includes(name) && !only.includes('heat')) continue;
  await page.evaluate(([v, l, at]) => { window.__lab.dials.jump('supply', 1.8); window.__lab.clockAt(at ?? 0, false); window.__lab.at(v, l ?? 0, 'heat'); }, [z, level, t]);
  await settle(8);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
await page.evaluate(() => window.__lab.at(0, 0));
/* inventing: the empty ground, one machine for each need, today's, one that is too hot, and its heat */
for (const [name, code, what] of [['invent-empty', 'f'], ['invent-forest', 'f02J07IJ09AJ0qK0wK0xH13K1eK1jJ1pK1qK1sI'], ['invent-pocket', 'p0kA0lB0mBA0nAA0oBB0tBA0uAB0xAB12AB14BA15BA16AB1bAB1cBB1kBA1lAA1nBA1oBA'], ['invent-ledger', 'l00B01A05A07A09A0cA0eB0gA0oA0sC0uE0xC11A12C13A1jC1kA1mA1qA1rA1sA1wB21A25A'], ['invent-hot', 'p0kCC0lCC0mCC0nCC0oCC0tCC0uCC0vCCA0wCC0xCC12CC13CC14CC15C16C'], ['invent-heat', 'p0kCC0lCC0mCC0nCC0oCC0tCC0uCC0vCCA0wCC0xCC12CC13CC14CC15C16C', 'heat']]) {
  if (only && !only.includes(name) && !only.includes('invent')) continue;
  await page.evaluate(async ([c, w]) => { const l = window.__lab, { readCode } = await import('./lab/made.js'); l.at(0.25, 3, w ?? null); l.make(readCode(c)); }, [code, what]);
  await settle(40);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
/* the gate at each level, and between them */
for (const [name, level, t] of [['gate', 0], ['gate-cutaway', 1], ['gate-larger', 2, 0.6], ['gate-larger-off', 2, 1.6], ['gate-idea', 3, 0.7], ['gate-idea-off', 3, 1.7], ['gate-between-0', 0.5], ['gate-between-2', 2.5, 0.7]]) {
  if (only && !only.includes(name) && !only.includes('gate')) continue;
  await page.evaluate(([l, at]) => { window.__lab.at(window.__lab.gateAt, l); window.__lab.dials.jump('supply', 1.8); window.__lab.clockAt(at ?? 0, true); }, [level, t]);
  await settle(t !== undefined ? 45 : 5);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
/* each level, then the stops between them, then the control at its lowest */
const stops = [...LEVEL_IDS.map((id, i) => [id, i]), ['between-real-cutaway', 0.5], ['between-cutaway-larger', 1.5], ['between-larger-idea-1', 2.25], ['between-larger-idea-2', 2.5], ['between-larger-idea-3', 2.75]];
for (const [name, level] of stops) {
  if (only && !only.includes(name)) continue;
  await page.evaluate(l => { window.__lab.at(1, l); window.__lab.dials.jump('supply', 1.8); }, level);
  if (level > 1.3) { await page.evaluate(() => window.__lab.clockAt(0.5, true)); await settle(45); } else await settle(4);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
/* the gate off: the hill stands, almost nothing crosses */
if (!only || only.includes('idea-gate-off')) {
  await page.evaluate(() => { window.__lab.at(1, 3); window.__lab.clockAt(1.5, true); });
  await settle(30);
  await shot('idea-gate-off');
}
for (const [name, level] of [['larger-low-voltage', 2], ['idea-low-voltage', 3]]) {
  if (only && !only.includes(name)) continue;
  await page.evaluate(l => { window.__lab.at(1, l); window.__lab.dials.jump('supply', 1.05); }, level);
  await page.evaluate(() => { const s = document.querySelector('input[type=range]'); s.value = 1.05; s.dispatchEvent(new Event('input')); });
  await page.evaluate(() => window.__lab.clockAt(0.5, true)); await settle(45);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}

/* the stand-in language puts every word that has a home in brackets: go everywhere, point about, and catch any that does not */
if (!only || only.includes('words')) {
  await page.goto(`${server.url}?lang=test`);
  await page.waitForFunction(() => window.__lab?.ready, null, { timeout: WAIT });
  const stray = new Set();
  for (const a of ADDRESSES) {
    await page.evaluate(([z, l]) => { window.__lab.at(z, l); if (l > 1) window.__lab.clockAt(0.6, true); }, a.at);
    await settle(3);
    for (const [x, y] of [[600, 330], [760, 430], [860, 520], [520, 480]]) {
      await page.evaluate(([px, py]) => window.__lab.look(px, py), [x, y]);
      const found = await page.evaluate(() => { const out = [], walk = document.createTreeWalker(document.getElementById('frame'), NodeFilter.SHOW_TEXT); while (walk.nextNode()) { const n = walk.currentNode, t = n.textContent.trim(); if (/\p{L}{3}/u.test(t) && !n.parentElement.closest('[data-cited]') && !/[⟦⟧]/.test((n.parentElement.closest('.claim p, .lead') ?? n).textContent)) out.push(t); } return out; });
      found.forEach(t => stray.add(t));
    }
  }
  if (stray.size) errors.push(`words with no home in words/: ${[...stray].join(' | ')}`);
  await shot('words');
  console.log(`${stray.size ? 'not ok' : 'ok'} words`);
}

await browser.close();
server.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
