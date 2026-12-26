/* A crowd of vases, made for nothing, and one of them, the blue one, is the one the visitor would choose. At first there is
   one thing to pull, the edge, and with it the blue one loses its blue among them. Only then comes what may help, where it
   was always going to stand, and nothing gives way to it: first a lens over the crowd, which is where the visitor looks: it goes
   with the hand, and what lies under it stands in it large enough to be told apart. To look takes time: the longer one is in the
   lens the darker it grows, and only what has been there for a moment was seen; whoever rushes over the crowd has seen nothing.
   Once that has been tried, the wish; and once that has, the people. The wish
   stands on the same ground, at the end: one line, and a soft band round it, how much another may differ, held by a bar; the
   line itself can be bent, quietly. What does not fit fades where it stands; and where the blue one is shut out, it stands in
   the wish in its own shape, with a red line to it from where the wish is. Under the crowd the people who look, the first of them
   the visitor. Whoever has found it keeps it, however many more are made. The second time somebody else wishes too. */
import engine, { ASKED, LEAST, MIDDLE, NAMES, NECK, SIZES, outline, vaseAt, yoursFor } from '../engines/looking.js';
import { hands } from '../kit/hands.js';
import { big, pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, scatter = k => { const s = Math.sin(k * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const OTHERS = [{ foot: 0.29, belly: 0.29, high: 0.36, neck: 0.2 }, { foot: 0.31, belly: 0.33, high: 0.54, neck: 0.1 }], NARROW = 0.05, WIDE = 0.17, LOOSE = 0.19, SLIM = 0.8, ROWS = 7, ROW = 31, HIDES = 600;   // NARROW, LOOSE: how strict a wish can be; WIDE: how loose it is at the start, where nearly everything fits and no number of people is enough; SLIM: how wide a vase is drawn, so that it stands well; ROW: with more people than that they see less, for they talk more; HIDES: from how many on the blue one loses its blue, and the words say so; ROWS: the crowd in depths, the farthest palest
const PALE = ['#d9d6ce', '#d2cfc7', '#cbc8c0', '#c4c1b9', '#bdbab2', '#b6b3ab', '#afaca5'], hex = h => (h[0] === '#' ? [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)) : h.match(/\d+/g).map(Number)), blend = (a, b, t) => `rgb(${hex(a).map((x, k) => Math.round(mix(x, hex(b)[k], t)))})`, otherOf = turn => (turn % 2 ? OTHERS[(turn >> 1) % 2] : null);
const madeAt = u => LEAST * (ASKED / LEAST) ** u, edgeOf = n => Math.log(n / LEAST) / Math.log(ASKED / LEAST);   // the edge ends where enough are made: more of them would only be more work
const H = hands('humans', { made: 40, people: 1, halo: WIDE, ...MIDDLE, come: 0, lies: -1 }, (u, v, s) => { s.made = madeAt(u); s.people = 1 + 14 * v; s.halo = mix(WIDE, 0.1, v); if (v) s.come = 3; });   // come: what has come forward, 1 the lens, 2 the wish, 3 the people; lies: where it was found
const looked = new Set(), gaze = new Map(), CALM = 250, FAST = [240, 700], LENS = 56, LARGE = 46; let eye = null, carry = null, press = null, seenAt = 0, beat = 0, count = 0, stood = null, pace = [0, 0], rushed = false, yours = yoursFor();   // gaze: how long each has been in the lens without a break, in seconds, and CALM: to have seen it takes as long as the lens needs for half its own width at so many pixels a second, whatever its size: so a calm sweep sees, and at twice that pace nothing is seen; FAST: from what pace on, in pixels a second, what goes by is a blur, and where it is nothing else; pace: how fast the lens goes, and which way; LENS, LARGE: how wide the lens is, and how tall one stands in it
/* looked: what the visitor has seen; eye: where the lens lies, across in pixels and down in shares of the crowd, which draws up on
   a narrow page; carry: how the hand holds it */
const trace = (c, half, x, y, s) => { half.forEach(([w, t], k) => c[k ? 'lineTo' : 'moveTo'](x + w * SLIM * s, y - t * s)); for (let k = half.length - 1; k >= 0; k--) c.lineTo(x - half[k][0] * SLIM * s, y - half[k][1] * s); c.closePath(); };
const halves = new Map(), halfOf = n => { if (!halves.has(n)) halves.set(n, outline(vaseAt(n)).filter((_, k) => k % 3 === 0)); return halves.get(n); };
/* where each stands: evenly spread however many there are, so that more of them come in between and none has to move */
const spot = k => [(0.5 + k * 0.7548776662466927) % 1, (0.5 + k * 0.5698402909980532) % 1];
/* where the blue one lies among many: somewhere else for another number of them, and on another visit; never at the brim, nor
   where the ring first is, so that whoever finds it by hand has looked for it */
const RING = [0.68, 0.4];
export const hidesAt = (n, turn) => { for (let k = n + Math.floor(scatter(n + 0.37 * turn) * 997); ; k++) { const [a, d] = spot(k); if (Math.hypot(a - RING[0], d - RING[1]) > 0.4 && Math.min(a, 1 - a, d, 1 - d) > 0.08) return k; } };
let crowd = null, drawn = '', inked = new Set();   // the crowd is drawn once, and again when something in it changes; and which of the looked at are dark in it
/* what is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
const dragging = text => queueMicrotask(() => { const e = document.querySelector('.ask-drag'); if (e && e.textContent !== text) e.textContent = text; });
/* how many are made stands in the middle; the number of the wish comes with it, on one side, and that of the people with them, on the other, in their places */
const readsLater = (a, b) => queueMicrotask(() => { if (typeof document !== 'undefined') document.querySelectorAll('.ask-reads p').forEach((e, k) => { if (k !== 1) Object.assign(e.style, { opacity: k ? b : a, minWidth: 'min(140px, 26vw)' }); }); });

export default {
  engine, two: true, better: null,
  get start() { const was = H.begin(); if (was) return was; looked.clear(); gaze.clear(); eye = stood = null; pace = [0, 0]; rushed = false; yours = yoursFor(otherOf(H.s.turn)); return [edgeOf(40), 0]; },
  input: (u, v) => {
    const s = H.state(u, v), other = otherOf(s.turn), i = { made: Math.round(s.made), people: Math.round(s.people), halo: s.halo, two: other ? 1 : 0, yours, met: looked.has(yours) ? 1 : 0, own: 0 };
    for (const k of NAMES) { i[k] = s[k]; if (other) i[`${k}2`] = other[k]; }
    if (looked.size) { const { fits } = engine.run({ ...i, foot2: 0, belly2: 0, high2: 0, neck2: 0, ...i }); for (const k of looked) i.own += fits[k] ?? 0; }
    return i;
  },
  read: (o, say, i) => ({ reads: [[whole(o.values.left), 'left', o.there && !o.inside], [big(i.made), 'made', i.made < ASKED], [pct(o.values.found, 0), 'found', o.inside && !o.known]], score: null, said: say(o.met ? 'labels.met' : 'labels.all', { n: whole(o.values.unseen - [...looked].filter(k => k < i.made && !o.fits[k]).length) }) }),
  draw: H.draw((g, o, say, i, h) => {
    /* what may help comes when it is needed, and is there only once it can be seen; it is said before anything is laid out, or a
       finger that lets go, after which no hand moves, would never see it come */
    const S = h.s, n = i.made, hidden = n >= HIDES; if (hidden && !S.come) S.come = 1; if (S.come === 1 && eye && !h.held) S.come = 2; if (S.come === 2 && !h.held && (Math.abs(S.halo / WIDE - 1) > 0.02 || NAMES.some(k => S[k] !== MIDDLE[k]))) S.come = 3;
    const { P, B, lab, c } = g, wide = B.w > 560, x0 = B.x, y0 = B.y + 4, rest = h.ease('rest', S.come > 1 ? 1 : 0, 0.45), sh = wide ? B.h - 54 : mix(B.h * 0.82, B.h * 0.5 - 30, rest * rest * (3 - 2 * rest)), tall = wide ? Math.min(sh * 0.9, 250) : B.h * 0.36, sx = wide ? B.x + B.w - tall * 0.4 - 156 : B.x + B.w * 0.38, sy = wide ? y0 + sh : B.y + B.h + 12, sw = wide ? sx - tall * 0.4 - 60 - B.x : B.w - 8;
    /* on a narrow page the crowd has all the room until the wish comes, and then draws up for it.
       The floor, as wide as it is pulled; one that fits grows a little into the room of those that fade */
    const SW = [sw * 0.2, sw], xOf = m => x0 + mix(...SW, edgeOf(m)), X = xOf(n), W = X - x0, room = Math.sqrt(W * sh / n), left = Math.max(1, o.values.left), size0 = Math.min(room * 1.4, sh * 0.34), sizeFor = m => clamp(Math.sqrt(W * sh / m), size0, Math.max(size0, 34));
    const look = S.come > 0 && hidden && !o.known, ring = h.ease('ring', look ? 1 : 0, 0.3), crew = h.ease('crew', S.come > 2 ? 1 : 0, 0.45);
    readsLater(rest, crew);
    /* before there is a wish to see, every one of them is as good as another; what does not fit it fades as it comes */
    const fade = Math.round(rest * 8) / 8, size = mix(sizeFor(n), sizeFor(left), fade), fit = k => o.fits[k] || S.come < 2;
    const hides = hidesAt(n, h.turn), place = (k, as = k !== yours ? k : S.lies >= 0 ? S.lies : hidden ? hides : k) => { const [a, d] = spot(as), z = (o.fits[k] ? size : mix(size, size0, fade)) * mix(0.8, 1.15, d); return [x0 + z * 0.42 + a * (W - z * 0.84 - 8), y0 + z + d * (sh - z), z, d]; }, share = o.others / left, theirs = k => o.fits[k] && scatter(k) < share;
    const key = [n, fade, S.come > 1, i.people, i.halo, i.two, ...NAMES.map(k => i[k]), g.W, g.H, Math.round(sh)].join(), D = Math.min(2, devicePixelRatio || 1);
    if (key !== drawn || !crowd) {
      drawn = key; inked = new Set(looked); crowd ??= document.createElement('canvas'); crowd.width = Math.ceil((sw + 40) * D); crowd.height = Math.ceil((sh + 60) * D);
      const q = crowd.getContext('2d'), rows = Array.from({ length: ROWS }, () => [[], [], [], []]); q.scale(D, D); q.translate(20 - x0, 50 - y0);
      q.fillStyle = '#edeae2'; q.fillRect(x0, y0, W, sh);
      /* the more there are, the nearer each comes to the ground it stands on: a great many are a calm field, in which only what was seen stands out */
      const calm = clamp(Math.log(n / 150) / Math.log(15), 0, 1), toneOf = r => blend(PALE[r], '#edeae2', 0.2 * calm), faint = r => blend(blend(PALE[r], '#edeae2', 0.2 * calm), calm > 0.5 ? '#e9e6de' : '#e5e2da', fade);
      for (let k = 0; k < n; k++) { if (k === yours && !hidden) continue; const at = place(k); rows[Math.min(ROWS - 1, Math.floor(at[3] * ROWS))][looked.has(k) && fit(k) ? 3 : !o.fits[k] ? 0 : theirs(k) ? 2 : 1].push([k, ...at]); }
      for (const some of [k => !k, k => k]) rows.forEach((row, r) => row.forEach((all, kind) => {   // what is ruled out lies under all the others
        if (!some(kind)) return;
        q.fillStyle = kind === 3 ? P.ink : kind === 2 ? '#85878d' : kind ? toneOf(r) : faint(r); q.strokeStyle = '#f1eee7'; q.lineWidth = 1;
        if (size0 > 14) all.sort((a, b) => a[2] - b[2]).forEach(([k, x, y, s]) => { q.beginPath(); trace(q, halfOf(k), x, y, s); q.fill(); q.stroke(); });
        else { q.beginPath(); for (const [k, x, y, s] of all) trace(q, halfOf(k), x, y, s); q.fill(); }
      }));
    }
    if (looked.size > inked.size) { const q = crowd.getContext('2d'); q.fillStyle = P.ink; q.beginPath(); for (const k of looked) if (!inked.has(k)) { inked.add(k); if (k !== yours && k < n && fit(k)) { const [x, y, s] = place(k); trace(q, halfOf(k), x, y, s); } } q.fill(); }
    c.drawImage(crowd, x0 - 20, y0 - 50, crowd.width / D, crowd.height / D);
    /* the one: blue among a few; among many it lies somewhere, as pale as all the others, until somebody has looked at it. Then
       it comes forward, large */
    const seen = o.known, gone = h.ease('gone', hidden && !seen ? 1 : 0, 0.25), [yx, yy, ys] = gone < 0.99 && !seen ? place(yours, S.lies >= 0 ? S.lies : yours) : place(yours), lit = h.ease('lit', seen && o.inside ? 1 : 0, 0.22), come = () => {
      const s = mix(ys * 1.15, Math.max(ys * 1.15, sh * (o.met ? 0.5 : 0.3)), lit), x = clamp(yx, x0 + s * 0.42 * lit, X - s * 0.42 * lit), y = Math.max(yy, y0 + s * 1.1);
      c.save(); c.beginPath(); trace(c, outline(vaseAt(yours)), x, y, s); if (lit > 0.02) { c.strokeStyle = '#f5f2eb'; c.lineWidth = 6 * lit; c.stroke(); }
      c.globalAlpha = (o.inside ? 1 : 0.25) * (seen ? 1 : 1 - gone); c.fillStyle = P.accent; c.fill(); c.restore();
    };
    if (seen && hidden && S.lies < 0) S.lies = hides;   // once it is known where it lies, it stays there
    if (!seen && gone < 0.99 && o.there) come();   // it keeps its blue as long as it is said to be there, and then loses it
    /* looking: a lens that goes with the hand over all that lies there. On a narrow page it lies above the finger, not under it */
    const large = Math.max(1, LARGE / size), R = wide ? LENS : 46, reach = R / large, sees = reach / CALM, keep = ([x, y]) => [clamp(x, x0 + reach * 0.7, Math.max(x0 + reach, X - reach * 0.7)), clamp(y, y0 + reach * 0.7, y0 + sh - reach * 0.4)], [ex, ey] = keep(eye ? [x0 + eye[0], y0 + eye[1] * sh] : [x0 + W * RING[0], y0 + sh * RING[1]]), gy = Math.max(ey, R + 2);   // gy: at the brim the glass stays on the picture, and still shows what lies at its place
    if (h.held !== 'look') carry = null;
    const now = performance.now(), passed = Math.min(0.06, (now - seenAt) / 1000), under = []; seenAt = now;
    if (look) for (let k = 0; k < n; k++) { if (k === yours && seen) continue; const [x, y, z] = place(k), a = x - ex, b = y - z * 0.45 - ey; if (Math.hypot(a, b) < reach + z * 0.5) under.push([k, a, b + z * 0.45, z, Math.hypot(a, b) < reach * 0.95 && fit(k)]); }
    if (look && eye) {
      let more = false, fresh = false;
      { const t = 1 - Math.exp(-passed / 0.05); pace = [ex, ey].map((x, j) => mix(pace[j], stood && passed ? (x - stood[j]) / passed : 0, t)); stood = [ex, ey]; if (h.held !== 'look') pace = [0, 0]; }
      const rush = Math.hypot(...pace); rushed = h.held === 'look' && rush > FAST[rushed ? 0 : 1] * (rushed ? 1 : 0.6); if (rush > 20) more = true;
      { const here = new Set(under.filter(u => u[4]).map(u => u[0])); for (const k of gaze.keys()) if (!here.has(k)) gaze.delete(k); }
      for (const [k, , , , whole] of under) if (whole && !looked.has(k)) { const t = gaze.has(k) ? gaze.get(k) + passed : 0; gaze.set(k, t); if (t >= sees) { looked.add(k); fresh = true; } else more = true; }
      if (fresh) { clearTimeout(count); count = setTimeout(() => dispatchEvent(new Event('resize')), 120); }   // the page counts again, once, when the hand is still: while it moves it does so by itself
      if (more && h.ease('beat', beat, 0.1) === beat) h.ease('beat', beat = 1 - beat, 0.1);   // it is drawn again as long as there is something to see in it, also when the hand is still
    }
    if (ring > 0.01) {
      c.save(); c.globalAlpha = ring; c.fillStyle = '#f7f5ef'; c.shadowColor = '#1f232b30'; c.shadowBlur = 12; c.shadowOffsetY = 3; c.beginPath(); c.arc(ex, gy, R, 0, 7); c.fill(); c.shadowColor = 'transparent'; c.clip();
      const dark = k => (looked.has(k) ? 1 : Math.min(1, (gaze.get(k) ?? 0) / sees)), rush = Math.hypot(...pace), blur = clamp((rush - FAST[0]) / (FAST[1] - FAST[0]), 0, 1), smear = pace.map(v => v / (rush || 1) * blur * 34), times = blur > 0.02 ? [-1, -0.6, -0.2, 0.2, 0.6, 1] : [0];   // what goes by too fast is drawn out along the way it goes, and pale
      c.strokeStyle = '#f7f5ef'; c.lineWidth = 1.4; c.globalAlpha = ring * mix(1, 0.26, blur);
      for (const [k, a, b, z] of under.sort((p, q) => fit(p[0]) - fit(q[0]) || p[2] - q[2])) { c.fillStyle = !fit(k) ? '#ebe8e0' : k === yours ? blend('#a9b8dc', P.accent, dark(k) * (1 - 0.7 * blur)) : blend('#c9c6be', '#4b4f57', dark(k) * (1 - 0.7 * blur)); for (const t of times) { c.beginPath(); trace(c, outline(vaseAt(k)), ex + a * large + t * smear[0], gy + b * large + t * smear[1], z * large); c.fill(); if (blur <= 0.02) c.stroke(); } }
      c.restore(); g.ring(ex, gy, R, P.accent, h.over === 'look' ? 4 : 3, ring); g.dot(ex, gy + R, 10, '#f5f2eb', ring); g.dot(ex, gy + R, 7, P.accent, ring);   // the blue dot says that it is pulled, as everywhere
    }
    if (seen) come();   // found: it comes forward, over all the others
    /* its edge, and how far it has to be pulled */
    if (n < ASKED) { const goal = xOf(ASKED); g.line([[goal, y0], [goal, y0 + sh]], P.accent, 1.2, [3, 6], 0.7); lab(goal, y0 - 20, whole(ASKED), 'c', false, P.accent); }
    const atEdge = ([x, y]) => Math.abs(x - X) <= 8 && y >= y0 && y <= y0 + sh || Math.abs(x - X) <= 24 && Math.abs(y - y0 - sh / 2) <= 23;
    h.hold('edge', { at: [X, y0 + sh / 2], near: atEdge, on: [X - 24, y0 + sh / 2 - 23, 48, 46], by: [sw / 60, 0], to: ([x], s) => { s.made = Math.abs(x - xOf(ASKED)) < 16 ? ASKED : madeAt(clamp((x - x0 - SW[0]) / (SW[1] - SW[0]), 0, 1)); } });
    const onDot = p => Math.hypot(p[0] - ex, p[1] - gy - R) < 24, inLens = p => Math.hypot(p[0] - ex, p[1] - gy) < R || onDot(p);
    if (look) h.hold('look', { at: [ex, ey], on: [ex - R, gy - R, 2 * R, 2 * R], near: p => { press = p; return !atEdge(p) && (inLens(p) || p[0] >= x0 && p[0] <= X && p[1] >= y0 && p[1] <= y0 + sh + (wide ? 0 : 24)); }, jumps: true, by: [reach, reach],
      /* taken by the lens itself it stays where it is under the hand; anywhere else it comes there, and on a narrow page to right above the finger, if that did not take its dot */
      to: p => { if (press && Math.hypot(press[0] - p[0], press[1] - p[1]) < 0.5) carry = !wide && !onDot(p) ? [0, -R - 14] : inLens(p) ? [ex - p[0], ey - p[1]] : [0, 0]; press = null; const [x, y] = keep([p[0] + (carry?.[0] ?? 0), p[1] + (carry?.[1] ?? 0)]); eye = [x - x0, (y - y0) / sh]; } });
    g.handle([[X, y0], [X, y0 + sh]]);
    /* the people, each a head and shoulders */
    const pw = (sw - 14) / ROW, ph = Math.min(17, pw * 1.08), py = y0 + sh + 40, px = k => x0 + (k + 0.5) * pw + 2, one = (x, tone, a) => { c.save(); c.globalAlpha = a; c.fillStyle = tone; c.beginPath(); c.arc(x, py - ph * 1.25, ph * 0.3, 0, 7); c.roundRect(x - ph * 0.42, py - ph * 0.88, ph * 0.84, ph * 0.88, [ph * 0.4, ph * 0.4, 0, 0]); c.fill(); c.restore(); };
    for (let k = 0; k < i.people; k++) one(px(k), k ? P.ink : P.accent, (k ? 0.72 : 1) * crew);
    const end = [px(i.people - 1) + pw * 0.5 + 12, py - ph * 0.7];
    if (S.come > 2) h.hold('people', { at: end, by: [pw, 0], to: ([x], s) => { s.people = clamp((x - 12 - x0 - 2) / pw, 1, ROW); } });
    g.dot(...end, 10, '#f5f2eb', crew); g.dot(...end, 7, P.accent, crew);
    c.save(); if (!wide) { c.beginPath(); c.rect(0, y0 + sh + 5, g.W, g.H); c.clip(); }   // under the crowd, on a narrow page
    /* the wish: a line, and the band another may lie in, which goes along with the hand more slowly the wider it is held */
    const s = tall, wd = s * SLIM, wish = Object.fromEntries(NAMES.map(k => [k, i[k]])), rim = (v, tone, thick, dash, a = 1) => { const pts = outline(v).map(([w, t]) => [w * wd, sy - t * s]); for (const d of [-1, 1]) g.line(pts.map(([w, y]) => [sx + d * w, y]), tone, thick, dash, a); };
    const bandAt = more => { c.beginPath(); trace(c, outline(wish, more), sx, sy, s); trace(c, outline(wish, -more), sx, sy, s); };
    c.save(); c.fillStyle = P.accent; c.globalAlpha = (h.over === 'halo' ? 0.26 : 0.18) * (o.inside || !o.there ? 1 : 0.5); bandAt(i.halo); c.fill('evenodd'); c.restore();
    if (i.two) rim(Object.fromEntries(NAMES.map(k => [k, i[`${k}2`]])), P.ink, 1.6, [2, 5], 0.8);
    /* where the blue one is shut out: it stands there in its own shape, plainly, for that is what the wish has to be bent to; and from every measure of the wish that it does not fit a red line goes to its own */
    const own = vaseAt(yours), shut = h.ease('shut', o.inside || !o.there ? 0 : 1, 0.15), point = (v, k) => (k === 'foot' ? [v.foot, 0.03] : k === 'neck' ? [v.neck, NECK] : [v.belly, v.high]), put = ([w, t]) => [sx - w * wd, sy - t * s];
    if (shut > 0.02) { c.save(); c.globalAlpha = 0.5 * shut; c.fillStyle = P.accent; c.beginPath(); trace(c, outline(own), sx, sy, s); c.fill(); c.restore(); }
    rim(wish, P.accent, 2.6);
    /* one wish at a time: the visitor's own, and only when that is not in the way the other's */
    const mine = NAMES.every(k => Math.abs(own[k] - wish[k]) <= i.halo * (k === 'high' ? 1.5 : 1));
    if (shut > 0.02) for (const v of [i.two && mine ? Object.fromEntries(NAMES.map(k => [k, i[`${k}2`]])) : wish]) for (const k of NAMES) if (Math.abs(own[k] - v[k]) > i.halo * (k === 'high' ? 1.5 : 1)) { const [a, b] = [v, own].map(e => put(point(e, k))); g.line([a, b], P.hot, 3, null, shut); g.dot(...b, 5, P.hot, shut); }
    const wideTo = k => ([x], z) => { z[k] = clamp((sx - x) / wd, ...SIZES[k]); }, bends = ['foot', 'neck', 'belly'].includes(h.over), knob = (name, to) => { const p = put(point(wish, name)); if (S.come > 1) h.hold(name, { at: p, by: [s / 40, s / 40], on: [p[0] - 26, p[1] - 20, 46, 40], to }); if (bends) g.knob(...p); else g.dot(...p, 4, P.accent); };
    knob('foot', wideTo('foot')); knob('neck', wideTo('neck')); knob('belly', ([x, y], z) => { wideTo('belly')([x], z); z.high = clamp((sy - y) / s, ...SIZES.high); });
    /* the band is held by a bar on a thin arm: at every step of it the same share of the vases falls away, about three in a
       hundred for a pixel, so that the hand goes calmly */
    const hy = sy - wish.high * s, bar0 = sx + SIZES.belly[1] * wd + 18, far = Math.min(150, g.W - 14 - bar0), hx = bar0 + far * Math.log(i.halo / NARROW) / Math.log(LOOSE / NARROW);
    if (S.come > 1) h.hold('halo', { at: [hx, hy], on: [hx - 24, hy - 28, 48, 56], by: [4, 0], to: ([x], z) => { z.halo = NARROW * (LOOSE / NARROW) ** clamp((x - bar0) / far, 0, 1); } });
    g.line([[sx + (wish.belly + i.halo) * wd, hy], [hx, hy]], P.accent, 1.4, null, 0.6); g.box(hx - 5, hy - 16, 10, 32, P.accent);
    const ly = sy - s - (wide ? 24 : 20), lx = B.x + B.w; lab(sx, ly, say('labels.wish'), 'c', true, P.accent); if (i.two) { g.line([[lx - 142, ly + 8], [lx - 118, ly + 8]], P.ink, 1.6, [2, 5], 0.8); lab(lx, ly, say('labels.theirs'), 'r'); }
    c.restore();
    /* until they are needed they are not there: nothing else lies under the crowd */
    if (rest < 1) { c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1 - rest; c.fillRect(0, y0 + sh + 3, g.W, g.H); if (wide) c.fillRect(x0 + sw + 26, 0, g.W, y0 + sh + 4); c.restore();
      if (wide) { rim(wish, P.quiet, 1.6, null, 0.8 * (1 - rest)); c.save(); c.globalAlpha = 1 - rest; lab(sx, sy - s - 24, say('labels.wish'), 'c'); c.restore(); } }   // only what is wished for stands there from the start, where there is room, grey: it cannot be taken yet
    if (wide) g.line([[x0, sy + 1], [B.x + B.w, sy + 1]], P.ink, 1.5, null, 0.14);
    /* the link makes way for the lens while that is over it */
    c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; const linked = x0 + c.measureText(say('labels.shelf')).width + 6; c.restore();
    if (!(ring > 0.5 && ex - R < linked && gy - R < B.y - 4)) h.way(x0, B.y - (wide ? 26 : 24), say('labels.shelf'), 'chip/idea.best');
    /* what can be done, once it is there; and which of two wishes is in the way */
    dragging(say(S.come > 2 ? 'labels.help' : S.come > 1 ? 'labels.say' : look ? 'labels.look' : 'drag'));
    if (!o.passes) saying(say(!o.there ? 'labels.unmade' : !o.inside ? (mine ? 'labels.other' : 'labels.shut') : o.known ? 'labels.few' : hidden ? (rushed ? 'labels.fast' : 'lost') : 'labels.among', { n: whole(n) }));
  })
};
