/* One sheet of pins and two wires through all of them: broad and pale the one an idea lays, thin the one that blind trying
   finds, dark where it goes a way of its own. Under the sheet both are pulled straight, and the hand pulls the end of the
   thin one: the shorter it is to be, the more tries it takes, and it stops where the tries are at an end. Any pin can be put
   elsewhere, or off the sheet, and a new one set: the idea answers while it is held, and its longest steps stand out. The
   second time trying begins from the wire of the idea, the third time the pins stand in rows. */
import engine, { GOAL, MANY, MOST, PAID, SLIM, WIDE, asInput, rows, spread } from '../engines/tries.js';
import { hands } from '../kit/hands.js';
import { times, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), LONGEST = 1.65, RIBBON = '#d2cbba', JUMP = '#e0b983', SHEET = '#eee9dd', FIRST = 0.625;   // how much of a wire fits on the page, against the first one of the idea; and where the tries begin on the dial
const page = typeof window !== 'undefined', narrow = () => page && innerWidth < 720, wideOf = () => (narrow() ? SLIM : WIDE);
const sheetOf = turn => (narrow() ? [() => spread(28, 22, SLIM), () => spread(30, 32, SLIM), () => rows(6, 5, 29, SLIM)] : [() => spread(34, 57), () => spread(38, 0), () => rows(9, 4, 40)])[turn % 3]();   // on each the idea can be beaten, and not by pulling alone
const H = hands('compute', { tries: 120, pins: [], loose: -1, was: [-1, -1] }, (u, v, s) => { const all = sheetOf(s.turn); s.tries = Math.round(MOST ** u); s.pins = all.slice(0, Math.round(6 + (all.length - 6) * v)); });
/* the links of both wires as they are drawn just now: one that is new comes, one that is gone fades */
let drawn = { idea: new Map(), found: new Map() }, tick = 0, was = 0, pull = null, fresh = -1, unit = 0;   // unit: the idea's wire on the pins as they first lay: what is longer is drawn longer
const settle = s => { s.loose = -1; dispatchEvent(new Event('resize')); };   // the pin is let go: both wires are found anew, and all is drawn again

export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; Object.assign(H.s, { loose: -1 }); drawn = { idea: new Map(), found: new Map() }; unit = 0; return [H.s.turn % 3 !== 1 ? FIRST : narrow() ? 0.57 : 0.66, 1]; },
  input: (u, v) => { const s = H.state(u, v); return { tries: s.tries, wide: wideOf(), after: s.turn % 3 === 1 ? 1 : 0, loose: s.loose, wasX: s.was[0], wasY: s.was[1], ...asInput(s.pins) }; },
  read: (o, say) => ({ reads: [[whole(o.values.tries), 'tries', o.values.tries > PAID], [whole(o.values.pins), 'pins'], [times(o.values.wire), 'wire', o.values.wire > GOAL]], score: null, said: say('labels.took', { tries: whole(o.values.tries), pins: whole(o.values.pins) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { c, P, B, lab } = g, wide = B.w > 560, foot = B.y + B.h, y1 = foot - 38, y2 = foot - 12, top = B.y - 2, room = y1 - (wide ? 22 : 32) - top, S = Math.min(room, (B.w - (wide ? 90 : 40)) / i.wide), x0 = B.x + (B.w - S * i.wide) / 2, y0 = top + (room - S) / 2, at = p => [x0 + p[0] * S, y0 + p[1] * S], s = h.s, L = o.long;
    unit ||= L.idea;
    const per = B.w / Math.max(LONGEST * unit, 1.2 * L.idea), X = l => B.x + Math.min(B.w, per * l), now = performance.now(), dt = clamp((now - was) / 1000, 0.001, 0.05); was = now;
    if (s.loose >= 0 && !h.held) queueMicrotask(() => { if (s.loose >= 0) settle(s); });
    if (h.held !== 'pull') pull = null; if (h.held !== 'sheet') fresh = -1;

    c.fillStyle = SHEET; c.beginPath(); c.roundRect(x0, y0, S * i.wide, S, 6); c.fill();
    /* both wires. A step of the idea is long when it is more than twice what its steps are in the middle */
    let moving = false;
    const far = (a, b) => Math.hypot(o.at[a][0] - o.at[b][0], o.at[a][1] - o.at[b][1]), steps = o.idea.slice(1).map((k, j) => far(k, o.idea[j])), jump = 2.2 * [...steps].sort((a, b) => a - b)[steps.length >> 1];
    const first = !drawn.idea.size, key = (a, b) => Math.min(a, b) * MANY + Math.max(a, b), won = h.ease('won', o.passes ? 1 : 0, 0.35), on = new Set(o.on);
    const wire = (name, order, look) => {
      const m = drawn[name], is = new Set(order.slice(1).map((k, j) => key(k, order[j])));
      for (const k of is) if (!m.has(k)) m.set(k, first ? 1 : 0);
      for (const [k, a] of m) { const to = is.has(k) ? 1 : 0, n = Math.abs(to - a) < 0.02 ? to : a + (to - a) * (1 - Math.exp(-dt / 0.13)); if (n !== to) moving = true; if (!n && !to) { m.delete(k); continue; } m.set(k, n); look(Math.floor(k / MANY), k % MANY, n, k); }
      return is;
    };
    const band = wire('idea', o.idea, (a, b, n) => g.line([at(o.at[a]), at(o.at[b])], far(a, b) > jump ? JUMP : RIBBON, wide ? 11 : 9, null, n));
    wire('found', o.found, (a, b, n, k) => { const same = band.has(k); g.line([at(o.at[a]), at(o.at[b])], P.ink, (same ? 1.2 : 1.7) + 0.9 * won, null, n * (same ? 0.3 + 0.5 * won : 0.85)); });
    if (moving) h.ease('again', ++tick);
    const mine = k => h.over === `pin${k}` || (h.held === 'sheet' && k === fresh);
    s.pins.forEach((p, k) => { const [x, y] = at(p); if (mine(k)) { g.ring(x, y, 13, P.accent, 2); g.dot(x, y, 5.5, P.accent); } else if (on.has(k)) g.dot(x, y, wide ? 3.8 : 3.4, P.ink, 0.85); else g.ring(x, y, 4, P.quiet, 1.4); });

    /* both wires, pulled straight: the last tenth of the idea's is pale, so far the other has to come; a gate where the tries
       that are paid for are at an end, and a stop where all of them are */
    const paid = X(h.held?.startsWith('pin') || h.held === 'sheet' ? L.paid : h.ease('paid', L.paid, 0.1)), least = X(L.least), end = i.tries === PAID ? paid : X(L.found), knob = pull === null ? end : pull;
    let x = 0; steps.forEach(d => { for (const [a, b, tone] of [[x, Math.min(x + d, GOAL * L.idea), 1], [Math.max(x, GOAL * L.idea), x + d, 0.38]]) if (b > a) g.box(X(a), y1 - 5, X(b) - X(a) + 0.4, 10, d > jump ? JUMP : RIBBON, tone); x += d; });
    g.line([[B.x, y2], [knob, y2]], P.ink, 1.8 + 0.9 * won);
    g.line([[paid, y2 - 14], [paid, y2 + 9]], P.ink, 1.6, null, 0.8);
    if (h.over === 'pull') g.line([[least, y2 - 11], [least, y2 + 8]], P.accent, 4, null, 0.45);
    lab(clamp(paid, B.x + 124, B.x + B.w - 34), y2 + 12, say('labels.paid', { n: whole(PAID) }), 'c');
    if (wide) lab(X(L.idea) + 14, y1 - 8, say('labels.idea')); else lab(B.x, y1 - 25, say('labels.idea')); lab(B.x, y2 + 12, say('labels.blind'));

    /* what the hand finds: the sheet, to set a pin; every pin, which leaves the sheet at its sides; and the end of the wire,
       which rests on the gate when it comes near */
    const back = ([a, b]) => { const u = clamp((a - x0) / S, Math.max(-0.95, (14 - x0) / S), Math.min(i.wide + 0.95, (g.W - 14 - x0) / S)); return [u, clamp((b - y0) / S, 0.03, 0.97)]; }, inside = p => p[0] >= x0 && p[0] <= x0 + S * i.wide && p[1] >= y0 && p[1] <= y0 + S;
    const move = (k, p) => { if (s.loose !== k) { s.loose = k; s.was = s.pins[k] ?? [-1, -1]; } s.pins = Object.assign([...s.pins], { [k]: back(p) }); };
    if (s.pins.length < MANY || fresh >= 0) h.hold('sheet', { at: [x0 + S * i.wide / 2, y0 + S / 2], jumps: true, near: inside, on: [x0, y0, S * i.wide, S], by: [S / 9, S / 9], to: p => { if (fresh < 0) fresh = s.pins.length; move(fresh, p); } });
    const which = p => { let a = -1, d = wide ? 18 : 20; s.pins.forEach((q, k) => { const [x, y] = at(q), e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; a = k; } }); return a; };
    s.pins.forEach((q, k) => h.hold(`pin${k}`, { at: at(q), near: p => which(p) === k, by: [S / 20, S / 20], to: p => move(k, p) }));
    h.hold('pull', { at: [knob, y2], on: [knob - 26, y2 - 20, 52, 40], by: [B.w / 90, 0], to: ([x]) => { const near = Math.abs(x - paid) < 9 && paid < B.x + B.w - 1; pull = near ? paid : clamp(x, least, B.x + B.w); s.tries = near ? PAID : o.triesFor((pull - B.x) / per); } });
    g.knob(knob, y2);
    h.way(x0, y0 - 24, say('labels.wires'), 'lowwires/real');
    h.way(x0 + S * i.wide, y0 - 24, say('labels.machine'), 'machine/real', 'r');
  })
};
