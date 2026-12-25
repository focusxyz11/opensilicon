/* A soft hand round a stone, seen from above and a little from the front: fingers of pale rubber on a thin hoop. The stone is
   turned by hand, and stays as hard as it is; the finger in front is bent, and as far as it lets itself be bent, so soft are all of
   them; the hoop, pulled in, closes the hand; and a blue line is drawn along the edge as far as the hand has felt it: for the
   rest it takes the stone to be round. A finger that does not touch leaves a gap, one that presses too hard a dent. As soon as
   its weight is carried and nothing is pressed too hard, it rises. The second time a fruit lies there, which gives way
   where it is pushed and is soon crushed, and the third a wet stone. */
import engine, { FINGERS, FROM, KINDS, LITTLE, POINTS, RADII, SOFT, SQUEEZE, asInput, edgeAt, outlineOf } from '../engines/grip.js';
import { hands } from '../kit/hands.js';
import { pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, TURN = 2 * Math.PI, HAND = 2.25, CLOSE = 1.2;   // HAND: how far out the hoop lies when the hand is open, and CLOSE how far it comes in for so much more pressing
const softAt = t => SOFT[0] * (SOFT[1] / SOFT[0]) ** t, bentOf = soft => Math.log(soft / SOFT[0]) / Math.log(SOFT[1] / SOFT[0]), BENT = [0.02, 0.85], BEGINS = [0.03, 0.08];
const H = hands('body', { soft: BEGINS[0], squeeze: BEGINS[1], knows: 0, knee: 0.5, turned: 0, points: outlineOf(0) }, (u, v, s) => { s.soft = softAt(u); s.squeeze = Math.min(SQUEEZE[1], mix(...SQUEEZE, v)); });
let grab = null, rose = 0;   // grab: the thing as the hand took it, and where
const FLESH = ['#8b9c9b', '#e6eeeb'], PALE = ['#c3cac6', '#f4f5f1'], HOT = ['#8f2f0c', '#ef8a5a'], THINGS = [['#57524d', '#a8a198'], ['#6d3f5c', '#b97c9c'], ['#33424f', '#7b91a1']], THICK = 15;   // from below, from above; and in how many layers what is soft is drawn
const rgb = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)), blend = (a, b, t) => a.map((x, k) => mix(x, b[k], t)), css = c => `rgb(${c.map(Math.round)})`;
const tone = (pair, t) => blend(rgb(pair[0]), rgb(pair[1]), t);

/* what is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { const was = H.begin(); if (was) return was; const { s } = H; s.points = outlineOf(s.turn % KINDS.length); grab = null; rose = 0; return [bentOf(BEGINS[0]), (BEGINS[1] - SQUEEZE[0]) / (SQUEEZE[1] - SQUEEZE[0])]; },
  input: (u, v) => { const s = H.state(u, v); return { soft: s.soft, squeeze: s.squeeze, knows: s.knows, turned: s.turned, kind: s.turn % KINDS.length, ...asInput(s.points) }; },
  read: (o, say, i) => ({ reads: [[pct(Math.min(o.values.carried < 1 ? 0.99 : 1, o.values.carried), 0), 'carried', o.values.carried < 1], [whole(o.values.hard), 'hard', o.values.hard > 0], [pct(Math.abs(i.knows), 0), 'knows', Math.abs(i.knows) > LITTLE + 1e-9]], score: null, said: say(o.points.some((r, p) => Math.abs(r - outlineOf(i.kind)[p]) > 0.03) ? 'labels.shaped' : 'labels.gave', { knows: pct(Math.abs(i.knows), 0) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, c } = g, wide = B.w > 560, tilt = wide ? 0.66 : 0.8, s = Math.min((B.h + 44) / (4.5 * tilt + 1.2), B.w / 4.75), cx = B.x + B.w / 2, thick = 0.4, mid = 0.15;
    /* it rises at once, and stays up as long as it holds. What the pointer has never moves by itself: meanwhile it is the
       ground that sinks away, or comes back up; and when that lets go, the whole goes where it belongs */
    if (!h.held) grab = null;
    const R = HAND - CLOSE * (i.squeeze - SQUEEZE[0]), free = !h.held, lift = clamp(((wide ? B.h / 2 + 26 : B.h / 2 + 2) / s) + 0.05 - (R + 0.14) * tilt, 0.3, 0.62), up = rose = free ? h.ease('up', o.held ? lift : 0, 0.3) : h.ease('up', rose, 1e-5), high0 = h.ease('high', o.held ? (free ? lift : Math.max(0.36, rose)) : 0, 0.3), cy = B.y + B.h / 2 + 0.3 * s, at = (a, r, z = mid) => [cx + Math.cos(a) * r * s, cy - Math.sin(a) * r * s * tilt - (z + up) * s], from = ([x, y]) => [(x - cx) / s, (cy - (mid + up) * s - y) / s / tilt], polar = p => { const [x, y] = from(p); return [Math.atan2(y, x), Math.hypot(x, y)]; };
    const path = pts => { c.beginPath(); pts.forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](...p)); c.closePath(); }, circle = Array.from({ length: 97 }, (_, k) => TURN * k / 96), dents = o.fingers.map((f, k) => [f.a, h.ease(`hot${k}`, f.is === 'crushes' ? 1 : 0) * (i.kind === 1 ? 0.09 : 0)]), near = (a, b) => { const q = Math.abs(a - b) % TURN; return Math.min(q, TURN - q); }, START = FROM + i.turned, edge = a => edgeAt(o.points, a - i.turned) - dents.reduce((d, [b, deep]) => d + (deep ? deep * Math.exp(-((near(a, b) / 0.13) ** 2)) : 0), 0);
    /* the shadow stays on the ground, and the higher what throws it, the softer it is */
    const below = (a, r) => at(a, r, -high0), FAR = 4000, D = c.canvas.width / g.W;
    c.save(); c.translate(-FAR, 0); c.shadowOffsetX = FAR * D; c.shadowBlur = (0.12 + 0.35 * high0) * s * D; c.shadowColor = `rgba(31,35,43,${0.3 - 0.12 * high0})`; c.fillStyle = c.strokeStyle = '#000'; c.lineJoin = 'round';
    path(circle.map(a => below(a, edge(a)))); c.fill(); c.shadowColor = `rgba(31,35,43,${0.2 - 0.1 * high0})`; c.lineWidth = 0.2 * s; path(circle.map(a => below(a, R))); c.stroke(); c.restore();
    /* all of it is drawn in layers from below, each a little lighter and narrower: so it is round. The hoop swells where
       a finger grows out of it, and both are one; a finger ends round, is as thick as it is soft, and lies against whatever it meets */
    const soft = bentOf(i.soft), fat = 0.07 + 0.14 * soft, bend = mix(...BENT, soft), high = 0.23, round = t => Math.sqrt(Math.max(0, 1 - ((t - 0.35) / 0.72) ** 2)), light = t => t ** 0.85;
    const LONG = 90, web = Array.from({ length: LONG + 1 }, (_, k) => { const a = Math.PI * k / LONG, by = side => Math.exp(-((Math.min(...o.fingers.map(f => near(side * a, f.a))) / 0.19) ** 2)); return [a, by(1), by(-1)]; });
    const rim = (t, back) => { const k = round(t), z = mid + (t - 0.45) * Math.min(high, 0.08 + fat * 1.25), side = d => web.map(([a, p, q]) => at(back ? a : -a, R + (d ? 0.05 + (0.05 + fat * 0.6) * (back ? p : q) : -0.05 - (0.05 + fat * 0.7) * (back ? p : q)) * k, z)); c.fillStyle = css(tone(FLESH, light(t))); path([...side(1), ...side(0).reverse()]); c.fill(); };
    const shapes = o.fingers.map((f, k) => ({ ...f, k, slips: h.ease(`slips${k}`, f.is === 'misses' ? 1 : 0), hot: h.ease(`hot${k}`, f.is === 'crushes' ? 1 : 0), end: h.ease(`end${k}`, f.is === 'misses' ? Math.max(f.told, f.edge + 0.1) : Math.max(edge(f.a), f.told), h.held ? 0.001 : 0.12), w: fat * (1 + 0.5 * soft * clamp(f.edge - f.told, 0, 0.6)) }));
    /* where the finger in front is bent: where the hand has left it */
    const f0 = shapes[0], pull = clamp(mix(f0.end, R, h.s.knee), f0.end + 0.06, R - 0.04), peak = (R - pull) / (R - f0.end), bow = u => (u < peak ? 0.5 * u / peak : 0.5 + 0.5 * (u - peak) / (1 - peak));
    const finger = (f, t) => {
      const { a, end, w } = f, k = round(t), tall = Math.min(high, 0.08 + w * 1.25), root = R, from0 = R + (0.07 + fat * 0.6) * k, N = 20, off = r => (f.k ? 0.45 * bend : bend) * Math.sin(Math.PI * (f.k ? clamp((root - r) / (root - end), 0, 1) : bow(clamp((root - r) / (root - end), 0, 1)))) ** 2, last = end + w * 0.7, put = (r, x) => at(a + x / Math.max(0.5, r), r, mid + (t - 0.45) * tall), side = [[], []], tip = [];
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
    if (Math.abs(i.knows) < 1) g.line(along(START + felt, START + (felt < 0 ? -TURN : TURN), () => o.round), P.accent, 1.8, [5, 7], 0.8);
    if (Math.abs(felt) > 0.02) g.line(along(START, START + felt, edge), P.accent, 3.4);
    /* the thing itself, taken anywhere: a stone turns with the hand, and only a fruit gives way where it is pushed in. It has
       no dot, and its whole edge lights up */
    const A = 0.3 * Math.PI + (i.kind === 1 ? 0 : i.turned), push = at(A, edge(A));
    const over = h.hold('thing', { at: push, on: [push[0] - 24, push[1] - 24, 48, 48], jumps: true, by: [s / 24, s / 24], near: p => { const [a, r] = polar(p); return r < edge(a) + 0.06 || Math.hypot(p[0] - push[0], p[1] - push[1]) < 24; }, to: (p, z) => {
      if (!grab) { const p0 = c.canvas.matches(':focus-visible') ? push : p; grab = { p0: from(p0), a: polar(p0)[0], turned: z.turned, points: [...z.points] }; }
      if (i.kind !== 1) { const a = grab.turned + polar(p)[0] - grab.a; z.turned = clamp(a - TURN * Math.round(a / TURN), -Math.PI, Math.PI); return; }
      const [x, y] = from(p), d = Math.min(0, (x - grab.p0[0]) * Math.cos(grab.a) + (y - grab.p0[1]) * Math.sin(grab.a));
      z.points = grab.points.map((r, k) => { let q = Math.abs(TURN * k / POINTS - grab.a) % TURN; q = Math.min(q, TURN - q); return clamp(r + d * Math.exp(-((q / 0.42) ** 2)), ...RADII); });
    } });
    if (over) g.line(circle.map(a => at(a, edge(a))), P.accent, 2.4, null, 0.85);
    /* where two dots lie close together, the nearer one is taken */
    const dots = [], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), dot = (name, t) => { dots.push(t.at); return h.hold(name, { ...t, near: p => far(p, t.at) < 24 && dots.every(q => far(p, q) >= far(p, t.at)) }); };
    /* feeling the way along it */
    const tip = at(START + felt, edge(START + felt));
    dot('knows', { at: tip, by: [s / 6, s / 6], to: (p, z) => { let d = (polar(p)[0] - START - z.knows * TURN) / TURN; d -= Math.round(d); z.knows = clamp(z.knows + clamp(d, -0.2, 0.2), -1, 1); } });
    g.knob(...tip);
    /* the finger in front, bent; and the rim, pulled in */
    const knee = at(f0.a + bend / pull, pull), squeezeAt = r => clamp(SQUEEZE[0] + (HAND - r) / CLOSE, ...SQUEEZE);
    dot('finger', { at: knee, by: [s / 24, 0], to: (p, z) => { const [x, y] = from(p), r = Math.hypot(x, y); z.knee = clamp((r - f0.end) / Math.max(0.05, R - f0.end), 0.1, 0.9); z.soft = softAt(clamp((Math.atan2(x, Math.max(0.2, -y)) * r - BENT[0]) / (BENT[1] - BENT[0]), 0, 1)); } });
    g.knob(...knee);
    const side = at(0, R);
    h.hold('rim', { at: side, on: [side[0] - 26, side[1] - 30, 52, 60], by: [s / 40, 0], to: ([x], z) => { z.squeeze = squeezeAt((x - cx) / s); } });
    g.handle([[side[0], side[1] - 22], [side[0], side[1] + 22]]);
    if (!o.passes) saying(say(o.held ? 'labels.toomuch' : o.values.hard ? 'labels.crushed' : 'lost'));
    h.way(wide ? cx - 2.45 * s : B.x, wide ? cy - 1.05 * s * tilt : B.y - 22, say('labels.knows'), 'mind/stack.words', wide ? 'r' : 'l');
  })
};
