/* The picture of saving energy: what is said when it is won is what the numbers over it say; and on every visit, on a page of every size, whatever can be held looks like it and has its name beside it, whether it changes anything just then or not. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import words from '../words/en/questions.js';

const SIZES = [[480, 564], [350, 282], [362, 322], [820, 374]], W = words.efficiency, wide = (text, strong) => text.length * (strong ? 6.9 : 6.5);   // a little more than the letters take

test('what is said of a win is so, wherever it is won: the cause that is named has moved, more answers are more than today, and no share is called none', async () => {
  const { default: ask } = await import('../questions/efficiency.js'), say = (k, f = {}) => k.split('.').reduce((o, x) => o[x], W).replace(/\{(\w+)\}/g, (a, n) => f[n]), met = {};
  for (const cheaper of [3.95, 4.5, 6.8]) for (let appetite = 0.4; appetite <= 1.5; appetite += 0.05) for (const passed of [1, 0.985, 0.9, 0.5, 0]) for (const limit of [2.4, 0.99, 0.9, 0.3]) {
    const i = { cheaper, appetite, passed, limit }, o = runEngine(ask.engine, i), v = o.values; if (!o.passes) continue;
    const { said, reads } = ask.read(o, say, i), at = `${JSON.stringify(i)}: ${said}`, kind = Object.keys(W.labels).find(k => k.match(/^(gave|both)/) && said === say(`labels.${k}`, { energy: `${(100 * v.total).toFixed(0)}%`, away: `${(100 * v.away).toFixed(0)}%`, price: `${(100 * v.price).toFixed(0)}%` })) ?? assert.fail(at); met[kind] = true;
    assert.ok(!said.includes(' 0%') && reads.every(r => !r[2]), at); if (kind === 'gaveNone') assert.ok(v.given > 1.5 && appetite < 1.1, at);   // it was 1.13, or 1.45, before the hand came
  }
  assert.equal(Object.keys(met).length, 4);
});

test('every hand is full blue and named, three on the first visit and four from then on; no name lies on another or leaves the picture, and there is more than one way that pays', async () => {
  const store = new Map(), node = () => ({ style: {}, classList: { add() {} }, addEventListener() {}, setAttribute() {}, getAttribute: () => null, after() {}, remove() {}, offsetLeft: 0, offsetTop: 0 });
  Object.assign(globalThis, { document: { createElement: node, querySelector: () => null, activeElement: null }, localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) }, location: { href: 'http://lab/' }, requestAnimationFrame: () => 1, cancelAnimationFrame() {} }); const listens = globalThis.addEventListener; globalThis.addEventListener = () => {};
  try {
    const { default: ask } = await import('../questions/efficiency.js?page'), { word } = await import('../words/index.js'), say = (k, f) => word(`questions.efficiency.${k}`, f);
    for (let turn = 0; turn < 3; turn++) {
      const [u0, v0] = ask.start;
      for (const [w, high] of SIZES) for (const passed of turn ? [1, 0.6, 0.18, 0] : [1]) for (const [u, v] of [[u0, v0], [0, 0.5], [0.73, 0.1], [0.73, 0], [0.73, 1], [1, 0], [1, 1]]) {
        const knobs = [], labs = [], way = [], canvas = node(), g = { W: w, H: high, B: { x: w > 700 ? 40 : 22, y: 30, w: w - 2 * (w > 700 ? 40 : 22), h: high - 52 }, P: { accent: 'blue' }, c: new Proxy({ canvas }, { get: (o, k) => o[k] ?? (() => {}), set: () => true }), line: (pts, tone, t, dash) => { if (t === 2.8) way.push(...pts); if (dash?.[0] === 6) for (let k = 0; k <= 60; k++) way.push([pts[0][0] + (pts[1][0] - pts[0][0]) * k / 60, pts[0][1]]); }, dot() {}, box() {}, ring() {}, frame() {}, knob: (x, y) => knobs.push([x, y]), lab: (x, y, text, align = 'l', strong) => labs.push({ x: x - (align === 'r' ? wide(text, strong) : align === 'c' ? wide(text, strong) / 2 : 0), y, text, strong }) };
        const i = { ...ask.input(u, v), passed }, o = runEngine(ask.engine, i), at = `visit ${turn + 1}, ${w} wide, ${u} ${v} ${passed}`; ask.draw(g, o, say, i);
        const names = [W.labels.limit, W.labels.cheaper, W.labels.appetite, ...(turn ? [W.labels.price] : [])];
        assert.equal(knobs.length, names.length, at); assert.deepEqual(labs.filter(l => l.strong).map(l => l.text).sort(), names.sort(), at);
        for (const l of labs) { const r = l.x + wide(l.text, l.strong); assert.ok(l.x >= 0 && r <= w && l.y >= 0 && l.y + 14 <= high, `${at}: ${l.text} leaves the picture`); for (const m of labs) if (m !== l) assert.ok(r <= m.x || m.x + wide(m.text, m.strong) <= l.x || Math.abs(l.y - m.y) >= 13, `${at}: ${l.text} on ${m.text}`); for (const [x, y] of knobs) assert.ok(x + 7 <= l.x || x - 7 >= r || y + 7 <= l.y || y - 7 >= l.y + 14, `${at}: a hand on ${l.text}`); assert.ok(way.every(([x, y]) => x <= l.x || x >= r || y <= l.y || y >= l.y + 12), `${at}: a line through ${l.text}`); }
      }
    }
    const run = i => runEngine(ask.engine, { cheaper: 4, ...i }); assert.ok(run({ limit: 0.9 }).passes && run({ limit: 0.9 }).values.away > 0 && run({ appetite: 0.8 }).passes && !run({ appetite: 1.126 }).passes);
  } finally { await null;   // what is said under the picture comes a moment later
    for (const k of ['document', 'localStorage', 'location', 'requestAnimationFrame', 'cancelAnimationFrame']) delete globalThis[k]; globalThis.addEventListener = listens; }
});
