/* A line of machines, each built by the one before it, drawn as the plan of its parts. All stand on one ground and grow from
   the same corner by the same plan, so a part is the same size and in the same place in each. Under each maker lies its life,
   dark what goes into building, pale what is left for checking, and the hand pulls the mark between the two: the next machine
   grows or shrinks with it. Under each machine is a small place for every wrong part it can bear, and those it has. A corner
   can be pulled as well, up to a dashed line, and shows itself to a hand that is near. A click mends a machine. The loose part
   shows how clumsy the hands are: forty tries at one place, and how many of them miss it. The second time the plan is copied
   as well, a small sheet under each, with what is wrong in it in the same place ever after; a click checks a sheet, and that
   takes a piece of its maker's life. */
import engine, { CLUMSY, FEWEST, FIRST, GOAL, LEAST, LINE, MOST, STEADY, evenly } from '../engines/line.js';
import { hands } from '../kit/hands.js';
import { pct, times, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, frac = x => x - Math.floor(x), hash = n => frac(Math.sin(n * 127.1 + 3.7) * 43758.5453), GOLD = 0.618034, TRIES = 40;
/* one plan for all: round a corner, shell by shell, so that a larger machine is a smaller one and more: [x, y, w, h] in parts */
const PLAN = []; for (let r = 0, k = 0, n = 0; r < 12; k++) { const w = 0.8 + 0.45 * hash(k), cut = (long, put) => { const m = Math.max(1, Math.round(long * w)), at = [0]; for (let j = 1; j < m; j++) at.push((j + 0.5 * (hash(++n + 50) - 0.5)) / m * long); at.push(long); for (let j = 0; j < m; j++) PLAN.push(put(at[j], at[j + 1] - at[j])); }; cut(r + w, (a, l) => [r, a, w, l]); if (r) cut(r, (a, l) => [a, r, l, w]); r += w; }
/* forty tries to set a part, the farthest first: [x, y, how far] */
const TRIED = Array.from({ length: TRIES }, (_, k) => { const a = hash(k + 7) * 6.283, d = Math.sqrt(-2 * Math.log(1 - (k + 0.5) / TRIES)), x = Math.cos(a) * d, y = Math.sin(a) * d; return [x, y, Math.max(Math.abs(x), Math.abs(y))]; }).sort((a, b) => b[2] - a[2]);
const SLOTS = [4.6, 4.3, 6.4, 9.6, 10, 10], of = (k, e) => `${k}${e}`;   // the most room each could need, side by side
const H = hands('build', { slip: 0.12, grow: {}, mended: {}, read: {} }, (u, v, s) => { s.slip = STEADY * (CLUMSY / STEADY) ** v; s.grow = evenly(1.2 + 1.2 * u); s.grow.grow2 = Math.min(s.grow.grow2, 1.7); s.mended = {}; s.read = {}; });
/* what the page says round the picture, where that depends on what is in it: once the page has said its own */
const saying = (where, text) => queueMicrotask(() => { const e = document.querySelector(where); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { return H.begin() ?? (H.s.turn % 2 ? [0.375, 0.646] : [0.9, 0.772]); },
  input: (u, v) => { const s = H.state(u, v); return { slip: s.slip, copied: s.turn % 2, ...s.grow, ...s.mended, ...s.read }; },
  read: (o, say, i) => ({ reads: [[whole(o.values.works), 'works', o.values.works < LINE], [times(o.values.grew), 'grew', o.values.grew < GOAL], [whole(i.slip * 100), 'slip']], score: null, said: say('labels.gave', { checking: pct(o.values.checking, 0), n: whole(o.values.wrong) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, wide = B.w > 560, gap = wide ? 26 : 14, sheet = wide ? 30 : 20, foot = !i.copied ? 57 : wide ? sheet + 52 : 61, rows = wide ? [[0, LINE]] : [[0, 3], [3, LINE]];   // on a phone two rows of three
    const room = ([a, b]) => SLOTS.slice(a, b).reduce((p, q) => p + q), high = rows.reduce((p, [, b]) => p + SLOTS[b - 1], 0), s = Math.min(...rows.map(w => (B.w - (w[1] - w[0] - 1) * gap - 8) / room(w)), (B.h - foot * rows.length - (wide ? 0 : 8)) / high), longest = Math.max(...rows.map(w => room(w) * s + (w[1] - w[0] - 1) * gap)), left = B.x + (B.w - longest) / 2, at = [];
    let ground = B.y + (B.h + (wide ? 0 : 8) - high * s - foot * rows.length) / 2; for (const [a, b] of rows) { ground += SLOTS[b - 1] * s; let x = left; for (let k = a; k < b; k++) { at.push([x, ground]); x += SLOTS[k] * s + gap; } ground += foot; }
    const rough = clamp(Math.log(i.slip / STEADY) / Math.log(CLUMSY / STEADY), 0, 1), calm = h.ease('calm', o.passes ? 1 : 0, 0.3);
    for (const [a] of rows) { const l = [[left - 4, at[a][1] + 1], [left + longest + 4, at[a][1] + 1]]; g.line(l, P.faint); g.line(l, P.ink, 1.6, null, calm); }
    o.made.forEach((m, k) => {
      const [x, y] = at[k], n = k + 1, mine = h.held === of(n, 'corner'), full = Math.sqrt(m.parts), side = mine ? h.ease(`d${n}`, full, 1e-4) : h.ease(`d${n}`, full, 0.1 + 0.03 * k), there = h.ease(`a${n}`, m.never ? 0 : 1, 0.1 + 0.03 * k), d = side * s;
      if (there < 1) g.line([[x, y], [x, y - d], [x + d, y - d], [x + d, y]], P.quiet, 1, [4, 5], 0.7 * (1 - there));
      const inside = PLAN.map(([a, b, w, t], id) => [a, b, Math.min(w, side - a), Math.min(t, side - b), id, w * t]).filter(e => e[2] > 0.1 && e[3] > 0.1), counts = inside.filter(e => e[2] * e[3] > e[5] / 2);
      const bad = new Map();
      if (!m.never && k) {
        for (const e of counts) if (frac(e[4] * GOLD + 0.55) < m.plan) bad.set(e[4], 'plan');
        const left = Math.round(m.was * m.parts) - bad.size;
        counts.filter(e => !bad.has(e[4])).sort((p, q) => frac(p[4] * GOLD + n * 0.37) - frac(q[4] * GOLD + n * 0.37)).slice(0, Math.max(0, left)).forEach(e => bad.set(e[4], 'slip'));
      }
      if (there > 0) for (const [a, b, w, t, id] of inside) {
        const wrong = bad.get(id), tone = !wrong ? P.ink : m.helped ? P.accent : P.hot, r = hash(id * 3 + n), tilt = ((wrong === 'slip' && !m.helped ? 0.22 : 0) + 0.07 * rough) * (r < 0.5 ? -1 : 1) * (0.5 + r / 2) * (k ? 1 : 0);
        c.save(); c.translate(x + (a + w / 2) * s, y - (b + t / 2) * s); c.rotate(tilt); c.globalAlpha = there * (wrong ? 1 : 0.22 + 0.34 * hash(id + 11)); c.fillStyle = tone; if (wrong === 'plan' && !m.helped) { c.strokeStyle = tone; c.lineWidth = Math.min(3, s * 0.18); c.strokeRect(-w * s / 2 + 2, -t * s / 2 + 2, w * s - 4, t * s - 4); c.globalAlpha *= 0.3; } c.fillRect(-w * s / 2 + 0.8, -t * s / 2 + 0.8, w * s - 1.6, t * s - 1.6); c.restore();
      }
      const ly = y + foot - 18, right = B.x + B.w - 62;
      if (h.over === of(n, 'mend')) g.frame(x - 3, y - d - 3, d + 6, d + 4, P.accent, 1.6);
      const beside = !wide && !!i.copied, name = n === LINE ? say('labels.last') : whole(n), strong = n === LINE;   // beside: on a phone the name stands next to the sheet
      if (m.works === false) {
        const text = say('labels.broken'), words = text.split(' '), half = Math.ceil(words.length / 2);
        if (!wide && k < 3) lab(at[2][0] + SLOTS[2] * s + 10, y - 17, text, 'l', true, P.hot);
        else if (beside) [words.slice(0, half), words.slice(half)].forEach((w, j) => lab(x + sheet + 7, y + 31 + 14 * j, w.join(' '), 'l', true, P.hot));
        else lab(clamp(x + d / 2, at[0][0] + (!wide ? 58 : i.copied ? 184 : at[1][0] - at[0][0] + 128), right), ly, text, 'c', true, P.hot);
      } else if (m.never) lab(x + d / 2, y - d / 2 - 7, name, 'c', false, P.quiet);
      else if (n === 1) { /* the words of its bar stand there */ }
      else if (beside) lab(x + sheet + 7, y + 35, name, 'l', strong);
      else if (n > 2) lab(x + d / 2, ly, name, 'c', strong);
      /* how many wrong parts it can bear: a place for each, and those it has fill them; more than there are places is too many */
if (m.bears && !m.never) {
        const b = wide ? 7 : 5, has = m.helped ? 0 : m.faults, X = j => x + 1 + j * (b + 3) + (j < m.bears ? 0 : 6), Y = y + 21;
        for (let j = 0; j < Math.max(m.bears, has); j++) { if (j < has) g.box(X(j), Y, b, b, P.hot); if (j < m.bears) g.frame(X(j) - 0.5, Y - 0.5, b + 1, b + 1, P.ink, 1, 0.7); }
        g.line([[X(m.bears) - 5, Y - 2], [X(m.bears) - 5, Y + b + 2]], P.ink, 1.6);
        if (!i.copied && n === 2) lab(x, y + 37, say('labels.bear'));
      }
      /* its life, as long as it is large: building the next, reading the plan, and what is left, for checking */
      if (m.builds !== undefined) {
        const held = h.over === of(n + 1, 'corner') || h.over === of(n, 'life'), high = 10, long = SLOTS[k] * s, b = h.ease(`b${n}`, m.builds, held && h.held ? 1e-4 : 0.12) * long, r = m.reads * long, next = o.made[k + 1], split = [x + b, y + 10];
        g.box(x, y + 5, long, high, P.ink, 0.16); g.box(x, y + 5, b, high, P.ink, 0.85); if (r) { g.box(x + b, y + 5, r, high, '#f5f2eb'); g.box(x + b, y + 5, r, high, P.accent, 0.3); }
        h.hold(of(n, 'life'), { at: split, on: [split[0] - 18, y - 2, 36, 23], by: [long / 30, 0], to: ([px], st) => { st.grow = { ...st.grow, [`grow${n + 1}`]: Math.max(LEAST, clamp((px - x) / long / m.builds * next.parts, FEWEST, next.most) / m.parts) }; } });
        g.box(split[0] - 7.5, y + 1, 15, 18, '#f5f2eb'); g.box(split[0] - 6, y + 2, 12, 16, P.accent, held ? 1 : 0.9);
        if (!k && !i.copied) { lab(x, y + 22, say('labels.builds'), 'l', true); lab(x, y + 37, say('labels.checks')); }
        if (held && h.held && next.parts > next.most - 0.05 && next.most < MOST) queueMicrotask(() => saying('.ask-verdict', say('labels.whole')));
      }
      /* its plan: a sheet, wrong in the same places as the one it was copied from */
      if (i.copied && !m.never) {
        const checked = h.s.read[`read${n}`], on = h.over === of(n, 'plan'), py = y + 32, z = sheet / full;
        g.box(x, py, sheet, sheet, '#fffdf8'); if (checked) g.box(x, py, sheet, sheet, P.accent, 0.16);
        for (const [a, b, w, t, id] of inside) { const how = bad.get(id) === 'plan'; if (how) g.box(x + Math.min(a * z, sheet - 4), py + Math.min(sheet - (b + t) * z, sheet - 4), Math.max(4, w * z), Math.max(4, t * z), P.hot); else if (wide ? z > 2.4 : z > 1.8) g.frame(x + a * z, py + sheet - (b + t) * z, w * z, t * z, P.ink, 0.5, 0.35); }
        g.frame(x - 1, py - 1, sheet + 2, sheet + 2, k ? P.accent : P.ink, checked || on ? 2.6 : 1.3);
        if (k && at[k - 1][1] === y) g.line([[at[k - 1][0] + sheet + (beside && k > 1 ? 20 : 5), py + sheet / 2], [x - 5, py + sheet / 2]], P.quiet, 1, [2, 4]); if (k) { h.hold(of(n, 'plan'), { at: [x + sheet / 2, py + sheet / 2], on: [x - 5, y + 28, Math.max(sheet, d) + 10, sheet + 10], press: st => { st.read = { ...st.read, [`read${n}`]: checked ? 0 : 1 }; } }); }
      }
      if (!k || m.never) return;
      h.hold(of(n, 'mend'), { at: [x + d / 2, y - d / 2], on: [x, y - d, d, d], press: st => { st.mended = { ...st.mended, [`mended${n}`]: 1 - (st.mended[`mended${n}`] ?? 0) }; } });
    });
    /* the corners, over all of them; and the line where the life of the maker is over */
    o.made.forEach((m, k) => {
      if (!k || m.never) return;
      const [x, y] = at[k], n = k + 1, d = Math.sqrt(m.parts) * s, by = o.made[k - 1].parts, out = wide ? 0 : 5, knob = [x + d + out, y - d - out], e = Math.sqrt(m.most) * s, life = m.most < MOST, full = life && m.parts > m.most - 0.05;   // past the most there is only no more room on the page
      const over = h.hold(of(n, 'corner'), { at: knob, on: [knob[0] - 14, knob[1] - 26, 40, 40], by: [s / 3, s / 3], to: ([px, py], st) => { const to = ((px - x) + (y - py) - 2 * out) / 2 / s; st.grow = { ...st.grow, [`grow${n}`]: Math.max(LEAST, clamp(Math.max(0, to) ** 2, FEWEST, m.most) / by) }; } });
      if (!over) return;   // a corner shows itself to the hand that is near it; the marks on the bars say it all
      if (life) g.line([[x, y - e], [x + e, y - e], [x + e, y]], P.accent, over ? 1.6 : 1, over && full ? null : [3, 5], over ? 1 : 0.5 * (1 - calm));
      if (over && full) { g.line([[x + e - 16, y - e - 4], [x + e + 4, y - e - 4], [x + e + 4, y - e + 16]], P.accent, 3); }
      if (h.held === of(n, 'corner')) g.frame(x - 1, y - d - 1, d + 2, d + 2, P.accent, 1.4);
      if (wide) g.knob(...knob); else { g.dot(...knob, 7.5, '#f5f2eb'); g.dot(...knob, 6, P.accent); }   // small, and a little out, so that it hides no part
    });
    /* the hands: so many of the tries end outside their place */
    const [x0, fy] = at[0], fx = wide ? x0 : left + longest - 112, q = wide ? 16 : 12, far = wide ? 84 : 58, hx = fx + q + 3, hy = wide ? Math.max(B.y + 34, fy - Math.sqrt(FIRST) * s - 58) : B.y + 24, wrong = i.slip * TRIES - 0.5, w0 = Math.max(0, Math.floor(wrong)), reach = q / mix(TRIED[w0][2], TRIED[w0 + 1][2], wrong - w0), px = hx + q + 22 + rough * far;
    g.frame(hx - q, hy - q, 2 * q, 2 * q, P.ink, 1.5);
    for (const [a, b, d] of TRIED) g.dot(hx + a * reach, hy + b * reach, wide ? 2 : 1.6, d * reach > q ? P.hot : P.ink, d * reach > q ? 1 : 0.5);
    const on = h.hold('hands', { at: [px, hy], on: [px - 24, hy - 22, 48, 44], by: [far / 24, 0], to: ([x], st) => { st.slip = clamp(STEADY * (CLUMSY / STEADY) ** ((x - hx - q - 22) / far), STEADY, CLUMSY); } });
    g.line([[hx + q + 2, hy], [px - q, hy]], P.accent, 1.2, [2, 4]);
    c.save(); c.translate(px, hy); c.rotate(0.6 * rough); g.box(-q, -q, 2 * q, 2 * q, P.accent, on ? 1 : 0.92); c.restore();
    h.way(fx, hy - q - 25, say('labels.wrong'), 'atom/stack.other');
    if (i.copied) { h.way(wide ? x0 : fx, fy + (wide ? foot - 18 : 34), say('labels.plan'), 'chip/stack.blocks'); saying('.ask-drag', say('labels.pull')); }
    const v = o.values, broken = o.made.findIndex(m => m.works === false) + 1, careful = o.made[1].most / FIRST < GOAL ** (1 / (LINE - 1));
    if (!o.passes) saying('.ask-verdict', broken ? say('labels.wrongs', { n: broken }) : v.grew < GOAL ? say(careful ? 'labels.careful' : 'labels.small') : say('labels.helped', { n: whole(v.mended) }));
  })
};
