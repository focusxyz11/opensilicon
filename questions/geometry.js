/* A sheet of parts as a thing in the hand: pulled wide, lifted into sheets on each other, parted by pipes of coolant that are
   pushed in from the side. Under the parts lies the heat as it was worked out, and a few of the trips between them are
   followed. The second time some of the parts work harder than the others, and that work can be moved to other parts; the
   third time the sheet lies folded. */
import engine, { MOST, PARTS, WIDE, asideOf, busy, radiusOf } from '../engines/sheet.js';
import { hands } from '../lab/hands.js';
import { times, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const LEAST = 0.6, WIDEST = 1.12, WAITS = 18, DEEP = 0.9, SHORT = 2.4, PIPES = ['one', 'two', 'three'], LIES = [-3.4, 0, 3.4], TRIPS = [[21, 598], [404, 57], [260, 645], [600, 332], [133, 512], [488, 250], [77, 431], [555, 190], [310, 9]];   // where the head of a pipe waits, and at what depth, in steps; the pairs whose trips are drawn
const FIRST = { spacing: 0.9, sheets: 1, busyX: 0.36, busyY: -0.1, ...Object.fromEntries(PIPES.flatMap((k, n) => [[`${k}X`, WAITS], [`${k}Y`, LIES[n]]])) };
const H = hands('geometry', FIRST, (u, v, s) => { s.spacing = mix(LEAST, WIDEST, u); s.sheets = 1 + Math.min(MOST - 1, Math.floor(v * MOST)); PIPES.forEach((k, n) => { s[`${k}X`] = v > 0.5 ? -WAITS : WAITS; s[`${k}Y`] = v > 0.5 ? 0.5 * (n - 1) * radiusOf(s.sheets, s.spacing) : LIES[n]; }); });

/* the heat of one sheet as a small soft picture, stretched over it: pale up to today's, then warm, then hot */
let glow = null;
const scatter = k => { const s = Math.sin(k * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
function heatOf(T, from, M) {
  glow ??= document.createElement('canvas');
  glow.width = glow.height = M;
  const c = glow.getContext('2d'), im = c.createImageData(M, M);
  for (let k = 0; k < M * M; k++) { const t = T[from + k] || 1, w = clamp((t - 0.9) / 1.3, 0, 1), a = clamp((t - 0.45) / 2.2, 0, 1); im.data.set([Math.round(mix(232, 207, w)), Math.round(mix(172, 74, w)), Math.round(mix(92, 22, w)), Math.round(235 * a ** 0.85)], 4 * k); }
  c.putImageData(im, 0, 0);
  return glow;
}
/* where every part is drawn just now, on its way to where it belongs */
let shown = null, from = null, was = 0, way = 0;
/* the top sheet is where the hand has it; when that lets go, it settles from there */
let raised = null, letGo = 0;
const settle = (h, to) => { const k = `top${letGo}`; if (raised !== null) { h.ease(k, raised); raised = null; } return h.ease(k, to, 0.12); };

/* a grip that says by its shape which way it goes: two arrowheads on a bar */
function grip(g, [x, y], up, on) {
  const { c, P } = g, l = on ? 22 : 20, at = (a, b) => (up ? [x + b, y + a] : [x + a, y + b]);
  c.save(); c.lineJoin = c.lineCap = 'round';
  for (const [w, tone] of [[8, '#f5f2eb'], [2.5, P.accent]]) { c.lineWidth = w; c.strokeStyle = c.fillStyle = tone; c.beginPath(); c.moveTo(...at(-l + 5, 0)); c.lineTo(...at(l - 5, 0)); for (const d of [-1, 1]) { c.moveTo(...at(d * l, 0)); c.lineTo(...at(d * (l - 8), 6)); c.lineTo(...at(d * (l - 8), -6)); c.closePath(); } c.fill(); c.stroke(); }
  c.restore();
}
/* which half is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { H.begin(); shown = from = raised = null; was = 0; return H.s.turn % 3 === 2 ? [0.9, 0.4] : [0.58, 0]; },
  input: (u, v) => {
    const s = H.state(u, v), R = radiusOf(s.sheets, s.spacing), n = k => clamp(s[`${k}Y`] / R, -DEEP, DEEP), into = k => clamp((R - s[`${k}X`]) / (2 * R - SHORT), 0, 1);
    return { spacing: s.spacing, sheets: s.sheets, one: n('one'), two: n('two'), three: n('three'), oneIn: into('one'), twoIn: into('two'), threeIn: into('three'), uneven: s.turn % 3 === 1 ? 1 : 0, busyX: s.busyX, busyY: s.busyY };
  },
  read: (o, say) => ({ reads: [[times(o.values.trip), 'trip', o.values.trip > 1.1], [times(o.values.heat), 'heat', o.values.heat > 1.1], [times(o.values.room), 'room']], score: null, said: say('labels.took', { sheets: whole(o.sheets), channels: whole(o.values.channels), room: times(o.values.room) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { c, P, B } = g, wide = B.w > 560, tilt = wide ? 0.44 : 0.8, TALL = 40, foot = 22, s = Math.min(B.w / (wide ? 46 : 41), (B.h - foot - 4) / ((2 * radiusOf(1, WIDEST) + 3) * tilt)), make = o.cuts.length * WIDE / 2, cx = B.x + B.w / 2 - (wide ? 0 : 1.6 * s), R = o.R, X = x => cx + x * s, st = h.s;
    /* the front edge stays where it is: what is laid on the lowest sheet goes up */
    const lowOf = n => B.y + B.h - foot - (radiusOf(n, WIDEST) + (n > 1 ? 2.2 : 1.5)) * tilt * s, topOf = n => Math.max(B.y + TALL + 12, B.y - 6 + (radiusOf(n, i.spacing) + make) * tilt * s, lowOf(n) - (n - 1) * (wide ? 86 : 92));
    const low = h.ease('low', lowOf(o.sheets), 0.12), held = h.held === 'lift' && st.lift !== undefined, high = held ? Math.min(st.lift, o.sheets > 1 ? low - 30 * (o.sheets - 1) : low) : settle(h, topOf(o.sheets));
    if (held) { raised = high; letGo++; }
    const levelOf = l => (o.sheets < 2 ? high : mix(low, high, l / (o.sheets - 1))), aside = (x, y) => asideOf(x, y, R, o.cuts);
    /* the parts go to their new places, and do not leap there */
    const to = o.at.map(([x, y, l]) => [x, y * tilt * s + levelOf(l)]);
    if (was && was !== o.sheets) { from = shown; way++; h.ease(`way${way}`, 0); }
    was = o.sheets;
    const e = from ? h.ease(`way${way}`, 1, 0.16) : 1;
    shown = e < 1 ? to.map((p, k) => [mix(from[k][0], p[0], e), mix(from[k][1], p[1], e)]) : to;
    if (e === 1) from = null;
    const come = clamp((e - 0.3) / 0.6, 0, 1), at = k => [X(shown[k][0]), shown[k][1]];

    /* the sheets, from the lowest up: each a thin plate with its heat, opened where a pipe has come in */
    const cuts = [...o.cuts].sort((a, b) => a.depth - b.depth), M = o.field.M, walls = [-1, ...cuts.map(k => k.depth), 1], chord = x => Math.sqrt(Math.max(0, 1 - (x / R) ** 2)) * R, LONG = 72;
    /* a strip of the sheet between two pipes, as a line round it */
    const strip = (n, y, down) => { c.beginPath(); const side = far => Array.from({ length: LONG + 1 }, (_, k) => { const x = -R * Math.cos(Math.PI * k / LONG), a = chord(x), v = clamp(walls[far ? n + 1 : n] * R, -a, a); return [X(x), y + down + (v + aside(x, clamp(v, walls[n] * R + 1e-4, walls[n + 1] * R - 1e-4))) * tilt * s]; }); [...side(false), ...side(true).reverse()].forEach((p, k) => (k ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); };
    const pipes = PIPES.map(k => { const x = st[`${k}X`], into = x < R, y = into ? clamp(st[`${k}Y`], -DEEP * R, DEEP * R) : st[`${k}Y`], head = Math.max(x, SHORT - R), others = o.cuts.filter(q => Math.abs(q.depth * R - y) > 1e-6); return { k, x, head, y, off: asideOf(head + 1.2, y, R, others), end: asideOf(R, y, R, others), into, deep: chord(clamp(y, -R, R)) }; });
    for (let l = 0; l < o.sheets; l++) {
      const y = levelOf(l), map = heatOf(o.field.T, l * M * M, M);
      c.save(); c.globalAlpha = come;
      for (let n = 0; n < walls.length - 1; n++) {
        strip(n, y, 5); c.fillStyle = '#d9d2c3'; c.fill();
        strip(n, y, 0); c.fillStyle = '#f7f3ea'; c.fill();
        c.save(); c.clip(); c.imageSmoothingQuality = 'high'; c.globalAlpha = come * 0.82;
        const mid = (walls[n] + walls[n + 1]) / 2 * R, wideOf = 2 * R * s;
        if (!cuts.length) c.drawImage(map, X(-R), y - R * tilt * s, wideOf, 2 * R * tilt * s);
        else for (let a = Math.floor(X(-R)); a < X(R); a += 6) { const u = clamp((a - X(-R)) / wideOf, 0, 1), z = Math.min(1 - u, 6 / wideOf); if (z > 0) c.drawImage(map, u * M, 0, z * M, M, a, y + (aside((a + 3 - cx) / s, mid) - R) * tilt * s, 6, 2 * R * tilt * s); }
        c.restore();
      }
      c.restore();
      const top = l === o.sheets - 1;
      o.at.forEach((p, k) => { if (p[2] !== l) return; const [x, yy] = at(k), y0 = p[1] - sideOf(p, o), hard = i.uneven && busy(p[0] / R, y0 / R, [i.busyX, i.busyY]), own = scatter(k); g.dot(x, yy, s * (hard ? 0.23 : 0.1 + 0.07 * own), P.ink, (hard ? 0.85 : 0.24 + 0.3 * own) * (top ? 1 : 0.6)); });
      /* the pipes that go through it */
      for (const p of pipes) if (p.into) tube(p, X(p.head), X(p.deep) + 12, y, 1);
    }
    function tube(p, a, b, y, alpha) { const r = Math.max(5, WIDE * tilt * s * 0.36), n = 24; c.save(); c.globalAlpha = come * alpha; c.strokeStyle = '#a9bfec'; c.lineWidth = 2 * r; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k <= n; k++) { const x = mix(a, b, k / n), w = (x - cx) / s, v = y + (p.y + asideOf(w, p.y, R, o.cuts.filter(q => Math.abs(q.depth * R - p.y) > 1e-6))) * tilt * s; if (k) c.lineTo(x, v); else c.moveTo(x, v); } c.stroke(); c.restore(); }

    /* a few trips, over all of it */
    for (const [a, b] of TRIPS) { const p = at(a % PARTS), q = at(b % PARTS); g.line([p, q], P.ink, 1.5, null, 0.8); g.dot(...p, s * 0.17, P.ink); g.dot(...q, s * 0.17, P.ink); }

    /* what the hand finds: the sheet itself and its grip on top go up, the edge goes sideways, the pipes come in */
    const lift = [X(0), high - TALL], down = low;
    const raise = ([, y], z) => { z.lift = clamp(y + TALL, B.y + TALL + 6, lowOf(1)); let n = 1; for (let k = 2; k <= MOST; k++) if (Math.abs(topOf(k) - z.lift) < Math.abs(topOf(n) - z.lift)) n = k; z.sheets = n; };
    h.hold('lift', { at: lift, near: p => Math.hypot(p[0] - lift[0], p[1] - lift[1]) < 26 || ((p[0] - cx) / s) ** 2 + ((p[1] - high) / s / tilt) ** 2 < R * R, on: [lift[0] - 24, lift[1] - 24, 48, 48], by: [0, 36], to: raise });
    if (i.uneven) { const b = [X(i.busyX * R), high + (i.busyY * R + aside(i.busyX * R, i.busyY * R)) * tilt * s]; h.hold('busy', { at: b, near: p => ((p[0] - b[0]) / s) ** 2 + ((p[1] - b[1]) / s / tilt) ** 2 < (0.42 * R) ** 2, on: [b[0] - 0.42 * R * s, b[1] - 0.42 * R * s * tilt, 0.84 * R * s, 0.84 * R * s * tilt], by: [s, s * tilt], to: ([x, y], z) => { const a = (x - cx) / s / R, d = (y - high) / s / tilt / R, q = Math.min(1, 0.58 / Math.max(1e-6, Math.hypot(a, d))); z.busyX = a * q; z.busyY = d * q; } }); if (h.over === 'busy') { c.save(); c.strokeStyle = P.accent; c.lineWidth = 2; c.beginPath(); c.ellipse(...b, 0.45 * R * s, 0.45 * R * s * tilt, 0, 0, 7); c.stroke(); c.restore(); } }
    g.line([[X(0), high - TALL + 12], [X(0), high]], P.accent, 1.5, null, 0.8);
    grip(g, lift, true, h.over === 'lift');
    const rim = [X(-R), high];
    h.hold('rim', { at: rim, by: [s / 3, 0], to: ([x], z) => { z.spacing = clamp((cx - x) / s / radiusOf(z.sheets, 1), LEAST, WIDEST); } });
    grip(g, rim, false, h.over === 'rim');
    for (const p of pipes) {
      const y = v => (p.into ? down : lowOf(1)) + (p.y + v) * tilt * s, a = [X(p.head), y(p.into ? p.off : 0)], edge = Math.max(X(p.head), p.into ? X(p.deep) + 12 : 0);
      /* outside it is a pipe that comes in from the side of the page */
      c.save(); const G = c.createLinearGradient(edge, 0, wide ? g.W - 60 : g.W, 0); G.addColorStop(0, '#a9bfec'); G.addColorStop(1, '#a9bfec00'); c.strokeStyle = G; c.lineWidth = Math.max(10, WIDE * tilt * s * 0.72); c.lineCap = 'butt'; c.beginPath(); c.moveTo(edge, y(p.into ? p.end : 0)); c.lineTo(g.W, y(p.into ? p.end : 0)); c.stroke(); c.restore();
      h.hold(p.k, { at: a, on: [a[0] - 24, a[1] - 15, (p.into ? X(WAITS) - 24 : g.W) - a[0] + 24, 30], by: [s, s * tilt / 2], to: ([x, yy], z) => {
        const u = clamp((x - cx) / s, SHORT - R, WAITS); let v = (yy - (u < R ? down : lowOf(1))) / s / tilt; z[`${p.k}X`] = u;
        /* the others make room for it, and it for them: it lies where the hand is */
        const near = pipes.filter(q => q.k !== p.k && u < R && q.into && q.x < u + 1); for (const q of near) { const lies = q.y; v = v > lies ? Math.max(lies + 0.05, v - WIDE / 2) : Math.min(lies - 0.05, v + WIDE / 2); }
        z[`${p.k}Y`] = clamp(v, -R0(1), R0(1));
      } });
    }
    for (const p of pipes) { const a = [X(p.head), (p.into ? down : lowOf(1)) + (p.y + (p.into ? p.off : 0)) * tilt * s]; if (h.over === p.k) g.ring(...a, 14, P.accent, 2, 0.6); g.knob(...a); }

    h.way(wide ? X(WAITS) + 30 : B.x + B.w + 8, lowOf(1) + LIES[0] * tilt * s - 38, say('labels.coolant'), 'machine/real.cooler', wide ? 'l' : 'r');
    const wy = low + (R + make) * tilt * s + 12, [wx, side] = wide ? [X(0), 'c'] : [B.x, 'l'];
    if (i.uneven) h.way(wx, wy, say('labels.busy'), 'chip/stack.logic', side); else h.way(wx, wy, say('labels.trip'), 'chip/larger.number', side);
    const far = o.values.trip > 1.1, hot = o.values.heat > 1.1;
    if (far || hot) saying(say(`labels.${far && hot ? 'farHot' : far ? 'far' : 'hot'}`));
  })
};
const R0 = n => radiusOf(n, 1);
/* how far a part was moved aside: found from where it lies now */
function sideOf([x, y], o) { let a = 0; for (let k = 0; k < 6; k++) a = asideOf(x, y - a, o.R, o.cuts); return a; }
