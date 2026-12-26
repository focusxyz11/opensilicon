/* One sheet of pins and two wires through all of them: broad and pale the one an idea lays, thin the one that blind trying
   finds. Over the sheet both lie pulled straight, each with its name; under it are the tries, along a line that never
   changes: the hand pulls along it. Any pin can be taken; off the sheet it is gone; a click sets a new one. While a pin is
   held the idea answers, with every run back in a colour of its own, and the thin wire steps back; let go, trying finds
   its wire anew and stays with what it had where it can. What the thin one is still too long by is hot, and
   shrinks or grows in the hand. The wire that wins is blue. First the pins lie along a way, the second time in three crowds,
   the third time in rows. */
import engine, { FEW, GOAL, MANY, MOST, PAID, SLIM, WIDE, asInput, crowds, lane, rows, steady } from '../engines/tries.js';
import { hands } from '../kit/hands.js';
import { times, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, LONGEST = 1.48, RIBBON = '#d2cbba', JUMP = '#e0b983', SHEET = '#eee9dd', INK = [31, 35, 43], BLUE = [47, 102, 216], GONE = [-1, -1];   // how much of a wire fits on the page, against the first one of the idea
const triesAt = u => Math.round(FEW * (MOST / FEW) ** u), along = t => Math.log(t / FEW) / Math.log(MOST / FEW);
const page = typeof window !== 'undefined', narrow = () => page && innerWidth < 720, wideOf = () => (narrow() ? SLIM : WIDE);
const sheetOf = turn => (narrow() ? [() => lane(16, 2, 332, SLIM), () => crowds(22, 265, SLIM), () => rows(6, 4, 815, SLIM, 6)] : [() => lane(18, 2, 93), () => crowds(24, 593), () => rows(9, 3, 286, WIDE, 6)])[turn % 3]();   // on each more tries go a long way, and not all of it; who thinks of where the idea goes wins, and chance seldom does (tests/ask-compute.test.js)
const H = hands('compute', { tries: 200, pins: [], loose: -1, was: GONE, run: -1, had: -1 }, (u, v, s) => { const all = sheetOf(s.turn); s.tries = triesAt(u); s.pins = all.slice(0, Math.round(6 + (all.length - 6) * v)); });
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });   // which half is missing, in the place of the line that says it is not there yet
/* the links of both wires as they are drawn just now: one that is new comes, one that is gone fades */
let drawn = { idea: new Map(), found: new Map() }, tick = 0, was = 0, fresh = -1, unit = 0, wound = [], line = 'lost';   // unit: the idea's wire on the pins as they first lay: what is longer is drawn longer; wound: the wire that trying had last
const settle = s => { s.pins = s.pins.map(p => (p[0] < 0 || p[0] > wideOf() || p[1] < 0 || p[1] > 1 ? GONE : p)); s.loose = -1; dispatchEvent(new Event('resize')); };   // the pin is let go: both wires are found anew, and all is drawn again

/* where the idea runs back: a step more than twice as long as they are in the middle, to a pin it has been much nearer to */
const farIn = o => (a, b) => Math.hypot(o.at[a][0] - o.at[b][0], o.at[a][1] - o.at[b][1]), key = (a, b) => Math.min(a, b) * MANY + Math.max(a, b);
function runsOf(o) {
  const far = farIn(o), steps = o.idea.slice(1).map((k, j) => far(k, o.idea[j])), long = 2.2 * [...steps].sort((a, b) => a - b)[steps.length >> 1], back = steps.map((d, j) => d > long && o.idea.slice(0, j).some(k => far(k, o.idea[j + 1]) < 0.7 * d));
  return { back: new Set(back.flatMap((is, j) => (is ? [key(o.idea[j], o.idea[j + 1])] : []))), runs: steps.reduce((a, d, j) => a + (back[j] ? d : 0), 0) };
}

export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; wound = []; drawn = { idea: new Map(), found: new Map() }; unit = 0; return [along(200), 1]; },
  input: (u, v) => { const s = H.state(u, v); s.run = wound.length ? steady(Array.from({ length: MANY }, (_, k) => s.pins[k] ?? GONE), wideOf(), wound) : -1; return { run: s.run, had: s.had, tries: s.tries, wide: wideOf(), loose: s.loose, wasX: s.was[0], wasY: s.was[1], ...asInput(s.pins) }; },
  read: (o, say) => ({ reads: [[whole(o.values.tries), 'tries', o.values.tries > PAID], [times(o.values.wire), 'wire', o.values.wire > GOAL]], score: null, said: say(runsOf(o).runs ? 'labels.ran' : 'labels.took', { tries: whole(o.values.tries) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { c, P, B, lab } = g, wide = B.w > 560, foot = B.y + B.h, broad = B.y + 22, thin = broad + 18, y2 = foot - 12, top = thin + 17, room = y2 - 26 - top, S = Math.min(room, (B.w - (wide ? 90 : 40)) / i.wide), x0 = B.x + (B.w - S * i.wide) / 2, y0 = top + (room - S) / 2, at = p => [x0 + p[0] * S, y0 + p[1] * S], s = h.s, L = o.long;
    unit ||= L.idea;
    const most = B.w - (wide ? 266 : 92), per = most / Math.max(LONGEST * unit, 1.05 * L.idea), X = l => B.x + Math.min(most, per * l), T = t => B.x + B.w * along(t), now = performance.now(), dt = clamp((now - was) / 1000, 0.001, 0.05); was = now;
    if (s.loose >= 0 && !h.held) queueMicrotask(() => { if (s.loose >= 0) settle(s); });
    if (s.loose < 0) wound = o.wound;
    if (h.held !== 'sheet') fresh = -1;

    c.fillStyle = SHEET; c.beginPath(); c.roundRect(x0, y0, S * i.wide, S, 6); c.fill();
    let moving = false;
    const { back, runs } = runsOf(o), blue = t => `rgb(${INK.map((v, k) => Math.round(mix(v, BLUE[k], t)))})`;
    const first = !drawn.idea.size, won = h.ease('won', o.passes ? 1 : 0, 0.35), on = new Set(o.on), pin = h.ease('pin', h.held && h.held !== 'pull' ? 1 : 0, 0.12);   // one strong at a time: the idea while a pin is held, else what trying found
    const wire = (name, order, look) => {
      const m = drawn[name], is = new Set(order.slice(1).map((k, j) => key(k, order[j])));
      for (const k of is) if (!m.has(k)) m.set(k, first ? 1 : 0);
      for (const [k, a] of m) { const to = is.has(k) ? 1 : 0, n = Math.abs(to - a) < 0.02 ? to : a + (to - a) * (1 - Math.exp(-dt / 0.13)); if (n !== to) moving = true; if (!n && !to) { m.delete(k); continue; } m.set(k, n); if (on.has(Math.floor(k / MANY)) && on.has(k % MANY)) look(Math.floor(k / MANY), k % MANY, n, k); }
      return is;
    };
    const band = wire('idea', o.idea, (a, b, n, k) => g.line([at(o.at[a]), at(o.at[b])], back.has(k) ? JUMP : RIBBON, wide ? 11 : 9, null, n * mix(0.85, 1, pin) * (back.has(k) ? 1 : 1 - 0.3 * won)));
    wire('found', o.found, (a, b, n, k) => g.line([at(o.at[a]), at(o.at[b])], blue(won), 1.6 + 1.4 * won, null, n * (band.has(k) ? mix(0.42, 1, won) : mix(0.78, 1, won)) * mix(1, 0.28, pin)));
    if (moving) h.ease('again', ++tick);
    const gone = p => p[0] < 0 || p[0] > i.wide || p[1] < 0 || p[1] > 1, mine = k => h.over === `pin${k}` || (h.held === 'sheet' && k === fresh);
    s.pins.forEach((p, k) => { const [x, y] = at(p); if (on.has(k)) g.dot(x, y, 4, P.ink, 0.85); });

    /* the longest run back has its name beside it, where there is most room between the pins and the wires; where there is none, its colour has to do */
    const legs = o.idea.slice(1).map((k, j) => [at(o.at[o.idea[j]]), at(o.at[k]), key(k, o.idea[j])]).filter(l => back.has(l[2])).sort((p, q) => Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) - Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]));
    if (legs.length) {
      const [[ax, ay], [bx, by]] = legs[0], text = say('labels.run'); c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; const half = c.measureText(text).width / 2, full = [...s.pins.flatMap((p, k) => (on.has(k) ? [at(p)] : [])), ...[o.found, o.idea].flatMap(w => w.slice(1).flatMap((k, j) => [0.2, 0.35, 0.5, 0.65, 0.8].map(t => at([mix(o.at[w[j]][0], o.at[k][0], t), mix(o.at[w[j]][1], o.at[k][1], t)]))))];
      const spots = [0.5, 0.35, 0.65, 0.2, 0.8].flatMap(t => [-1, 1].map(d => { const x = clamp(ax + (bx - ax) * t, x0 + half + 6, x0 + S * i.wide - half - 6), lies = Math.abs(bx - ax) < 1 ? ay : ay + (by - ay) * clamp((x - ax) / (bx - ax), 0, 1), tilts = Math.min(26, half * Math.abs((by - ay) / (bx - ax || 1))), y = clamp(lies + d * (17 + tilts), y0 + 11, y0 + S - 11); return { x, y, room: Math.min(...full.map(([u, v]) => Math.hypot(Math.max(0, Math.abs(u - x) - half), 1.6 * (v - y)))) - 6 * Math.abs(t - 0.5) }; })), spot = spots.reduce((p, q) => (q.room > p.room + 4 ? q : p)), here = h.ease('named', spot.room > 13 ? 1 : 0, 0.15), x = h.ease('nameX', spot.x, 0.12), y = h.ease('nameY', spot.y, 0.12);
      c.globalAlpha = here;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = SHEET; c.strokeText(text, x, y); c.fillStyle = '#8a5a14'; c.fillText(text, x, y); c.restore();
    }

    /* both wires, pulled straight, each with its name; and how far the thin one has to come */
    const goal = X(GOAL * L.idea), end = X(h.held?.startsWith('pin') || h.held === 'sheet' ? L.found : h.ease('end', L.found, 0.07)), mark = 2 + won;
    g.box(B.x, broad - 6, X(L.idea) - B.x, 12, RIBBON); g.box(X(L.idea - runs), broad - 6, X(L.idea) - X(L.idea - runs), 12, JUMP); lab(X(L.idea) + 10, broad - 7, say(wide ? 'labels.rule' : 'labels.idea'));
    g.line([[B.x, thin], [Math.min(goal, end), thin]], blue(won), mark); if (end > goal) g.line([[goal, thin], [end, thin]], P.hot, 4); else g.line([[end, thin - 6], [end, thin + 6]], blue(won), mark);
    g.line([[goal, broad - 10], [goal, thin + 8]], P.ink, 1.6, null, 0.8);   // drawn like the other thing that is asked for, the end of the tries: blue is for what the hand holds, and what has won
    if (end < goal) g.box(end + 9, thin - 7, 88, 15, '#f5f2eb'); lab(end + 12, thin - 7, say('labels.blind'), 'l', true);   // the name stays at the end of its wire
    /* the tries, on a scale of their own: every step to the right is so many times more */
    const gate = T(PAID), knob = T(i.tries);
    g.line([[B.x, y2], [B.x + B.w, y2]], P.faint, 1.4); g.line([[B.x, y2], [knob, y2]], P.accent, 2);
    g.line([[gate, y2 - 18], [gate, y2 + 14]], P.ink, 1.6, null, 0.8);   // it can still be seen when the knob stands on it
    lab(gate, y2 + 16, say('labels.paid', { n: whole(PAID) }), 'c');

    /* what the hand finds: the sheet, to set a pin; every pin, which goes wherever the hand goes; and the tries, which rest on
       the gate when they come near */
    const inside = p => p[0] >= x0 && p[0] <= x0 + S * i.wide && p[1] >= y0 && p[1] <= y0 + S, free = s.pins.findIndex((p, k) => gone(p) && k !== s.loose), next = free < 0 ? s.pins.length : free;
    const move = (k, [a, b]) => { if (s.loose !== k) { s.loose = k; s.was = s.pins[k] ?? GONE; s.had = s.run; } s.pins = Object.assign([...s.pins], { [k]: [(a - x0) / S, (b - y0) / S] }); };
    h.hold('pull', { at: [knob, y2], on: [knob - 26, y2 - 20, 52, 40], by: [B.w / 60, 0], to: ([x]) => { s.tries = Math.abs(x - gate) < 7 ? PAID : clamp(triesAt((x - B.x) / B.w), FEW, MOST); } });
    if (next < MANY || fresh >= 0) h.hold('sheet', { at: [x0 + S * i.wide / 2, y0 + S / 2], jumps: true, near: inside, on: [x0, y0, S * i.wide, S], by: [S / 9, S / 9], to: p => { if (fresh < 0) fresh = next; move(fresh, p); } });
    const which = p => { let a = -1, d = 22; s.pins.forEach((q, k) => { if (!on.has(k)) return; const [x, y] = at(q), e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; a = k; } }); return a; };
    s.pins.forEach((q, k) => (on.has(k) || k === s.loose) && h.hold(`pin${k}`, { at: at(q), near: p => which(p) === k, by: [S / 20, S / 20], to: p => move(k, p) }));
    g.knob(knob, y2);
    s.pins.forEach((p, k) => { if (!mine(k) || (gone(p) && k !== s.loose)) return; const [x, y] = at(p); if (!on.has(k)) { g.dot(x, y, 5.5, P.accent, 0.35); return; } g.ring(x, y, 13, P.accent, 2); g.dot(x, y, 5.5, P.accent); });   // off the sheet it is only pale, and joined to nothing
    if (s.loose < 0) line = i.tries > PAID ? (o.values.wire <= GOAL ? 'labels.dear' : 'labels.over') : i.tries >= 0.85 * PAID ? 'labels.spent' : L.found > 1.03 * L.least ? 'lost' : 'labels.good';
    if (page) saying(say(line));
    h.way(B.x, B.y - 20, say('labels.wires'), 'lowwires/real.published');
    h.way(B.x + B.w, B.y - 20, say('labels.learned'), 'mind/larger.looks', 'r');
  })
};
