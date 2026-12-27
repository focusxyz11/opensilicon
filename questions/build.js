/* Six machines, each built by the one before it, drawn as the same square, divided finer and finer. They hang like stairs:
   the more parts, the higher. The hand takes a machine and pulls it up, and it divides, one part at a time; the way from its
   maker gets steeper, and the hastier it is built the more of it is red. What is wrong is handed on, always at the same
   place, and a click mends it there and in all that come after; a hand that is over it sees where it came from. The second
   time some of what nobody planned is not red but gold: that is handed on as well. */
import engine, { asInput, FEWEST, FIRST, GOAL, HANDS, LINE, MENDS, MOST, PLAN, placeIn } from '../engines/line.js';
import { hands } from '../kit/hands.js';
import { whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, hash = n => { const x = Math.sin(n * 91.7 + 1.3) * 43758.5453; return x - Math.floor(x); }, LAST = FIRST * GOAL;
/* the greys of the plan: a part is a little lighter or darker than the one it was cut out of, and warmer the lighter it is */
const LIGHT = []; PLAN.forEach((p, id) => { LIGHT.push(id ? clamp(LIGHT[p.up] + (hash(id) - 0.5) * (id < 2 * FIRST ? 0.62 : 0.24), 0.12, 0.88) : 0.5); });
const grey = l => [mix(84, 214, l), mix(87, 206, l), mix(94, 190, l)], HOT = [207, 74, 22], GOLD = [232, 163, 58], tint = c => `rgb(${c.map(Math.round).join(',')})`;
/* the worlds it is opened in: every second one has gold in it */
export const WORLDS = [[0, 91], [1, 47], [0, 54], [1, 43]];
export const START = [26, 60, 72, 80, 86];
const H = hands('build', { parts: START, mended: [], raw: 0, dot: 0, tap: null, dab: null }, (u, v, s) => { s.parts = START.map((n, k) => Math.round(mix(FIRST * (n / FIRST) ** (0.3 + 0.7 * v), FIRST * GOAL ** ((k + 1) / (LINE - 1)), u))); s.mended = []; });
/* what the line under the challenge says is missing, once the page has said its own */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });

/* where they hang in a picture of this size: how high a machine is with so many parts, and how many it has at a height. On a
   narrow page the second three hang in a row of their own, which begins higher.
   pulled(k, y, d): where a machine that hung at y is, once the hand went d pixels. In a low picture a part is less than a
   pixel, so there the hand goes further than the machine does, as far as in a high one (HAND: for 2.7 times the parts);
   and the last one rests on the line it has to reach while the hand goes on for a little (RESTS, to either side). */
const HAND = 54, RESTS = 6;
export function hangs(B) {
  const wide = B.w > 560, rows = wide ? 1 : 2, each = LINE / rows, foot = wide ? 22 : 38, tall = (B.h - (wide ? 0 : 8)) / rows, q = Math.min(wide ? (B.w - 5 * 58) / 6 : (B.w - 2 * 34) / 3, (tall - foot) * (wide ? 0.6 : 0.84)), gap = (B.w - each * q) / (each - 1);
  const from = k => (rows > 1 && k >= each ? Math.log(3) : 0), climb = tall - foot - q + (wide ? 0 : 18), unit = climb / Math.log(MOST / FIRST), floor = k => B.y + (Math.floor(k / each) + 1) * tall - foot - q + (k >= each ? 12 : 0);
  const topOf = (n, k) => floor(k) - (Math.log(n / FIRST) - from(k)) * unit, partsAt = (y, k) => Math.round(clamp(FIRST * Math.exp((floor(k) - y) / unit + from(k)), FEWEST, MOST));
  const finer = Math.max(1, HAND / unit), line = topOf(LAST, LINE - 1), rests = k => (k === LINE - 1 ? RESTS : 0);
  const pulled = (k, y, d) => { const h = (y - line) * finer + Math.sign(y - line) * rests(k) + d; return clamp(line + Math.sign(h) * Math.max(0, Math.abs(h) - rests(k)) / finer, topOf(MOST, k), topOf(FEWEST, k)); };
  const spent = (k, y) => (y - line) * finer + Math.sign(y - line) * rests(k), reach = (k, y, d) => clamp(d, spent(k, topOf(MOST, k)) - spent(k, y), spent(k, topOf(FEWEST, k)) - spent(k, y));   // how far the hand can go before the machine that hung at y has all the parts it can have, or the fewest
  const step = (k, n) => unit / n * 1.02 * finer + (n === LAST ? rests(k) : 0);   // as far as the hand goes for one part more
  return { wide, each, q, gap, topOf, partsAt, pulled, reach, step };
}
/* which part a click means to mend: the nearest that is wrong, or was, within so many pixels; but a click on gold means the gold, and mends nothing beside it */
export function meant(marked, p, pad) {
  const [e, d] = marked.reduce((b, e) => { const d = Math.hypot(Math.max(e.x - p[0], 0, p[0] - e.x - e.w), Math.max(e.y - p[1], 0, p[1] - e.y - e.t)); return d <= (e.what === 'better' ? 0 : pad) && (!b || d < b[1] || (d === b[1] && b[0].what === 'better')) ? [e, d] : b; }, null) ?? [];
  return e && e.what !== 'better' ? e : null;
}
/* how much of what is wrong in a machine was wrong in its maker already, by how much of the square it fills */
export function handed(made, k) {
  let all = 0, down = 0;
  for (const [id, what] of made[k].how) if (what === 'wrong') { const a = PLAN[id].w * PLAN[id].h; all += a; if (made[k - 1].how.get(placeIn(id, made[k - 1].parts)) === 'wrong') down += a; }
  return all ? down / all : 0;
}
let at0 = [0, 0];   // where the hand was put down
const hung = [];   // where each was when it was taken

export default {
  engine, two: true, better: null,
  get start() { return H.begin([0, 1]); },
  input: (u, v) => { const s = H.state(u, v), [lucky, world] = WORLDS[s.turn % WORLDS.length]; return { ...asInput(s.parts, s.mended), lucky, world }; },
  read: (o, say) => { const v = o.values, n = o.made.filter(m => m.works).at(-1).parts; return { reads: [[whole(v.works), 'works', v.works < LINE], [whole(n), 'parts', n < LAST], [whole(v.mended), 'mended', v.mended > MENDS]], score: null, said: say(v.mended ? 'labels.gave' : 'labels.alone', { n: whole(n), mended: whole(v.mended) }) }; },
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, { wide, each, q, gap, topOf, partsAt, pulled, reach, step } = hangs(B);
    const X = k => B.x + (k % each) * (q + gap), Y = o.made.map((m, k) => { const n = `m${k}`; return h.held === n ? h.ease(n, h.s.raw, 1e-6) : h.ease(n, topOf(m.parts, k), 0.12); }), cut = wide ? 1 : 0.7, grip = h.held?.startsWith('m') ? +h.held.slice(1) : h.held && h.s.tap?.pulls ? h.s.tap.k : -1;
    if (!h.held) h.s.tap = null;
    /* what the last has to reach */
    const goal = topOf(LAST, LINE - 1), g0 = wide ? X(LINE - 2) - gap * 0.7 : X(LINE - 1) - gap - 6, there = h.ease('there', o.passes ? 1 : 0, 0.3);
    g.line([[g0, goal], [B.x + B.w + (wide ? 14 : 6), goal]], P.accent, 1.4, there > 0.5 ? null : [5, 5], 0.8);
    /* the ways between them: the steeper, the hastier */
    o.made.forEach((m, k) => { if (!k) return; const a = [X(k - 1) + q, Y[k - 1] + q / 2], b = [X(k), Y[k] + q / 2], hot = m.never ? 0 : h.ease(`h${k}`, clamp((m.haste - 1.4) / 1.6, 0, 1), 0.1); const way = pts => g.line(pts, m.never ? P.faint : tint([mix(150, HOT[0], hot), mix(148, HOT[1], hot), mix(142, HOT[2], hot)]), m.never ? 1.2 : 2 + 2.5 * hot, m.never ? [2, 5] : null);
      if (k % each) way([[a[0] + 5, a[1]], [b[0] - 5, b[1]]]);
      else { const out = g.W - a[0], up = 4 + 10 * hot; way([[a[0] + 5, a[1]], [g.W + 2, a[1] - up * out / 24]]); way([[-2, b[1] + up * b[0] / 24], [b[0] - 5, b[1]]]); } });   // where a row ends the way goes out at the side of the page, and comes in again on the other

    /* the machines */
    const marked = [];
    o.made.forEach((m, k) => {
      const x = X(k), y = Y[k], here = h.ease(`a${k}`, m.never ? 0 : 1, 0.12 + 0.05 * k);
      if (here < 1) g.frame(x, y, q, q, P.quiet, 1, 0.55 * (1 - here));
      if (here < 1) { c.save(); c.globalAlpha = 1 - here; c.fillStyle = '#f5f2eb'; for (let d = 6; d < q; d += 12) { c.fillRect(x + d, y - 1, 6, 3); c.fillRect(x + d, y + q - 2, 6, 3); c.fillRect(x - 1, y + d, 3, 6); c.fillRect(x + q - 2, y + d, 3, 6); } c.restore(); }
      if (!m.how) return;
      const late = grip >= 0 && k > grip ? 0.08 + 0.06 * (k - grip) : 0.08 + 0.03 * k, broken = h.ease(`b${k}`, m.works ? 0 : 1, 0.2), up = [];
      const paint = ([id, what]) => {
        const p = PLAN[id], bad = h.ease(`w${k}.${id}`, what === 'wrong' ? 1 : 0, late), good = h.ease(`g${k}.${id}`, what === 'better' ? 1 : 0, late), w = p.w * q - cut, t = p.h * q - cut, a = grey(LIGHT[id]);
        c.save(); c.globalAlpha = here * (1 - 0.35 * broken * (1 - bad)); c.translate(x + (p.x + p.w / 2) * q, y + (p.y + p.h / 2) * q); if (bad > 0.01) c.rotate(bad * (hash(id + 40 * k) < 0.5 ? -1 : 1) * 0.13);
        c.fillStyle = tint(a.map((v, j) => mix(mix(v, HOT[j], bad), GOLD[j], good))); c.fillRect(-w / 2, -t / 2, w, t);
        if (what === 'mended') { c.strokeStyle = P.accent; c.lineWidth = 2; c.strokeRect(-w / 2 + 1, -t / 2 + 1, w - 2, t - 2); }
        c.restore();
        if (what) marked.push({ k, id, what, x: x + p.x * q, y: y + p.y * q, w, t });
      };
      for (const e of m.how) if (e[1] === 'wrong') up.push(e); else paint(e);
      up.forEach(paint);   // what is wrong lies on top, for it stands a little askew
    });

    /* what the hand finds: a machine, to pull; and on it what is wrong, to mend */
    const TURNS = 8, thumb = wide ? 13 : 20, onDot = p => o.made.some((_, k) => k && Math.hypot(p[0] - X(k) - q / 2, p[1] - Y[k]) < thumb);
    const pull = (st, k, d) => { st.raw = pulled(k, hung[k], d); st.dot = hung[k] + reach(k, hung[k], d); st.parts = st.parts.map((n, j) => (j === k - 1 ? partsAt(st.raw, k) : n)); };
    o.made.forEach((m, k) => {
      if (!k) return;
      const at = [X(k) + q / 2, topOf(m.parts, k)], to = ([, y], st) => { const d = y - hung[k]; if (!wide && !st.dab && !d) st.dab = { red: onDot(at0) ? meant(marked, at0, 14) : null, was: st.parts, pulls: false }; if (st.dab && Math.abs(d) >= TURNS) st.dab.pulls = true; pull(st, k, d); };
      if (grip !== k) hung[k] = at[1];
      h.hold(`m${k}`, { at, on: [X(k) - 4, Y[k] - (wide ? 12 : 20), q + 8, q + (wide ? 16 : 24)], near: p => { at0 = p; return p[0] >= X(k) - 4 && p[0] <= X(k) + q + 4 && p[1] >= Y[k] - (wide ? 12 : 20) && p[1] <= Y[k] + q + 4; }, by: [0, step(k, m.parts)], to });
    });
    const pad = wide ? 1.5 : 14, toMend = marked.filter(e => e.what !== 'better').map(e => ({ ...e, dead: e.what === 'wrong' && !o.made[e.k].works }));
    const nearest = p => { const e = onDot(p) ? null : meant(marked, p, pad); return e && `w${e.k}.${e.id}`; };
    const mend = (st, e) => { const is = st.mended.filter(([a, up]) => { let j = e.id; while (j >= 0 && j !== up) j = PLAN[j].up; return !(a === e.k + 1 && j === up); }); st.mended = is.length < st.mended.length ? is : e.dead ? st.mended : [...st.mended, [e.k + 1, e.id]].slice(-HANDS); };   // in a machine that builds nothing a mend would change nothing: there red is no more than the machine, to be pulled, and shows where it came from
    /* a finger finds what is red from further off than a mouse does, and so may mean the machine: if it goes on up or down (TURNS), it pulls that, and nothing was mended */
    /* the dot comes before what lies under it, for a pull; but a finger that only touches it means the red there, which is mended as it lets go */
    if (!h.held && h.s.dab) { const { red, was, pulls } = h.s.dab; h.s.dab = null; if (red && !pulls) { h.s.parts = was; mend(h.s, { ...red, dead: red.what === 'wrong' && !o.made[red.k].works }); setTimeout(() => dispatchEvent(new Event('resize'))); } }
    const touch = e => ([, y], st) => {
      const t = st.tap;
      if (!t) { st.tap = { k: e.k, y, was: st.mended, pulls: false, from: 0 }; mend(st, e); return; }
      const d = y - t.y;
      if (!t.pulls && Math.abs(d) >= TURNS) { t.pulls = true; t.from = d; st.mended = t.was; }
      if (t.pulls) pull(st, t.k, d - t.from);
    };
    for (const e of toMend) { const at = [e.x + e.w / 2, e.y + e.t / 2]; h.hold(`w${e.k}.${e.id}`, { at, on: [e.x, e.y, e.w, e.t], near: p => nearest(p) === `w${e.k}.${e.id}`, by: [0, 0], ...(wide && !e.dead ? { press: st => mend(st, e) } : { to: touch(e) }) }); }
    if (h.s.tap?.pulls) h.hold(h.held, { at: [0, 0], near: () => false, to: touch(h.s.tap) });   // what was red there may have gone while it is pulled

    /* where it came from, and all that has it from there */
    const on = grip < 0 && marked.find(e => h.over === `w${e.k}.${e.id}`);
    if (on) {
      let { k, id } = on;
      if (on.what === 'wrong') while (k > 1) { const p = placeIn(id, o.made[k - 1].parts); if (o.made[k - 1].how.get(p) !== 'wrong') break; k--; id = p; }
      const p = PLAN[id], mid = [];
      for (let j = k; j < LINE; j++) if (o.made[j].how) { const r = [X(j) + p.x * q, Y[j] + p.y * q, p.w * q, p.h * q]; if (j > k && ![...o.made[j].how].some(([e, what]) => what === 'wrong' && PLAN[e].x + PLAN[e].w / 2 > p.x && PLAN[e].x + PLAN[e].w / 2 < p.x + p.w && PLAN[e].y + PLAN[e].h / 2 > p.y && PLAN[e].y + PLAN[e].h / 2 < p.y + p.h)) break; mid.push(r); }
      mid.forEach((r, j) => { if (j && (wide || (k + j) % each)) { const a = mid[j - 1]; g.line([[a[0] + a[2] + 3, a[1] + a[3] / 2], [r[0] - 3, r[1] + r[3] / 2]], P.accent, 1.4, null, 0.9); } });
      mid.forEach(r => g.frame(r[0] - 3, r[1] - 3, r[2] + 5, r[3] + 5, P.accent, 2));
    }
    /* the blue dot on each: here it is pulled. It goes with the hand all the way; where the machine rises less than that, a line holds the two together, and the dot comes home when it is let go */
    o.made.forEach((m, k) => { if (!k) return; const big = h.over === `m${k}`, x = X(k) + q / 2, away = h.ease(`dot${k}`, grip === k ? Math.max(11, h.s.dot) - Y[k] : 0, grip === k ? 1e-6 : 0.12), y = Y[k] + away; if (Math.abs(away) > 1) { g.line([[x, Y[k]], [x, y]], '#f5f2eb', 5); g.line([[x, Y[k]], [x, y]], P.accent, 2); } g.dot(x, y, big ? 10 : 8.5, '#f5f2eb'); g.dot(x, y, big ? 7.5 : 6, P.accent); });

    /* the names */
    const stop = o.made.findIndex(m => m.how && !m.works), gold = o.made.findIndex(m => m.better > 0);
    /* on a narrow page what is better makes way for what is wrong beside it, and is not said where there is no room for both */
    const wideOf = text => { c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; const w = c.measureText(text).width; c.restore(); return w; }, saidAt = k => clamp(X(k) + q / 2, B.x + 58, B.x + B.w - 58), why = B.w > 720 ? `, ${say('labels.broken')}` : '', half = wideOf(say('labels.better')) / 2;
    /* one that builds nothing still says how many parts it has, before what is wrong with it: that is what the hand sets. On a narrow page there is room for the count alone, and the line below says what is wrong */
    const count = stop > 0 ? (wide ? whole(o.made[stop].parts) : say('labels.first', { n: whole(o.made[stop].parts) })) : '', long = wideOf(count + why), from = stop > 0 ? (wide ? clamp(X(stop) + q / 2 - long / 2, B.x - 26, B.x + B.w + 26 - long) : saidAt(stop) - long / 2) : 0;
    const until = !wide && stop === gold + 1 && stop % each ? saidAt(stop) - wideOf(say('labels.nothing')) / 2 - 10 - half : Infinity;
    o.made.forEach((m, k) => {
      const x = X(k) + q / 2, y = Y[k] + q + 7, near = saidAt(k);
      if (k === stop) { lab(from, y, count, 'l', true); lab(from + wideOf(count), y, why, 'l', true, P.hot); lab(wide ? x : near, y + 16, say('labels.nothing'), 'c', true, P.hot); }
      else { lab(x, y, k ? whole(m.parts) : say('labels.first', { n: FIRST }), 'c', !k || k === LINE - 1, m.never ? P.quiet : null); if (k === gold && Math.min(near, until) - half >= B.x) lab(Math.min(near, until), y + 16, say('labels.better'), 'c', true, '#a06a14'); }
    });
    lab(g0, goal - 20, say('labels.goal'), 'l', false, P.accent);
    const wy = wide ? B.y : B.y + B.h - 4; h.way(B.x, wy, say('labels.wrong'), 'blocks/stack.gate'); h.way(wide ? B.x : B.x + B.w, wide ? wy + 26 : wy, say('labels.plan'), 'chip/real.chip', wide ? 'l' : 'r');
    const v = o.values, n = o.made.at(-1).parts;
    if (!o.passes) saying(stop > 0 ? say(handed(o.made, stop) > 0.5 ? 'labels.handed' : 'labels.stops', { n: stop + 1 }) : n < LAST ? say('labels.few', { n: whole(n) }) : say('labels.much', { n: whole(v.mended) }));
  })
};
