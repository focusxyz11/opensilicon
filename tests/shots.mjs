/* The look check: opens the lab in headless Chrome at every level of visualization, fails on any error in the page,
   and saves a screenshot of each for the pull request. Needs Playwright with Chromium:
     node tests/shots.mjs [out dir] [--phone]                    (npm run shots) */

import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { LEVEL_IDS } from '../kit/levels.js';
import { ADDRESSES, MADE, PLACES, QUESTIONS } from '../lab/atlas.js';
import { FITS } from '../engines/today.js';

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

await page.goto(`${server.url.split('#')[0]}?batch=1#stack`);   // the same visit every time
await page.waitForFunction(() => window.__lab?.ready, null, { timeout: WAIT });
const settle = async frames => {
  const from = await page.evaluate(() => window.__lab.frames);
  await page.waitForFunction(n => window.__lab.frames >= n, from + frames, { timeout: WAIT });
};
/* take the picture, and hold that no name on it lies on a control or on the status line */
const shot = async name => {
  const on = await page.evaluate(() => {
    const seen = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false; } return true; };
    const kept = [...document.querySelectorAll('.levels, .race, .control, .caption h1, .caption .lead, .trouble, .big-ask, .spine-name b')].filter(seen).map(e => e.getBoundingClientRect());
    return [...document.querySelectorAll('.label')].filter(seen).filter(e => { const l = e.getBoundingClientRect(); return kept.some(r => l.left < r.right && l.right > r.left && l.top < r.bottom && l.bottom > r.top); }).map(e => e.textContent);
  });
  if (on.length) errors.push(`${name}: names lie on the controls: ${on.join(', ')}`);
  await page.screenshot({ path: join(out, `${name}${phone ? '-phone' : ''}.png`), timeout: WAIT });
};

const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
/* the whole stack, every plate of it, and halfway: opening, going down through a door, and going into the real thing */
for (const [name, to] of [...ADDRESSES.filter(a => a.level === 'stack').map(a => [a.place, a.address]), ...MADE.filter(a => a.level === 'stack').map(a => [`${a.machine}-${a.place}`, a.address]), ['many', 'whole/stack']]) {
  if (only && !only.includes(`stack-${name}`) && !only.includes('stack')) continue;
  await page.evaluate(([a, n]) => { window.__lab.pull('answers', n); window.__lab.be(a); }, [to, name === 'many' ? FITS : 1]);
  await settle(12);
  await shot(`stack-${name}`);
  console.log(`${errors.length ? 'not ok' : 'ok'} stack-${name}`);
}
await page.evaluate(() => window.__lab.pull('answers', 1));
for (const [name, v] of [['opening', { up: 1, open: 0.45, deep: 2 }], ['down', { up: 1, open: 1, deep: 2.55 }], ['inside', { up: 0.45, open: 1, deep: 3, zoom: 0.12, level: 0 }], ['machines', { up: 1, open: 0, deep: 2, swap: 0.55 }]]) {
  if (only && !only.includes(`way-${name}`) && !only.includes('stack')) continue;
  if (name === 'machines') { await page.evaluate(() => { window.__lab.be('whole/stack'); window.__lab.go('whole/stack~adds'); }); await settle(3); }
  await page.evaluate(to => { const d = window.__lab.dials; if (!to.swap) window.__lab.be('chip/stack'); Object.entries(to).forEach(([k, x]) => d.jump(k, x)); d.was = [d.set, d.jump, d.tick]; d.set = d.jump = d.tick = () => {}; }, v);
  await settle(4);
  await shot(`way-${name}`);
  await page.evaluate(() => { const d = window.__lab.dials; [d.set, d.jump, d.tick] = d.was; });
  console.log(`${errors.length ? 'not ok' : 'ok'} way-${name}`);
}
/* the way down at Real, at stops along the zoom */
for (const z of [0.12, 0.17, 0.25, 0.32, 0.37, 0.41, 0.46, 0.5, 0.54, 0.58, 0.64, 0.7, 0.76, 0.8, 0.83, 0.9, 1.06, 1.12, 1.18, 1.3]) {
  const name = `zoom-${String(Math.round(z * 100)).padStart(3, '0')}`;
  if (only && !only.includes(name) && !only.includes('zoom')) continue;
  await page.evaluate(v => { window.__lab.at(v, 0); window.__lab.dials.jump('supply', 1.8); }, z);
  await settle(4);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
/* the machine as it stands in a room: whole, on the way into the bare package, its heat, and a cooler lifted off */
for (const [name, z, what] of [['machine', -0.14], ['machine-way', -0.07], ['machine-heat', -0.14, 'heat'], ['machine-lifted', -0.14]]) {
  if (only && !only.includes(name) && !only.includes('machine')) continue;
  await page.evaluate(([v, w]) => window.__lab.at(v, 0, w), [z, what ?? null]);
  await settle(6);
  if (name === 'machine-lifted') { await page.evaluate(() => window.__lab.be('machine/real.cooler')); await settle(20); await page.evaluate(() => document.querySelector('.closer .do').click()); await settle(30); }
  await shot(name);
  if (name === 'machine-lifted') await page.evaluate(() => window.__lab.be('machine/real'));
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
/* the package from inside: whole, cut open, with some of it taken away, and the way down to its chip */
for (const [name, zoom, level, off] of [['package', 0, 0], ['package-off', 0, 0, [18.5e6, -55e3, 0]], ['package-between', 0, 0.55], ['package-cutaway', 0, 1], ['package-open', 0, 1, [-13.4e6, -0.4e6, 0]], ['package-turning', 0.05, 0], ['package-landing', 0.1, 0]]) {
  if (only && !only.includes(name) && !only.includes('package')) continue;
  await page.evaluate(([z, l]) => { const { dials: d } = window.__lab; window.__lab.at(z, l); d.was = [d.set, d.jump, d.tick]; d.set = d.jump = d.tick = () => {}; }, [zoom, level]);
  await settle(4);
  if (off) { await page.evaluate(p => { const l = window.__lab, [x, y] = l.project(...p); l.look(x, y); l.click(); l.look(null); }, off); await settle(40); }
  await shot(name);
  if (off) await page.evaluate(p => { const l = window.__lab, [x, y] = l.project(...p); l.look(x, y); l.click(); l.look(null); }, off);
  await page.evaluate(() => { const d = window.__lab.dials; [d.set, d.jump, d.tick] = d.was; });
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
/* what is free in the crystal, and the step it takes: as it stands, with guests of both kinds, hot, and with other steps; and the way between them */
for (const [name, level, how] of [['free', 2, {}], ['free-guests', 2, { turns: [[-0.9, 0.3, 2], [-0.9, -0.4, 2], [0.8, -0.4, 1], [1.2, 0.3, 2]] }], ['free-hot', 2, { warm: 820 }], ['free-coming', 1, {}], ['free-between', 2.5, {}], ['step', 3, {}], ['step-metal', 3, { gap: -2 }], ['step-glass', 3, { gap: 8.9 }]]) {
  if (only && !only.includes(name) && !only.includes('free')) continue;
  await page.evaluate(([l, h]) => { const lab = window.__lab, d = lab.dials; lab.at(1.3, l); d.jump('supply', 1.05); lab.stage.scene.getObjectByName('free')?.userData.place.show(h); d.was = [d.set, d.jump, d.tick]; d.set = d.jump = d.tick = () => {}; }, [level, how]);
  await settle(level % 1 ? 6 : 30);
  await shot(name);
  await page.evaluate(() => { const d = window.__lab.dials; [d.set, d.jump, d.tick] = d.was; });
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
/* the control at its lowest, where it shows in the world: the chips' fates, and the supply's own wire */
for (const [name, z] of [['low-chip', 0.12], ['low-blocks', 0.25], ['low-wiring', 0.6]]) {
  if (only && !only.includes(name) && !only.includes('low')) continue;
  await page.evaluate(v => { window.__lab.at(v, 0); const s = document.querySelector('.control:not(.give) input'); s.value = 1.05; s.dispatchEvent(new Event('input')); window.__lab.dials.jump('supply', 1.05); }, z);
  await settle(z < 0.2 ? 60 : 6);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
await page.evaluate(() => { const s = document.querySelector('.control:not(.give) input'); s.value = 1.8; s.dispatchEvent(new Event('input')); window.__lab.dials.jump('supply', 1.8); });
/* reading: the whole stack as one document, the world beside the text */
for (const id of ['whole/stack', 'mind/stack', 'package/stack', 'whole/stack~adds', 'switch/stack~adds', 'blocks/real', 'wiring/real', 'gate/larger', 'switch/idea']) {
  const name = `read-${id.replace(/[/~]/g, '-')}`;
  if (only && !only.includes(name) && !only.includes('read')) continue;
  await page.evaluate(i => { const l = window.__lab, w = l.words; w.still = true; if (!w.isOpen()) w.setOpen(true); w.go(i); const p = w.place(); l.dials.jump('read', 1); for (const k of ['up', 'open', 'deep', 'made', 'zoom', 'level']) if (p[k] !== null) l.dials.jump(k, p[k]); }, id);
  await settle(20);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
await page.evaluate(() => { window.__lab.words.setOpen(false); window.__lab.dials.jump('read', 0); });
/* the page with all the big questions, and each of them open */
for (const q of ['all', ...QUESTIONS.map(q => q.id)]) {
  const name = `ask-${q}`;
  if (only && !only.includes(name) && !only.includes('ask')) continue;
  await page.evaluate(q => window.__lab.question.show(q), q);
  await page.waitForFunction(q => window.__lab.question.now() === q && window.__lab.question.whole(), q, { timeout: WAIT });
  await page.evaluate(() => window.__lab.dials.jump('ask', 1));
  await settle(12);
  await page.waitForTimeout(900);
  const over = await page.evaluate(() => { const r = document.querySelector('.ask-pane'); return r.scrollWidth - r.clientWidth; });
  if (over > 0) errors.push(`${name}: ${over} px too wide`);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
await page.evaluate(() => { window.__lab.question.show(null); window.__lab.dials.jump('ask', 0); });
/* heat followed through every place, and at the levels that show it moving */
for (const [name, z, level, t] of [['heat-chip', 0.12], ['heat-blocks', 0.25], ['heat-topwires', 0.41], ['heat-wiring', 0.58], ['heat-lowwires', 0.74], ['heat-gate', 0.86], ['heat-gate-larger', 0.86, 2, 0.1], ['heat-switch', 1], ['heat-atom', 1.3], ['heat-switch-larger', 1, 2, 0.1], ['heat-switch-idea', 1, 3, 0.4]]) {
  if (only && !only.includes(name) && !only.includes('heat')) continue;
  await page.evaluate(([v, l, at]) => { window.__lab.dials.jump('supply', 1.8); window.__lab.clockAt(at ?? 0, false); window.__lab.at(v, l ?? 0, 'heat'); }, [z, level, t]);
  await settle(8);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
/* one adder coming out of the city, on its way, done, and at the lowest voltage */
for (const [name, level, ticks, supply] of [['adder-coming', 1.3, 60, 1.8], ['adder', 2, 13, 1.8], ['adder-done', 2, 60, 1.8], ['adder-low', 2, 13, 0.5]]) {
  if (only && !only.includes(name) && !only.includes('adder')) continue;
  await page.evaluate(([l, t, s]) => { window.__lab.at(0.25, l); window.__lab.pull('supply', Math.min(1.05, s)); window.__lab.dials.jump('supply', s); window.__lab.clockAt(0, true); window.__lab.adder.show(1023, 1, t); if (l < 2) { const d = window.__lab.dials; d.was = [d.set, d.jump, d.tick]; d.set = d.jump = d.tick = () => {}; } }, [level, ticks, supply]);
  await settle(level < 2 ? 5 : 16);
  if (level === 2 && !phone) { const names = await page.evaluate(() => [...document.querySelectorAll('.label')].filter(e => +e.style.opacity > 0.5).map(e => e.textContent)); if (names.length < 4) errors.push(`${name}: its names are missing, there are only: ${names.join(', ')}`); }
  await shot(name);
  await page.evaluate(() => { const d = window.__lab.dials; if (d.was && d.set !== d.was[0]) [d.set, d.jump, d.tick] = d.was; window.__lab.pull('supply', 1.05); window.__lab.clockAt(0); });
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
/* what lies under one bank, with its adders beneath: with a few rows, one, as many as fit, and with the line pushed back */
for (const [name, how, after] of [['under', { rows: 3 }, 5.5], ['under-one', { rows: 1 }, 2.4], ['under-full', { rows: 6 }, 7], ['under-back', { ways: 256, rows: 9 }, 12], ['under-more', { more: FITS }, 6]]) {
  if (only && !only.includes(name) && !only.includes('under')) continue;
  await page.evaluate(() => window.__lab.be('blocks/larger~beneath'));
  await settle(4);
  await page.evaluate(([h]) => { const u = window.__lab.adder.now(); u.set({ ways: 1024 }); u.set(h); if (h.more) window.__lab.pull('answers', h.more); }, [how]);
  await settle(4);
  await page.evaluate(s => window.__lab.adder.now().after(s), after);
  await settle(14);
  await shot(name);
  await page.evaluate(() => { window.__lab.pull('ways', 1024); window.__lab.pull('answers', 1); });
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
/* one wire where currents meet: few, many, one taken out, and the same sum as an idea */
for (const [name, level, n, off] of [['meet', 'larger', 512], ['meet-few', 'larger', 4, 1], ['meet-idea', 'idea', 512], ['meet-idea-few', 'idea', 8]]) {
  if (only && !only.includes(name) && !only.includes('meet')) continue;
  await page.evaluate(([l, n]) => { window.__lab.pull('meet', n); window.__lab.be(`blocks/${l}~analog`); }, [level, n]);
  await settle(5);
  await page.evaluate(i => { const p = window.__lab.stage.scene.getObjectByName('meet').userData.place; if (i !== null) p.flip(i); p.after(2.2); }, off ?? null);
  await settle(14);
  await shot(name);
  await page.evaluate(i => { if (i !== null) window.__lab.stage.scene.getObjectByName('meet').userData.place.flip(i); window.__lab.pull('meet', 512); }, off ?? null);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}
/* one word being chosen: before it, on its way, at its most daring, and with the word that counts covered up */
for (const [name, daring, how] of [['mind', 1, {}], ['mind-goes', 1, { at: 1.9, falls: 0.4 }], ['mind-daring', 3, {}], ['mind-covered', 1, { hides: [3] }]]) {
  if (only && !only.includes(name) && !only.includes('mind')) continue;
  await page.evaluate(([d, how]) => { const l = window.__lab; l.be('mind/larger'); l.pull('daring', d); l.clockAt(0); l.stage.scene.getObjectByName('mind').userData.place.show(null, how); if (how.at) l.clockAt(0, true); }, [daring, how]);
  await settle(8);
  await shot(name);
  await page.evaluate(() => { window.__lab.clockAt(0); window.__lab.pull('daring', 1); });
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
  await page.evaluate(() => { const s = document.querySelector('.control:not(.give) input'); s.value = 1.05; s.dispatchEvent(new Event('input')); });
  await page.evaluate(() => window.__lab.clockAt(0.5, true)); await settle(45);
  await shot(name);
  console.log(`${errors.length ? 'not ok' : 'ok'} ${name}`);
}

/* the stand-in language puts every word that has a home in brackets: go everywhere, point about, and catch any that does not */
if (!only || only.includes('words')) {
  await page.goto(`${server.url}?lang=test`);
  await page.waitForFunction(() => window.__lab?.ready, null, { timeout: WAIT });
  const stray = new Set();
  for (const a of [...ADDRESSES, ...MADE]) {
    await page.evaluate(a => { window.__lab.be(a.address); if (a.at.level > 1) window.__lab.clockAt(0.6, true); }, a);
    await settle(3);
    /* the story goes along: at every layer but the Mind, which is the word itself, and at every level of it, what one word takes stands under the picture */
    if (a.place !== 'mind' && (a.at.up ? a.at.open : PLACES.find(p => p.id === a.place).layer !== undefined)) { const told = await page.evaluate(() => { return ['.telling', '.trouble'].map(q => document.querySelector(q)).map(t => (t && !t.hidden ? t.textContent : '')).join(''); });   // inside, where the problem is told, that stands in its place
      if (told.length < 12) errors.push(`${a.address}: the story of one word is lost`); }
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
