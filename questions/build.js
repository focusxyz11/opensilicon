/* A line of machines, each built by the one before it, drawn as the plan of its parts. All stand on one ground and grow from
   the same corner by the same plan, so a part is the same size and in the same place in each. The hand pulls a machine larger
   by its corner; its maker has then less of its life left for checking, and what is wrong runs down the line. A click mends a
   machine. The loose part over the first shows how clumsy the hands are: forty tries at one place, and how many
   of them miss it. The second time the plan is copied as well, as a tape under each, with what is wrong in it in the same place ever after. */
import engine, { CLUMSY, FEWEST, FIRST, LINE, MOST, STEADY, evenly } from '../engines/line.js';
import { hands } from '../kit/hands.js';
import { pct, times, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, frac = x => x - Math.floor(x), hash = n => frac(Math.sin(n * 127.1 + 3.7) * 43758.5453), GOLD = 0.618034, TRIES = 40;
/* one plan for all: round a corner, shell by shell, so that a larger machine is a smaller one and more: [x, y, w, h] in parts */
const PLAN = []; for (let r = 0, k = 0, n = 0; r < 12; k++) { const w = 0.8 + 0.45 * hash(k), cut = (long, put) => { const m = Math.max(1, Math.round(long * w)), at = [0]; for (let j = 1; j < m; j++) at.push((j + 0.5 * (hash(++n + 50) - 0.5)) / m * long); at.push(long); for (let j = 0; j < m; j++) PLAN.push(put(at[j], at[j + 1] - at[j])); }; cut(r + w, (a, l) => [r, a, w, l]); if (r) cut(r, (a, l) => [a, r, l, w]); r += w; }
/* forty tries to set a part, the farthest first: [x, y, how far] */
const TRIED = Array.from({ length: TRIES }, (_, k) => { const a = hash(k + 7) * 6.283, d = Math.sqrt(-2 * Math.log(1 - (k + 0.5) / TRIES)), x = Math.cos(a) * d, y = Math.sin(a) * d; return [x, y, Math.max(Math.abs(x), Math.abs(y))]; }).sort((a, b) => b[2] - a[2]);
const SLOTS = [2.83, 4.1, 6.1, 9, 11, 11], of = (k, e) => `${k}${e}`;   // the most room each could need, side by side
const H = hands('build', { slip: 0.06, size: {}, mended: {}, read: {} }, (u, v, s) => { s.slip = STEADY * (CLUMSY / STEADY) ** v; s.size = evenly(1.2 + u); s.mended = {}; s.read = {}; });

export default {
  engine, two: true, better: null,
  get start() { return H.begin() ?? [H.s.turn % 2 ? 0.45 : 0.8, 0.557]; },
  input: (u, v) => { const s = H.state(u, v); return { slip: s.slip, copied: s.turn % 2, ...s.size, ...s.mended, ...s.read }; },
  read: (o, say, i) => ({ reads: [[times(o.values.grew), 'grew', !o.passes], [pct(i.slip), 'slip'], [pct(o.values.checking, 0), 'checking']], score: null, said: say(o.values.mended ? 'labels.helped' : 'labels.gave', { checking: pct(o.values.checking, 0), n: whole(o.values.wrong), mended: whole(o.values.mended) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, wide = B.w > 560, rows = wide ? [[0, 6]] : [[0, 4], [4, 6]], gap = wide ? 26 : 16, foot = i.copied ? 44 : 32;
    const s = Math.min(...rows.map(([a, b]) => (B.w - (b - a - 1) * gap - 8) / SLOTS.slice(a, b).reduce((x, y) => x + y)), (B.h - foot * rows.length - (wide ? 0 : 26)) / rows.reduce((x, r) => x + SLOTS[r[1] - 1], 0));
    let y = B.y + (wide ? 0 : 13) + (B.h - rows.reduce((x, r) => x + SLOTS[r[1] - 1] * s + foot, 0)) / 2;
    const at = [], rough = clamp(Math.log(i.slip / STEADY) / Math.log(CLUMSY / STEADY), 0, 1);
    for (const [a, b] of rows) { y += SLOTS[b - 1] * s; let x = B.x + (B.w - SLOTS.slice(a, b).reduce((p, q) => p + q * s + gap, -gap)) / 2; g.line([[x - 4, y + 1], [x + SLOTS.slice(a, b).reduce((p, q) => p + q * s + gap, -gap) + 4, y + 1]], P.faint); for (let k = a; k < b; k++) { at.push([x, y]); x += SLOTS[k] * s + gap; } y += foot; }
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
      const over = h.over === of(n, 'mend'), says = n === 1 ? 'first' : n === LINE ? 'last' : null, ly = y + foot - 24;
      if (over) g.frame(x - 3, y - d - 3, d + 6, d + 4, P.accent, 1.6);
      if (m.works === false) lab(clamp(x + d / 2, k < 4 ? at[0][0] + (i.copied ? 178 : 104 + s) : B.x + 62, B.x + B.w - 62), ly, say('labels.broken'), 'c', true, P.hot);
      else if (!(i.copied && n < (wide ? 3 : 4)) && (wide || k === 4 || o.made[k - 1]?.works !== false)) lab(x + d / 2, ly, says ? say(`labels.${says}`) : whole(n), 'c', !!says && !m.never, m.never ? P.quiet : null);
      /* its plan: a tape, wrong in the same places as the one it was copied from */
      if (i.copied && !m.never) {
        const checked = h.s.read[`read${n}`], on = h.over === of(n, 'plan'), ty = y + 10;
        g.line([[x, ty], [x + d, ty]], checked || on ? P.accent : P.ink, checked ? 5 : 4, null, checked ? 1 : 0.45);
        for (const [id, how] of bad) if (how === 'plan') { const u = x + (0.04 + 0.34 * hash(id + 5) + (id % 2 ? 0.58 : 0)) * d; g.box(u - 2, ty - 5, 4, 10, P.hot); }
        if (k && !checked) { g.dot(x + d / 2, ty, 5.5, '#f5f2eb'); g.ring(x + d / 2, ty, 4.5, P.accent, on ? 3 : 1.8); }
        if (k) { const [px, py] = at[k - 1], pd = Math.sqrt(o.made[k - 1].parts) * s; if (py === y) g.line([[px + pd + 6, ty], [x - 6, ty]], P.quiet, 1, [2, 4]); h.hold(of(n, 'plan'), { at: [x + d / 2, ty], on: [x - 4, y + 2, d + 8, 26], press: st => { st.read = { ...st.read, [`read${n}`]: 1 - (st.read[`read${n}`] ?? 0) }; } }); }
      }
      if (!k || m.never) return;
      h.hold(of(n, 'mend'), { at: [x + d / 2, y - d / 2], on: [x, y - d, d, d], press: st => { st.mended = { ...st.mended, [`mended${n}`]: 1 - (st.mended[`mended${n}`] ?? 0) }; } });
    });
    /* the corners, over all of them; and how large it could be at most */
    o.made.forEach((m, k) => {
      if (!k || m.never) return;
      const [x, y] = at[k], n = k + 1, d = Math.sqrt(m.parts) * s, r = 20, knob = [x + d, y - d];
      const over = h.hold(of(n, 'corner'), { at: knob, on: [knob[0] - r, knob[1] - r, 2 * r, 2 * r], by: [s / 3, s / 3], to: ([px, py], st) => { const to = ((px - x) + (y - py)) / 2 / s; st.size = { ...st.size, [`size${n}`]: clamp(Math.max(0, to) ** 2, FEWEST, m.most) }; } });
      if (over) { const e = Math.sqrt(m.most) * s; g.line([[x, y - e], [x + e, y - e], [x + e, y]], P.accent, 1.2, [3, 5], 0.7); }
      if (h.held === of(n, 'corner')) g.frame(x - 1, y - d - 1, d + 2, d + 2, P.accent, 1.4);
      g.knob(...knob);
    });
    /* the hands: so many of the tries end outside their place */
    const [fx, fy] = at[0], q = wide ? 16 : 12, far = wide ? 84 : 58, hx = fx + q + 3, hy = wide ? Math.max(B.y + 34, fy - Math.sqrt(FIRST) * s - 58) : B.y + 22, wrong = i.slip * TRIES - 0.5, w0 = Math.max(0, Math.floor(wrong)), reach = q / mix(TRIED[w0][2], TRIED[w0 + 1][2], wrong - w0), px = hx + q + 22 + rough * far;
    g.frame(hx - q, hy - q, 2 * q, 2 * q, P.ink, 1.5);
    for (const [a, b, d] of TRIED) g.dot(hx + a * reach, hy + b * reach, wide ? 2 : 1.6, d * reach > q ? P.hot : P.ink, d * reach > q ? 1 : 0.5);
    const on = h.hold('hands', { at: [px, hy], on: [px - 24, hy - 22, 48, 44], by: [far / 24, 0], to: ([x], st) => { st.slip = clamp(STEADY * (CLUMSY / STEADY) ** ((x - hx - q - 22) / far), STEADY, CLUMSY); } });
    g.line([[hx + q + 2, hy], [px - q, hy]], P.accent, 1.2, [2, 4]);
    c.save(); c.translate(px, hy); c.rotate(0.6 * rough); g.box(-q, -q, 2 * q, 2 * q, P.accent, on ? 1 : 0.92); c.restore();
    h.way(fx, hy - q - 25, say('labels.wrong'), 'atom/stack.other');
    if (i.copied) h.way(fx, fy + foot - 24, say('labels.plan'), 'chip/stack.blocks');
  })
};
