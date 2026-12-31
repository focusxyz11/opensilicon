/* Everything there is to try, as one square, and inside it, true to size, what a day of trying covers: the hand rubs with it,
   and a fault shows only where it was. More machines cover more. Under it the adder itself, a row of bits: its end is pulled
   to widen it, and a click cuts it; then every piece has a square of its own, small enough to be tried whole, and the
   joins between them are in none. There are three cuts, and with a fourth click one of them moves there, so that no click is
   lost; what a click will do is seen before it under the hand. A join is only a tie until all else is tried. All that crosses a join is a 0 or a 1: a press sends both over, and either both arrive, and
   the join is proved, or one is lost, and there is no proof. Each time another fault is hidden, or none. */
import engine, { ASKED, CARRIES, CUTS, LEAST, MACHINES, MOST, arrives, faultOf, hidesIn, proves } from '../engines/exhaust.js';
import { hands } from '../kit/hands.js';
import { howLong, whole, big } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), FINE = 144, AWAY = 34;   // AWAY: how far the corner's dot keeps from a patch that is too small to see, so that a hand finds either
/* what was rubbed, a fine field over the square; it is as long there as the square is the same one */
const rubbed = new Uint8Array(FINE * FINE);
let of = '', none = true, pull = null, grab = null, pressed = null, hover = null;   // pull, grab: how it lay when the hand took it; hover: where on the row it is, before it presses

const H = hands('trust', { bits: 26, machines: 1, cuts: [], x: 0.14, y: 0.14, known: false, found: 0, sent: [], home: null, last: null, moved: null, times: 0, nth: {} }, (u, v, s) => { s.sent = []; s.home = s.last = null; s.bits = Math.round(LEAST + (MOST - LEAST) * u); s.machines = 1; s.cuts = Array.from({ length: Math.round(CUTS * v) }, (_, k, n = Math.round(CUTS * v) + 1) => Math.round(s.bits * (k + 1) / n)); });
/* which half is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
/* the joins: a cut that the adder reaches. sent: where a press has sent both over. home: where the fault is, once it was asked
   for at a join; from then on it is at that place, and when the cut there is gone it lies in a piece, where trying finds it. last:
   the join that was touched last */
const cutsOf = s => s.cuts.filter(k => k < s.bits), sentOf = s => cutsOf(s).filter(k => s.sent.includes(k)), brokenAt = (s, k) => s.home === k, provedOf = s => sentOf(s).filter(k => proves(brokenAt(s, k))), lostOf = s => sentOf(s).find(k => !proves(brokenAt(s, k))) ?? null;
const send = (s, k) => { s.home ??= hidesIn(s.turn, cutsOf(s), s.bits); s.sent = [...s.sent.filter(q => q !== k), k]; s.last = k; s.times++; if (brokenAt(s, k)) s.known = true; };
/* what a press on the row does, at the cut that is nearest to the hand: near one, it goes over that join, or takes a closed one away; elsewhere it cuts, and once there are
   CUTS of them the nearest that is not proved yet moves there, or a proved one, which is open again then. grip: how many bits off still is that cut */
export function clickAt(s, k, grip) {
  const far = q => Math.abs(q - k), least = all => all.reduce((a, q) => (a === null || far(q) < far(a) ? q : a), null), near = least(s.cuts.filter(q => far(q) < grip));
  if (near !== null) return s.sent.includes(near) ? { away: near } : { over: near };
  if (s.cuts.length < CUTS) return { cut: k };
  return { cut: k, from: least(s.cuts.filter(q => !s.sent.includes(q))) ?? least(s.cuts) };
}
export function click(s, { cut, from, away, over }) {
  if (over !== undefined) return;
  const old = away ?? from; s.sent = s.sent.filter(q => q !== old);
  if (away !== undefined) { s.cuts = s.cuts.filter(q => q !== away); s.last = s.sent.at(-1) ?? null; return; }
  s.last = cut; if (from === undefined) s.cuts = [...s.cuts, cut]; else { s.cuts = s.cuts.map(q => (q === from ? cut : q)); s.moved = { to: cut, from, nth: (s.moved?.nth ?? 0) + 1 }; }
}
/* whether the fault shows once every piece is tried whole */
const shows = (s, { kind } = faultOf(s.turn)) => (kind === 'block' ? s.bits >= 5 : kind === 'carry' && s.home !== null && s.home < s.bits && !s.cuts.includes(s.home));
const gave = (o, i, say) => { const by = i.machines < 1.5 ? say('labels.gaveOne') : say('labels.gave', { n: big(i.machines) }); if (lostOf(H.s) !== null) return say('labels.noproof', { by }); if (shows(H.s)) return say(i.proved && !o.values.joins ? 'labels.ending' : 'labels.found', { by }); return o.values.joins ? say(H.s.known && faultOf(H.s.turn).kind === 'carry' ? 'labels.hides' : 'labels.cut', { by, n: whole(o.values.joins) }) : say(i.proved ? 'labels.proved' : 'labels.uncut', { by }); };
/* each visit begins elsewhere: at a small patch, on the trace of a fault, or with all of it tried */
const BEGINS = [{ bits: 26, x: 0.14, y: 0.14 }, { bits: 25, x: 0.2, y: 0.52 }, { bits: 22, x: 0.1, y: 0.12 }], YEAR = 3.15576e7;
export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; const { bits, x, y } = BEGINS[H.s.turn % 3]; Object.assign(H.s, { x, y }); return [(bits - LEAST) / (MOST - LEAST), 0]; },
  input: (u, v) => { const s = H.state(u, v), [first = 0, second = 0, third = 0] = s.cuts; return { bits: s.bits, machines: s.machines, first, second, third, proved: provedOf(s).length }; },
  read: (o, say, i) => ({ reads: [o.values.seconds > 2 * YEAR ? [big(o.values.seconds / YEAR), 'years', true] : [howLong(o.values.seconds), 'all', o.values.day < 1], [big(i.machines), i.machines < 1.5 ? 'machine' : 'machines'], lostOf(H.s) !== null ? ['1', o.values.joins > 1 ? 'failsOf' : 'fails', true, { n: whole(o.values.joins - 1) }] : [whole(o.values.joins), o.values.joins === 1 ? 'join' : 'joins']], score: null, said: gave(o, i, say) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, n = o.pieces.length, fault = faultOf(h.turn), key = `${h.turn}|${i.bits}|${h.s.cuts}`;
    if (key !== of) { rubbed.fill(0); of = key; none = true; }
    if (h.held !== 'machines') pull = null; if (h.held !== 'patch') grab = null;
    /* the adder */
    const cell = Math.min(11, (B.w - 20) / MOST), long = cell * MOST, rx = B.x + (B.w - long) / 2, ry = B.y + B.h - 44, tall = 16, end = rx + i.bits * cell;
    for (let k = 0; k < MOST; k++) { const x = rx + k * cell; if (k < i.bits) g.box(x + 0.6, ry, cell - 1.2, tall, P.ink, 0.62); else g.box(x + cell / 2 - 1, ry + tall / 2 - 1, 2, 2, P.faint); }
    /* the squares, one for each piece, over it */
    const high = ry - 22 - B.y, tried = o.values.day >= 1, gap = h.ease('gap', tried || h.s.sent.length ? clamp(B.w * (n < 3 ? 0.16 : 0.1), 50, 92) : 30, 0.12), S = h.ease('S', Math.min(high, (B.w - (n - 1) * gap) / n), 0.12), all = n * S + (n - 1) * gap, sy = B.y + (high - S) / 2;
    const cuts = cutsOf(h.s).sort((a, b) => a - b), moved = h.s.moved, slid = moved ? h.ease(`moved${moved.nth}`, 1, 0.14) : 1, xOf = k => rx + (moved?.to === k ? moved.from + (k - moved.from) * slid : k) * cell;   // where a cut is seen: one that moves goes there
    const lost = lostOf(h.s), home = h.s.home;
    const part = o.pieces.findIndex(p => p.share < 1 && p.share > 0), where = o.pieces.findIndex(p => p.share < 1), main = part >= 0 ? part : where >= 0 ? where : o.pieces.reduce((a, p, k) => (p.cases > o.pieces[a].cases ? k : a), 0);
    let wrongAt = null, patch = null; const xs = [];
    o.pieces.forEach((p, k) => {
      const x = h.ease(`x${k}`, B.x + (B.w - all) / 2 + k * (S + gap), 0.12), a = xOf(p.from), b = p.from + p.wide === i.bits ? end : xOf(p.from + p.wide), full = p.share >= 1; xs.push(x);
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
      if (k === main && !full) { g.box(patch.px, patch.py, Math.max(3, patch.side), Math.max(3, patch.side), P.accent, 0.42); if (patch.side < 14 && S > 90) g.ring(patch.px + patch.side / 2, patch.py + patch.side / 2, 14, P.accent, 1.6, 0.8, [3, 4]); }
      /* the fault: only where it was tried. One that shows by the first bits lies in the first piece; one that needs the
         carry to run all the way is in no piece at all */
      const seen = (u, v) => { if (full) return true; if (k !== main) return false; const X = x + u * S, Y = sy + v * S; return (X >= patch.px && X <= patch.px + patch.side && Y >= patch.py && Y <= patch.py + patch.side) || !!rubbed[clamp(Math.floor(v * FINE), 0, FINE - 1) * FINE + clamp(Math.floor(u * FINE), 0, FINE - 1)]; };
      if (k === 0 && fault.kind === 'block' && p.wide >= 5) { const [u, v] = fault.at, w = fault.wide, m = 6; for (let a_ = 0; a_ < m; a_++) for (let b_ = 0; b_ < m; b_++) { const U = u + (a_ + 0.5) * w / m, V = v + (b_ + 0.5) * w / m; if (seen(U, V)) { g.box(x + (u + a_ * w / m) * S, sy + (v + b_ * w / m) * S, w * S / m + 0.3, w * S / m + 0.3, P.hot); wrongAt = [x + (u + w / 2) * S, sy + v * S, x]; } } }
      if (fault.kind === 'carry' && (n === 1 || (home !== null && p.from < home && home < p.from + p.wide))) for (let q = 0; q < 200; q++) { const u = (q + 0.5) / 200; if (seen(u, u)) { g.line([[x + u * S - S / 400, sy + u * S - S / 400], [x + u * S + S / 400, sy + u * S + S / 400]], P.hot, 2.4); if (!wrongAt) wrongAt = [x + u * S, sy + u * S, x]; } }
    });
    /* the joins, which are in none of the squares; a fault that was found and needs the whole adder has gone into them */
    if (wrongAt) h.s.known = true;
    if (wrongAt && fault.kind === 'block' && S * fault.wide < 9) g.ring(wrongAt[0], wrongAt[1] + S * fault.wide / 2, 8, P.hot, 1.8);   // too small for an eye to find
    const gone = n > 1 && h.s.known && fault.kind === 'carry' && (home === null || (cuts.includes(home) && lost === null)), half = (gap - 8) / 2, high1 = Math.min(34, Math.max(18, S * 0.3)), top = sy + S - 2 * high1 - 2;
    const cross = (st, cut) => { send(st, cut); st.nth = { ...st.nth, [cut]: st.times }; h.ease(`went${cut}/${st.times}`, 0); }, here = {};
    cuts.forEach((cut, k) => {
      const x = xOf(cut), sent = h.s.sent.includes(cut), open = tried || sent, broken = cut === lost, X = xs[k + 1] - gap + 4, went = sent ? h.ease(`went${cut}/${h.s.nth[cut]}`, 1, 0.22) : 0, near = h.over === `join${cut}`, tone = broken || (gone && !sent) ? P.hot : sent ? P.accent : P.warm; here[cut] = went;
      if (sent && !broken) g.line([[x, ry - 5], [x, ry + tall + 5]], P.accent, 2.4);   // closed
      else { g.box(x - 3, ry - 6, 6, tall + 12, '#f5f2eb'); g.line([[x - 5, ry + tall / 2], [x + 5, ry + tall / 2]], tone, 3); g.line([[x, ry - 7], [x, ry + tall + 7]], tone, 2.4); }
      c.save(); c.globalAlpha = 0.07; c.fillStyle = tone; c.beginPath(); c.moveTo(X, sy + S + 1); c.lineTo(X + 2 * half, sy + S + 1); c.lineTo(x + 3, ry - 8); c.lineTo(x - 3, ry - 8); c.fill(); c.restore();
      if (!open) { const y = sy + S - 14; g.line([[X - 4, y], [X + 2 * half + 4, y]], tone, near ? 5 : 3); }   // still a tie, and no more
      /* what leaves one piece, at the right, and what arrives in the next */
      else CARRIES.forEach((carry, r) => {
        const y = top + r * (high1 + 2), at = clamp((went * 2 - r) * 1.03, 0, 1), to = arrives(carry, broken), wrong = to !== carry, bad = wrong && at > 0.5, on = bad ? '#f5f2eb' : P.ink, m = y + high1 / 2, edge = Math.max(9, half * 0.38), a = X + 2 * half - edge, z = X + edge, far = a + (z - a) * (wrong ? Math.min(at, 0.5) : at);
        g.box(X, y, 2 * half, high1, bad ? P.hot : P.accent, bad ? 0.9 : 0.1 + 0.2 * at + (near && !sent ? 0.08 : 0));
        const head = Math.max(far, z + 9); if (a - 13 > head) { g.line([[a - 8, m], [head, m]], on, 1.6, null, 0.6); if (!bad) g.line([[head + 4, m - 4], [head, m], [head + 4, m + 4]], on, 1.6, null, 0.6); }   // the way it has come
        if (bad) g.line([[far, m - 5], [far, m + 5]], on, 2);
        lab(a, m - 7, String(carry), 'c', true, on);
        if (at >= (wrong ? 1 : 0.9)) lab(z, m - 7, String(to), 'c', true, on);
      });
      if (open && !sent) g.frame(X, top, 2 * half, 2 * high1 + 2, P.accent, near ? 2.4 : 1.4);
      if (went > 0.97 || !sent) h.hold(`join${cut}`, { at: [X + half, top + high1], on: [X - 4, Math.min(top - 8, sy + S - 60), gap, sy + S + 8 - Math.min(top - 8, sy + S - 60)], press: st => cross(st, cut) });   // once more, for whoever wants to see it again
    });
    /* what the hand holds: the row, to cut it; its end; the patch; and its corner */
    const cutAt = x => clamp(Math.round((x - rx) / cell), 1, i.bits - 1), grip = 9 / cell, widest = o.pieces.reduce((a, p) => (p.wide > a.wide ? p : a)), full = cuts.length >= CUTS;
    const row = h.hold('row', { near: ([x, y]) => { const on = x >= rx && x <= end - 16 && y >= ry - 12 && y <= ry + tall + 12; if (on) hover = cutAt(x); return on; }, on: [rx, ry - 12, i.bits * cell - 16, tall + 24], at: [rx + (full ? cuts[1] : widest.from + Math.floor(widest.wide / 2)) * cell, ry + tall / 2], press: (st, [x]) => {
      const does = clickAt(st, cutAt(x), grip); if (does.over !== undefined) return cross(st, does.over);
      click(st, does); if (does.from !== undefined) h.ease(`moved${st.moved.nth}`, 0);
    } });
    /* what a press will do there, before it: a pale cut, and from which it comes */
    if (row && hover !== null && h.held !== 'row') {
      h.ease('hover', performance.now());   // drawn anew for as long as the hand is on the row, for the hand goes on
      const does = clickAt(h.s, clamp(hover, 1, i.bits - 1), grip), at = does.over ?? does.away ?? does.cut, x = rx + at * cell;
      if (does.from !== undefined) g.line([[xOf(does.from), ry - 9], [x, ry - 9]], P.warm, 2, [2, 5]);
      g.line([[x, ry - 9], [x, ry + tall + 9]], does.over !== undefined ? P.accent : P.warm, does.cut === undefined ? 5 : 3, null, 0.75);
    }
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
      const off = clamp(AWAY - side, 0, AWAY), c0 = [Math.min(px + side + off, X), Math.max(py - off, sy)];   // never out of the square, wherever the patch was drawn to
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
      if (off > 14 && Math.hypot(out[0] - px, out[1] - py) > 24) g.line([[px + side / 2 + 11, py + side / 2 - 11], out], P.accent, 1.6, null, 0.6);
      g.knob(...out);
    }
    h.hold('bits', { at: [end, ry + tall / 2], by: [cell, 0], to: ([x], st) => { st.bits = h.held === 'bits' && x > rx + long - 20 ? MOST : clamp(Math.round((x - rx) / cell), LEAST, MOST); st.cuts = st.cuts.filter(k => k < st.bits); st.sent = st.sent.filter(k => k < st.bits); } });
    g.handle([[end + 1, ry - 7], [end + 1, ry + tall + 7]]);
    /* the names; how many days it took to rub what is rubbed */
    const days = none || patch.full ? 1 : Math.max(1, Math.round(rubbed.reduce((a, b) => a + b, 0) / FINE ** 2 / patch.p.share)); if (!wrongAt) h.s.found = 0; else h.s.found ||= days;
    const short = i.bits < ASKED, slow = o.values.day < 1;
    if (short || slow) saying(say(`labels.${short && slow ? 'both' : slow ? 'long' : 'narrow'}`));
    const wide = text => { c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; const w = c.measureText(text).width; c.restore(); return w; }, went = moved && h.s.last === moved.to && cuts.includes(moved.to) && !h.s.sent.includes(moved.to), joins = n > 1 && (tried || gone || went || h.s.sent.length > 0), bitsAre = say(joins && B.w < 560 ? 'labels.short' : 'labels.bits', { n: whole(i.bits) });
    lab(rx, ry + tall + 16, bitsAre, 'l', true, short ? P.hot : P.ink);
    if (joins) {
      /* at the join: what a hand can do there, and then what came of it; or why a cut went where the hand was */
      const cut = lost ?? (cuts.includes(h.s.last) ? h.s.last : cuts.find(k => !h.s.sent.includes(k)) ?? cuts.at(-1)), sent = h.s.sent.includes(cut), came = sent && here[cut] > 0.97, low = ry + tall + 16;
      const text = say(cut === lost && came ? 'labels.lost' : came ? 'labels.arrive' : went ? 'labels.moved' : gone ? 'labels.gone' : 'labels.join'), w = wide(text) / 2, at = clamp(rx + cut * cell, rx + wide(bitsAre) + 20 + w, Math.max(rx + long - w, rx + wide(bitsAre) + 20 + w));
      if (came) lab(at, low, text, 'c', true, cut === lost ? P.hot : P.accent);   // no way out here: the hand has just pressed on this very place
      else { if (!sent && (tried || !went)) h.hold('send', { at: [at, low + 8], on: [at - w - 8, low - 7, 2 * w + 16, 30], press: st => cross(st, cut) }); lab(at, low, text, 'c', true, sent || (went && !tried) ? P.quiet : h.over === 'send' ? P.ink : gone ? P.hot : P.accent); }
    }
    h.way(B.x + B.w / 2, Math.max(B.y - 26, sy - 46), say('labels.all'), 'blocks/larger.digit', 'c');
    /* a name lies beside its thing, wherever it is free there: never across the knob, nor out of the square; over a square that is too small for it */
    const free = (places, w) => places.find(([x, y]) => x >= left0 + 8 && x + w <= left0 + S - 8 && y >= sy + 2 && y + 16 <= sy + S && !(out && x < out[0] + 13 && x + w > out[0] - 13 && y < out[1] + 13 && y + 16 > out[1] - 13)), left0 = wrongAt ? wrongAt[2] : left;
    const over = (x, w) => clamp(x - w / 2, left0 + 8, left0 + S - w - 8);   // in the middle over it, and still in the square
    const name = (text, tone, places, w = Math.ceil(wide(text))) => { const at = S > 110 ? free(places(w), w) : null; if (at) lab(at[0] + w / 2, at[1], text, 'c', true, tone); else if (wrongAt) lab(clamp(out && out[1] < sy + 12 ? Math.min(left0 + S / 2, out[0] - 14 - w / 2) : left0 + S / 2, B.x + w / 2, B.x + B.w - w / 2), sy - 19, text, 'c', true, tone); };
    if (wrongAt) { const [x, y] = wrongAt, r = Math.max(S * fault.wide, 13); name(h.s.found > 1 ? say('labels.day', { n: whole(h.s.found) }) : say('labels.wrong'), P.hot, w => [...(fault.kind === 'carry' ? [[over(x, w), Math.min(y, py) - 24], [over(x, w), Math.min(y, py) - 40], [over(x, w), py + side + 7]] : []), [x - r - w - 2, y - 4], [over(x, w), y + r + 7], [x + r + 4, y - 4], [over(x, w), y - 24], [x - w - 6, y - 24], [over(x, w), py + side + 7], [over(x, w), sy + S - 20]]); }
    else if (!patch.full && (n === 1 || side < 2 || h.over === 'machines')) { const r = side < 14 ? 18 : side / 2; name(side < 2 && h.over !== 'machines' ? say('labels.small') : days > 1 ? say('labels.days', { n: whole(days) }) : say('labels.tried', { by: i.machines < 1.5 ? say('labels.gaveOne') : say('labels.gave', { n: big(i.machines) }) }), P.accent, w => [[over(mid[0], w), mid[1] - r - 22], [over(mid[0], w), mid[1] + r + 6], [mid[0] - r - w - 8, mid[1] - 8], [mid[0] + r + 8, mid[1] - 8], [over(mid[0], w), (out ? out[1] : mid[1]) - 34], [over(mid[0], w), mid[1] - 8]]); }
  })
};
