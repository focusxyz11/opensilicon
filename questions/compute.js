/* One sheet of pins and two wires through all of them: broad and pale the one an idea lays, thin the one that blind trying
   finds. Under the sheet both lie pulled straight on each other, and below that are the tries, along a line that never
   changes: the hand pulls along it. Any pin can be taken; off the sheet it is gone; a click sets a new one. While a pin is
   held the idea answers, with its longest steps in a colour of their own, and the thin wire steps back; let go, trying finds
   its wire anew and stays with what it had where it can. The second time trying begins from the wire of the idea, the third
   time the pins stand in rows. */
import engine, { FEW, GOAL, MANY, MOST, PAID, SLIM, WIDE, asInput, rows, spread, steady } from '../engines/tries.js';
import { hands } from '../kit/hands.js';
import { times, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, LONGEST = 1.55, RIBBON = '#d2cbba', JUMP = '#e0b983', SHEET = '#eee9dd', GONE = [-1, -1];   // how much of a wire fits on the page, against the first one of the idea
const triesAt = u => Math.round(FEW * (MOST / FEW) ** u), along = t => Math.log(t / FEW) / Math.log(MOST / FEW);
const page = typeof window !== 'undefined', narrow = () => page && innerWidth < 720, wideOf = () => (narrow() ? SLIM : WIDE);
const sheetOf = turn => (narrow() ? [() => spread(20, 54, SLIM), () => spread(22, 31, SLIM), () => rows(5, 4, 37, SLIM)] : [() => spread(22, 16), () => spread(24, 34), () => rows(8, 3, 25)])[turn % 3]();   // on each the idea can be beaten, and not by pulling alone
const H = hands('compute', { tries: 200, pins: [], loose: -1, was: GONE, run: -1, had: -1 }, (u, v, s) => { const all = sheetOf(s.turn); s.tries = triesAt(u); s.pins = all.slice(0, Math.round(6 + (all.length - 6) * v)); });
/* the links of both wires as they are drawn just now: one that is new comes, one that is gone fades */
let drawn = { idea: new Map(), found: new Map() }, tick = 0, was = 0, fresh = -1, unit = 0, wound = [];   // unit: the idea's wire on the pins as they first lay: what is longer is drawn longer; wound: the wire that trying had last
const settle = s => { s.pins = s.pins.map(p => (p[0] < 0 || p[0] > wideOf() || p[1] < 0 || p[1] > 1 ? GONE : p)); s.loose = -1; dispatchEvent(new Event('resize')); };   // the pin is let go: both wires are found anew, and all is drawn again

export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; wound = []; drawn = { idea: new Map(), found: new Map() }; unit = 0; return [along(200), 1]; },
  input: (u, v) => { const s = H.state(u, v), after = s.turn % 3 === 1 ? 1 : 0; s.run = wound.length ? steady(Array.from({ length: MANY }, (_, k) => s.pins[k] ?? GONE), wideOf(), after, wound) : -1; return { run: s.run, had: s.had, tries: s.tries, wide: wideOf(), after, loose: s.loose, wasX: s.was[0], wasY: s.was[1], ...asInput(s.pins) }; },
  read: (o, say) => ({ reads: [[whole(o.values.tries), 'tries', o.values.tries > PAID], [whole(o.values.pins), 'pins'], [times(o.values.wire), 'wire', o.values.wire > GOAL]], score: null, said: say('labels.took', { tries: whole(o.values.tries), pins: whole(o.values.pins) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { c, P, B, lab } = g, wide = B.w > 560, foot = B.y + B.h, y1 = foot - 42, y2 = foot - 12, top = B.y - 2, room = y1 - 32 - top, S = Math.min(room, (B.w - (wide ? 90 : 40)) / i.wide), x0 = B.x + (B.w - S * i.wide) / 2, y0 = top + (room - S) / 2, at = p => [x0 + p[0] * S, y0 + p[1] * S], s = h.s, L = o.long;
    unit ||= L.idea;
    const per = B.w / Math.max(LONGEST * unit, 1.05 * L.idea), X = l => B.x + Math.min(B.w, per * l), T = t => B.x + B.w * along(t), now = performance.now(), dt = clamp((now - was) / 1000, 0.001, 0.05); was = now;
    if (s.loose >= 0 && !h.held) queueMicrotask(() => { if (s.loose >= 0) settle(s); });
    if (s.loose < 0) wound = o.wound;
    if (h.held !== 'sheet') fresh = -1;

    c.fillStyle = SHEET; c.beginPath(); c.roundRect(x0, y0, S * i.wide, S, 6); c.fill();
    /* both wires. A step of the idea is long when it is more than twice what its steps are in the middle */
    let moving = false;
    const far = (a, b) => Math.hypot(o.at[a][0] - o.at[b][0], o.at[a][1] - o.at[b][1]), steps = o.idea.slice(1).map((k, j) => far(k, o.idea[j])), jump = 2.2 * [...steps].sort((a, b) => a - b)[steps.length >> 1];
    const first = !drawn.idea.size, key = (a, b) => Math.min(a, b) * MANY + Math.max(a, b), won = h.ease('won', o.passes ? 1 : 0, 0.35), on = new Set(o.on), pin = h.ease('pin', h.held && h.held !== 'pull' ? 1 : 0, 0.12);   // one strong at a time: the idea while a pin is held, else what trying found
    const wire = (name, order, look) => {
      const m = drawn[name], is = new Set(order.slice(1).map((k, j) => key(k, order[j])));
      for (const k of is) if (!m.has(k)) m.set(k, first ? 1 : 0);
      for (const [k, a] of m) { const to = is.has(k) ? 1 : 0, n = Math.abs(to - a) < 0.02 ? to : a + (to - a) * (1 - Math.exp(-dt / 0.13)); if (n !== to) moving = true; if (!n && !to) { m.delete(k); continue; } m.set(k, n); look(Math.floor(k / MANY), k % MANY, n, k); }
      return is;
    };
    const band = wire('idea', o.idea, (a, b, n) => g.line([at(o.at[a]), at(o.at[b])], far(a, b) > jump ? JUMP : RIBBON, wide ? 11 : 9, null, n * mix(0.85, 1, pin)));
    wire('found', o.found, (a, b, n, k) => g.line([at(o.at[a]), at(o.at[b])], P.ink, 1.6 + 0.8 * won, null, !on.has(a) || !on.has(b) ? 0 : n * (band.has(k) ? 0.42 + 0.3 * won : 0.78) * mix(1, 0.28, pin)));
    if (moving) h.ease('again', ++tick);
    const gone = p => p[0] < 0 || p[0] > i.wide || p[1] < 0 || p[1] > 1, mine = k => h.over === `pin${k}` || (h.held === 'sheet' && k === fresh);
    s.pins.forEach((p, k) => { const [x, y] = at(p); if (on.has(k)) g.dot(x, y, 4, P.ink, 0.85); });

    /* both wires, pulled straight, the thin one on the broad one, whose last tenth is pale: so far the other has to come */
    let x = 0; steps.forEach(d => { for (const [a, b, tone] of [[x, Math.min(x + d, GOAL * L.idea), 1], [Math.max(x, GOAL * L.idea), x + d, 0.38]]) if (b > a) g.box(X(a), y1 - 6, X(b) - X(a) + 0.4, 12, d > jump ? JUMP : RIBBON, tone); x += d; });
    const end = X(h.held?.startsWith('pin') || h.held === 'sheet' ? L.found : h.ease('end', L.found, 0.07));
    g.line([[B.x, y1], [end, y1]], P.ink, 2 + 0.8 * won); g.line([[end, y1 - 6], [end, y1 + 6]], P.ink, 2 + 0.8 * won);
    lab(B.x, y1 - 26, say('labels.idea'));
    /* the tries, on a scale of their own: every step to the right is so many times more */
    const gate = T(PAID), knob = T(i.tries);
    g.line([[B.x, y2], [B.x + B.w, y2]], P.faint, 1.4); g.line([[B.x, y2], [knob, y2]], P.accent, 2);
    g.line([[gate, y2 - 10], [gate, y2 + 9]], P.ink, 1.6, null, 0.8);
    lab(gate, y2 + 12, say('labels.paid', { n: whole(PAID) }), 'c'); lab(B.x, y2 + 12, say('labels.blind'));

    /* what the hand finds: the sheet, to set a pin; every pin, which goes wherever the hand goes; and the tries, which rest on
       the gate when they come near */
    const inside = p => p[0] >= x0 && p[0] <= x0 + S * i.wide && p[1] >= y0 && p[1] <= y0 + S, free = s.pins.findIndex((p, k) => gone(p) && k !== s.loose), next = free < 0 ? s.pins.length : free;
    const move = (k, [a, b]) => { if (s.loose !== k) { s.loose = k; s.was = s.pins[k] ?? GONE; s.had = s.run; } s.pins = Object.assign([...s.pins], { [k]: [(a - x0) / S, (b - y0) / S] }); };
    if (next < MANY || fresh >= 0) h.hold('sheet', { at: [x0 + S * i.wide / 2, y0 + S / 2], jumps: true, near: inside, on: [x0, y0, S * i.wide, S], by: [S / 9, S / 9], to: p => { if (fresh < 0) fresh = next; move(fresh, p); } });
    const which = p => { let a = -1, d = 22; s.pins.forEach((q, k) => { if (!on.has(k)) return; const [x, y] = at(q), e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; a = k; } }); return a; };
    s.pins.forEach((q, k) => (on.has(k) || k === s.loose) && h.hold(`pin${k}`, { at: at(q), near: p => which(p) === k, by: [S / 20, S / 20], to: p => move(k, p) }));
    h.hold('pull', { at: [knob, y2], on: [knob - 26, y2 - 20, 52, 40], by: [B.w / 60, 0], to: ([x]) => { s.tries = Math.abs(x - gate) < 7 ? PAID : clamp(triesAt((x - B.x) / B.w), FEW, MOST); } });
    g.knob(knob, y2);
    s.pins.forEach((p, k) => { if (!mine(k) || (gone(p) && k !== s.loose)) return; const [x, y] = at(p); g.ring(x, y, 13, P.accent, 2); if (on.has(k)) g.dot(x, y, 5.5, P.accent); });   // off the sheet it is an empty ring, as long as it is held
    h.way(x0, y0 - 24, say('labels.wires'), 'lowwires/real');
    h.way(x0 + S * i.wide, y0 - 24, say('labels.machine'), 'machine/real', 'r');
  })
};
