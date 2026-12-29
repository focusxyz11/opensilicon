/* What people were once stuck on (lab/stuck.js): each lives at a thing that is there, says who was stuck and where to read it, belongs to a big
   question, and has one thing to try that the lab answers. The last test needs a browser; where there is none it is skipped */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { find, has, LAYERS, QUESTIONS } from '../lab/atlas.js';
import { CASES } from '../lab/cases.js';
import { LIT } from '../lab/seventeen.js';
import { PULL } from '../lab/sliders.js';
import { STUCK, lastAt, openAt, stuckAt } from '../lab/stuck.js';
import { splitThing, thingsAt } from '../lab/things.js';
import { part, word } from '../words/index.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';

const all = Object.entries(STUCK).map(([k, s]) => ({ ...s, place: k.split('.')[0], thing: k.split('.')[1] })), many = t => t.trim().split(/\s+/).length;

test('each lives at a thing of a plate, belongs to big questions that are there, and says where it was asked', () => {
  assert.equal(new Set(all.map(s => s.id)).size, all.length);
  for (const s of all) {
    assert.ok(thingsAt(`${s.place}/stack`).includes(s.thing), `${s.place}.${s.thing}`); assert.ok(part(s.place, s.thing).name);
    assert.ok(s.q.length >= 1 && s.q.length <= 3 && s.q.every(q => QUESTIONS.some(x => x.id === q)), s.id); assert.match(s.src, /^https?:\/\/\S+$/);
  }
  for (const p of LAYERS) assert.ok(all.filter(s => s.place === p.id).length >= 2, `${p.id}: hardly anything to ask`);
  for (const { id } of QUESTIONS) assert.ok(all.some(s => s.q.includes(id)), `${id}: nobody was ever stuck on a small one of it`);
});

test('there is one thing to try, and it can be tried', () => {
  for (const { id, do: d } of all) {
    const [k, ...more] = Object.keys(d); assert.equal(more.length, 0, id);
    const ok = { pull: v => v in PULL, to: v => { const { address, id: thing } = splitThing(v); return has(address) && !!find(address) && (!thing || thingsAt(address).includes(thing)); }, ask: v => QUESTIONS.some(q => q.id === v), wrong: v => CASES.some(c => c.id === v), page: v => ['brain', 'fab'].includes(v) };
    assert.ok(ok[k]?.(d[k]), `${id}: ${k} ${d[k]}`);
  }
});

test('the words are few, somebody is named or a time is, and what is open is said', () => {
  for (const { id } of all) {
    const w = k => word(`stuck.${id}.${k}`);
    assert.ok(w('ask').includes('?') && many(w('ask')) <= 13, w('ask')); assert.ok(many(w('who')) <= 14 && w('who').endsWith('.'), w('who')); assert.ok(many(w('came')) <= 11, w('came')); assert.ok(many(w('open')) <= 13, w('open')); assert.ok(many(w('do')) <= 13, w('do'));
  }
});

test('a layer asks them one after the other, and then none; and the big question behind the last one is known', () => {
  for (const p of LAYERS) {
    const had = []; for (let s; (s = openAt(p.id, had)); ) { assert.ok(!had.includes(s[1].id)); had.push(s[1].id); assert.equal(lastAt(p.id, had).id, s[1].id); }
    assert.equal(had.length, all.filter(s => s.place === p.id).length); assert.equal(lastAt(p.id, []), null);
  }
});

test('on the page with all the big ones, most of them have a small one standing in the stack', () => {
  const with_ = Object.entries(LIT).filter(([q, lit]) => lit.some(([l, piece]) => stuckAt(l, piece)?.q.includes(q))).map(([q]) => q);
  assert.ok(with_.length >= 11, String(with_));
});

const browser = await open().catch(() => null);
after(() => browser?.close());

test('by hand: it stands over its layer, its thing comes forward and tells of it, and what it says to try can be done', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), base = server.url.split('#')[0], thrown = [], wait = { timeout: 90000 };
  const visit = async s => {
    const page = await (await browser.newContext({ viewport: { width: 1000, height: 640 } })).newPage(); page.on('pageerror', e => thrown.push(`${s.id}: ${e.message}`));
    try {
      await page.addInitScript(had => { if (!localStorage.getItem('open-silicon')) localStorage.setItem('open-silicon', JSON.stringify({ stuck: had })); }, s.id === 'wait' ? [] : all.filter(x => x.id !== s.id).map(x => x.id));
      await page.goto(`${base}#${s.place}-stack`); await page.waitForFunction(() => window.__lab?.ready, null, wait); await page.evaluate(() => { window.__lab.stage.render = () => {}; });
      await page.waitForFunction(id => { const e = document.querySelector('.big-ask'); return e.dataset.id === `stuck:${id}` && +e.style.opacity > 0.9; }, s.id, wait);
      await page.evaluate(() => document.querySelector('.big-ask').click());
      await page.waitForFunction(h => location.hash === h && document.querySelector('.closer h2.stuck') && window.__lab.dials.value('near') === 1, `#${s.place}-stack.${s.thing}`, wait);
      if (s.do.pull) {
        assert.ok(await page.evaluate(() => document.body.classList.contains('tries')), `${s.id}: no slider`);
        /* once back at the layer, the big question behind it stands there, though others wait; they come on the next visit */
        if (s.id === 'wait') {
          await page.evaluate(() => [...document.querySelectorAll('.closer-foot button')][1].click());
          const over = f => page.waitForFunction(f, s.q[0], wait); await over(q => { const e = document.querySelector('.big-ask'); return e.dataset.id === q && +e.style.opacity > 0.9; });
        }
        return;
      }
      await page.evaluate(() => document.querySelector('.closer .do').click());
      if (s.do.to) { const { address, id } = splitThing(s.do.to); await page.waitForFunction(h => location.hash === h, `#${address.replace('/', '-').replace('~', '-')}${id ? `.${id}` : ''}`, wait); }
      if (s.do.ask) await page.waitForFunction(h => location.hash === h, `#ask-${s.do.ask}`, wait);
      /* and Back: the thing stands there again, and still tells of what somebody was stuck on */
      if (s.id === 'dark' || s.id === 'rays') { await page.waitForTimeout(800); await page.evaluate(() => history.back()); await page.waitForFunction(h => location.hash === h && document.querySelector('.closer h2.stuck') && window.__lab.dials.value('near') === 1, `#${s.place}-stack.${s.thing}`, wait); }
      if (s.do.wrong) await page.waitForFunction(w => window.__lab.wrong()?.id === w && window.__lab.wrong().taken && document.body.classList.contains('ill'), s.do.wrong, wait);
      if (s.do.page) await page.waitForURL(u => u.pathname.includes(`/${s.do.page}/`), { ...wait, waitUntil: 'commit' });
    } catch (e) { throw new Error(`${s.id}: ${e.message.split('\n')[0]} (${await page.evaluate(() => location.hash).catch(() => '')})`); }
    finally { await page.context().close(); }
  };
  try { for (const s of all) await visit(s); assert.deepEqual(thrown, []); } finally { server.close(); }
});
