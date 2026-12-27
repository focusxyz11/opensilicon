/* A sheet of parts as a thing in the hand: pulled wide, lifted into sheets on each other, and into each of them a stream of
   coolant pushed from the side: one dot, one stream, one sheet, all at one height. Under the parts lies the heat as it was
   worked out, and a few of the trips between them are followed. The second time some of the parts work harder than the
   others, and that work can be moved to other parts; the third time the sheet lies folded. */
import engine, { MOST, PARTS, WIDE, asideOf, busy, radiusOf } from '../engines/sheet.js';
import { hands } from '../kit/hands.js';
import { times, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const LEAST = 0.6, WIDEST = 1.12, WAITS = 18, ASIDE = 22, SHORT = 2.4, STREAMS = ['one', 'two', 'three'], TRIPS = [[21, 598], [404, 57], [600, 332], [133, 512], [77, 431], [555, 190]];   // where the coolant comes from, in steps from the middle, and how far before the edge it ends; the pairs whose trips are drawn
/* a stream is held by how far it has come: it waits right beside its sheet, so that the first pixel of a pull already counts, and 1 is all the way through */
const H = hands('geometry', { spacing: 0.9, sheets: 1, one: -1, two: -1, three: -1, busyX: 0.36, busyY: -0.1 }, (u, v, s) => { s.spacing = mix(LEAST, WIDEST, u); s.sheets = 1 + Math.min(MOST - 1, Math.floor(v * MOST)); for (const k of STREAMS) s[k] = v > 0.5 ? 1 : -1; });

/* the heat of one sheet as a small soft picture, stretched over it: pale up to today's, then warm, then hot */
let glow = null;
const scatter = k => { const s = Math.sin(k * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
function heatOf(T, from, M) {
  glow ??= document.createElement('canvas');
  glow.width = glow.height = M;
  const c = glow.getContext('2d'), im = c.createImageData(M, M);
  const mid = (M - 1) / 2, in_ = k => { const x = k % M - mid, y = Math.floor(k / M) - mid, by = Math.min(1, (mid - 0.8) / Math.hypot(x, y)); return Math.round(mid + y * by) * M + Math.round(mid + x * by); };   // past the rim it is as warm as at the rim, so that the edge is one clean line
  for (let k = 0; k < M * M; k++) { const t = T[from + in_(k)] || 1, w = clamp((t - 0.9) / 1.3, 0, 1), a = clamp((t - 0.45) / 2.2, 0, 1); im.data.set([Math.round(mix(232, 207, w)), Math.round(mix(172, 74, w)), Math.round(mix(92, 22, w)), Math.round(235 * a ** 0.85)], 4 * k); }
  c.putImageData(im, 0, 0);
  return glow;
}
/* where every part is drawn just now, on its way to where it belongs */
let shown = null, from = null, was = 0, way = 0, fresh = () => false;   // fresh: whether a layer has just come in, under the others
/* a sheet keeps its size under the hand that lifts it: every second part goes up with it, right over its place, and only when the hand lets go do the
   layers draw together, slowly, into the room so many parts take. big: how much larger they are drawn until then; high and tilt come to rest the same way */
let now = { big: 1, high: 0, tilt: 0 }, rest = null, letGo = 0;
const settle = (h, k, to) => { const name = `${k}${letGo}`; if (rest) h.ease(name, rest[k]); return h.ease(name, to, 0.4); };

/* a grip that says by its shape which way it goes: two arrowheads on a bar */
function grip(g, [x, y], up, on) {
  const { c, P } = g, l = on ? 22 : 20, at = (a, b) => (up ? [x + b, y + a] : [x + a, y + b]);
  c.save(); c.lineJoin = c.lineCap = 'round';
  for (const [w, tone] of [[8, '#f5f2eb'], [2.5, P.accent]]) { c.lineWidth = w; c.strokeStyle = c.fillStyle = tone; c.beginPath(); c.moveTo(...at(-l + 5, 0)); c.lineTo(...at(l - 5, 0)); for (const d of [-1, 1]) { c.moveTo(...at(d * l, 0)); c.lineTo(...at(d * (l - 8), 6)); c.lineTo(...at(d * (l - 8), -6)); c.closePath(); } c.fill(); c.stroke(); }
  c.restore();
}
/* which half is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
const dragging = text => queueMicrotask(() => { const e = document.querySelector('.ask-drag'); if (e && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; shown = from = rest = null; was = 0; now.big = 1; letGo++; return H.s.turn % 3 === 2 ? [0.9, 0.4] : [0.58, 0]; },
  input: (u, v) => { const s = H.state(u, v), into = k => clamp(s[k], 0, 1); return { spacing: s.spacing, sheets: s.sheets, one: into('one'), two: into('two'), three: into('three'), uneven: s.turn % 3 === 1 ? 1 : 0, busyX: s.busyX, busyY: s.busyY }; },
  read: (o, say) => ({ reads: [[times(o.values.trip), 'trip', o.values.trip > 1.1], [times(o.values.heat), 'heat', o.values.heat > 1.1], [times(o.values.room), 'room']], score: null, said: say('labels.took', { sheets: whole(o.sheets), streams: whole(o.values.streams), room: times(o.values.room) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { c, P, B } = g, wide = B.w > 560, TALL = wide ? 44 : 40, foot = 22, own = Math.min(B.w / (wide ? 46 : 41), (B.h - foot - 4) / ((2 * radiusOf(1, WIDEST) + 3) * (wide ? 0.36 : 0.8))), cx = B.x + B.w / 2 - (wide ? 0 : 1.6 * own), R = o.R, st = h.s, n = o.sheets, held = (h.held === 'lift' || h.held === 'body') && st.lift !== undefined;
    /* the more sheets, the flatter one looks at them, so that all of each is seen; and the front edge stays where it is:
       what is laid on the lowest sheet goes up. The hand has the whole way up, however large the sheet in it is */
    const split = was && was !== n ? was : 0; if (split) now.big *= Math.sqrt(n / split);
    const tilts = wide ? [0.36, 0.28, 0.235] : [0.8, 0.5, 0.42], deepOf = (k, tilt = tilts[k - 1], big = 1) => (radiusOf(k, WIDEST) * big + WIDE / 2) * tilt * own, bottom = B.y + B.h - foot, lowOf = k => bottom - deepOf(k), topOf = k => Math.max(B.y + TALL + 14, B.y + deepOf(k), lowOf(k) - (k - 1) * 124);
    const stopsAt = big => { const all = lowOf(1), up = Math.max(topOf(MOST), 6 + deepOf(n, tilts[MOST - 1], big)); return [all, clamp(topOf(2), up + 0.3 * (all - up), up + 0.7 * (all - up)), up]; }, stops = stopsAt(now.big), peak = stops[MOST - 1], along = y => (y > stops[1] ? (stops[0] - y) / (stops[0] - stops[1]) : 1 + (stops[1] - y) / (stops[1] - peak));
    if (held) { const u = clamp(along(st.lift), 0, 2), k = Math.floor(Math.min(u, 1.999)); now.high = st.lift; now.tilt = mix(tilts[k], tilts[k + 1], u - k); rest = { ...now }; letGo++; }
    else { if (split && !rest) { rest = { ...now }; letGo++; } now = { big: settle(h, 'big', 1), high: settle(h, 'high', stopsAt(1)[n - 1]), tilt: settle(h, 'tilt', tilts[n - 1]) }; rest = null; }
    const { high, tilt } = now, s = own * now.big, X = x => cx + x * s, waits = cx + WAITS * own, low = bottom - deepOf(n, tilt, now.big);
    const levelOf = l => (o.sheets < 2 ? high : mix(low, high, l / (o.sheets - 1)));
    /* the parts go to their new places, and do not leap there */
    const to = o.at.map(([x, y, l]) => [X(x), y * tilt * s + levelOf(l)]);
    if (split) { from = shown; fresh = l => l >= (split > 1 ? split - 1 : 0) && l < n - 1; way++; h.ease(`way${way}`, 0); }
    was = n;
    const e = from ? h.ease(`way${way}`, 1, 0.16) : 1;
    shown = e < 1 ? to.map((p, k) => [mix(from[k][0], p[0], e), mix(from[k][1], p[1], e)]) : to;
    if (e === 1) from = null;
    const comes = clamp((e - 0.3) / 0.6, 0, 1), at = k => shown[k], M = o.field.M, LONG = 72;

    /* the sheets, from the lowest up: each a thin plate with its heat, opened along its middle where its stream has come in,
       and the stream in it, one band from its head to the side of the page */
    const headAt = l => { const p = st[STREAMS[l]]; return mix(R + GAP, SHORT - R, clamp(p, 0, 1)); }, GAP = 24 / s, band = Math.max(9, WIDE * tilt * s * 0.7);
    for (let l = 0; l < o.sheets; l++) {
      const y = levelOf(l), map = heatOf(o.field.T, l * M * M, M), head = o.heads[l], size = 2 * R * s, open = head < 1, come = fresh(l) ? comes : 1;
      const half = (side, down) => { c.beginPath(); if (!open) { c.ellipse(cx, y + down, R * s, R * s * tilt, 0, 0, 7); return; } for (let k = 0; k <= LONG; k++) { const x = -R * Math.cos(Math.PI * k / LONG), v = y + down + (side * Math.sqrt(Math.max(0, R * R - x * x)) + asideOf(x, side, R, head)) * tilt * s; if (k) c.lineTo(X(x), v); else c.moveTo(X(x), v); } for (let k = LONG; k >= 0; k--) { const x = -R * Math.cos(Math.PI * k / LONG); c.lineTo(X(x), y + down + asideOf(x, side, R, head) * tilt * s); } c.closePath(); };
      c.save(); c.globalAlpha = come; c.imageSmoothingQuality = 'high';
      for (const side of open ? [-1, 1] : [1]) {
        half(side, 5); c.fillStyle = '#d9d2c3'; c.fill(); half(side, 0); c.fillStyle = '#f7f3ea'; c.fill();
        c.save(); c.clip(); c.globalAlpha = come * 0.82;
        if (!open) c.drawImage(map, X(-R), y - R * tilt * s, size, 2 * R * tilt * s);
        else for (let a = Math.floor(X(-R)); a < X(R); a += 6) { const u = clamp((a - X(-R)) / size, 0, 1), z = Math.min(1 - u, 6 / size); if (z > 0) c.drawImage(map, u * M, 0, z * M, M, a, y + (asideOf((a + 3 - cx) / s, side, R, head) - R) * tilt * s, 6, 2 * R * tilt * s); }
        c.restore();
      }
      c.restore();
      /* the parts are quiet: they are what the trips go between; and smaller where the sheet lies flat, so that they do not run into rows */
      const fine = own * Math.sqrt(Math.min(1, tilt / 0.6));
      o.at.forEach((p, k) => { if (p[2] !== l) return; const [x, yy] = at(k), hard = i.uneven && busy(p[0] / R, (p[1] - asideOf(p[0], p[1], R, head)) / R, [i.busyX, i.busyY]), own = scatter(k); g.dot(x, yy, fine * (hard ? 0.19 : 0.1 + 0.04 * own), P.ink, hard ? 0.62 : 0.16 + 0.12 * own); });
      const a = X(headAt(l)), G = c.createLinearGradient(waits, 0, wide ? g.W - 60 : g.W + 20, 0);
      G.addColorStop(0, '#9db7ee'); G.addColorStop(1, '#9db7ee00');
      c.save(); c.globalAlpha = come; c.fillStyle = G; c.beginPath(); c.roundRect(a - band / 2, y - band / 2, g.W - a + band, band, band / 2); c.fill(); c.restore();
    }
    /* a few trips, over all of it */
    for (const [a, b] of TRIPS) { const p = at(a % PARTS), q = at(b % PARTS); g.line([p, q], P.ink, 1.4, null, 0.7); g.dot(...p, own * 0.16, P.ink); g.dot(...q, own * 0.16, P.ink); }

    /* what the hand finds: the sheet goes up, by its body or by the grip on top; its edge goes sideways; a stream comes in,
       at the height of its sheet */
    const lift = [X(0), high - TALL], inside = p => ((p[0] - cx) / s) ** 2 + ((p[1] - high) / s / tilt) ** 2 < (R + 0.8) ** 2;
    const raise = ([, y], z) => { z.lift = clamp(y + TALL, peak, stops[0]); z.sheets = 1 + Math.round(clamp(along(z.lift), 0, MOST - 1)); };
    h.hold('body', { at: lift, near: inside, on: [X(-R), high - R * tilt * s, 2 * R * s, 2 * R * tilt * s], by: [0, 40], to: raise });
    if (i.uneven) { const b = [X(i.busyX * R), high + (i.busyY * R + asideOf(i.busyX * R, i.busyY, R, o.heads.at(-1))) * tilt * s], r = 0.42 * R * s; h.hold('busy', { at: b, near: p => ((p[0] - b[0]) / r) ** 2 + ((p[1] - b[1]) / r / tilt) ** 2 < 1, on: [b[0] - r, b[1] - r * tilt, 2 * r, 2 * r * tilt], by: [s, s * tilt], to: ([x, y], z) => { const a = (x - cx) / s / R, d = (y - high) / s / tilt / R, q = Math.min(1, 0.58 / Math.max(1e-6, Math.hypot(a, d))); z.busyX = a * q; z.busyY = d * q; } }); if (h.over === 'busy') { c.save(); c.strokeStyle = P.accent; c.lineWidth = 2; c.beginPath(); c.ellipse(...b, r * 1.06, r * 1.06 * tilt, 0, 0, 7); c.stroke(); c.restore(); } }
    for (let l = 0; l < o.sheets; l++) {
      const k = STREAMS[l], a = [X(headAt(l)), levelOf(l)];
      h.hold(k, { at: a, on: [a[0] - 24, a[1] - 20, g.W - a[0] + 24, 40], by: [s, 0], to: ([px], z) => { z[k] = clamp((R + GAP - (px - cx) / s) / (2 * R + GAP - SHORT), 0, 1); } });
      if (h.over === k) g.ring(...a, 15, P.accent, 2, 0.6);
      g.knob(...a);
    }
    const rim = [X(-R) - ASIDE, high];   // beside the edge, so that a stream that has come all the way through has its own dot
    h.hold('rim', { at: rim, on: [rim[0] - 28, rim[1] - 20, 48, 40], by: [s / 3, 0], to: ([x], z) => { z.spacing = clamp((cx - x - ASIDE) / s / radiusOf(z.sheets, 1), LEAST, WIDEST); } });
    grip(g, rim, false, h.over === 'rim');
    g.line([[X(0), high - TALL + 14], [X(0), high - band / 2]], P.accent, 1.5, null, 0.8);
    h.hold('lift', { at: lift, on: [lift[0] - 26, lift[1] - 28, 52, 54], by: [0, 40], to: raise });
    grip(g, lift, true, h.over === 'lift' || h.over === 'body');

    h.way(wide ? waits + 22 : B.x + B.w + 8, levelOf(o.sheets - 1) - band / 2 - 26, say('labels.coolant'), 'machine/real.cooler', wide ? 'l' : 'r');
    const wy = bottom + 2, [wx, side] = wide ? [X(0) + 14, 'l'] : [B.x, 'l'];
    if (i.uneven) h.way(wx, wy, say('labels.busy'), 'chip/stack.logic', side); else h.way(wx, wy, say('labels.trip'), 'chip/larger.number', side);
    const many = say('labels.twice'); g.lab(wide ? X(0) - 14 : B.x + B.w, wy + 2, many, 'r');   // all the time, in however many layers
    const far = o.values.trip > 1.1, hot = o.values.heat > 1.1;
    if (i.uneven) dragging(say('labels.drag'));
    if (far || hot) saying(say(`labels.${far && hot ? 'farHot' : far ? 'far' : 'hot'}`));
  })
};
