/* A sheet to draw on: a mind learns the line while it is drawn, as a chain of turning arms, and five copies of that mind
   write it at the same moment, each with arms of its own. In the hand besides: the fan of one arm, where the five bodies
   point when all are told the same, which is how loose and how cheap they are; and the lessons, for each copy its own. The
   second time none of them sees the first any more but the one beside it: each learns from the one before. */
import engine, { BODY, FIRST, LESSONS, LOOSEST, TIGHT, armsOf, asInput, chainAt, evenly, lineOf } from '../engines/scribe.js';
import { hands } from '../kit/hands.js';
import { pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), WHO = ['one', 'two', 'three', 'four', 'five'], WIDE = 1.5, KEY = 'open-silicon-drawn';   // WIDE: how far the fan is opened for so much looseness
const H = hands('copy', { loose: 0.5, one: 0, two: 0, three: 0, four: 0, five: 0 }, (u, v, s) => { s.loose = TIGHT * (LOOSEST / TIGHT) ** u; for (const w of WHO) s[w] = Math.round(LESSONS * v); });
/* the line, and what the hand has drawn of it so far. It stays, also for the next visit */
let line = FIRST, raw = null, drew = null, set = 0;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(line)); } catch { /* then only for now */ } };
const kept = () => { try { const l = JSON.parse(localStorage.getItem(KEY)); if (l?.arms.length === FIRST.arms.length && l.arms.flat().concat(l.middle).every(Number.isFinite)) line = l; } catch { /* the one that was there */ } };
const long = p => p.reduce((s, q, k) => s + (k ? Math.hypot(q[0] - p[k - 1][0], q[1] - p[k - 1][1]) : 0), 0);
const energy = x => pct(x, x < 0.001 ? 2 : x < 0.1 ? 1 : 0);

export default {
  engine, two: true, better: null,
  get start() { const was = H.begin(); if (was) return was; if (typeof document !== 'undefined') kept(); raw = drew = null; return [Math.log(0.5 / TIGHT) / Math.log(LOOSEST / TIGHT), 0]; },
  input: (u, v) => { const s = H.state(u, v); return { loose: s.loose, ...Object.fromEntries(WHO.map(w => [w, s[w]])), row: s.turn % 2, ...asInput(line.arms) }; },
  read: (o, say) => ({ reads: [[whole(o.values.write), 'write', o.values.write < 5], [energy(o.values.energy), 'energy', o.values.energy > 0.02], [whole(o.values.lessons), 'lessons']], score: null, said: say('labels.gave', { energy: energy(o.values.energy), lessons: whole(o.values.lessons) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, wide = B.w > 560, tall = !wide || B.h > 215, cols = tall ? 3 : 6, w0 = wide ? B.w * (tall ? 0.37 : 0.27) : B.w, h0 = wide ? B.h : B.h * 0.4, gx = wide ? B.x + w0 + 34 : B.x, gy = wide ? B.y : B.y + h0 + 34, cw = (B.x + B.w - gx) / cols, ch = (B.y + B.h + (wide ? 0 : 14) - gy) / (tall ? 2 : 1);
    /* the sheet, and on it the line: while it is drawn as the hand has it, then as the arms have it */
    const s0 = Math.min(w0 / 3.1, h0 / 1.75), mx = B.x + w0 / 2, my = B.y + h0 / 2, on = p => [mx + p[0] * s0, my - p[1] * s0], half = [w0 / 2 / s0 - 0.06, h0 / 2 / s0 - 0.06], drawing = h.held === 'line' && raw;
    if (raw && !drawing) { if (long(raw) > 0.6) { drew = evenly(raw, 161); h.ease(`set${++set}`, 0); keep(); } raw = null; }
    c.save(); c.fillStyle = '#fbf9f4'; c.shadowColor = '#1f232b22'; c.shadowBlur = 10; c.shadowOffsetY = 2; c.beginPath(); c.roundRect(B.x, B.y, w0, h0, 4); c.fill(); c.restore();
    const smooth = lineOf(line.arms, line.ring).map(p => [p[0] + line.middle[0], p[1] + line.middle[1]]), e = drew ? h.ease(`set${set}`, 1, 0.22) : 1, now = drawing ? raw : drew ? smooth.map((p, k) => p.map((x, j) => drew[k][j] + (x - drew[k][j]) * e)) : smooth, pen = on(now.at(-1));
    if (drawing && long(raw) < 0.6) g.line(smooth.map(on), P.ink, 3, null, 0.15);
    g.line(now.map(on), drawing ? P.accent : P.ink, 3.4);
    h.hold('line', {
      at: pen, on: [B.x, B.y, w0, h0], jumps: true, by: [w0 / 16, h0 / 12],
      to: ([x, y]) => { const p = [clamp((x - mx) / s0, -half[0], half[0]), clamp((my - y) / s0, -half[1], half[1])], keys = c.canvas.matches(':focus-visible'); raw = raw ? [...raw, p] : keys ? [...smooth, p] : [p]; if (long(raw) > 0.6) line = armsOf(raw); }   // the arrow keys draw it on
    });
    g.knob(...pen);
    if (!drew && !drawing) lab(B.x + 12, B.y + 10, say('labels.draw'), 'l', true, P.accent);
    /* one arm of the five bodies, all told to point the same way: how far they lie apart is the fan the hand opens. At its
       joint the part it is made of, true to size, inside an exact one */
    const cell = k => [gx + (k % cols) * cw, gy + Math.floor(k / cols) * ch], R = Math.min(20, cw * 0.14), [fx, fy] = [cell(0)[0] + R + 2, cell(0)[1] + ch * 0.47], L = Math.min(cw - 2 * R - 22, ch * 0.5), a = WIDE * i.loose, tip = [fx + Math.cos(a) * L, fy - Math.sin(a) * L], first = o.mind.reduce((b, m, k) => (Math.hypot(...m) > Math.hypot(...o.mind[b]) ? k : b), 0);
    c.save(); c.globalAlpha = 0.1; c.fillStyle = P.accent; c.beginPath(); c.moveTo(fx, fy); c.arc(fx, fy, L, -a, a); c.fill(); c.restore();
    for (let b = 1; b < BODY.length; b++) { const [x, y] = BODY[b][first], q = [1 + i.loose * x, i.loose * y], z = L * 0.92 / Math.max(1, Math.hypot(...q)); g.line([[fx, fy], [fx + q[0] * z, fy - q[1] * z]], P.ink, 1.6, null, 0.6); }
    g.ring(fx, fy, R, P.warm, 1.4, 1, [3, 3]); g.dot(fx, fy, Math.max(1.6, R * TIGHT / i.loose), P.warm);
    h.hold('fan', { at: tip, on: [tip[0] - 26, tip[1] - 26, 52, 52], by: [0, L / 24], to: ([x, y], s) => { s.loose = clamp(Math.atan2(fy - y, Math.max(1, x - fx)) / WIDE, TIGHT, LOOSEST); } });
    g.knob(...tip);
    h.way(fx - R, gy - 26, say('labels.exact'), 'mind/stack.machine');
    /* the five copies: what each should write, pale; its arms; what it writes; and its lessons, a tick for every five */
    const shape = lineOf(o.mind, line.ring), [X, Y] = [0, 1].map(j => shape.map(p => p[j])), mid = [X, Y].map(l => (Math.min(...l) + Math.max(...l)) / 2), room = ch - (tall ? 38 : 44), s = Math.min((cw - 30) / Math.max(0.4, Math.max(...X) - Math.min(...X)), (room - 14) / Math.max(0.4, Math.max(...Y) - Math.min(...Y))) * (wide ? 0.82 : 1);
    o.copies.forEach((copy, k) => {
      const [x0, y0] = cell(k + 1), cx = x0 + cw / 2 + 4, cy = y0 + room / 2, at = p => [cx + (p[0] - mid[0]) * s, cy - (p[1] - mid[1]) * s], tone = copy.writes ? P.ink : P.hot;
      g.line(lineOf(copy.sees, line.ring).map(at), P.ink, wide ? 7 : 4.5, null, 0.1);
      const chain = chainAt(copy.arms, 1, line.ring).map(at);
      g.line(chain, P.quiet, 1.3, null, 0.6); chain.slice(0, -1).forEach(p => g.dot(...p, 2, P.quiet, 0.8));
      g.line(lineOf(copy.arms, line.ring).map(at), tone, 1.8, null, 0.9);
      const l0 = x0 + 16, l1 = x0 + cw - 8, ly = y0 + ch - 22, name = WHO[k], x = l0 + (l1 - l0) * i[name] / LESSONS;
      for (let n = 0; n <= LESSONS; n += 5) g.box(l0 + (l1 - l0) * n / LESSONS - 0.5, ly - 4, 1, 8, P.ink, n < i[name] ? 0.8 : 0.22);
      g.line([[l0, ly], [x, ly]], P.accent, 2.4);
      h.hold(name, { at: [x, ly], on: [l0 - 22, ly - 20, l1 - l0 + 34, 40], by: [(l1 - l0) / LESSONS * 2, 0], to: ([px], z) => { z[name] = Math.round(clamp((px - l0) / (l1 - l0), 0, 1) * LESSONS); } });
      g.knob(x, ly);
    });
    lab(B.x + B.w, gy - 26, say(i.row ? 'labels.row' : 'labels.copies'), 'r', true);
  })
};
