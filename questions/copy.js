/* A sheet to draw on: a mind learns the line while it is drawn, as a chain of turning arms, and five copies of that mind
   write it at the same moment, each with arms of its own. In the hand besides: one
   arm of the five bodies, told the same and pointing five ways: pulled together they are more alike, and heavier, which is
   the energy; and the lessons, a bar for all of them and a dot for each. The second time none of them sees the first any more:
   each learns from the one before, as the arrows go. */
import engine, { BODY, FIRST, LESSONS, LOOSEST, TIGHT, armsOf, asInput, chainAt, evenly, lineOf } from '../engines/scribe.js';
import { hands } from '../kit/hands.js';
import { pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, WHO = ['one', 'two', 'three', 'four', 'five'], OPEN = [0.06, 0.62], FIRSTLY = 0.5, KEY = 'open-silicon-drawn';   // OPEN: how far the five arms are drawn apart when they are exact, and at their loosest
const looseAt = t => TIGHT * (LOOSEST / TIGHT) ** t, partOf = loose => Math.log(loose / TIGHT) / Math.log(LOOSEST / TIGHT);
const H = hands('copy', { loose: FIRSTLY, one: 0, two: 0, three: 0, four: 0, five: 0 }, (u, v, s) => { s.loose = Math.min(LOOSEST, looseAt(u)); for (const w of WHO) s[w] = Math.round(LESSONS * v); });
/* the line, and what the hand has drawn of it so far. It stays, also for the next visit */
let line = FIRST, raw = null, drew = null, set = 0;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(line)); } catch { /* then only for now */ } };
const kept = () => { try { const l = JSON.parse(localStorage.getItem(KEY)); if (l?.arms.length === FIRST.arms.length && l.arms.flat().concat(l.middle).every(Number.isFinite)) line = l; } catch { /* the one that was there */ } };
const long = p => p.reduce((s, q, k) => s + (k ? Math.hypot(q[0] - p[k - 1][0], q[1] - p[k - 1][1]) : 0), 0);
const MAIN = 0;   // the arm that is shown
/* what is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
const energy = x => pct(x, x < 0.001 ? 2 : x < 0.1 ? 1 : 0);

export default {
  engine, two: true, better: null,
  get start() { const was = H.begin(); if (was) return was; if (typeof document !== 'undefined') kept(); raw = drew = null; return [partOf(FIRSTLY), 0]; },
  input: (u, v) => { const s = H.state(u, v); return { loose: s.loose, ...Object.fromEntries(WHO.map(w => [w, Math.round(s[w])])), row: s.turn % 2, ...asInput(line.arms) }; },
  read: (o, say) => ({ reads: [[whole(o.values.write), 'write', o.values.write < 5], [energy(o.values.energy), 'energy', o.values.energy > 0.02], [whole(o.values.lessons), 'lessons']], score: null, said: say('labels.gave', { energy: energy(o.values.energy), lessons: whole(o.values.lessons) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, wide = B.w > 560, tall = !wide || B.h > 215, cols = tall ? 3 : 6, w0 = B.w * (!wide ? 0.66 : tall ? 0.37 : 0.27), h0 = wide ? B.h : B.h * 0.36, gx = wide ? B.x + w0 + 34 : B.x, gy = wide ? B.y : B.y + h0 + 34, cw = (B.x + B.w - gx) / cols, ch = (B.y + B.h + (wide ? 0 : 14) - gy) / (tall ? 2 : 1);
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
    /* one arm of the five bodies, all told to point the same way. How far apart they point is drawn larger than it is, and by
       the same step for every halving; how heavy they are is true: twice as exact, twice as thick, four times the energy */
    const cell = k => [gx + (k % cols) * cw, gy + Math.floor(k / cols) * ch], [ax0, ay0, aw, ah] = wide ? [...cell(0), cw, ch - 34] : [B.x + w0 + 16, B.y, B.w - w0 - 16, h0], [fx, fy] = [ax0 + 8, ay0 + ah / 2], L = Math.min(aw - 24, (ah / 2 - 4) / 0.58), a = mix(...OPEN, partOf(i.loose)), most = Math.max(...BODY.slice(1).map(b => Math.abs(b[MAIN][1]))), tip = [fx + Math.cos(a) * L, fy - Math.sin(a) * L], thick = Math.max(1.6, Math.min(26, ah * 0.24) * TIGHT / i.loose);
    const arms = BODY.slice(1).map(b => b[MAIN][1] / most * a * (Math.sign(BODY.slice(1).reduce((x, y) => (Math.abs(y[MAIN][1]) > Math.abs(x[MAIN][1]) ? y : x))[MAIN][1])));
    c.save(); c.globalAlpha = 0.07; c.fillStyle = P.accent; c.beginPath(); c.moveTo(fx, fy); c.arc(fx, fy, L, -a, -Math.min(...arms)); c.fill(); c.restore();
    for (const b of arms) { const e = [fx + Math.cos(b) * L * 0.94, fy - Math.sin(b) * L * 0.94]; g.line([[fx, fy], e], '#efe6d6', thick + 2); g.line([[fx, fy], e], P.warm, thick); }
    g.dot(fx, fy, 3.5, P.ink);
    h.hold('fan', { at: tip, on: [tip[0] - 26, tip[1] - 26, 52, 52], by: [0, L / 24], to: ([x, y], s) => { s.loose = clamp(looseAt((Math.atan2(fy - y, Math.max(1, x - fx)) - OPEN[0]) / (OPEN[1] - OPEN[0])), TIGHT, LOOSEST); } });
    g.knob(...tip);
    h.way(wide ? ax0 : B.x + B.w, ay0 - 26, say('labels.part'), 'gate/stack.switch', wide ? 'l' : 'r');
    /* one bar teaches all of them, and leaves each what it had more than the others */
    const track = (l0, l1, ly, n, on) => { for (let k = 0; k <= LESSONS; k += 10) g.box(mix(l0, l1, k / LESSONS) - 0.5, ly - 4, 1, 8, P.ink, k < n ? 0.8 : 0.2); g.line([[l0, ly], [mix(l0, l1, n / LESSONS), ly]], P.accent, on ? 3.4 : 2.4); };
    { const mean = WHO.reduce((t, w) => t + h.s[w], 0) / WHO.length, l0 = cell(0)[0] + 8, l1 = cell(0)[0] + cw - 22, ly = cell(0)[1] + ch - 22, x = mix(l0, l1, mean / LESSONS);
      const on = h.hold('all', { at: [x, ly], on: [l0 - 22, ly - 20, l1 - l0 + 34, 40], by: [(l1 - l0) / 30, 0], to: ([px], z) => { const n = clamp((px - l0) / (l1 - l0), 0, 1) * LESSONS, now = WHO.reduce((t, w) => t + z[w], 0) / WHO.length; for (const w of WHO) z[w] = n <= 0 ? 0 : n >= LESSONS ? LESSONS : clamp(z[w] + n - now, 0, LESSONS); } });
      track(l0, l1, ly, mean, on); lab(l1, ly - 26, say('labels.all'), 'r'); g.box(x - 5, ly - 13, 10, 26, P.accent); }
    /* the five copies: what each should write, pale; its arms; what it writes; and its lessons, a tick for every five */
    const shape = lineOf(o.mind, line.ring), [X, Y] = [0, 1].map(j => shape.map(p => p[j])), mid = [X, Y].map(l => (Math.min(...l) + Math.max(...l)) / 2), room = ch - (tall ? 38 : 44), s = Math.min((cw - 30) / Math.max(0.4, Math.max(...X) - Math.min(...X)), (room - 14) / Math.max(0.4, Math.max(...Y) - Math.min(...Y))) * (wide ? 0.76 : 0.92), calm = h.ease('calm', o.passes ? 1 : 0, 0.4);
    o.copies.forEach((copy, k) => {
      const [x0, y0] = cell(k + 1), cx = x0 + cw / 2 + 4, cy = y0 + room / 2, at = p => [cx + (p[0] - mid[0]) * s, cy - (p[1] - mid[1]) * s], tone = copy.writes ? P.ink : P.hot;
      g.line(lineOf(copy.sees, line.ring).map(at), P.ink, wide ? 7 : 4.5, null, 0.1);
      if (drawing) { const chain = chainAt(copy.arms, 1, line.ring).map(at); g.line(chain, P.quiet, 1.3, null, 0.6); chain.slice(0, -1).forEach(p => g.dot(...p, 2, P.quiet, 0.8)); }   // its arms, while they follow the hand
      g.line(lineOf(copy.arms, line.ring).map(at), tone, 1.6 + 1.2 * calm, null, copy.writes ? 0.95 : 0.7);
      const l0 = x0 + 16, l1 = x0 + cw - 8, ly = y0 + ch - 22, name = WHO[k], x = l0 + (l1 - l0) * i[name] / LESSONS;
      track(l0, l1, ly, i[name]);
      h.hold(name, { at: [x, ly], on: [l0 - 22, ly - 20, l1 - l0 + 34, 40], by: [(l1 - l0) / LESSONS * 2, 0], to: ([px], z) => { z[name] = clamp((px - l0) / (l1 - l0), 0, 1) * LESSONS; } });
      g.knob(x, ly);
    });
    /* who learns from whom */
    if (i.row) o.copies.forEach((_, k) => {
      if (!k) return;
      const [ax, ay] = cell(k), [bx, by] = cell(k + 1), same = ay === by, y = ay + room / 2, pts = same ? [[bx - 9, y], [bx + 9, y]] : [[ax + cw / 2, by - 6], [bx + cw / 2 + 4, by - 6], [bx + cw / 2 + 4, by + 8]], [p, q] = pts.slice(-2), d = Math.atan2(q[1] - p[1], q[0] - p[0]);
      g.line(pts, P.ink, 1.6, null, 0.7); g.line([[q[0] - 6 * Math.cos(d - 0.6), q[1] - 6 * Math.sin(d - 0.6)], q, [q[0] - 6 * Math.cos(d + 0.6), q[1] - 6 * Math.sin(d + 0.6)]], P.ink, 1.6, null, 0.7);
    });
    if (!o.passes) saying(say(o.values.write < 5 ? 'lost' : 'labels.dear'));
    lab(B.x + B.w, gy - 26, say(i.row ? 'labels.row' : 'labels.copies'), 'r', true);
  })
};
