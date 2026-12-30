/* A crowd of vases, made for nothing, and one of them, the blue one, is the one the visitor would choose. It begins with
   the crowd, an edge that is pulled to make more, the wish, and one number. With the edge the blue one loses its blue among the
   others, and only then, once the hand has let go, comes all that may help, at once and where it was always going to stand, and
   nothing moves for it: what holds the wish, the people who look, the first of them the visitor, and a lens. What can be pulled
   has its name on it, and one press does one step of it. The lens lies over the crowd, which is where the visitor looks: it goes
   with the hand, and what lies under it stands in it large enough to be told apart. To look takes time: the longer one is in the
   lens the darker it grows, and only what has been there for a moment was seen; whoever rushes over the crowd has seen nothing.
   The wish is one line, and a soft band round it, how much another may differ, held by a grip; the
   line itself can be bent, quietly. What does not fit fades where it stands; and where the blue one is shut out, it stands in
   the wish in its own shape, and a red arrow at every place that has to be bent says which way.
   Whoever has found it keeps it, however many more are made. The second time somebody else wishes too. */
import engine, { ASKED, LEAST, MIDDLE, NAMES, NECK, SIZES, outline, vaseAt, yoursFor } from '../engines/looking.js';
import { hands } from '../kit/hands.js';
import { big, pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, scatter = k => { const s = Math.sin(k * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const OTHERS = [{ foot: 0.29, belly: 0.29, high: 0.36, neck: 0.2 }, { foot: 0.31, belly: 0.33, high: 0.54, neck: 0.1 }], NARROW = 0.05, WIDE = 0.17, LOOSE = 0.19, SLIM = 0.8, ROWS = 7, ROW = 31, HIDES = 600;   // NARROW, LOOSE: how strict a wish can be; WIDE: how loose it is at the start, where nearly everything fits and no number of people is enough; SLIM: how wide a vase is drawn, so that it stands well; ROW: with more people than that they see less, for they talk more; HIDES: from how many on the blue one loses its blue, and the words say so; ROWS: the crowd in depths, the farthest palest
const PALE = ['#d9d6ce', '#d2cfc7', '#cbc8c0', '#c4c1b9', '#bdbab2', '#b6b3ab', '#afaca5'], hex = h => (h[0] === '#' ? [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)) : h.match(/\d+/g).map(Number)), blend = (a, b, t) => `rgb(${hex(a).map((x, k) => Math.round(mix(x, hex(b)[k], t)))})`, otherOf = turn => (turn % 2 ? OTHERS[(turn >> 1) % 2] : null);
const madeAt = u => LEAST * (ASKED / LEAST) ** u, edgeOf = n => Math.log(n / LEAST) / Math.log(ASKED / LEAST);   // the edge ends where enough are made: more of them would only be more work
const H = hands('humans', { made: 40, people: 1, halo: WIDE, ...MIDDLE, come: 0, lies: -1 }, (u, v, s) => { s.made = madeAt(u); s.people = 1 + 14 * v; s.halo = mix(WIDE, 0.1, v); if (v) s.come = 1; });   // come: what may help is there; lies: where it was found
export const STEP = (LOOSE / NARROW) ** 0.1, BEGIN = WIDE;   // how much stricter one press makes a wish, and from where on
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
/* a press that did not pull does one step: tug is what is held, where it was taken, how far it went, and what was there before */
let tug = null; const tugged = (S, name, x, at) => { if (tug?.name !== name) tug = { name, x: at, far: 0, was: S[name] }; tug.far = Math.max(tug.far, Math.abs(x - tug.x)); };
/* the other numbers come with what they are about, in their places */
const readsLater = a => queueMicrotask(() => { if (typeof document !== 'undefined') document.querySelectorAll('.ask-reads p').forEach((e, k) => { e.style.opacity = k ? a : 1; }); });
/* what is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
const dragging = text => queueMicrotask(() => { const e = document.querySelector('.ask-drag'); if (e && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { const was = H.begin(); if (was) return was; looked.clear(); gaze.clear(); eye = stood = tug = null; pace = [0, 0]; rushed = false; yours = yoursFor(otherOf(H.s.turn)); return [edgeOf(40), 0]; },
  input: (u, v) => {
    const s = H.state(u, v), other = otherOf(s.turn), i = { made: Math.round(s.made), people: Math.round(s.people), halo: s.halo, two: other ? 1 : 0, yours, met: looked.has(yours) ? 1 : 0, own: 0 };
    for (const k of NAMES) { i[k] = s[k]; if (other) i[`${k}2`] = other[k]; }
    if (looked.size) { const { fits } = engine.run({ ...i, foot2: 0, belly2: 0, high2: 0, neck2: 0, ...i }); for (const k of looked) i.own += fits[k] ?? 0; }
    return i;
  },
  read: (o, say, i) => ({ reads: [[big(i.made), 'made', i.made < ASKED], [whole(o.values.left), 'left', o.there && !o.inside], [pct(o.values.found, 0), 'found', o.inside && !o.known]], score: null, said: say(o.met ? 'labels.met' : 'labels.all', { n: whole(o.values.unseen - [...looked].filter(k => k < i.made && !o.fits[k]).length) }) }),
  draw: H.draw((g, o, say, i, h) => {
    /* what may help comes when it is needed, and never while a hand is pulling */
    const S = h.s, n = i.made, hidden = n >= HIDES; if (hidden && !h.held) S.come = 1;
    if (tug && h.held !== tug.name) { if (tug.far < 3) { S[tug.name] = tug.name === 'people' ? Math.min(ROW, Math.round(tug.was) + 1) : Math.max(NARROW, tug.was / STEP); queueMicrotask(() => dispatchEvent(new Event('resize'))); } tug = null; }
    const rest = h.ease('rest', S.come, 0.35); readsLater(rest);
    /* from the top: the crowd, the people who look, the wish */
    const { P, B, lab, c } = g, small = g.W < 420, bw = Math.min(B.w, 620), x0 = B.x + (B.w - bw) / 2, y0 = B.y + 4, sw = bw - 8, tall = clamp(g.H * 0.27, 56, 170), sy = g.H - (g.H > 400 ? 30 : 9), above = sy - tall - (small ? 21 : 27), pill = 26, cy = above - pill / 2 - (small ? 9 : 14), sh = cy - pill / 2 - (small ? 10 : 16) - y0;
    c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; const long = text => c.measureText(text).width; const texts = { more: say('labels.more'), look: say('labels.eye'), strict: `‹ ${say('labels.strict')}`, crew: `${i.people > 1 ? say('labels.crew', { n: whole(i.people) }) : say('labels.bring')} ›`, you: say('labels.you'), shelf: say('labels.shelf'), bend: say('labels.bend'), many: `${say('labels.crew', { n: whole(ROW) })} ›` }, wide = Object.fromEntries(Object.entries(texts).map(([k, v]) => [k, long(v)])); c.restore();
    /* a name that comes; and what is pulled, with its name on it and the way one press goes */
    const name = (x, y, text, align, a) => { c.save(); c.globalAlpha = a; c.font = '600 13.5px Inter, system-ui, sans-serif'; c.fillStyle = P.accent; c.textBaseline = 'top'; c.textAlign = align; c.fillText(text, x, y); c.restore(); };
    const grip = (x, y, w, text, over, a = 1) => { c.save(); c.globalAlpha = a; c.fillStyle = '#f5f2eb'; c.beginPath(); c.roundRect(x - 2, y - pill / 2 - 2, w + 4, pill + 4, pill / 2 + 2); c.fill(); c.fillStyle = P.accent; c.beginPath(); c.roundRect(x, y - pill / 2, w, pill, pill / 2); c.fill(); if (over) { c.strokeStyle = P.accent; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x - 3.5, y - pill / 2 - 3.5, w + 7, pill + 7, pill / 2 + 3); c.stroke(); } c.fillStyle = '#fff'; c.font = '600 13.5px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x + w / 2, y + 1); c.restore(); };
    /* the floor, as wide as it is pulled; one that fits grows a little into the room of those that fade */
    const SW = [sw * 0.2, sw], xOf = m => x0 + mix(...SW, edgeOf(m)), X = xOf(n), W = X - x0, room = Math.sqrt(W * sh / n), left = Math.max(1, o.values.left), size0 = Math.min(room * 1.4, sh * 0.34), sizeFor = m => clamp(Math.sqrt(W * sh / m), size0, Math.max(size0, 34));
    const look = S.come && hidden && !o.known, ring = h.ease('ring', look ? 1 : 0, 0.3);
    const size = sizeFor(left), fit = k => o.fits[k];
    const hides = hidesAt(n, h.turn), place = (k, as = k !== yours ? k : S.lies >= 0 ? S.lies : hidden ? hides : k) => { const [a, d] = spot(as), z = (o.fits[k] ? size : size0) * mix(0.8, 1.15, d); return [x0 + z * 0.42 + a * (W - z * 0.84 - 8), y0 + z + d * (sh - z), z, d]; }, share = o.others / left, theirs = k => o.fits[k] && scatter(k) < share;
    const key = [n, i.people, i.halo, i.two, ...NAMES.map(k => i[k]), g.W, g.H, Math.round(sh)].join(), D = Math.min(2, devicePixelRatio || 1);
    if (key !== drawn || !crowd) {
      drawn = key; inked = new Set(looked); crowd ??= document.createElement('canvas'); crowd.width = Math.ceil((sw + 40) * D); crowd.height = Math.ceil((sh + 60) * D);
      const q = crowd.getContext('2d'), rows = Array.from({ length: ROWS }, () => [[], [], [], []]); q.scale(D, D); q.translate(20 - x0, 50 - y0);
      q.fillStyle = '#edeae2'; q.fillRect(x0, y0, W, sh);
      /* the more there are, the nearer each comes to the ground it stands on: a great many are a calm field, in which only what was seen stands out */
      const calm = clamp(Math.log(n / 150) / Math.log(15), 0, 1), toneOf = r => blend(PALE[r], '#edeae2', 0.2 * calm), faint = calm > 0.5 ? '#e6e3da' : '#e2dfd6';
      for (let k = 0; k < n; k++) { if (k === yours && !hidden) continue; const at = place(k); rows[Math.min(ROWS - 1, Math.floor(at[3] * ROWS))][looked.has(k) && fit(k) ? 3 : !o.fits[k] ? 0 : theirs(k) ? 2 : 1].push([k, ...at]); }
      for (const some of [k => !k, k => k]) rows.forEach((row, r) => row.forEach((all, kind) => {   // what is ruled out lies under all the others
        if (!some(kind)) return;
        q.fillStyle = kind === 3 ? P.ink : kind === 2 ? '#85878d' : kind ? toneOf(r) : faint; q.strokeStyle = '#f1eee7'; q.lineWidth = 1;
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
    /* looking: a lens that goes with the hand over all that lies there. On a phone it lies above the finger, not under it */
    const large = Math.max(1, LARGE / size), R = Math.min(small ? 46 : LENS, (cy - pill - 8) / 2), reach = R / large, sees = reach / CALM, keep = ([x, y]) => [clamp(x, x0 + reach * 0.7, Math.max(x0 + reach, X - 8 - reach * 0.6)), clamp(y, y0 + reach * 0.7, y0 + sh - reach * 0.4)], [ex, ey] = keep(eye ? [x0 + eye[0], y0 + eye[1] * sh] : [x0 + W * RING[0], y0 + sh * RING[1]]), gx = clamp(ex, R + 4, g.W - R - 5), gy = clamp(ey, R + 2, cy - pill - 6 - R);   // gx, gy: at the brim the glass stays on the crowd, and still shows what lies at its place
    if (h.held !== 'look') carry = null;
    const wl = wide.look + 24, now = performance.now(), passed = Math.min(0.06, (now - seenAt) / 1000), under = []; seenAt = now;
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
    g.handle([[X, y0], [X, y0 + sh]]); if (X + 16 + wide.more < g.W - 6 && !h.held) lab(X + 14, y0 + sh / 2 - 7, texts.more, 'l', true, P.accent);
    if (ring > 0.01) {
      c.save(); c.globalAlpha = ring; c.fillStyle = '#f7f5ef'; c.shadowColor = '#1f232b30'; c.shadowBlur = 12; c.shadowOffsetY = 3; c.beginPath(); c.arc(gx, gy, R, 0, 7); c.fill(); c.shadowColor = 'transparent'; c.clip();
      const dark = k => (looked.has(k) ? 1 : Math.min(1, (gaze.get(k) ?? 0) / sees)), rush = Math.hypot(...pace), blur = clamp((rush - FAST[0]) / (FAST[1] - FAST[0]), 0, 1), smear = pace.map(v => v / (rush || 1) * blur * 34), times = blur > 0.02 ? [-1, -0.6, -0.2, 0.2, 0.6, 1] : [0];   // what goes by too fast is drawn out along the way it goes, and pale
      c.strokeStyle = '#f7f5ef'; c.lineWidth = 1.4; c.globalAlpha = ring * mix(1, 0.26, blur);
      for (const [k, a, b, z] of under.sort((p, q) => fit(p[0]) - fit(q[0]) || p[2] - q[2])) { c.fillStyle = !fit(k) ? '#ebe8e0' : k === yours ? blend('#a9b8dc', P.accent, dark(k) * (1 - 0.7 * blur)) : blend('#c9c6be', '#4b4f57', dark(k) * (1 - 0.7 * blur)); for (const t of times) { c.beginPath(); trace(c, outline(vaseAt(k)), gx + a * large + t * smear[0], gy + b * large + t * smear[1], z * large); c.fill(); if (blur <= 0.02) c.stroke(); } }
      c.restore(); g.ring(gx, gy, R, P.accent, h.over === 'look' ? 4 : 3, ring); grip(gx - wl / 2, gy + R, wl, texts.look, false, ring);
    }
    if (seen) come();   // found: it comes forward, over all the others
    /* its edge, and how far it has to be pulled */
    if (n < ASKED) { const goal = xOf(ASKED); g.line([[goal, y0], [goal, y0 + sh]], P.accent, 1.2, [3, 6], 0.7); lab(Math.min(goal, g.W - 24), y0 - 20, whole(ASKED), 'c', false, P.accent); }
    const atEdge = ([x, y]) => Math.abs(x - X) <= 8 && y >= y0 && y <= y0 + sh || Math.abs(x - X) <= 24 && Math.abs(y - y0 - sh / 2) <= 23;
    h.hold('edge', { at: [X, y0 + sh / 2], near: atEdge, on: [X - 24, y0 + sh / 2 - 23, 48, 46], by: [sw / 60, 0], to: ([x], s) => { s.made = Math.abs(x - xOf(ASKED)) < 16 ? ASKED : madeAt(clamp((x - x0 - SW[0]) / (SW[1] - SW[0]), 0, 1)); } });
    const onDot = p => Math.abs(p[0] - gx) < wl / 2 + 6 && Math.abs(p[1] - gy - R) < 20, inLens = p => Math.hypot(p[0] - gx, p[1] - gy) < R + 4 || onDot(p);
    /* where the two meet the lens is meant: it lies over the edge */
    if (look) h.hold('look', { at: [ex, ey], on: [ex - R, gy - R, 2 * R, 2 * R], near: p => { press = p; return inLens(p) || !atEdge(p) && (p[0] >= x0 && p[0] <= X && p[1] >= y0 && p[1] <= y0 + sh + (small ? 10 : 0)); }, jumps: true, by: [reach, reach],
      /* taken by the lens itself it stays where it is under the hand; anywhere else it comes there, and on a phone to right above the finger, if that did not take its dot */
      to: p => { if (press && Math.hypot(press[0] - p[0], press[1] - p[1]) < 0.5) carry = small && !onDot(p) ? [0, -R - 14] : inLens(p) ? [ex - p[0], ey - p[1]] : [0, 0]; press = null; const [x, y] = keep([p[0] + (carry?.[0] ?? 0), p[1] + (carry?.[1] ?? 0)]); eye = [x - x0, (y - y0) / sh]; } });
    /* the people, each a head and shoulders; the first of them is the visitor, and the grip after the last brings more, or says how many they are */
    const px0 = x0 + wide.you + 8, room2 = x0 + bw - px0 - wide.many - 34, pw = room2 / ROW, ph = clamp(pw * 1.7, 13, 20), px = k => px0 + 8 + k * pw, one = (x, tone) => { c.save(); c.globalAlpha = rest; c.fillStyle = tone; c.strokeStyle = '#f5f2eb'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, cy - ph * 0.3, ph * 0.26, 0, 7); c.roundRect(x - ph * 0.34, cy + ph * 0.02, ph * 0.68, ph * 0.54, [ph * 0.34, ph * 0.34, 0, 0]); c.stroke(); c.fill(); c.restore(); };
    name(x0, cy - 7, texts.you, 'left', rest); if (rest) for (let k = i.people - 1; k >= 0; k--) one(px(k), k ? '#65686f' : P.accent);
    const end = px(i.people - 1) + 14, cw = wide.crew + 24;
    if (S.come) h.hold('people', { at: [end, cy], by: [pw, 0], on: [end - 6, cy - 22, cw + 12, 44], to: ([x], s) => { tugged(s, 'people', x, end); s.people = clamp((x - 14 - px(0)) / pw + 1, 1, ROW); } });
    grip(end, cy, cw, texts.crew, h.over === 'people', rest);
    /* the wish: a line, and the band another may lie in, which goes along with the hand more slowly the wider it is held */
    const s = tall, wd = s * SLIM, sx = x0 + wide.bend + 8 + (SIZES.belly[1] + WIDE) * wd, wish = Object.fromEntries(NAMES.map(k => [k, i[k]])), rim = (v, tone, thick, dash, a = 1) => { const pts = outline(v).map(([w, t]) => [w * wd, sy - t * s]); for (const d of [-1, 1]) g.line(pts.map(([w, y]) => [sx + d * w, y]), tone, thick, dash, a); };
    const bandAt = more => { c.beginPath(); trace(c, outline(wish, more), sx, sy, s); trace(c, outline(wish, -more), sx, sy, s); };
    c.save(); c.fillStyle = P.accent; c.globalAlpha = (h.over === 'halo' ? 0.26 : 0.18) * (o.inside || !o.there ? 1 : 0.5) * rest; bandAt(i.halo); c.fill('evenodd'); c.restore();
    if (i.two) rim(Object.fromEntries(NAMES.map(k => [k, i[`${k}2`]])), P.ink, 1.6, [2, 5], 0.8);
    /* where the blue one is shut out: it stands there in its own shape, plainly, for that is what the wish has to be bent to; and from every measure of the wish that it does not fit a red line goes to its own */
    const own = vaseAt(yours), shut = h.ease('shut', o.inside || !o.there ? 0 : 1, 0.15), point = (v, k) => (k === 'foot' ? [v.foot, 0.03] : k === 'neck' ? [v.neck, NECK] : [v.belly, v.high]), put = ([w, t]) => [sx - w * wd, sy - t * s];
    if (shut > 0.02) { c.save(); c.globalAlpha = 0.5 * shut; c.fillStyle = P.accent; c.beginPath(); trace(c, outline(own), sx, sy, s); c.fill(); c.restore(); }
    rim(wish, P.accent, 2.6);
    /* one wish at a time: the visitor's own, and only when that is not in the way the other's */
    const mine = NAMES.every(k => Math.abs(own[k] - wish[k]) <= i.halo * (k === 'high' ? 1.5 : 1));
    const wideTo = k => ([x], z) => { z[k] = clamp((sx - x) / wd, ...SIZES[k]); }, bends = ['foot', 'neck', 'belly'].includes(h.over), knob = (part, to) => { const p = put(point(wish, part)); if (S.come) h.hold(part, { at: p, by: [s / 40, s / 40], on: [p[0] - 26, p[1] - 20, 46, 40], to }); if (bends) g.knob(...p); else { g.dot(...p, 7, '#f5f2eb', rest); g.dot(...p, 5, P.accent, rest); } };
    knob('foot', wideTo('foot')); knob('neck', wideTo('neck')); knob('belly', ([x, y], z) => { wideTo('belly')([x], z); z.high = clamp((sy - y) / s, ...SIZES.high); });
    name(sx - (SIZES.belly[1] + WIDE) * wd - 7, sy - wish.high * s - 7, texts.bend, 'right', rest);
    /* which way to bend: an arrow at each place where the blue one is too far off, long enough to be seen beside what the hand holds. The other's wish cannot be bent: a line there only says where it is in the way */
    if (shut > 0.02) for (const k of NAMES) {
      const v = i.two && mine ? Object.fromEntries(NAMES.map(k => [k, i[`${k}2`]])) : wish; if (Math.abs(own[k] - v[k]) <= i.halo * (k === 'high' ? 1.5 : 1)) continue;
      const [a, b] = [v, own].map(e => put(point(e, k))), long = Math.hypot(b[0] - a[0], b[1] - a[1]), [dx, dy] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], from = bends ? 12 : 9, tip = Math.max(from + 15, long);
      if (v !== wish) { g.line([a, b], P.hot, 3, null, shut); g.dot(...b, 5, P.hot, shut); continue; }
      const on = (d, off = 0) => [a[0] + dx * d - dy * off, a[1] + dy * d + dx * off]; g.line([on(from), on(tip - 5)], P.hot, 3, null, shut); c.save(); c.globalAlpha = shut; c.fillStyle = P.hot; c.beginPath(); c.moveTo(...on(tip)); c.lineTo(...on(tip - 9, 6)); c.lineTo(...on(tip - 9, -6)); c.fill(); c.restore();
    }
    /* the band is held by a grip on a thin arm: at every step of it the same share of the vases falls away, about three in a
       hundred for a pixel, so that the hand goes calmly */
    const hy = sy - wish.high * s, hw = wide.strict + 24, bar0 = sx + (SIZES.belly[1] + 0.03) * wd + 10, far = Math.min(150, x0 + bw - hw - bar0), hx = bar0 + far * Math.log(i.halo / NARROW) / Math.log(LOOSE / NARROW);
    if (S.come) h.hold('halo', { at: [hx, hy], on: [hx - 6, hy - 24, hw + 12, 48], by: [4, 0], to: ([x], z) => { tugged(z, 'halo', x, hx); z.halo = NARROW * (LOOSE / NARROW) ** clamp((x - bar0) / far, 0, 1); } });
    g.line([[bar0, hy], [bar0 + far + hw / 2, hy]], P.quiet, 3, null, 0.3 * rest); g.line([[sx + (wish.belly + i.halo) * wd, hy], [hx, hy]], P.accent, 1.6, null, 0.7 * rest); grip(hx, hy, hw, texts.strict, h.over === 'halo', rest);
    lab(x0, above, say(i.two ? 'labels.wish' : 'labels.like'), 'l', true, P.accent); if (i.two) { const lx = x0 + bw, lt = say('labels.theirs'); c.save(); c.font = '450 13.5px Inter, system-ui, sans-serif'; const w2 = long(lt); c.restore(); g.line([[lx - w2 - 32, above + 8], [lx - w2 - 8, above + 8]], P.ink, 1.6, [2, 5], 0.8); lab(lx, above, lt, 'r'); }
    /* the link makes way for the lens while that is over it */
    if (!(ring > 0.5 && gx - R < x0 + wide.shelf + 6 && gy - R < B.y - 4)) h.way(x0, B.y - 24, texts.shelf, 'chip/idea.best');
    /* what can be done now; and which of two wishes is in the way */
    dragging(say(o.passes ? 'labels.done' : o.there && !o.inside ? (mine ? 'labels.loosen' : 'labels.mend') : look ? 'labels.help' : 'drag'));
    if (!o.passes) saying(say(!o.there ? 'labels.unmade' : !o.inside ? (mine ? 'labels.other' : 'labels.shut') : o.known ? 'labels.few' : hidden ? (rushed ? 'labels.fast' : 'lost') : 'labels.among', { n: whole(n) }));
  })
};
