/* A soft hand round a stone, seen from above and a little from the front. The stone is pushed into another shape by hand;
   the finger in front is bent, and as far as it lets itself be bent, so soft are all of them; the rim is pulled in, and the
   hand closes harder; and the dashed line, what the hand knows, is pulled from a plain circle out to the true edge. When it
   holds, it lifts. The second time a fruit lies there, which is soon crushed, and the third a wet stone. */
import engine, { FINGERS, KINDS, LITTLE, POINTS, RADII, SOFT, SQUEEZE, asInput, edgeAt, outlineOf } from '../engines/grip.js';
import { hands } from '../kit/hands.js';
import { pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, TURN = 2 * Math.PI, HAND = 1.95;   // HAND: how far out the rim lies when the fingers just reach the edge
const softAt = t => SOFT[0] * (SOFT[1] / SOFT[0]) ** t, bentOf = soft => Math.log(soft / SOFT[0]) / Math.log(SOFT[1] / SOFT[0]), BENT = [0.05, 0.62];
const H = hands('body', { soft: 0.045, squeeze: 0.12, knows: 0, points: outlineOf(0) }, (u, v, s) => { s.soft = softAt(u); s.squeeze = Math.min(SQUEEZE[1], mix(...SQUEEZE, v)); });
let grab = null, lifted = 0, angle = null;   // grab: the shape as the hand took it, and where; angle: where the dashed line is held
const FLESH = ['#a06a55', '#f2d8c8'], PALE = ['#b9afa4', '#f1ebe3'], HOT = ['#8f2f0c', '#ef8a5a'], THINGS = [['#60656e', '#a7abb1'], ['#6d4560', '#b5809c'], ['#414d59', '#8395a2']], THICK = 15;   // from below, from above; and in how many layers what is soft is drawn
const rgb = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)), blend = (a, b, t) => a.map((x, k) => mix(x, b[k], t)), css = c => `rgb(${c.map(Math.round)})`;
const tone = (pair, t) => blend(rgb(pair[0]), rgb(pair[1]), t);

export default {
  engine, two: true, better: null,
  get start() { const was = H.begin(); if (was) return was; const { s } = H; s.points = outlineOf(s.turn % KINDS.length); grab = null; angle = null; lifted = 0; return [bentOf(0.045), (0.12 - SQUEEZE[0]) / (SQUEEZE[1] - SQUEEZE[0])]; },
  input: (u, v) => { const s = H.state(u, v); return { soft: s.soft, squeeze: s.squeeze, knows: s.knows, kind: s.turn % KINDS.length, ...asInput(s.points) }; },
  read: (o, say, i) => ({ reads: [[whole(o.values.hold), 'hold', o.values.hold < FINGERS * 0.9 || o.crushed], [pct(o.values.press, 0), 'press', o.values.press < 1], [pct(i.knows, 0), 'knows', i.knows > LITTLE + 1e-9]], score: null, said: say(o.points.some((r, p) => Math.abs(r - outlineOf(i.kind)[p]) > 0.03) ? 'labels.shaped' : 'labels.gave', { knows: pct(i.knows, 0), press: pct(o.values.press, 0) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, c } = g, wide = B.w > 560, tilt = wide ? 0.66 : 0.8, s = Math.min((B.h + 20) / (4.2 * tilt + 0.25), B.w / 4.2), cx = B.x + B.w / 2, thick = 0.4, mid = 0.15;
    if (!h.held) { lifted = o.held ? 1 : 0; grab = null; }
    const up = h.ease('up', lifted, 0.3) * 0.22, cy = B.y + B.h / 2 + 0.12 * s, at = (a, r, z = mid) => [cx + Math.cos(a) * r * s, cy - Math.sin(a) * r * s * tilt - (z + up) * s], from = ([x, y]) => [(x - cx) / s, (cy - (mid + up) * s - y) / s / tilt], polar = p => { const [x, y] = from(p); return [Math.atan2(y, x), Math.hypot(x, y)]; };
    const path = pts => { c.beginPath(); pts.forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](...p)); c.closePath(); }, circle = Array.from({ length: 97 }, (_, k) => TURN * k / 96), edge = a => edgeAt(o.points, a);
    /* the shadow stays on the ground */
    c.save(); c.translate(cx, cy); c.scale(1, tilt); const G = c.createRadialGradient(0, 0, s * 0.7, 0, 0, s * 2.05); G.addColorStop(0, `rgba(31,35,43,${0.2 - up * 0.3})`); G.addColorStop(1, 'rgba(31,35,43,0)'); c.fillStyle = G; c.beginPath(); c.arc(0, 0, s * 2.05, 0, 7); c.fill(); c.restore();
    /* all of it is drawn in layers from below, each a little lighter and narrower: so it is round. The rim is a soft ring; a
       finger grows out of it, is as thick as it is soft, and its end lies against whatever it meets */
    const R = HAND - i.squeeze, soft = bentOf(i.soft), fat = 0.075 + 0.125 * soft, bend = mix(...BENT, soft), high = 0.23, round = t => Math.sqrt(Math.max(0, 1 - ((t - 0.35) / 0.72) ** 2)), light = t => t ** 0.85;
    const rim = (t, a0, a1) => { c.strokeStyle = css(tone(FLESH, light(t))); c.lineWidth = 0.26 * round(t) * s; c.lineCap = 'butt'; c.beginPath(); for (let k = 0; k <= 48; k++) c[k ? 'lineTo' : 'moveTo'](...at(mix(a0, a1, k / 48), R, t * high)); c.stroke(); };
    const shapes = o.fingers.map((f, k) => ({ ...f, k, slips: h.ease(`slips${k}`, f.is === 'slips' ? 1 : 0), hot: h.ease(`hot${k}`, f.is === 'crushes' ? 1 : 0), end: Math.max(f.edge, f.told), w: fat * (1 + 0.5 * soft * clamp(f.edge - f.told, 0, 0.6)) }));
    const finger = (f, t) => {
      const { a, end, w } = f, k = round(t), tall = Math.min(high, 0.08 + w * 1.25), root = R - 0.04, N = 16, off = r => (f.k ? 0 : bend) * Math.sin(Math.PI * clamp((root - r) / (root - end), 0, 1)) ** 2, last = end + w * 0.7, put = (r, x) => at(a + x / Math.max(0.5, r), r, mid + (t - 0.45) * tall), side = [[], []], tip = [];
      for (let j = 0; j <= N; j++) { const u = j / N, r = mix(root, last, u), wide = w * k * (1 + 0.8 * Math.max(0, 1 - u * 3) ** 2 + 0.12 * Math.sin(Math.PI * clamp(u * 1.6 - 0.6, 0, 1))); const slope = (off(r + 0.01) - off(r - 0.01)) / 0.02, n = Math.hypot(1, slope); for (const d of [0, 1]) side[d].push(put(r - (d ? 1 : -1) * wide * slope / n, off(r) + (d ? 1 : -1) * wide / n)); }
      for (let j = 1; j < 16; j++) { const u = j / 8 - 1, x = u * w * k; tip.push(put((f.told <= f.edge ? Math.max(f.told, clamp(edge(a + x / end), f.edge - w * 0.25, f.edge + w * 0.25)) : f.told) + w * (1 - k) * 0.6 + w * 0.7 * (1 - Math.sqrt(1 - u * u)), x)); }
      const own = blend(tone(FLESH, light(t)), tone(PALE, light(t)), f.slips), G = c.createLinearGradient(...put(end, 0), ...put(mix(end, root, 0.8), 0)); G.addColorStop(0, css(blend(own, tone(HOT, light(t)), f.hot))); G.addColorStop(1, css(blend(own, tone(FLESH, light(t)), 0.8)));
      c.fillStyle = G; path([...side[0], ...tip, ...side[1].reverse()]); c.fill();
    };
    const back = shapes.filter(f => Math.sin(f.a) > 0), front = shapes.filter(f => Math.sin(f.a) <= 0);
    for (let j = 0; j <= THICK; j++) { rim(j / THICK, 0, Math.PI); back.forEach(f => finger(f, j / THICK)); }
    /* the thing, in layers from below, each a little lighter: a pebble */
    for (let j = 0; j <= 24; j++) { const t = j / 24, k = Math.sqrt(1 - ((t - 0.375) / 0.72) ** 2 * 0.98); c.fillStyle = css(tone(THINGS[i.kind], t ** 0.7)); path(circle.map(a => at(a, edge(a) * k, t * thick))); c.fill(); }
    { const [x, y] = at(2.1, 0.3, thick), S = c.createRadialGradient(x, y, 0, x, y, s * 0.75); S.addColorStop(0, `rgba(255,255,255,${i.kind ? 0.42 : 0.22})`); S.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); path(circle.map(a => at(a, edge(a) * 0.86, thick * 0.8))); c.clip(); c.fillStyle = S; c.fillRect(x - s, y - s, 2 * s, 2 * s); c.restore(); }
    for (let j = 0; j <= THICK; j++) { rim(j / THICK, -Math.PI, 0); front.forEach(f => finger(f, j / THICK)); }
    for (const f of shapes) if (f.hot > 0.02) g.line(Array.from({ length: 9 }, (_, k) => { const a = f.a + (k / 4 - 1) * 0.16; return at(a, edge(a)); }), P.hot, 0.05 * s, null, f.hot);   // where it is crushed, also behind the rim
    /* what the hand knows of it */
    const known = a => o.round + (edge(a) - o.round) * i.knows;
    g.line(circle.map(a => at(a, known(a))), '#f5f2eb', 3.6, null, 0.55); g.line(circle.map(a => at(a, known(a))), P.accent, 2, [6, 6]);
    /* the stone, taken anywhere, goes in or out under the hand */
    const A = 0.8 * Math.PI, push = at(A, edge(A));
    const over = h.hold('thing', { at: push, on: [push[0] - 24, push[1] - 24, 48, 48], jumps: true, by: [s / 24, s / 24], near: p => { const [a, r] = polar(p); return r < edge(a) + 0.06 || Math.hypot(p[0] - push[0], p[1] - push[1]) < 24; }, to: (p, z) => {
      if (!grab) { const p0 = c.canvas.matches(':focus-visible') ? push : p; grab = { p0: from(p0), a: polar(p0)[0], points: [...z.points] }; }
      const [x, y] = from(p), d = (x - grab.p0[0]) * Math.cos(grab.a) + (y - grab.p0[1]) * Math.sin(grab.a);
      z.points = grab.points.map((r, k) => { let q = Math.abs(TURN * k / POINTS - grab.a) % TURN; q = Math.min(q, TURN - q); return clamp(r + d * Math.exp(-((q / 0.42) ** 2)), ...RADII); });
    } });
    if (over) g.line(circle.map(a => at(a, edge(a))), P.accent, 1.6, null, 0.8);
    const pushAt = grab ? at(grab.a, edge(grab.a)) : push; g.knob(...pushAt);
    /* the dashed line, held where the circle is farthest from the truth */
    const gaps = Array.from({ length: FINGERS }, (_, k) => TURN * k / FINGERS).filter(a => Math.abs(a - A) > 0.7), far = a => Math.abs(edge(a) - o.round);
    if (!h.held || angle === null) { const best = gaps.reduce((a, b) => (far(b) > far(a) ? b : a)); if (angle === null || far(angle) < 0.7 * far(best)) angle = best; }
    const hold = at(angle, known(angle));
    h.hold('knows', { at: hold, by: [s / 40, s / 40], to: (p, z) => { const [a, r] = polar(p), all = edge(angle) - o.round; z.knows = clamp((r * Math.cos(a - angle) - o.round) / (Math.abs(all) < 0.02 ? 0.02 : all), 0, 1); } });
    g.knob(...hold);
    /* the finger in front, bent; and the rim, pulled in */
    const f0 = o.fingers[0], e0 = Math.max(f0.edge, f0.told), mr = (R - 0.04 + e0) / 2, knee = at(f0.a + bend / mr, mr);
    h.hold('finger', { at: knee, by: [s / 30, 0], to: ([x], z) => { z.soft = softAt(clamp((Math.atan2((x - cx) / s, mr) * mr - BENT[0]) / (BENT[1] - BENT[0]), 0, 1)); } });
    g.knob(...knee);
    const side = at(0, R);
    h.hold('rim', { at: side, on: [side[0] - 26, side[1] - 30, 52, 60], by: [s / 40, 0], to: ([x], z) => { z.squeeze = clamp(HAND - (x - cx) / s, ...SQUEEZE); } });
    g.handle([[side[0], side[1] - 24], [side[0], side[1] + 24]]);
    h.way(wide ? cx - 2.35 * s : B.x, wide ? cy - 1.05 * s * tilt : B.y - 22, say('labels.knows'), 'mind/stack.words', wide ? 'r' : 'l');
  })
};
