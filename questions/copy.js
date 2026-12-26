/* A sheet to draw on: a mind learns the line while it is drawn, as a chain of turning arms, and five copies of that mind
   write it at the same moment, each with arms of its own. Between the sheet and the copies lies what the hand can do for
   them: one arm of the five bodies, told the same and pointing five ways, which pulled together are more alike, and
   heavier, and that is the energy; and under it the lessons, one bar for all. Each copy keeps a thin bar of its own, quiet
   until the hand is there. A copy is black on its pale line and red where it leaves it. The lessons are for
   the line that stands there: with a new one as many are given again. The second time none of them sees the first any more: each learns from the
   one before, as the arrows go. */
import engine, { BODY, FIRST, LESSONS, LOOSEST, NEAR, TIGHT, armsOf, asInput, evenly, lineOf, strays } from '../engines/scribe.js';
import { hands } from '../kit/hands.js';
import { pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, WHO = ['one', 'two', 'three', 'four', 'five'], OPEN = [0.08, 1.25], FIRSTLY = 0.5, HAD = 3, EXACT = 2 * TIGHT, KEY = 'open-silicon-drawn';   // HAD: the lessons each copy has had at the start, so that one sees what they try to draw, and too few for any arms; EXACT: the most alike a hand can make them, where they take a good part of the energy of exact ones, and never more than all of it; OPEN: how far the five arms are drawn apart when they are exact, and at their loosest
const looseAt = t => EXACT * (LOOSEST / EXACT) ** t, partOf = loose => Math.log(loose / EXACT) / Math.log(LOOSEST / EXACT);
const H = hands('copy', { loose: FIRSTLY, one: HAD, two: HAD, three: HAD, four: HAD, five: HAD }, (u, v, s) => { s.loose = Math.min(LOOSEST, looseAt(u)); for (const w of WHO) s[w] = Math.round(LESSONS * v); });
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
  get start() { const was = H.begin(); if (was) return was; if (typeof document !== 'undefined') kept(); raw = drew = null; return [partOf(FIRSTLY), HAD / LESSONS]; },
  input: (u, v) => { const s = H.state(u, v); return { loose: s.loose, ...Object.fromEntries(WHO.map(w => [w, Math.round(s[w])])), row: s.turn % 2, ...asInput(line.arms) }; },
  read: (o, say) => ({ reads: [[whole(o.values.write), 'write', o.values.write < 5], [energy(o.values.energy), 'energy', o.values.energy > 0.02], [whole(o.values.lessons), 'lessons']], score: null, said: say('labels.gave', { energy: energy(o.values.energy), lessons: whole(o.values.lessons) }) }),
  draw: H.draw((g, o, say, i, h) => {
    /* the sheet; what the hand can do; the five copies, three and two. On a narrow page the copies stand below */
    const { P, B, lab, c } = g, wide = B.w > 560, w0 = B.w * (wide ? 0.33 : 0.56), h0 = wide ? B.h : B.h * 0.47, mw = wide ? B.w * 0.21 : B.w - w0 - 14, m0 = B.x + w0 + (wide ? B.w * 0.035 : 14), gx = wide ? m0 + mw + B.w * 0.03 : B.x, gy = wide ? B.y : B.y + h0 + 34, cw = (B.x + B.w - gx) / 3, ch = (B.y + B.h + (wide ? 0 : 14) - gy) / 2, low = ch < 62;   // low: on a small page the copies take the room of their bars, and the one bar for all is there
    /* the sheet, and on it the line: while it is drawn as the hand has it, then as the arms have it */
    const s0 = Math.min(w0 / 3.1, h0 / 1.75), mx = B.x + w0 / 2, sinks = wide ? 0 : 8, my = B.y + h0 / 2 + sinks, on = p => [mx + p[0] * s0, my - p[1] * s0], half = [w0 / 2 / s0 - 0.06, (h0 / 2 - sinks) / s0 - 0.06], drawing = h.held === 'line' && raw;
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
    /* the name of the sheet makes way for a line that is drawn through it */
    { const text = say('labels.draw'); c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; const x = B.x + 12, y = B.y + 10, w = c.measureText(text).width, under = now.some((p, k) => { const b = on(p), a = k ? on(now[k - 1]) : b; return [0, 0.25, 0.5, 0.75, 1].some(t => { const u = mix(a[0], b[0], t), v = mix(a[1], b[1], t); return u > x - 3 && u < x + w + 3 && v > y - 2 && v < y + 15; }); });
      c.globalAlpha = h.ease('name', under ? 0 : 1, 0.15); c.fillStyle = drew || drawing ? P.quiet : P.accent; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillText(text, x, y); c.restore(); }
    /* one arm of the five bodies, all told to point the same way. How far apart they point is drawn larger than it is, and by
       the same step for every halving; how heavy they are is true: twice as exact, twice as thick, four times the energy */
    const cell = k => [gx + (k % 3) * cw + (k > 2 ? cw / 2 : 0), gy + Math.floor(k / 3) * ch], L = Math.min(mw / 2 - 6, h0 - (wide ? 86 : 64)), my0 = B.y + (wide ? (h0 - L - 86) / 2 + 28 : 6), [fx, fy] = [m0 + mw / 2, my0 + L], a = mix(...OPEN, partOf(i.loose)), tip = [fx + Math.sin(a) * L, fy - Math.cos(a) * L], thick = Math.max(1.6, Math.min(26, L * 0.22) * EXACT / i.loose);
    const told = BODY.slice(1).map(b => b[MAIN][1]), most = told.reduce((x, y) => (Math.abs(y) > Math.abs(x) ? y : x)), arms = told.map(b => b / most * a);
    c.save(); c.globalAlpha = 0.07; c.fillStyle = P.accent; c.beginPath(); c.moveTo(fx, fy); c.arc(fx, fy, L, Math.min(...arms) - Math.PI / 2, a - Math.PI / 2); c.fill(); c.restore();
    for (const b of arms) { const e = [fx + Math.sin(b) * L * 0.94, fy - Math.cos(b) * L * 0.94]; g.line([[fx, fy], e], '#efe6d6', thick + 2); g.line([[fx, fy], e], P.warm, thick); }
    g.dot(fx, fy, 3.5, P.ink);
    h.hold('fan', { at: tip, on: [tip[0] - 26, tip[1] - 26, 52, 52], by: [L / 24, 0], to: ([x, y], s) => { s.loose = clamp(looseAt((Math.atan2(Math.max(x - fx, 0), fy - y) - OPEN[0]) / (OPEN[1] - OPEN[0])), EXACT, LOOSEST); } });
    g.knob(...tip);
    h.way(wide ? fx : B.x + B.w, wide ? my0 - 36 : B.y - 26, say('labels.part'), 'chip/real.chip', wide ? 'c' : 'r');
    /* one bar teaches all of them, and leaves each what it had more than the others */
    const track = (l0, l1, ly, n, strong) => { g.line([[l0, ly], [l1, ly]], P.ink, strong ? 2 : 1.5, null, 0.13); if (n > 0) g.line([[l0, ly], [mix(l0, l1, n / LESSONS), ly]], P.accent, strong ? 3.4 : 2.4, null, strong ? 1 : 0.7); };
    { const mean = WHO.reduce((t, w) => t + h.s[w], 0) / WHO.length, l0 = m0 + 6, l1 = m0 + mw - 6, ly = fy + 45, x = mix(l0, l1, mean / LESSONS);
      h.hold('all', { at: [x, ly], on: [l0 - 22, ly - 20, l1 - l0 + 44, 40], by: [(l1 - l0) / 30, 0], to: ([px], z) => { const n = clamp((px - l0) / (l1 - l0), 0, 1) * LESSONS, now = WHO.reduce((t, w) => t + z[w], 0) / WHO.length; for (const w of WHO) z[w] = n <= 0 ? 0 : n >= LESSONS ? LESSONS : clamp(z[w] + n - now, 0, LESSONS); } });
      track(l0, l1, ly, mean, true); g.box(x - 5, ly - 13, 10, 26, P.accent); lab(m0 + mw / 2, ly - 32, say('labels.all'), 'c'); }
    /* the five copies: the line, pale, and as wide as it may differ; what it writes, red where it leaves that; and its lessons */
    const shape = lineOf(o.mind, line.ring), [X, Y] = [0, 1].map(j => shape.map(p => p[j])), mid = [X, Y].map(l => (Math.min(...l) + Math.max(...l)) / 2), room = ch - (low ? 0 : wide ? 30 : 20), s = Math.min((cw - 24) / Math.max(0.4, Math.max(...X) - Math.min(...X)), (room - (low ? 6 : 14)) / Math.max(0.4, Math.max(...Y) - Math.min(...Y))) * 0.88, calm = h.ease('calm', o.passes ? 1 : 0, 0.4), free = NEAR * Math.hypot(...o.mind.flat());
    o.copies.forEach((copy, k) => {
      const [x0, y0] = cell(k), cx = x0 + cw / 2, cy = y0 + room / 2, at = p => [cx + (p[0] - mid[0]) * s, cy - (p[1] - mid[1]) * s], wrote = lineOf(copy.arms, line.ring), off = copy.writes ? null : strays(wrote, shape, free);
      g.line(shape.map(at), P.ink, Math.max(4, 2 * free * s), null, 0.1);
      g.line(wrote.map(at), P.ink, 1.5 + 1.1 * calm, null, copy.writes ? 0.95 : 0.55);
      if (off) for (let j = 0; j < off.length - 1;) { let e = j; while (e < off.length - 1 && off[e]) e++; if (e > j) g.line(wrote.slice(j, e + 1).map(at), P.hot, 1.9); j = e + 1; }
      const l0 = x0 + cw * 0.2, l1 = x0 + cw * 0.8, ly = y0 + ch - (wide ? 16 : 10), name = WHO[k], n = h.s[name], x = l0 + (l1 - l0) * n / LESSONS;
      if (low) return;
      const there = h.hold(name, { at: [x, ly], on: [l0 - 16, ly - 14, l1 - l0 + 32, 28], by: [(l1 - l0) / LESSONS * 2, 0], to: ([px], z) => { z[name] = clamp((px - l0) / (l1 - l0), 0, 1) * LESSONS; } });
      if (n > 0 || there) track(l0, l1, ly, n); if (there) g.knob(x, ly);
    });
    /* who learns from whom */
    if (i.row) o.copies.forEach((_, k) => {
      if (!k) return;
      const [ax, ay] = cell(k - 1), [bx, by] = cell(k), y = ay + room / 2, pts = ay === by ? [[bx - 7, y], [bx + 7, y]] : low ? [[bx - 9, by + room / 2], [bx + 5, by + room / 2]] : [[ax + cw / 2, by - 6], [bx + cw / 2, by - 6], [bx + cw / 2, by + 8]], [p, q] = pts.slice(-2), d = Math.atan2(q[1] - p[1], q[0] - p[0]);
      g.line(pts, P.ink, 1.6, null, 0.7); g.line([[q[0] - 6 * Math.cos(d - 0.6), q[1] - 6 * Math.sin(d - 0.6)], q, [q[0] - 6 * Math.cos(d + 0.6), q[1] - 6 * Math.sin(d + 0.6)]], P.ink, 1.6, null, 0.7);
    });
    if (!o.passes) saying(say(o.values.write < 5 ? 'lost' : 'labels.dear'));
    lab(gx + cw * 1.5, gy - 24, say(i.row ? 'labels.row' : 'labels.copies'), 'c', true);
  })
};
