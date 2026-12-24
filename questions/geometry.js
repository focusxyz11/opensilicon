/* A sheet of parts as a thing in the hand: pulled wide, lifted into sheets on each other, parted by blades of coolant. Under
   the parts lies the heat as it was worked out, and a few of the trips between them are followed. The second time some of
   the parts work harder than the others, the third time the sheet lies folded. */
import engine, { MOST, PARTS, WIDE, busy } from '../engines/sheet.js';
import { hands } from '../lab/hands.js';
import { times, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const LEAST = 0.6, WIDEST = 1.12, BESIDE = [16.6, 19.8, 23], FAR = 23, BLADES = ['one', 'two', 'three'], TRIPS = [[21, 598], [404, 57], [260, 645], [600, 332], [133, 512], [488, 250], [77, 431], [555, 190], [310, 9]];   // where the blades lie at first; the pairs whose trips are drawn
const H = hands('geometry', { spacing: 0.9, sheets: 1, one: BESIDE[0], two: BESIDE[1], three: BESIDE[2] }, (u, v, s) => { s.spacing = mix(LEAST, WIDEST, u); s.sheets = 1 + Math.min(MOST - 1, Math.floor(v * MOST)); BLADES.forEach((k, n) => { s[k] = v > 0.5 ? 5 * (n - 1) : BESIDE[n]; }); });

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

export default {
  engine, two: true, better: null,
  get start() { H.begin(); shown = from = null; was = 0; return H.s.turn % 3 === 2 ? [0.9, 0.4] : [0.58, 0]; },
  input: (u, v) => { const s = H.state(u, v); return { spacing: s.spacing, sheets: s.sheets, one: s.one, two: s.two, three: s.three, uneven: s.turn % 3 === 1 ? 1 : 0 }; },
  read: (o, say) => ({ reads: [[times(o.values.trip), 'trip', o.values.trip > 1.1], [times(o.values.heat), 'heat', o.values.heat > 1.1], [times(o.values.room), 'room']], score: null, said: say('labels.took', { sheets: whole(o.sheets), channels: whole(o.values.channels), room: times(o.values.room) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { c, P, B, lab } = g, wide = B.w > 560, tilt = wide ? 0.46 : 0.86, s = Math.min(B.w / (2 * FAR + 2.4), (B.h - 26) / (2 * 14.5 * WIDEST * tilt)), cx = B.x + B.w / 2, foot = 26, cy = B.y + (B.h - foot) / 2, R = o.R, m = o.cuts.length, half = R + m * WIDE / 2;
    const gapOf = n => (n < 2 ? 0 : Math.min(wide ? 108 : 76, (B.h - foot - 2 * R0(n, i.spacing) * tilt * s) / (n - 1))), levelOf = (l, n) => cy + gapOf(n) * ((n - 1) / 2 - l), X = x => cx + x * s;
    /* the parts go to their new places, and what holds them goes along */
    const to = o.at.map(([x, y, l]) => [x, y * tilt * s + levelOf(l, o.sheets) - cy]);
    if (was && was !== o.sheets) { from = shown; way++; h.ease(`way${way}`, 0); }
    was = o.sheets;
    const e = from ? h.ease(`way${way}`, 1, 0.2) : 1;
    shown = e < 1 ? to.map((p, k) => [mix(from[k][0], p[0], e), mix(from[k][1], p[1], e)]) : to;
    if (e === 1) from = null;
    const come = clamp((e - 0.55) / 0.45, 0, 1), at = k => [X(shown[k][0]), cy + shown[k][1]];

    /* the sheets, from the lowest up: each a thin plate with its heat, cut where a blade goes through */
    const walls = [-R, ...o.cuts, R];
    for (let l = 0; l < o.sheets; l++) {
      const y = levelOf(l, o.sheets), map = heatOf(o.field.T, l * o.field.M ** 2, o.field.M);
      for (let k = 0; k <= m; k++) {
        const off = (k - m / 2) * WIDE, a = X(walls[k] + off), b = X(walls[k + 1] + off), mid = X(off), round = dy => { c.beginPath(); c.ellipse(mid, y + dy, R * s, R * s * tilt, 0, 0, 7); };
        c.save(); c.globalAlpha = come; c.beginPath(); c.rect(a, 0, b - a, g.H); c.clip();
        round(5); c.fillStyle = '#d9d2c3'; c.fill();
        round(0); c.fillStyle = '#f7f3ea'; c.fill(); c.save(); c.clip(); c.imageSmoothingQuality = 'high'; c.globalAlpha = come * 0.82; c.drawImage(map, mid - R * s, y - R * s * tilt, 2 * R * s, 2 * R * s * tilt); c.restore();
        c.restore();
      }
      const top = l === o.sheets - 1;
      o.at.forEach((p, k) => { if (p[2] !== l) return; const [x, yy] = at(k), hard = i.uneven && busyOf(p, o), own = scatter(k); g.dot(x, yy, s * (hard ? 0.25 : 0.1 + 0.07 * own), P.ink, (hard ? 0.9 : 0.24 + 0.3 * own) * (top ? 1 : 0.6)); });
    }
    /* a few trips, over all of it */
    for (const [a, b] of TRIPS) { const p = at(a % PARTS), q = at(b % PARTS); g.line([p, q], P.ink, 1.5, null, 0.9); g.dot(...p, s * 0.19, P.ink); g.dot(...q, s * 0.19, P.ink); }

    /* the blades of coolant: beside the sheet, or through all of it */
    const low = levelOf(0, o.sheets), high = levelOf(o.sheets - 1, o.sheets), room = WIDE * s;
    BLADES.forEach(k => {
      const x = i[k], deep = R * tilt * s * Math.sqrt(Math.max(0.12, 1 - Math.min(1, (x / half) ** 2))), y0 = high - deep - 8, y1 = low + deep + 14, on = h.over === k;
      c.save(); c.globalAlpha = 0.17 + (on ? 0.12 : 0); c.fillStyle = P.accent; c.beginPath(); c.roundRect(X(x) - room / 2, y0, room, y1 - y0, room / 2); c.fill(); c.restore();
      h.hold(k, { at: [X(x), y1], on: [X(x) - Math.max(room / 2, 13), y0 - 6, Math.max(room, 26), y1 - y0 + 22], by: [s, 0], to: ([px], st) => { let n = (px - cx) / s; for (const j of BLADES) if (j !== k && Math.abs(st[j] - n) < WIDE) n = st[j] + (n < st[j] ? -WIDE : WIDE); st[k] = clamp(n, -FAR, FAR); } });
      g.knob(X(x), y1);
    });
    const rim = [X(half), high];
    h.hold('rim', { at: rim, by: [s / 3, 0], to: ([x], st) => { st.spacing = clamp(((x - cx) / s - m * WIDE / 2) / R0(st.sheets, 1), LEAST, WIDEST); } });
    g.knob(...rim);
    const lift = [X(-half), high];
    h.hold('lift', { at: lift, by: [0, 40], to: ([, y], st) => { let n = 1; for (let k = 2; k <= MOST; k++) if (Math.abs(levelOf(k - 1, k) - y) < Math.abs(levelOf(n - 1, n) - y)) n = k; st.sheets = n; } });
    g.knob(...lift);

    const last = BLADES.reduce((a, k) => (i[k] > i[a] ? k : a)), deep = Math.abs(i[last]) < half ? R * tilt * s * Math.sqrt(1 - (i[last] / half) ** 2) : R * tilt * s * 0.35;
    h.way(Math.min(X(i[last]) + 10, B.x + B.w), high - deep - 34, say('labels.coolant'), 'machine/real.cooler', wide ? 'c' : 'r');
    const [wx, wy, side] = wide ? [X(-half) - 24, high - 8, 'r'] : [B.x, low + R * tilt * s + 16, 'l'];
    if (i.uneven) h.way(wx, wy, say('labels.busy'), 'chip/stack.logic', side); else h.way(wx, wy, say('labels.trip'), 'chip/larger.number', side);
  })
};
function R0(n, spacing) { return Math.sqrt(PARTS / n / Math.PI) * spacing; }
/* whether a part is one of those that work harder: by where it lay before the sheet was parted */
function busyOf([x, y], o) { let x0 = x; o.cuts.forEach((c, k) => { x0 += x > c + (2 * k - o.cuts.length + 1) * WIDE / 2 ? -WIDE / 2 : WIDE / 2; }); return busy(x0 / o.R, y / o.R); }
