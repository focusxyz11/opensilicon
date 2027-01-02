/* Two shores, and parts scattered on the water between them. Light goes from the left shore over every part that touches a
   lit one; whether it gets to the other side is a matter of all of them. The hand pulls the reach they all have, lets more
   of them in, and puts any one somewhere else; links are what it costs. Red are the parts whose loss would put the far
   shore out. Every second time the strait is narrower, and a part needs two lit ones: each fills half of the ring round it. */
import engine, { EACH, LEAST, LONG, NEAR, SHORT, asInput, scattered } from '../engines/across.js';
import { hands } from '../kit/hands.js';
import { whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const page = typeof window !== 'undefined', narrow = () => page && innerWidth < 720, still = page && matchMedia('(prefers-reduced-motion: reduce)').matches;
/* the visits: [how far the shores lie apart, the fields, how many parts at first and at most, their reach at first and at
   most]. In each field the light can be brought across, and by no single pull; of many hundred fields tried these leave the hand the most room, and light a part or more from the start */
const VISITS = { wide: [[LONG, [149, 143], 50, 80, 0.095, 0.2], [1.8, [843, 100], 24, 48, 0.12, 0.25]], narrow: [[SHORT, [198, 294], 20, 40, 0.085, 0.2], [SHORT, [46, 420], 14, 28, 0.12, 0.28]] };
const visit = turn => { const [across, fields, few, most, near, far] = VISITS[narrow() ? 'narrow' : 'wide'][turn % 2]; return { across, field: fields[(turn >> 1) % 2], few, most, near, far }; };
const H = hands('emergence', { reach: 0.095, parts: 50, moved: {} }, (u, v, s) => { const { most, far } = visit(s.turn); s.reach = mix(NEAR, far, u); s.parts = Math.round(mix(LEAST, most, v)); });
const DARK = [216, 212, 200], LIT = [242, 208, 153], BRIGHT = '253, 238, 212', EDGE = 0.07, tone = t => `rgb(${DARK.map((d, k) => Math.round(mix(d, LIT[k], t)))})`;
/* where every part is drawn just now and how bright it is, and the far shore: light goes on from one to the next; and once
   it holds, one slow wave of light goes over all of it */
let shown = [], far = 0, was = 0, tick = 0, wave = -1, there = !page;   // there: the light has got to the other side in the picture too, and only then is it said
const saying = (text, yet) => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (!e || (e.classList.contains('won') && !yet)) return; e.classList.remove('won'); if (e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; H.s.moved = {}; shown = []; far = 0; wave = -1; there = !page; const w = visit(H.s.turn); return [(w.near - NEAR) / (w.far - NEAR), (w.few - LEAST) / (w.most - LEAST)]; },
  input: (u, v) => { const s = H.state(u, v), { across, field } = visit(s.turn); return { parts: s.parts, reach: s.reach, across, need: 1 + s.turn % 2, field, ...asInput(s.moved) }; },
  read: (o, say, i) => ({ reads: [[whole(o.arrives && !there ? shown.filter(s => s.glow > 0.5).length : o.values.lit), 'lit', false, { n: whole(i.parts) }], [whole(o.pairs.length), 'links', o.pairs.length > EACH * o.at.length, { n: whole(EACH * o.at.length) }], o.arrives && there ? [whole(o.values.weak), o.values.weak === 1 ? 'one' : 'weak', o.values.weak > 0] : ['0', 'over', true]], score: null, said: say(o.values.moved ? 'labels.byHand' : 'labels.byChance', { parts: whole(i.parts), n: whole(o.values.moved) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { c, P, B, W, lab } = g, wide = B.w > 560, { most: all, far: FAR } = visit(h.turn), n = o.at.length, foot = 34, top = B.y + (wide ? 16 : 10), tall = B.y + B.h - foot - top, side = wide ? Math.max(56, B.x - 60) : B.x, S = Math.min((W - 2 * side) / i.across, i.across < LONG && wide ? tall / 0.6 : W), x0 = (W - S * i.across) / 2, tilt = Math.min(1, tall / S), y0 = top + (tall - S * tilt) / 2, X = x => x0 + x * S, Y = y => y0 + y * S * tilt;
    const now = performance.now(), dt = clamp((now - was) / 1000, 0.001, 0.05); was = now;
    const ry = B.y + B.h - 6, pitch = Math.min(10, B.w / all), rx = B.x + (B.w - pitch * all) / 2, row = k => [rx + (k + 0.5) * pitch, ry], by = scattered(i.across, i.field);

    /* each goes to its place; a lit one brightens once one beside it is bright */
    const beside = Array.from({ length: n }, () => []); for (const [a, b] of o.pairs) { beside[a].push(b); beside[b].push(a); }
    const first = !shown.length; if (first) shown = Array.from({ length: all }, (_, k) => ({ x: 0, y: 0, in: k < n ? 1 : 0, glow: 0 }));
    const go = still ? 1 : 1 - Math.exp(-dt / 0.14);
    let moving = false;
    for (let k = 0; k < all; k++) {
      const s = shown[k], to = k < n ? [X(o.at[k][0]), Y(o.at[k][1]), 1] : [...row(k), 0], mine = h.held === `part${k}`;
      if (first) [s.x, s.y] = to;
      s.x = mine ? to[0] : mix(s.x, to[0], go); s.y = mine ? to[1] : mix(s.y, to[1], go); s.in = mix(s.in, to[2], go);
      const lit = k < n && o.step[k] >= 0, due = lit && (o.step[k] === 0 || beside[k].some(j => shown[j].glow > 0.4 && o.step[j] < o.step[k])), want = lit ? (due || s.glow > 0.4 ? 1 : s.glow) : k < n && o.seen[k] ? 0.4 * Math.min(1, s.glow + 0.4) : 0;
      s.glow = still ? (lit ? 1 : want) : mix(s.glow, want, 1 - Math.exp(-dt / (lit ? 0.09 : 0.2)));
      if (Math.abs(s.x - to[0]) + Math.abs(s.y - to[1]) > 0.3 || Math.abs(s.in - to[2]) > 0.01 || (lit && s.glow < 0.98) || Math.abs(s.glow - want) > 0.01) moving = true;
    }
    const over = o.arrives && o.at.some((p, k) => p[0] >= i.across - i.reach && shown[k].glow > 0.7);
    far = still ? +o.arrives : mix(far, over ? 1 : 0, 1 - Math.exp(-dt / 0.3)); if (Math.abs(far - (o.arrives ? 1 : 0)) > 0.01) moving = true;
    const landed = o.arrives && (still || over || far > 0.55); if (landed !== there) { there = landed; if (landed) setTimeout(() => dispatchEvent(new Event('resize'))); }   // all is said anew
    if (!o.passes) wave = -1; else if (wave < 0) wave = still ? 1 : 0; if (o.passes && wave < 1 && far > 0.6) wave = Math.min(1, wave + dt / 2.2); if (o.passes && wave < 1) moving = true;
    if (moving) h.ease('again', ++tick);

    /* the shores, and the land the parts make between them */
    const shore = (a, b, t) => { const G = c.createLinearGradient(a, 0, b, 0); G.addColorStop(0, `${tone(t).slice(0, -1)}, 0)`.replace('rgb', 'rgba')); G.addColorStop(wide ? 1 - 85 / Math.max(86, Math.abs(b - a)) : 0.1, tone(t)); G.addColorStop(1, tone(t)); c.fillStyle = G; c.fillRect(Math.min(a, b), high, Math.abs(b - a), low - high); }, high = top - 8, low = top + tall + 8;
    c.save(); c.beginPath(); c.rect(0, high, W, low - high); c.clip();
    shore(wide ? -70 : -80, X(0), 1); shore(W + (wide ? 70 : 80), X(i.across), far);
    const R = i.reach * S, order = [...Array(all).keys()].sort((a, b) => shown[a].glow - shown[b].glow);
    for (const k of order) { const s = shown[k]; if (s.in < 0.02) continue; const half = i.need > 1 && k < n && o.step[k] < 0 && o.seen[k] === 1; c.fillStyle = tone(half ? 0 : s.glow); c.beginPath(); c.ellipse(s.x, s.y, R * s.in, R * tilt * s.in, 0, 0, 7); c.fill(); if (half) { c.fillStyle = tone(Math.min(1, s.glow * 2.5)); c.beginPath(); c.ellipse(s.x, s.y, R, R * tilt, 0, Math.PI / 2, Math.PI * 1.5); c.fill(); } }
    if (o.passes && wave > 0 && wave < 1) { const x = mix(-0.25, 1.25, wave) * W, G = c.createLinearGradient(x - W / 5, 0, x + W / 5, 0); [[0, 0], [0.3, 0.25], [0.5, 0.8], [0.7, 0.25], [1, 0]].forEach(([q, a]) => G.addColorStop(q, `rgba(${BRIGHT}, ${a})`)); c.globalCompositeOperation = 'lighten'; c.fillStyle = G; c.fillRect(x - W / 5, high, W / 2.5, low - high); c.globalCompositeOperation = 'source-over'; }
    const calm = clamp(2.6 * n / Math.max(1, o.pairs.length), 0.2, 1);   // the more links, the fainter each
    for (const [a, b] of o.pairs) { const lit = Math.min(shown[a].glow, shown[b].glow); g.line([[shown[a].x, shown[a].y], [shown[b].x, shown[b].y]], P.ink, 1.2, null, (0.34 + 0.18 * lit) * calm); }
    c.restore();
    if (i.need > 1) for (let k = 0; k < n; k++) if (o.step[k] < 0) for (const j of [0, 1]) { const full = j < o.seen[k]; c.strokeStyle = full ? '#c07f2c' : P.quiet; c.globalAlpha = full ? 1 : 0.55; c.lineWidth = full ? 3.5 : 1.3; c.beginPath(); c.arc(shown[k].x, shown[k].y, 9, Math.PI * (0.6 - j), Math.PI * (1.4 - j)); c.stroke(); c.globalAlpha = 1; }
    const ring = (x, y, r, w, a = 1, dash = []) => { c.save(); c.beginPath(); c.rect(0, high, W, low - high); c.clip(); c.strokeStyle = P.accent; c.globalAlpha = a; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); c.ellipse(x, y, r, r * tilt, 0, 0, 7); c.stroke(); c.restore(); };   // it stays on the water
    for (let k = 0; k < all; k++) { const s = shown[k], weak = o.weak.includes(k) && s.glow > 0.8, on = h.over === `part${k}`; if (weak) g.dot(s.x, s.y, 5.5, P.hot); else g.dot(s.x, s.y, on ? 5 : k < n ? 2.8 : 2, on ? P.accent : P.ink, on ? 1 : k < n ? 0.6 + 0.3 * s.glow : 0.55); if (on) ring(s.x, s.y, R, 1.5); }

    /* what the hand finds: the reach of one, which is the reach of all; those that wait; and every part */
    const off = p => Math.hypot(p[0] - i.across / 2, 2 * (p[1] - 0.5)), mid = by.slice(0, LEAST).reduce((a, p, k) => (off(p) < off(by[a]) ? k : a), 0), m = shown[mid], knob = [m.x + R, m.y], gate = rx + n * pitch;
    if (h.over === 'reach') ring(m.x, m.y, FAR * S, 1.3, 0.55, [3, 5]);   // as far as they can reach
    ring(m.x, m.y, R, 2);
    for (let k = 0; k < n; k++) g.dot(...row(k), 1.5, P.faint, 0.8);
    const atKnob = p => { const d = Math.hypot(p[0] - knob[0], p[1] - knob[1]); return d <= 24 && (d <= 12 || shown.slice(0, n).every(s => Math.hypot(p[0] - s.x, p[1] - s.y) > d)); };   // a dot that is nearer to the hand than the knob is the one that is meant
    h.hold('parts', { at: [gate, ry], on: [gate - 24, ry - 20, B.x + B.w - gate + 24, 40], by: [pitch, 0], to: ([x], s) => { s.parts = clamp(Math.round((x - rx) / pitch), LEAST, all); } });
    h.hold('reach', { at: knob, near: atKnob, by: [2, 0], to: ([x], s) => { s.reach = clamp((x - m.x) / S, NEAR, FAR); } });
    /* a part is taken only on the water, where its disc is seen, and never where the knob of the ring or those that wait are found */
    const to = p => { if (p[1] > low || p[1] < high || atKnob(p)) return -1; let a = -1, d = Math.max(20, R); for (let k = 0; k < n; k++) { const q = Math.hypot(p[0] - shown[k].x, (p[1] - shown[k].y) / (R > 20 ? tilt : 1)); if (q < d) { d = q; a = k; } } return a; };
    for (let k = 0; k < n; k++) h.hold(`part${k}`, { at: [shown[k].x, shown[k].y], near: p => to(p) === k, by: [S / 40, S * tilt / 40], to: ([x, y], s) => { s.moved = { ...s.moved, [k]: [clamp((x - x0) / S, 0, i.across), clamp((y - y0) / S / tilt, EDGE, 1 - EDGE)] }; } });
    if (n < all) lab(rx + all * pitch, ry + 13, say(all - n > 1 ? 'labels.more' : 'labels.last', { n: whole(all - n) }), 'r');
    g.knob(gate, ry); g.knob(...knob);
    if (page) saying(say(!there ? (!o.arrives && o.values.lit === n ? 'labels.all' : i.need > 1 ? 'labels.two' : 'lost') : o.weak.length > 1 ? 'labels.each' : o.weak.length ? 'labels.only' : 'labels.dear'), !there);
    h.way(B.x, high - 24, say('labels.gates'), 'blocks/stack.adder');
    h.way(B.x + B.w, high - 24, say('labels.sums'), 'mind/stack.layers', 'r');
  })
};
