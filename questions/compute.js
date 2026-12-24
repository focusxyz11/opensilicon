/* One sheet of pins and two wires through all of them: broad and pale the one an idea lays, thin and dark the one that blind
   trying has found so far. Under the sheet both are pulled straight, and the hand pulls the end of the thin one: the shorter
   it is to be, the more tries it takes. Any pin can be put elsewhere, or off the sheet, and a new one set. The second time
   trying begins from the wire of the idea, the third time the pins stand in rows. */
import engine, { GOAL, MANY, MOST, PAID, SLIM, WIDE, asInput, rows, spread } from '../engines/tries.js';
import { hands } from '../kit/hands.js';
import { times, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), LONGEST = 2.2, RIBBON = '#cbc4b2', SHEET = '#ece7da';   // how much of a wire fits on the page, against the idea's
const page = typeof window !== 'undefined', narrow = () => page && innerWidth < 720, wideOf = () => (narrow() ? SLIM : WIDE);
const sheetOf = turn => (narrow() ? [() => spread(28, 37, SLIM), () => spread(30, 44, SLIM), () => rows(6, 5, 29, SLIM)] : [() => spread(36, 4), () => spread(40, 35), () => rows(9, 4, 34)])[turn % 3]();   // on each the idea can be beaten, and not by pulling alone
const H = hands('compute', { tries: 120, pins: [], loose: -1, was: [-1, -1] }, (u, v, s) => { const all = sheetOf(s.turn); s.tries = Math.round(MOST ** u); s.pins = all.slice(0, Math.round(6 + (all.length - 6) * v)); });
/* the links of both wires as they are drawn just now: one that is new comes, one that is gone fades */
let drawn = { idea: new Map(), found: new Map() }, tick = 0, was = 0, pull = null, fresh = -1;
const settle = s => { s.loose = -1; dispatchEvent(new Event('resize')); };   // the pin is let go: both wires are found anew, and all is drawn again

export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; Object.assign(H.s, { loose: -1 }); drawn = { idea: new Map(), found: new Map() }; return [H.s.turn % 3 === 1 ? 0 : 0.5, 1]; },
  input: (u, v) => { const s = H.state(u, v); return { tries: s.tries, wide: wideOf(), after: s.turn % 3 === 1 ? 1 : 0, loose: s.loose, wasX: s.was[0], wasY: s.was[1], ...asInput(s.pins) }; },
  read: (o, say) => ({ reads: [[whole(o.values.tries), o.values.tries === 1 ? 'one' : 'tries', o.values.tries > PAID], [whole(o.values.pins), 'pins'], [times(o.values.wire), 'wire', o.values.wire > GOAL]], score: null, said: say('labels.took', { tries: whole(o.values.tries), pins: whole(o.values.pins) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { c, P, B, lab } = g, wide = B.w > 560, foot = B.y + B.h, y1 = foot - 38, y2 = foot - 12, top = B.y - 2, room = y1 - 34 - top, S = Math.min(room, (B.w - (wide ? 90 : 36)) / i.wide), x0 = B.x + (B.w - S * i.wide) / 2, y0 = top + (room - S) / 2, at = p => [x0 + p[0] * S, y0 + p[1] * S], unit = B.w / LONGEST, X = l => B.x + unit * Math.min(l, LONGEST), s = h.s;
    const now = performance.now(), dt = clamp((now - was) / 1000, 0.001, 0.05); was = now;
    if (s.loose >= 0 && !h.held) queueMicrotask(() => { if (s.loose >= 0) settle(s); });
    if (h.held !== 'pull') pull = null; if (h.held !== 'sheet') fresh = -1;

    c.fillStyle = SHEET; c.beginPath(); c.roundRect(x0, y0, S * i.wide, S, 6); c.fill();
    /* both wires */
    let moving = false;
    const first = !drawn.idea.size, wire = (name, order, tone, w) => {
      const m = drawn[name], is = new Set(order.slice(1).map((k, j) => Math.min(k, order[j]) * MANY + Math.max(k, order[j])));
      for (const k of is) if (!m.has(k)) m.set(k, first ? 1 : 0);
      for (const [k, a] of m) { const to = is.has(k) ? 1 : 0, n = Math.abs(to - a) < 0.02 ? to : a + (to - a) * (1 - Math.exp(-dt / 0.1)); if (n !== to) moving = true; if (!n && !to) { m.delete(k); continue; } m.set(k, n); g.line([at(o.at[Math.floor(k / MANY)]), at(o.at[k % MANY])], tone, w, null, n); }
    };
    wire('idea', o.idea, RIBBON, wide ? 11 : 9);
    wire('found', o.found, P.ink, 1.7);
    if (moving) h.ease('again', ++tick);
    const on = new Set(o.on), mine = k => h.over === `pin${k}` || (h.held === 'sheet' && k === fresh);
    s.pins.forEach((p, k) => { const [x, y] = at(p); if (mine(k)) { g.ring(x, y, 13, P.accent, 2); g.dot(x, y, 5.5, P.accent); } else if (on.has(k)) g.dot(x, y, wide ? 4.2 : 3.6, P.ink); else g.ring(x, y, 4, P.quiet, 1.4); });

    /* both wires, pulled straight */
    const goal = X(GOAL), paid = X(o.paid), end = X(o.values.wire), knob = pull === null ? end : pull;
    g.line([[B.x, y1], [X(1), y1]], RIBBON, 11);
    g.line([[B.x, y2], [knob, y2]], P.ink, 2);
    g.line([[goal, y1 - 14], [goal, y2 + 6]], P.accent, 1.4, [3, 5]);
    lab(goal, y1 - 31, say('labels.goal'), 'c', false, P.accent);
    if (o.paid < LONGEST) { if (paid > knob) g.line([[knob, y2], [paid, y2]], P.faint, 1.4); g.line([[paid, y2 - 6], [paid, y2 + 6]], P.ink, 2); lab(Math.max(paid, B.x + 124), y2 + 12, say('labels.paid', { n: whole(PAID) }), 'c'); }
    lab(X(1) + 14, y1 - 8, say('labels.idea')); lab(B.x, y2 + 12, say('labels.blind'));

    /* what the hand finds: the sheet, to set a pin; every pin; and the end of the wire */
    const back = ([x, y]) => [clamp((x - x0) / S, Math.max(-0.95, (12 - x0) / S), Math.min(i.wide + 0.95, (g.W - 12 - x0) / S)), clamp((y - y0) / S, -0.2, 1 + 24 / S)], inside = p => p[0] >= x0 && p[0] <= x0 + S * i.wide && p[1] >= y0 && p[1] <= y0 + S;
    const move = (k, p) => { if (s.loose !== k) { s.loose = k; s.was = s.pins[k] ?? [-1, -1]; } s.pins = Object.assign([...s.pins], { [k]: back(p) }); };
    if (s.pins.length < MANY || fresh >= 0) h.hold('sheet', { at: [x0 + S * i.wide / 2, y0 + S / 2], jumps: true, near: inside, on: [x0, y0, S * i.wide, S], by: [S / 9, S / 9], to: p => { if (fresh < 0) fresh = s.pins.length; move(fresh, p); } });
    const which = p => { let a = -1, d = wide ? 18 : 20; s.pins.forEach((q, k) => { const [x, y] = at(q), e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; a = k; } }); return a; };
    s.pins.forEach((q, k) => h.hold(`pin${k}`, { at: at(q), near: p => which(p) === k, by: [S / 20, S / 20], to: p => move(k, p) }));
    h.hold('pull', { at: [knob, y2], on: [knob - 26, y2 - 20, 52, 40], by: [unit / 40, 0], to: ([x]) => { const l = Math.max(0.3, (x - B.x) / unit); s.tries = o.triesFor(Math.min(l, LONGEST)); pull = clamp(x, B.x, X(LONGEST)); } });
    g.knob(knob, y2);
    h.way(x0, y0 - 24, say('labels.wires'), 'lowwires/real');
    h.way(x0 + S * i.wide, y0 - 24, say('labels.machine'), 'machine/real', 'r');
  })
};
