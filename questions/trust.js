/* Everything there is to try, as one square, and inside it, true to size, what a day of trying covers: the hand rubs with it,
   and a fault shows only where it was. More machines cover more. Under it the adder itself, a row of bits: its end is pulled
   to widen it, and a click cuts it; then every piece has a square of its own, small enough to be tried whole, and the
   joins between them are in none. Each time another fault is hidden, or none. */
import engine, { ASKED, CUTS, LEAST, MACHINES, MOST, faultOf } from '../engines/exhaust.js';
import { hands } from '../kit/hands.js';
import { howLong, whole, big } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), FINE = 144, AWAY = 34;   // AWAY: how far the corner's dot keeps from a patch that is too small to see, so that a hand finds either
/* what was rubbed, a fine field over the square; it is as long there as the square is the same one */
const rubbed = new Uint8Array(FINE * FINE);
let of = '', none = true, pull = null, grab = null, pressed = null;   // pull, grab: how it lay when the hand took it

const H = hands('trust', { bits: 26, machines: 1, cuts: [], x: 0.14, y: 0.14, known: false, found: 0 }, (u, v, s) => { s.bits = Math.round(LEAST + (MOST - LEAST) * u); s.machines = 1; s.cuts = Array.from({ length: Math.round(CUTS * v) }, (_, k, n = Math.round(CUTS * v) + 1) => Math.round(s.bits * (k + 1) / n)); });
/* which half is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
const gave = (o, i, say) => { const by = i.machines < 1.5 ? say('labels.gaveOne') : say('labels.gave', { n: big(i.machines) }); return o.values.joins ? say(H.s.known && faultOf(H.s.turn).kind === 'carry' ? 'labels.hides' : 'labels.cut', { by, n: whole(o.values.joins) }) : say('labels.uncut', { by }); };
/* each visit begins elsewhere: at a small patch, on the trace of a fault, or with all of it tried */
const BEGINS = [{ bits: 26, x: 0.14, y: 0.14 }, { bits: 25, x: 0.2, y: 0.52 }, { bits: 22, x: 0, y: 0 }], YEAR = 3.15576e7;
export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; const { bits, x, y } = BEGINS[H.s.turn % 3]; Object.assign(H.s, { x, y }); return [(bits - LEAST) / (MOST - LEAST), 0]; },
  input: (u, v) => { const s = H.state(u, v), [first = 0, second = 0, third = 0] = s.cuts; return { bits: s.bits, machines: s.machines, first, second, third }; },
  read: (o, say, i) => ({ reads: [o.values.seconds > 2 * YEAR ? [big(o.values.seconds / YEAR), 'years', true] : [howLong(o.values.seconds), 'all', o.values.day < 1], [big(i.machines), i.machines < 1.5 ? 'machine' : 'machines'], [whole(o.values.joins), o.values.joins === 1 ? 'join' : 'joins']], score: null, said: gave(o, i, say) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, n = o.pieces.length, fault = faultOf(h.turn), key = `${h.turn}|${i.bits}|${h.s.cuts}`;
    if (key !== of) { rubbed.fill(0); of = key; none = true; }
    if (h.held !== 'machines') pull = null; if (h.held !== 'patch') grab = null;
    /* the adder */
    const cell = Math.min(11, (B.w - 20) / MOST), long = cell * MOST, rx = B.x + (B.w - long) / 2, ry = B.y + B.h - 44, tall = 16, end = rx + i.bits * cell;
    for (let k = 0; k < MOST; k++) { const x = rx + k * cell; if (k < i.bits) g.box(x + 0.6, ry, cell - 1.2, tall, P.ink, 0.62); else g.box(x + cell / 2 - 1, ry + tall / 2 - 1, 2, 2, P.faint); }
    /* the squares, one for each piece, over it */
    const high = ry - 22 - B.y, gap = 30, S = h.ease('S', Math.min(high, (B.w - (n - 1) * gap) / n), 0.12), all = n * S + (n - 1) * gap, sy = B.y + Math.min(24, (high - S) / 2);
    const part = o.pieces.findIndex(p => p.share < 1 && p.share > 0), where = o.pieces.findIndex(p => p.share < 1), main = part >= 0 ? part : where >= 0 ? where : o.pieces.reduce((a, p, k) => (p.cases > o.pieces[a].cases ? k : a), 0);
    let wrongAt = null, patch = null;
    o.pieces.forEach((p, k) => {
      const x = h.ease(`x${k}`, B.x + (B.w - all) / 2 + k * (S + gap), 0.12), a = rx + p.from * cell, b = a + p.wide * cell, full = p.share >= 1;
      c.save(); c.globalAlpha = 0.05; c.fillStyle = P.ink; c.beginPath(); c.moveTo(x, sy + S + 1); c.lineTo(x + S, sy + S + 1); c.lineTo(b, ry - 3); c.lineTo(a, ry - 3); c.fill(); c.restore();   // which piece it belongs to
      g.box(x, sy, S, S, P.ink, 0.07);
      if (full) g.box(x, sy, S, S, P.accent, 0.3);
      if (k === main) {
        const side = clamp(Math.sqrt(p.share), 0, 1) * S, px = x + clamp(h.s.x, 0, 1 - side / S) * S, py = sy + S - side - clamp(h.s.y, 0, 1 - side / S) * S;
        patch = { x, side, px, py, p, full };
        if (!full) {
          /* where the hand has been: each rub tries there for another day */
          if (h.held === 'patch' && side >= 2) { const u = [(px - x) / S, (px + side - x) / S, (py - sy) / S, (py + side - sy) / S].map(t => t * FINE); for (let q = Math.floor(u[2]); q < Math.ceil(u[3]); q++) for (let r = Math.floor(u[0]); r < Math.ceil(u[1]); r++) if (q >= 0 && r >= 0 && q < FINE && r < FINE) { rubbed[q * FINE + r] = 1; none = false; } }
          const f = S / FINE;
          if (!none) for (let q = 0; q < FINE; q++) for (let r = 0, from = -1; r <= FINE; r++) { const on = r < FINE && rubbed[q * FINE + r]; if (on && from < 0) from = r; if (!on && from >= 0) { g.box(x + from * f, sy + q * f, (r - from) * f, f, P.accent, 0.13); from = -1; } }
        }
      }
      if (k === main && !full) { g.box(patch.px, patch.py, Math.max(3, patch.side), Math.max(3, patch.side), P.accent, 0.42); if (patch.side < 14) g.ring(patch.px + patch.side / 2, patch.py + patch.side / 2, 14, P.accent, 1.6, 0.8, [3, 4]); }
      /* the fault: only where it was tried. One that shows by the first bits lies in the first piece; one that needs the
         carry to run all the way is in no piece at all */
      const seen = (u, v) => { if (full) return true; if (k !== main) return false; const X = x + u * S, Y = sy + v * S; return (X >= patch.px && X <= patch.px + patch.side && Y >= patch.py && Y <= patch.py + patch.side) || !!rubbed[clamp(Math.floor(v * FINE), 0, FINE - 1) * FINE + clamp(Math.floor(u * FINE), 0, FINE - 1)]; };
      if (k === 0 && fault.kind === 'block' && p.wide >= 5) { const [u, v] = fault.at, w = fault.wide, m = 6; for (let a_ = 0; a_ < m; a_++) for (let b_ = 0; b_ < m; b_++) { const U = u + (a_ + 0.5) * w / m, V = v + (b_ + 0.5) * w / m; if (seen(U, V)) { g.box(x + (u + a_ * w / m) * S, sy + (v + b_ * w / m) * S, w * S / m + 0.3, w * S / m + 0.3, P.hot); wrongAt = [x + (u + w / 2) * S, sy + v * S, x]; } } }
      if (n === 1 && fault.kind === 'carry') for (let q = 0; q < 200; q++) { const u = (q + 0.5) / 200; if (seen(u, u)) { g.line([[x + u * S - S / 400, sy + u * S - S / 400], [x + u * S + S / 400, sy + u * S + S / 400]], P.hot, 2.4); if (!wrongAt) wrongAt = [x + u * S, sy + u * S, x]; } }
    });
    /* the joins, which are in none of the squares; a fault that was found and needs the whole adder has gone into them */
    if (wrongAt) h.s.known = true;
    const gone = n > 1 && h.s.known && fault.kind === 'carry', joint = gone ? P.hot : P.warm;
    for (const cut of h.s.cuts) if (cut < i.bits) { const x = rx + cut * cell; g.box(x - 3, ry - 6, 6, tall + 12, '#f5f2eb'); g.line([[x - 5, ry + tall / 2], [x + 5, ry + tall / 2]], joint, 3); g.line([[x, ry - 7], [x, ry + tall + 7]], joint, 2.4); }
    /* what the hand holds: the row, to cut it; its end; the patch; and its corner */
    const cutAt = x => clamp(Math.round((x - rx) / cell), 1, i.bits - 1), widest = o.pieces.reduce((a, p) => (p.wide > a.wide ? p : a));
    const row = h.hold('row', { on: [rx, ry - 12, i.bits * cell - 16, tall + 24], at: [rx + (widest.from + Math.floor(widest.wide / 2)) * cell, ry + tall / 2], press: (st, [x]) => { const k = cutAt(x), near = st.cuts.find(q => Math.abs(q - k) * cell < 9); st.cuts = near ? st.cuts.filter(q => q !== near) : [...st.cuts, k].slice(-CUTS); } });
    if (row) g.line([[rx, ry + tall + 4], [end, ry + tall + 4]], P.accent, 2);
    const { x: left, side, px, py } = patch, mid = [px + side / 2, py + side / 2], near = Math.max(side / 2, 14);
    if (!patch.full) h.hold('patch', {
      at: mid, on: [left, sy, S, S], near: p => { pressed = p; return p[0] >= left && p[0] <= left + S && p[1] >= sy && p[1] <= sy + S; }, jumps: true, by: [S / 20, S / 20],
      to: ([x, y], st) => { grab ??= pressed?.[0] === x && pressed[1] === y && Math.abs(x - mid[0]) < near && Math.abs(y - mid[1]) < near ? [mid[0] - x, mid[1] - y] : [0, 0]; const most = 1 - side / S; st.x = clamp((x + grab[0] - side / 2 - left) / S, 0, most); st.y = clamp((sy + S - y - grab[1] - side / 2) / S, 0, most); }
    });
    /* its corner, which lies under the hand all the way: pulled to the corner of the square, the patch is all of it. Near an
       edge the knob keeps inside: c is the patch's corner, k the knob's */
    let out = null;
    if (!patch.full || i.machines > 1) {
      const X = left + S, Y = sy + S, rest = o.pieces.reduce((s, p) => s + (p !== patch.p && p.share >= 1 ? p.cases : 0), 0), inside = d => 8 * clamp((24 - d) / 24, 0, 1), outside = d => 8 * clamp((24 - d) / 16, 0, 1);   // d: how far from the edge
      const off = clamp(AWAY - side, 0, AWAY), c0 = [px + side + off, py - off];
      out = [c0[0] - inside(X - c0[0]), c0[1] + inside(c0[1] - sy)];
      h.hold('machines', { at: out, by: [Math.max(2, S / 60), Math.max(2, S / 60)], to: ([x, y], st) => {
        pull ??= { x: out[0], y: out[1], part: Math.min(1, side / Math.max(1, Math.min(c0[0] - left, Y - c0[1]))) };
        if (Math.abs(x - pull.x) + Math.abs(y - pull.y) < 1 && h.held !== 'machines') return;
        const kx = clamp(x, left, X - 8), ky = clamp(y, sy + 8, Y), cx = kx + outside(X - kx), cy = ky - outside(ky - sy), past = Math.max(0, x - X) + Math.max(0, sy - y);
        const far = clamp(Math.max((x - pull.x) / Math.max(24, X - 8 - pull.x), (pull.y - y) / Math.max(24, pull.y - sy - 8), past / 40), 0, 1), want = Math.min(cx - left, Y - cy) * (pull.part + (1 - pull.part) * far);
        st.machines = clamp(want >= S - 3 ? Math.ceil(o.values.cases / o.perDay) : Math.round(((want / S) ** 2 * patch.p.cases + rest) / o.perDay), 1, MACHINES);
        const is = S * Math.sqrt(clamp((st.machines * o.perDay - rest) / patch.p.cases, 0, 1)), o_ = clamp(AWAY - is, 0, AWAY);
        st.x = clamp((cx - o_ - is - left) / S, 0, 1); st.y = clamp((Y - cy - o_ - is) / S, 0, 1);
      } });
      if (off > 14) g.line([[px + side / 2 + 11, py + side / 2 - 11], out], P.accent, 1.6, null, 0.6);
      g.knob(...out);
    }
    h.hold('bits', { at: [end, ry + tall / 2], by: [cell, 0], to: ([x], st) => { st.bits = h.held === 'bits' && x > rx + long - 20 ? MOST : clamp(Math.round((x - rx) / cell), LEAST, MOST); st.cuts = st.cuts.filter(k => k < st.bits); } });
    g.handle([[end + 1, ry - 7], [end + 1, ry + tall + 7]]);
    /* the names; how many days it took to rub what is rubbed */
    const days = none || patch.full ? 1 : Math.max(1, Math.round(rubbed.reduce((a, b) => a + b, 0) / FINE ** 2 / patch.p.share)); if (!wrongAt) h.s.found = 0; else h.s.found ||= days;
    const short = i.bits < ASKED, slow = o.values.day < 1;
    if (short || slow) saying(say(`labels.${short && slow ? 'both' : slow ? 'long' : 'narrow'}`));
    lab(rx, ry + tall + 16, say('labels.bits', { n: whole(i.bits) }), 'l', true, short ? P.hot : P.ink);
    if (n > 1) h.way(clamp(rx + o.pieces[1].from * cell, rx + 232, rx + long - 58), ry + tall + 16, say(gone ? 'labels.gone' : 'labels.join'), 'blocks/larger.carry', 'c');
    h.way(B.x + B.w / 2, B.y - 26, say('labels.all'), 'blocks/larger.digit', 'c');
    /* a name lies beside its thing, wherever it is free there: never across the knob, nor out of the square; over a square that is too small for it */
    const free = (places, w) => places.find(([x, y]) => x >= left0 + 2 && x + w <= left0 + S - 2 && y >= sy + 2 && y + 16 <= sy + S && !(out && x < out[0] + 13 && x + w > out[0] - 13 && y < out[1] + 13 && y + 16 > out[1] - 13)), left0 = wrongAt ? wrongAt[2] : left;
    const over = (x, w) => clamp(x - w / 2, left0 + 3, left0 + S - w - 3);   // in the middle over it, and still in the square
    const name = (text, tone, places, w = 96) => { const at = S > 110 ? free(places(w), w) : null; if (at) lab(at[0] + w / 2, at[1], text, 'c', true, tone); else if (wrongAt) lab(clamp(left0 + S / 2, B.x + w / 2, B.x + B.w - w / 2), sy - 19, text, 'c', true, tone); };
    if (wrongAt) { const [x, y] = wrongAt, r = S * fault.wide; name(h.s.found > 1 ? say('labels.day', { n: whole(h.s.found) }) : say('labels.wrong'), P.hot, w => [...(fault.kind === 'carry' ? [[over(x, w), y - 24], [over(x, w), y - 40]] : []), [x - r - w - 2, y - 4], [over(x, w), y + r + 7], [x + r + 4, y - 4], [over(x, w), y - 24], [x - w - 6, y - 24], [over(x, w), py + side + 7], [over(x, w), sy + S - 20]], h.s.found > 1 ? 122 : 96); }
    else if (!patch.full && (n === 1 || side < 2)) { const r = Math.max(side / 2, 18); name(side < 2 ? say('labels.small') : days > 1 ? say('labels.days', { n: whole(days) }) : say('labels.tried'), P.accent, w => [[over(mid[0], w), mid[1] - r - 22], [over(mid[0], w), mid[1] + r + 6], [mid[0] - r - w - 8, mid[1] - 8], [mid[0] + r + 8, mid[1] - 8], [over(mid[0], w), mid[1] - 8]]); }
  })
};
