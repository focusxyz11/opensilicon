/* A soft hand round a stone, seen from above and a little from the front: fingers of pale rubber on a thin hoop. The stone is
   pushed into another shape by hand; the finger in front is bent, and as far as it lets itself be bent, so soft are all of
   them; pulled in, like the hoop, it closes the hand; and a blue line is drawn along the edge as far as the hand has felt it: for the
   rest it takes the stone to be round. A finger that does not touch leaves a gap, one that presses too hard a dent. When it
   holds, it lifts. The second time a fruit lies there, which is soon crushed, and the third a wet stone. */
import engine, { FINGERS, FROM, KINDS, LITTLE, POINTS, RADII, SOFT, SQUEEZE, asInput, edgeAt, outlineOf } from '../engines/grip.js';
import { hands } from '../kit/hands.js';
import { pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, TURN = 2 * Math.PI, HAND = 2.05, CLOSE = 1.35;   // HAND: how far out the hoop lies when the hand is open, and CLOSE how far it comes in for so much more pressing
const softAt = t => SOFT[0] * (SOFT[1] / SOFT[0]) ** t, bentOf = soft => Math.log(soft / SOFT[0]) / Math.log(SOFT[1] / SOFT[0]), BENT = [0.02, 0.8];
const H = hands('body', { soft: 0.045, squeeze: 0.12, knows: 0, points: outlineOf(0) }, (u, v, s) => { s.soft = softAt(u); s.squeeze = Math.min(SQUEEZE[1], mix(...SQUEEZE, v)); });
let grab = null, lifted = 0;   // grab: the shape as the hand took it, and where
const FLESH = ['#8b9c9b', '#e6eeeb'], PALE = ['#c3cac6', '#f4f5f1'], HOT = ['#8f2f0c', '#ef8a5a'], THINGS = [['#57524d', '#a8a198'], ['#6d3f5c', '#b97c9c'], ['#33424f', '#7b91a1']], THICK = 15;   // from below, from above; and in how many layers what is soft is drawn
const rgb = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)), blend = (a, b, t) => a.map((x, k) => mix(x, b[k], t)), css = c => `rgb(${c.map(Math.round)})`;
const tone = (pair, t) => blend(rgb(pair[0]), rgb(pair[1]), t);

/* what is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { const was = H.begin(); if (was) return was; const { s } = H; s.points = outlineOf(s.turn % KINDS.length); grab = null; lifted = 0; return [bentOf(0.045), (0.12 - SQUEEZE[0]) / (SQUEEZE[1] - SQUEEZE[0])]; },
  input: (u, v) => { const s = H.state(u, v); return { soft: s.soft, squeeze: s.squeeze, knows: s.knows, kind: s.turn % KINDS.length, ...asInput(s.points) }; },
  read: (o, say, i) => ({ reads: [[whole(o.values.hold), 'hold', o.values.hold < FINGERS * 0.9 || o.crushed], [pct(Math.min(1, o.values.press), 0), 'press', o.values.press < 1], [pct(i.knows, 0), 'knows', i.knows > LITTLE + 1e-9]], score: null, said: say(o.points.some((r, p) => Math.abs(r - outlineOf(i.kind)[p]) > 0.03) ? 'labels.shaped' : 'labels.gave', { knows: pct(i.knows, 0), press: pct(o.values.press, 0) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, c } = g, wide = B.w > 560, tilt = wide ? 0.66 : 0.8, s = Math.min((B.h + 20) / (4.35 * tilt + 0.4), B.w / 4.4), cx = B.x + B.w / 2, thick = 0.4, mid = 0.15;
    if (!h.held) { lifted = o.held ? 1 : 0; grab = null; }
    const up = h.ease('up', lifted, 0.45) * 0.42, cy = B.y + B.h / 2 + 0.22 * s, at = (a, r, z = mid) => [cx + Math.cos(a) * r * s, cy - Math.sin(a) * r * s * tilt - (z + up) * s], from = ([x, y]) => [(x - cx) / s, (cy - (mid + up) * s - y) / s / tilt], polar = p => { const [x, y] = from(p); return [Math.atan2(y, x), Math.hypot(x, y)]; };
    const path = pts => { c.beginPath(); pts.forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](...p)); c.closePath(); }, circle = Array.from({ length: 97 }, (_, k) => TURN * k / 96), dents = o.fingers.map((f, k) => [f.a, 0.09 * h.ease(`hot${k}`, f.is === 'crushes' ? 1 : 0)]), near = (a, b) => { const q = Math.abs(a - b) % TURN; return Math.min(q, TURN - q); }, edge = a => edgeAt(o.points, a) - dents.reduce((d, [b, deep]) => d + (deep ? deep * Math.exp(-((near(a, b) / 0.13) ** 2)) : 0), 0);
    /* the shadow stays on the ground */
    c.save(); c.translate(cx, cy); c.scale(1, tilt); const G = c.createRadialGradient(0, 0, s * 0.7, 0, 0, s * 2.05); G.addColorStop(0, `rgba(31,35,43,${0.2 - up * 0.3})`); G.addColorStop(1, 'rgba(31,35,43,0)'); c.fillStyle = G; c.beginPath(); c.arc(0, 0, s * 2.05, 0, 7); c.fill(); c.restore();
    /* all of it is drawn in layers from below, each a little lighter and narrower: so it is round. The hoop swells where
       a finger grows out of it, and both are one; a finger ends round, is as thick as it is soft, and lies against whatever it meets */
    const R = HAND - CLOSE * (i.squeeze - SQUEEZE[0]), soft = bentOf(i.soft), fat = 0.085 + 0.115 * soft, bend = mix(...BENT, soft), high = 0.23, round = t => Math.sqrt(Math.max(0, 1 - ((t - 0.35) / 0.72) ** 2)), light = t => t ** 0.85;
    const LONG = 90, web = Array.from({ length: LONG + 1 }, (_, k) => { const a = Math.PI * k / LONG, by = side => Math.exp(-((Math.min(...o.fingers.map(f => near(side * a, f.a))) / 0.19) ** 2)); return [a, by(1), by(-1)]; });
    const rim = (t, back) => { const k = round(t), z = mid + (t - 0.45) * Math.min(high, 0.08 + fat * 1.25), side = d => web.map(([a, p, q]) => at(back ? a : -a, R + (d ? 0.05 + (0.05 + fat * 0.6) * (back ? p : q) : -0.05 - (0.05 + fat * 0.7) * (back ? p : q)) * k, z)); c.fillStyle = css(tone(FLESH, light(t))); path([...side(1), ...side(0).reverse()]); c.fill(); };
    const shapes = o.fingers.map((f, k) => ({ ...f, k, slips: h.ease(`slips${k}`, f.is === 'slips' ? 1 : 0), hot: dents[k][1] / 0.09, end: h.ease(`end${k}`, f.is === 'slips' ? Math.max(f.told, f.edge + 0.1) : Math.max(edge(f.a), f.told), h.held ? 0.001 : 0.12), w: fat * (1 + 0.5 * soft * clamp(f.edge - f.told, 0, 0.6)) }));
    const finger = (f, t) => {
      const { a, end, w } = f, k = round(t), tall = Math.min(high, 0.08 + w * 1.25), root = R, from0 = R + (0.07 + fat * 0.6) * k, N = 20, off = r => (f.k ? 0 : bend) * Math.sin(Math.PI * clamp((root - r) / (root - end), 0, 1)) ** 2, last = end + w * 0.7, put = (r, x) => at(a + x / Math.max(0.5, r), r, mid + (t - 0.45) * tall), side = [[], []], tip = [];
      for (let j = 0; j <= N; j++) { const u = (j / N) ** 1.7, r = mix(from0, last, u), wide = w * k * Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - (from0 - r) / Math.max(0.01, w * k)) ** 2)) * (0.92 + 0.14 * u); const slope = (off(r + 0.01) - off(r - 0.01)) / 0.02, n = Math.hypot(1, slope); for (const d of [0, 1]) side[d].push(put(r - (d ? 1 : -1) * wide * slope / n, off(r) + (d ? 1 : -1) * wide / n)); }
      for (let j = 1; j < 16; j++) { const u = j / 8 - 1, x = u * w * k; tip.push(put((f.slips > 0.5 ? end : clamp(edge(a + x / end), end - w * 0.25, end + w * 0.25)) + w * (1 - k) * 0.6 + w * 0.7 * (1 - Math.sqrt(1 - u * u)), x)); }
      const own = blend(tone(FLESH, light(t)), tone(PALE, light(t)), f.slips), G = c.createLinearGradient(...put(end, 0), ...put(mix(end, root, 0.8), 0)); G.addColorStop(0, css(blend(own, tone(HOT, light(t)), f.hot))); G.addColorStop(1, css(blend(own, tone(FLESH, light(t)), 0.8)));
      c.fillStyle = G; path([...side[0], ...tip, ...side[1].reverse()]); c.fill();
    };
    const back = shapes.filter(f => Math.sin(f.a) > 0), front = shapes.filter(f => Math.sin(f.a) <= 0);
    for (let j = 0; j <= THICK; j++) { rim(j / THICK, true); back.forEach(f => finger(f, j / THICK)); }
    /* the thing, in layers from below, each a little lighter: a pebble */
    for (let j = 0; j <= 24; j++) { const t = j / 24, k = Math.sqrt(1 - ((t - 0.375) / 0.72) ** 2 * 0.98); c.fillStyle = css(tone(THINGS[i.kind], t ** 0.7)); path(circle.map(a => at(a, edge(a) * k, t * thick))); c.fill(); }
    { const [x, y] = at(2.1, 0.3, thick), S = c.createRadialGradient(x, y, 0, x, y, s * 0.75); S.addColorStop(0, `rgba(255,255,255,${i.kind ? 0.42 : 0.22})`); S.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); path(circle.map(a => at(a, edge(a) * 0.86, thick * 0.8))); c.clip(); c.fillStyle = S; c.fillRect(x - s, y - s, 2 * s, 2 * s); c.restore(); }
    for (let j = 0; j <= THICK; j++) { rim(j / THICK, false); front.forEach(f => finger(f, j / THICK)); }
    if (i.kind === 1) {   // a fruit has a stalk, and a leaf on it
      const [x, y] = at(1.2, 0.12, thick); c.save(); c.lineCap = 'round'; c.fillStyle = 'rgba(40,20,35,0.28)'; c.beginPath(); c.ellipse(x, y, 0.17 * s, 0.09 * s, 0, 0, 7); c.fill(); c.strokeStyle = '#5b4632'; c.lineWidth = 0.055 * s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - 0.25 * s, x + 0.12 * s, y - 0.4 * s); c.stroke();
      c.fillStyle = '#6f8f5a'; c.beginPath(); c.moveTo(x + 0.03 * s, y - 0.22 * s); c.quadraticCurveTo(x + 0.25 * s, y - 0.5 * s, x + 0.62 * s, y - 0.28 * s); c.quadraticCurveTo(x + 0.32 * s, y - 0.08 * s, x + 0.03 * s, y - 0.22 * s); c.fill(); c.restore();
    }
    /* the edge as the hand has it: felt, up to where the blue dot is; and for the rest a circle */
    const felt = i.knows * TURN, along = (a, b, f) => Array.from({ length: 65 }, (_, k) => { const x = mix(a, b, k / 64); return at(x, f(x)); });
    if (i.knows < 1) g.line(along(FROM + felt, FROM + TURN, () => o.round), P.accent, 1.8, [5, 7], 0.8);
    if (felt > 0.02) g.line(along(FROM, FROM + felt, edge), P.accent, 3.4);
    /* the stone, taken anywhere, goes in or out under the hand */
    const A = 0.3 * Math.PI, push = at(A, edge(A));
    const over = h.hold('thing', { at: push, on: [push[0] - 24, push[1] - 24, 48, 48], jumps: true, by: [s / 24, s / 24], near: p => { const [a, r] = polar(p); return r < edge(a) + 0.06 || Math.hypot(p[0] - push[0], p[1] - push[1]) < 24; }, to: (p, z) => {
      if (!grab) { const p0 = c.canvas.matches(':focus-visible') ? push : p; grab = { p0: from(p0), a: polar(p0)[0], points: [...z.points] }; }
      const [x, y] = from(p), d = (x - grab.p0[0]) * Math.cos(grab.a) + (y - grab.p0[1]) * Math.sin(grab.a);
      z.points = grab.points.map((r, k) => { let q = Math.abs(TURN * k / POINTS - grab.a) % TURN; q = Math.min(q, TURN - q); return clamp(r + d * Math.exp(-((q / 0.42) ** 2)), ...RADII); });
    } });
    if (over) g.line(circle.map(a => at(a, edge(a))), P.accent, 1.6, null, 0.8);
    const pushAt = grab ? at(grab.a, edge(grab.a)) : push; g.knob(...pushAt);
    /* feeling the way along it */
    const tip = at(FROM + felt, edge(FROM + felt));
    h.hold('knows', { at: tip, by: [s / 6, s / 6], on: [tip[0] - 24, tip[1] - 24, 48, 48], to: (p, z) => { let d = (polar(p)[0] - FROM - z.knows * TURN) / TURN; d -= Math.round(d); z.knows = clamp(z.knows + clamp(d, -0.2, 0.2), 0, 1); } });
    g.knob(...tip);
    /* the finger in front, bent; and the rim, pulled in */
    const f0 = shapes[0], root = R, mr = (root + f0.end) / 2, knee = at(f0.a + bend / mr, mr), squeezeAt = r => clamp(SQUEEZE[0] + (HAND - r) / CLOSE, ...SQUEEZE);
    h.hold('finger', { at: knee, by: [s / 24, s / 24], to: (p, z) => { const [x, y] = from(p), r = Math.hypot(x, y); z.soft = softAt(clamp((Math.atan2(x, Math.max(0.2, -y)) * r - BENT[0]) / (BENT[1] - BENT[0]), 0, 1)); z.squeeze = squeezeAt(2 * r - f0.end); } });
    g.knob(...knee);
    const side = at(0, R);
    h.hold('rim', { at: side, on: [side[0] - 26, side[1] - 30, 52, 60], by: [s / 40, 0], to: ([x], z) => { z.squeeze = squeezeAt((x - cx) / s); } });
    g.handle([[side[0], side[1] - 22], [side[0], side[1] + 22]]);
    if (!o.passes) saying(say(o.crushed ? 'labels.crushed' : o.held ? 'labels.toomuch' : o.values.hold < FINGERS * 0.9 ? 'lost' : 'labels.weak'));
    h.way(wide ? cx - 2.45 * s : B.x, wide ? cy - 1.05 * s * tilt : B.y - 22, say('labels.knows'), 'mind/stack.words', wide ? 'r' : 'l');
  })
};
