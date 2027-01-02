/* Two soft hands round a stone, seen from above and a little from the front. Either hand, pulled in, brings the other with it;
   its thumb is bent, and as far as it lets itself be bent, so soft are all ten fingers; and a blue line is drawn along the
   edge as far as the hands have felt it: for the rest they take the stone to be round, which is the dashed line, with its name.
   Where that line begins, at the back, its name stands too, as at the thumb what it does, and it shows to both sides where it goes, until it is pulled or the thing rises.
   It is lifted twice: with hard fingers, which have to feel nearly all of it, and with soft ones. What the hard ones had felt when it rose stays on the edge as a grey line with its name, under the
   blue one, so that the two can be compared on the thing itself. All that is felt can be forgotten there, and felt anew. The first time the thumb can be taken only once hard fingers have lifted it. When the fingers are soft and do not reach,
   the hand that can be pulled in says so; and what rises for a moment under a hand that goes on is not counted.
   A finger that does not touch leaves a gap and is pale, the more it carries the deeper is its tip, and one that presses too
   hard is hot. As soon as its weight is carried and nothing is pressed too hard, it
   rises. The second time a fruit lies there, which is soon crushed, and the third a wet stone. */
import engine, { FROM, HARD, KINDS, SOFT, SQUEEZE, asInput, edgeAt, outlineOf, tooSoft } from '../engines/grip.js';
import { hands } from '../kit/hands.js';
import { pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, TURN = 2 * Math.PI, HAND = [2.25, 1.97], CLOSE = [2, 1.7];   // HAND: how far out the knuckles lie at the start, and CLOSE how far they come in for so much more pressing, so that a hand has room to feel its way: on a wide page, and on a narrow one
const softAt = t => SOFT[0] * (SOFT[1] / SOFT[0]) ** t, bentOf = soft => Math.log(soft / SOFT[0]) / Math.log(SOFT[1] / SOFT[0]), BENT = 0.83, BEGINS = [0.03, 0.08];
const H = hands('body', { soft: BEGINS[0], squeeze: BEGINS[1], at: 0, one: 0, other: 0, felt: false, bent: false, pulled: false, thumb: false, hardly: -1, softly: -1, band: null }, (u, v, s) => { s.soft = softAt(u); s.squeeze = Math.min(SQUEEZE[1], mix(...SQUEEZE, v)); if (s.soft > HARD && s.hardly < 0) s.hardly = 1; });   // the dial: across, how soft, and up, how hard they close; where it makes them soft, hard ones have lifted it before, and had felt all of it. one, other: how far the edge was felt, either way round, and at: where the hand is on it; hardly, softly: the least that hard fingers, and soft ones, had felt when it rose, -1: it has not; band: where that was, either way round
let rose = 0;
/* the hand goes along the edge. What it has felt stays felt, also when it goes back, or over the start to the other side */
export function feels(s, d) {
  const to = clamp(s.at + d, s.one - 1, 1 - s.other);
  for (const next of s.at * to < 0 ? [0, to] : [to]) {
    const side = (s.at || next) < 0 ? 'other' : 'one'; s[side] = Math.max(s[side], Math.abs(next)); s.at = next;
  }
}
/* all that was felt is forgotten, whichever way round; how the hands press, how soft they are and with what it was lifted stays */
export const forgets = s => { s.at = s.one = s.other = 0; };
/* it has risen: with how little, and where hard fingers had felt it then */
export const keeps = (s, o) => { if (o.hardly !== s.hardly) s.band = [s.one, s.other]; s.hardly = o.hardly; s.softly = o.softly; };
const over = o => o.may !== null && o.felt > o.may + 1e-9;   // more is felt than soft fingers may
/* what is missing */
export const missing = o => { const misses = o.fingers.some(f => f.is === 'misses'); return o.held ? (o.may === null ? 'labels.now' : o.stiff ? 'labels.soft' : 'labels.toofar') : over(o) && !o.stiff ? 'labels.toofar' : o.values.hard ? (misses ? 'labels.shape' : 'labels.crushed') : misses ? 'labels.reach' : null; };
const FLESH = ['#8b9c9b', '#e6eeeb'], PALE = ['#c3cac6', '#f4f5f1'], CARRIES = ['#2c5a66', '#8fc3c9'], HOT = ['#8f2f0c', '#ef8a5a'], THINGS = [['#57524d', '#a8a198'], ['#6d3f5c', '#b97c9c'], ['#33424f', '#7b91a1']], THICK = 22;   // from below, from above; and in how many layers what is soft is drawn
const rgb = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)), blend = (a, b, t) => a.map((x, k) => mix(x, b[k], t)), css = c => `rgb(${c.map(Math.round)})`;
const tone = (pair, t) => blend(rgb(pair[0]), rgb(pair[1]), t);
/* the two hands: where each comes from, and to which side its thumb lies. Every finger by its place in a hand, from the thumb
   on: how far round it reaches, and where it begins, out along the hand and across it */
const SIDES = [{ from: -0.1 * Math.PI, way: 1, of: [0, 1, 2, 3, 4] }, { from: 0.9 * Math.PI, way: -1, of: [9, 8, 7, 6, 5] }], FINGER = [[-0.4, 0.72, -0.36], [-0.2, 0.3, -0.33], [0, 0.22, -0.06], [0.2, 0.26, 0.21], [0.4, 0.4, 0.46]];

/* what is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { const was = H.begin(); if (was) return was; rose = 0; return [bentOf(BEGINS[0]), (BEGINS[1] - SQUEEZE[0]) / (SQUEEZE[1] - SQUEEZE[0])]; },
  input: (u, v) => { const s = H.state(u, v), kind = s.turn % KINDS.length; return { soft: s.soft, squeeze: s.squeeze, knows: s.one >= s.other ? s.one : -s.other, also: Math.min(s.one, s.other), hardly: s.hardly, softly: s.softly, kind, ...asInput(outlineOf(kind)) }; },
  read: (o, say) => ({ reads: [[pct(Math.min(o.values.carried < 1 ? 0.99 : 1, o.values.carried), 0), 'carried', o.values.carried < 1], [pct(o.felt, 0), 'knows', over(o) && !o.stiff], o.hardly < 0 ? [whole(o.values.hard), 'hard', o.values.hard > 0] : [pct(o.hardly, 0), 'had']], score: null, said: o.passes ? say('labels.gave', { hard: pct(o.hardly, 0), soft: pct(o.softly, 0) }) : '' }),
  draw: H.draw((g, o, say, i, h) => {
    if (!h.held) keeps(h.s, o);   // what rose for a moment under a hand that went on was not lifted
    const { P, B, W, c, lab } = g, wide = B.w > 560, tilt = wide ? 0.66 : 0.8, s = Math.min((B.h + 40) / (4.2 * tilt + 1.4), B.w / (wide ? 4.5 : 4.9)), cx = B.x + B.w / 2, thick = 0.4, mid = 0.15;
    /* it rises at once, and stays up as long as it holds. What the pointer has never moves by itself: meanwhile it is the
       ground that sinks away, or comes back up; and when that lets go, the whole goes where it belongs */
    const HOME = HAND[wide ? 0 : 1], GOES = CLOSE[wide ? 0 : 1], R = HOME - GOES * (i.squeeze - BEGINS[1]), free = !h.held, lift = 0.36, up = rose = free ? h.ease('up', o.held ? lift : 0, 0.3) : h.ease('up', rose, 1e-5), high0 = h.ease('high', o.held ? (free ? lift : Math.max(0.36, rose)) : 0, 0.3), cy = B.y + B.h / 2 + 0.06 * s - (wide ? 0 : 12);
    const on = ([x, y], z = mid) => [cx + x * s, cy - y * s * tilt - (z + up) * s], polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r], at = (a, r, z) => on(polar(a, r), z), from = ([x, y]) => [(x - cx) / s, (cy - (mid + up) * s - y) / s / tilt], angle = p => { const [x, y] = from(p); return Math.atan2(y, x); };
    const path = (pts, open) => { c.beginPath(); pts.forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](...p)); if (!open) c.closePath(); }, circle = Array.from({ length: 97 }, (_, k) => TURN * k / 96), dents = o.fingers.map((f, k) => [f.a, h.ease(`hot${k}`, f.is === 'crushes' ? 1 : 0) * (i.kind === 1 ? 0.09 : 0)]), near = (a, b) => { const q = Math.abs(a - b) % TURN; return Math.min(q, TURN - q); }, edge = a => edgeAt(o.points, a) - dents.reduce((d, [b, deep]) => d + (deep ? deep * Math.exp(-((near(a, b) / 0.13) ** 2)) : 0), 0);

    /* where every finger runs: from its hand over its middle, which gives way as far as it is soft, to its end */
    const soft = bentOf(i.soft), fat = 0.095 + 0.1 * soft, shapes = SIDES.flatMap((hand, side) => hand.of.map((k, n) => {
      const f = o.fingers[k], [round, out, across] = FINGER[n], thumb = !n, w = fat * (thumb ? 1.2 : 1), put = (u, v) => { const [x, y] = polar(hand.from, u), [p, q] = polar(hand.from + Math.PI / 2, v * hand.way); return [x + p, y + q]; };
      const end = h.ease(`end${k}`, f.is === 'misses' ? Math.max(f.told, f.edge + 0.13) : Math.max(edge(f.a), f.told), h.held ? 0.001 : 0.12), root = put(R + out, across), tip = polar(f.a, end + w * 0.8), low = mix(1, R + out, 0.4) + 0.3 * Math.abs(round), knee0 = polar(hand.from + hand.way * round * Math.PI * (thumb ? 0.74 : 0.86), low), away = n === 2 ? hand.from + hand.way * Math.PI / 2 : thumb ? hand.from + hand.way * round * Math.PI * 0.95 : hand.from + hand.way * round * Math.PI * 0.8, bend = BENT * soft * (thumb ? 1 : n === 4 ? 0.2 : 0.36), [dx, dy] = polar(away, bend), knee = [knee0[0] + dx, knee0[1] + dy];
      /* one smooth line through the three */
      const a = Math.hypot(knee[0] - root[0], knee[1] - root[1]), b = Math.hypot(tip[0] - knee[0], tip[1] - knee[1]), t = a / (a + b), over = [0, 1].map(j => (knee[j] - (1 - t) ** 2 * root[j] - t * t * tip[j]) / (2 * t * (1 - t)));
      const line = Array.from({ length: 25 }, (_, q) => { const p = q / 24; return [0, 1].map(j => (1 - p) ** 2 * root[j] + 2 * p * (1 - p) * over[j] + p * p * tip[j]); });
      return { f, k, w, line, tip, root, knee, knee0, away, back: Math.sin(f.a) > 0.05, put, slips: h.ease(`slips${k}`, f.is === 'misses' ? 1 : 0), bears: h.ease(`bears${k}`, f.is === 'misses' ? 0 : 0.25 + 0.75 * f.bears), hot: h.ease(`hot${k}`, f.is === 'crushes' ? 1 : 0) };
    }));
    /* a hand: its palm, spread from the wrist to where the fingers begin, and the arm it comes out of */
    const palms = SIDES.map((hand, side) => { const { put } = shapes[side * 5], d = side ? -1 : 1, wrist = put(R + 1.3, 0.02); return { palm: shapes.slice(side * 5, side * 5 + 5).map(f => [f.root, put(R + 1.05, 0.02)]), arm: [put(R + 0.9, 0.03), wrist, [wrist[0] + d * 0.6, wrist[1] - (side ? -0.1 : 0.1)], [wrist[0] + d * 9, wrist[1] - (side ? -0.35 : 0.35)]] }; });

    /* the shadow stays on the ground, and the higher what throws it, the softer it is */
    const FAR = 4000, D = c.canvas.width / g.W, below = p => on(p, -high0);
    c.save(); c.translate(-FAR, 0); c.shadowOffsetX = FAR * D; c.shadowBlur = (0.12 + 0.35 * high0) * s * D; c.fillStyle = c.strokeStyle = '#000'; c.lineJoin = c.lineCap = 'round';
    c.shadowColor = `rgba(31,35,43,${0.3 - 0.12 * high0})`; path(circle.map(a => below(polar(a, edge(a))))); c.fill();
    c.shadowColor = `rgba(31,35,43,${0.2 - 0.1 * high0})`; c.beginPath(); for (const f of shapes) f.line.forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](...below(p))); c.lineWidth = 2 * fat * s; c.stroke(); c.beginPath(); for (const p of palms) p.arm.forEach((q, k) => c[k ? 'lineTo' : 'moveTo'](...below(q))); c.lineWidth = 0.6 * s; c.stroke(); c.restore();

    { const y = g.H - 34, G = c.createLinearGradient(0, y, 0, g.H - 4); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, '#000'); c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = G; c.fillRect(0, y, W, 34); c.restore(); }   // it ends softly where the picture does

    /* all of it is drawn in layers from below, each a little lighter and narrower: so it is round, and what grows out of a hand is one with it */
    const round = t => Math.sqrt(Math.max(0, 1 - ((t - 0.35) / 0.72) ** 2)), light = t => t ** 0.85, stroke = (pts, w, look) => { c.strokeStyle = look; c.lineWidth = Math.max(0, w) * s; path(pts, true); c.stroke(); };
    const finger = (f, t) => { const z = mid + (t - 0.45) * Math.min(0.3, f.w * 2), flesh = tone(FLESH, light(t)), own = blend(blend(blend(flesh, tone(PALE, light(t)), f.slips), tone(CARRIES, light(t)), f.bears), tone(HOT, light(t)), f.hot), G = c.createLinearGradient(...on(f.tip, z), ...on(f.knee, z)); G.addColorStop(0, css(own)); G.addColorStop(1, css(flesh)); stroke(f.line.map(p => on(p, z)), 2 * f.w * round(t), G); };
    const palm = (p, t) => { const z = mid + (t - 0.45) * 0.34, look = css(tone(FLESH, light(t))), in0 = 0.16 * (1 - round(t)); stroke(p.arm.map(q => on(q, z)), 0.62 - 2 * in0, look); for (const l of p.palm) stroke(l.map(q => on(q, z)), 0.5 - 2 * in0, look); };
    c.save(); c.lineCap = c.lineJoin = 'round';
    for (let j = 0; j <= THICK; j++) shapes.filter(f => f.back).forEach(f => finger(f, j / THICK));
    /* the thing, in layers from below, each a little lighter: a pebble */
    for (let j = 0; j <= 24; j++) { const t = j / 24, k = Math.sqrt(1 - ((t - 0.375) / 0.72) ** 2 * 0.98); c.fillStyle = css(tone(THINGS[i.kind], t ** 0.7)); path(circle.map(a => at(a, edge(a) * k, t * thick))); c.fill(); }
    { const [x, y] = at(2.1, 0.3, thick), S = c.createRadialGradient(x, y, 0, x, y, s * 0.75); S.addColorStop(0, `rgba(255,255,255,${i.kind ? 0.42 : 0.22})`); S.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); path(circle.map(a => at(a, edge(a) * 0.86, thick * 0.8))); c.clip(); c.fillStyle = S; c.fillRect(x - s, y - s, 2 * s, 2 * s); c.restore(); }
    if (i.kind === 1) {   // a fruit has a stalk, and a leaf on it
      const [x, y] = at(1.2, 0.12, thick); c.save(); c.fillStyle = 'rgba(40,20,35,0.28)'; c.beginPath(); c.ellipse(x, y, 0.17 * s, 0.09 * s, 0, 0, 7); c.fill(); c.strokeStyle = '#5b4632'; c.lineWidth = 0.055 * s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - 0.25 * s, x + 0.12 * s, y - 0.4 * s); c.stroke();
      c.fillStyle = '#6f8f5a'; c.beginPath(); c.moveTo(x + 0.03 * s, y - 0.22 * s); c.quadraticCurveTo(x + 0.25 * s, y - 0.5 * s, x + 0.62 * s, y - 0.28 * s); c.quadraticCurveTo(x + 0.32 * s, y - 0.08 * s, x + 0.03 * s, y - 0.22 * s); c.fill(); c.restore();
    }
    for (let j = 0; j <= THICK; j++) { palms.forEach(p => palm(p, j / THICK)); shapes.filter(f => !f.back).forEach(f => finger(f, j / THICK)); }
    c.restore();
    /* the arms come out of the page */
    for (const d of wide ? [-1, 1] : []) { const a = cx + d * 3.1 * s, b = cx + d * 5 * s, G = c.createLinearGradient(a, 0, b, 0); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, '#000'); c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = G; c.fillRect(d > 0 ? a : 0, 0, d > 0 ? W - a : a, g.H); c.restore(); }

    /* the edge as the hands have it: felt, up to where the blue dot is; and for the rest a circle, once a hand is at it */
    const { one, other } = h.s, felt = h.s.at * TURN, along = (a, b, f) => Array.from({ length: 65 }, (_, k) => { const x = mix(a, b, k / 64); return at(x, f(x)); }), guess = h.ease('guess', o.felt >= 1 ? 0 : 1, 0.12);
    if (guess > 0.02) g.line(along(FROM + one * TURN, FROM + (1 - other) * TURN, () => o.round), P.accent, 1.8, [5, 7], 0.75 * guess);
    const much = h.ease('much', over(o) ? 1 : 0), high = wide ? 0 : 27;   // high: on a narrow page a name lies under the line that tells of the dashes
    if (wide || much < 0.5) { const x = wide ? B.x + B.w : cx + 93, y = wide ? B.y + B.h - 32 : 2; g.line([[x - 186, y + 8], [x - 158, y + 8]], P.accent, 1.8, [5, 7], 0.75); lab(x, y, say('labels.expect'), 'r', false, P.accent); }   // its name, under it, or over all of it on a narrow page, where the thumb hangs down to the foot, and where it makes room for what can be pressed
    /* a name at what can be pulled, up or down from it, to its right or its left; gone once it was pulled */
    const name = ([x0, y0], right, down, text, a, tone = P.accent) => { const x = x0 + 20 * right, y = down < 0 ? Math.max(high, y0 - Math.max(62, 0.72 * s)) : Math.min(y0 + 31, B.y + B.h - (wide ? 0 : 24)); if (down < 0 || y - 3 > y0 + 13) g.line([[x0 + 5 * right, y0 + 13 * down], [x, down < 0 ? y + 18 : y - 3]], tone, 1.4, null, a); c.save(); c.globalAlpha = a; c.font = '600 13.5px Inter, system-ui, sans-serif'; c.fillStyle = tone; c.textBaseline = 'top'; c.textAlign = right > 0 ? 'left' : 'right'; const long = c.measureText(text).width; c.fillText(text, right > 0 ? Math.min(x, W - 8 - long) : Math.max(x, 8 + long), y); c.restore(); };
    const tip = at(FROM + felt, edge(FROM + felt)), named = h.ease('named', h.s.felt || o.held ? 0 : 1);
    if (named > 0.01) {
      for (const d of [-1, 1]) for (let k = 0, N = 16, FAR = 0.62; k < N; k++) { const a = FROM + d * FAR * k / N, b = FROM + d * FAR * (k + 1) / N; c.save(); c.globalAlpha = named * (1 - k / N); c.strokeStyle = P.accent; c.lineWidth = 4; path([at(a, edge(a)), at(b, edge(b))], true); c.stroke(); c.restore(); }
      name(at(FROM, edge(FROM)), 1, -1, say('labels.edge'), named);
    }
    const band = h.ease('band', h.s.band ? 1 : 0, 0.5); if (h.s.band && band > 0.01) for (const [tone, w, a] of [['#f5f2eb', 9, 0.9], [P.ink, 5, 0.6]]) g.line(along(FROM - h.s.band[1] * TURN, FROM + h.s.band[0] * TURN, edge), tone, w, null, a * band);
    if (o.felt > 0.003) g.line(along(FROM - other * TURN, FROM + one * TURN, edge), P.accent, 4);
    /* where two dots lie close together, the nearer one is taken */
    const dots = [], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), dot = (name, t) => { dots.push(t.at); h.hold(name, { ...t, near: p => far(p, t.at) < 24 && dots.every(q => far(p, q) >= far(p, t.at)) }); };
    dot('knows', { at: tip, by: [s / 6, s / 6], to: (p, z) => { let d = (angle(p) - FROM - z.at * TURN) / TURN; d -= Math.round(d); feels(z, clamp(d, -0.2, 0.2)); if (z.one + z.other > 0.01) z.felt = true; } });
    /* hard fingers have lifted it, and soft ones may not feel as much: where the line began one press forgets all of it */
    if (much > 0.01) {
      const [x0, y0] = at(FROM, edge(FROM)), text = say('labels.anew'); c.save(); c.globalAlpha = much; c.font = '600 13.5px Inter, system-ui, sans-serif'; const w = c.measureText(text).width + 24, x = x0 - w / 2, y = Math.max(4, y0 - Math.max(74, 0.8 * s)), on = over(o) && h.hold('anew', { on: [x - 4, y - 6, w + 8, 42], at: [x0, y + 15], press: forgets });
      g.line([[x0, y + 30], [x0, y0 - 13]], P.accent, 1.4, null, much); c.beginPath(); c.roundRect(x, y, w, 30, 15); const now = on || !o.stiff; c.fillStyle = now ? P.accent : '#fffefa'; c.fill(); c.strokeStyle = P.accent; c.lineWidth = 1.5; c.stroke(); c.fillStyle = now ? '#fff' : P.accent; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x0, y + 15.5); c.restore();
    }
    /* then the band has its name there, on the side to which more of it lies */
    const told = band * (1 - much); if (h.s.band && told > 0.01) { const way = h.s.band[0] >= h.s.band[1] ? 1 : -1, a = FROM + 0.45 * way; name(at(a, edge(a)), -way, -1, say('labels.had'), told, P.ink); }
    g.dot(...tip, 10, '#f5f2eb'); g.ring(...tip, 7, P.accent, 3.4);   // it feels, and bends nothing: another mark than the thumb's
    /* the hands, pulled in, either of them by its palm or its arm; and the thumb in front, bent */
    const first = shapes[0], knee = on(first.knee);
    const OUT = wide ? 0.62 : 0.4, away = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
    SIDES.forEach((hand, side) => {
      const { put } = shapes[side * 5], grip = on(put(R + OUT, 0.06)), out = Math.cos(hand.from), aside = (grip[0] - cx) / s - out * R, arm = palms[side].arm.map(q => on(q)), palm = palms[side].palm.map(l => l.map(q => on(q)));
      h.hold(side ? 'left' : 'hand', { at: grip, by: [s / 25, 0], near: p => dots.every(q => far(p, q) >= 24) && (arm.some((q, k) => k && away(p, arm[k - 1], q) < 0.34 * s) || palm.some(l => away(p, ...l) < 0.27 * s)), to: ([x], z) => { z.squeeze = clamp(BEGINS[1] + (HOME - ((x - cx) / s - aside) / out) / GOES, ...SQUEEZE); if (z.squeeze > BEGINS[1] + 0.08) z.pulled = true; } });
      if (!side) { const bar = [on(put(R + OUT, -0.16)), on(put(R + OUT, 0.28))]; g.line(bar, '#f5f2eb', 14); g.line(bar, P.accent, 8); }   // lies across the hand, and is of one kind with the dots
    });
    if (o.hardly >= 0 && !h.held) h.s.thumb = true;
    const there = h.ease('thumb', h.turn || h.s.thumb ? 1 : 0, 0.35);
    if (there > 0.5) dot('finger', { at: knee, by: [0, s / 24], to: (p, z) => { const [x, y] = from(p), [dx, dy] = polar(first.away, 1); z.soft = softAt(clamp(((x - first.knee0[0]) * dx + (y - first.knee0[1]) * dy) / BENT, 0, 1)); if (z.soft > 2 * BEGINS[0]) z.bent = true; } });
    g.dot(...knee, 10, '#f5f2eb', there); g.dot(...knee, 7, P.accent, there);
    const soften = there * h.ease('soften', h.s.bent ? 0 : 1); if (soften > 0.01) name(knee, -1, 1, say('labels.soften'), soften);
    /* the fingers are soft, and do not carry it yet: then the other thing that can be pulled has its name */
    const close = h.ease('close', h.s.bent && !h.s.pulled && !over(o) && !o.held ? 1 : 0); if (close > 0.01) { const { put } = shapes[0]; name(on(put(R + OUT, 0.06)), -1, 1, say('labels.pull'), close); }
    if (!o.passes) saying(say(missing(o) ?? (tooSoft(i) ? 'labels.toosoft' : 'lost'), o.may === null ? {} : { n: pct(o.may, 0) }));
    h.way(B.x, wide ? B.y + B.h - 34 : B.y + B.h - 4, say('labels.words'), 'mind/larger.looks');
  })
};
