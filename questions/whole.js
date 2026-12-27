/* A crowd of parts round the one who counts their votes, and under them the ground that is made of what the whole said, try
   after try: solid where it was right, a hole where it was wrong. The hand pulls the crowd wider, or its parts larger, or
   lets the count be counted; it breaks a part for good; and it runs along the ground, to see who said what in any one try.
   The second time all the parts hang on one supply, and go wrong together: it can be cut into several. */
import engine, { asInput, BEST, COUNTERS, FAILS, MOST, PLAIN, SUPPLIES, TRIES, tryOf, WORST } from '../engines/vote.js';
import { runEngine } from '../engines/contract.js';
import { hands } from '../kit/hands.js';
import { big, whole } from '../kit/say.js';
import { word } from '../words/index.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), HALL = 5.4, NEAR = 0.25, SHOWN = 0.5;   // how far the crowd can reach, in plain parts
/* a crowd in a half circle, in widths of a part: the room its counters take, and how far n parts reach beyond it, as a hand
   pulls it, a little at a time */
const roomOf = counters => [1.4, 1.85, 2.35][(counters - 1) / 2], reach = n => 1 + 0.61 * (Math.sqrt(n) - 1), odd = n => 2 * Math.round((n - 1) / 2) + 1, sizeOf = part => (PLAIN / part) ** 0.25, partOf = size => clamp(PLAIN / size ** 4, BEST, WORST);
/* a small crowd is drawn larger, so that it fills its hall; as it grows, all of it is drawn smaller, a little at a time. How
   far it reaches on the page, as a share of the hall, from how far it reaches in plain parts, and back; top: what fills the
   hall, more than that where counters came to a crowd that filled it already, for nobody is sent away */
const shown = (far, top) => Math.min(1, far / top) ** SHOWN, farOf = (share, top) => top * clamp(share, 0, 1) ** (1 / SHOWN);
const crowdOf = r => clamp(((r - 1) / 0.61 + 1) ** 2, 1, MOST);
function seatsOf(crowd, counters) {
  const n = odd(crowd), r0 = roomOf(counters), wide = reach(crowd), rows = Math.max(1, Math.floor(wide + 0.15)), at = Array.from({ length: rows }, (_, k) => (rows > 1 ? r0 + 0.5 + (wide - 1) * k / (rows - 1) : r0 + wide - 0.5)), all = at.reduce((a, b) => a + b, 0), seats = [];
  let left = n, sum = all;
  for (const r of at) { const m = Math.round(left * r / sum); left -= m; sum -= r; for (let k = 0; k < m; k++) seats.push({ r, along: (k + 0.5) / m }); }
  return seats.sort((a, b) => a.along - b.along || a.r - b.r);
}
/* who sits where: a part that comes takes the place that moves the others least, and nobody changes places with anybody. So a
   part that is broken stays the same one, and about where it was, however many there are */
const seated = [[]], home = [], strays = order => order.reduce((far, id, k) => Math.max(far, home[id] === undefined ? 0 : Math.abs((k + 0.5) / order.length - home[id])), 0);
for (let n = 1; n <= MOST; n++) { const ways = Array.from({ length: n }, (_, k) => seated[n - 1].toSpliced(k, 0, n - 1)), best = ways.reduce((a, b) => (strays(b) < strays(a) - 1e-9 ? b : a)); seated.push(best); if (n <= 5) best.forEach((id, k) => { home[id] = (k + 0.5) / n; }); else home[n - 1] = (best.indexOf(n - 1) + 0.5) / n; }
/* the supply each part hangs on, by the part */
const groupsOf = (seats, cuts) => { const out = []; for (const e of seats) out[e.id] = cuts.filter(c => c < e.along).length; return out; };
/* the seats there are, each with who sits on it; one that is broken takes the seat that lies nearest to where it was broken (spots), as far out in the crowd and as far round */
const spotOf = (e, s) => { const far = e.r / (roomOf(s.counters) + reach(s.crowd)); return [far * Math.cos(Math.PI * e.along), far * Math.sin(Math.PI * e.along)]; };
function crowdIn(s) {
  const seats = seatsOf(s.crowd, s.counters), taken = new Set(); seats.forEach((e, k) => { e.id = seated[seats.length][k]; });
  for (const id of s.broken) {
    const now = seats.find(e => e.id === id), spot = s.spots[id]; if (!now || !spot) continue;
    const off = e => (taken.has(e) ? 9 : Math.hypot(...spotOf(e, s).map((x, k) => x - spot[k]))), to = seats.reduce((a, b) => (off(b) < off(a) - 1e-9 ? b : a));
    now.id = to.id; to.id = id; taken.add(to);
  }
  return seats;
}
const H = hands('whole', { crowd: 5, size: 1, counters: 1, broken: [], spots: {}, cuts: [], at: 0, turned: null, points: null, fresh: null }, (u, v, s) => { s.crowd = 1 + 48 * u; s.size = 1 + 0.4 * v; s.broken = u > 0.5 ? [1] : []; });
/* it opens at a try worth a look: one part was wrong and the whole was not */
const opening = visit => { for (let t = 40; t < TRIES; t++) { const o = tryOf(t, { part: PLAIN, counters: 1, shared: visit % 2 ? FAILS : 0, groups: Array(visit % 2 ? 9 : 5).fill(0), broken: [] }, visit); if (!o.wrong && o.parts.filter(Boolean).length === 1) return t; } return 0; };
/* what the hand did to the supply is shown at work: the next try in which one of them failed, and which went wrong by it where
   it made the whole worse, or came right where it made it better; if there is none, one that is wrong, or any. The ground
   keeps which tries were wrong a moment before, until something else is touched */
const stateOf = s => [s.crowd, s.size, s.counters, s.broken, s.cuts].join('/');
function recut(s, i, cuts) {
  const seats = crowdIn(s), had = s.cuts.length, look = () => { const all = { part: i.part, counters: i.counters, shared: i.shared, groups: groupsOf(seats, s.cuts), broken: s.broken }; return { tries: Array.from({ length: TRIES }, (_, t) => tryOf(t, all, s.turn)), whole: runEngine(engine, { part: i.part, counters: i.counters, shared: i.shared, ...asInput(all.groups, s.broken.filter(j => j < seats.length)) }).values.whole }; };
  const was = look(); s.cuts = cuts; const now = look(), worse = now.whole > was.whole * 1.001, next = Array.from({ length: TRIES }, (_, k) => (s.at + k) % TRIES).filter(t => now.tries[t].out.slice(0, cuts.length + 1).filter(Boolean).length === 1);
  s.at = next.find(t => now.tries[t].wrong === worse && was.tries[t].wrong !== worse) ?? next.find(t => now.tries[t].wrong) ?? next[0] ?? s.at;
  s.turned = { of: stateOf(s), nth: (s.turned?.nth ?? 0) + 1, was: was.tries.map(o => o.wrong), worse: worse && cuts.length > had, at: s.at };
}
/* a part and the whole said on one measure, so that one sees which is wrong more seldom; and nobody counts very far */
const oneIn = p => word('lab.numbers.oneIn', { n: big(1 / p < 1e3 ? Math.round(1 / p) : +(1 / p).toPrecision(1)) }).replaceAll(' ', '\u00a0');
/* what is missing, where the line says it is not there yet and no number does */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
const dragging = text => queueMicrotask(() => { const e = document.querySelector('.ask-drag'); if (e && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; const again = H.s.turn % 2; H.s.at = opening(H.s.turn); return [(again ? 8 : 4) / 48, 0]; },
  input: (u, v) => { const s = H.state(u, v), seats = crowdIn(s); return { part: partOf(s.size), counters: s.counters, shared: s.turn % 2 ? FAILS : 0, ...asInput(groupsOf(seats, s.cuts), s.broken.filter(j => j < seats.length)) }; },
  read: (o, say, i) => ({ reads: [[oneIn(o.values.whole), 'whole', o.often], [oneIn(i.part), 'part'], [whole(o.values.price), 'price']], score: null, said: say('labels.gave', { n: whole(o.values.copies), price: whole(o.values.price) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { c, P, B, lab } = g, st = h.s, wide = B.w > 560, rows = wide ? 5 : 10, cols = TRIES / rows, cell = B.w / cols, by = B.y + B.h - rows * cell, base = by - 46, hall = Math.min(base - B.y - 18, B.w / 2 - 4), cx = B.x + B.w / 2;
    const seats = crowdIn(st), n = seats.length, groups = groupsOf(seats, st.cuts), broken = st.broken.filter(j => j < n), all = { part: i.part, counters: i.counters, shared: i.shared, groups, broken };
    const go = (k, to, held) => h.ease(k, to, h.held === held ? 1e-6 : 0.1);   // at once what the hand holds, and all else in its own time
    const size = go('size', st.size, 'better'), room = go('room', h.held === 'counters' ? st.room : roomOf(st.counters), 'counters'), far = go('reach', reach(st.crowd), 'crowd'), wideness = room + far, top = st.top = ['crowd', 'better'].includes(h.held) ? st.top : go('top', Math.max(HALL, st.size * (roomOf(st.counters) + reach(st.crowd)))), R = hall * shown(size * wideness, top), q = R / wideness, r1 = Math.min(0.34 * q, 15), round = (0.4 + 0.22 * clamp((8 - crowdOf(far)) / 4, 0, 1)) * q, spot = (r, along) => [cx - r * Math.cos(Math.PI * along), base - r * Math.sin(Math.PI * along)];

    /* the ground: every try there was */
    g.box(B.x, by, B.w, rows * cell, P.ink, 0.86);
    const turned = st.turned?.of === stateOf(st) ? st.turned : null, come = turned ? h.ease(`turned${turned.nth}`, 1, 0.4) : 1, hole = (t, k) => g.box(B.x + (Math.floor(t / rows) + (1 - k) / 2) * cell, by + (t % rows + (1 - k) / 2) * cell, k * cell, k * cell, P.hot);
    let holes = 0; for (let t = 0; t < TRIES; t++) { const wrong = tryOf(t, all, st.turn).wrong, was = turned ? turned.was[t] : wrong; if (wrong) holes++; if (wrong || was) hole(t, wrong === was ? 1 : wrong ? come : 1 - come); if (turned?.worse && wrong && !was) g.frame(B.x + Math.floor(t / rows) * cell - 1, by + t % rows * cell - 1, cell + 2, cell + 2, '#f5f2eb', 1.6, come); }   // those that went wrong by the cut stand out
    const holds = h.ease('holds', o.passes ? 1 : 0, 0.3); if (holds > 0) g.line([[cx - B.w / 2 * holds, by], [cx + B.w / 2 * holds, by]], P.accent, 3);   // it can be stood on, all the way
    const now = tryOf(st.at, all, st.turn), mark = [B.x + (Math.floor(st.at / rows) + 0.5) * cell, by + (st.at % rows + 0.5) * cell];

    /* the supply round them, in as many pieces as it was cut into */
    const rim = R + 15, ends = [0, ...st.cuts, 1];
    if (i.shared) ends.slice(1).forEach((to, k) => { const a = Math.PI * (1 + ends[k]) + (k ? 7 / rim : 0), b = Math.PI * (1 + to) - (k < st.cuts.length ? 7 / rim : 0); c.save(); c.lineWidth = 9; c.lineCap = 'butt'; c.strokeStyle = now.out[k] ? P.quiet : P.warm; if (now.out[k]) { c.globalAlpha = 0.5; c.setLineDash([3, 5]); } c.beginPath(); c.arc(cx, base, rim, a, b); c.stroke(); c.restore(); });
    /* the parts, each with what it said in this one try; a broken one is empty, in two halves */
    const hover = h.over === 'part' && st.near;
    for (const e of seats) [e.x, e.y] = spot((h.ease(`r${e.id}`, e.r - roomOf(st.counters), 0.12) + room) * q, h.ease(`a${e.id}`, e.along, 0.12));
    /* its vote goes to whoever counts: a thread, red for a wrong one, and thinner the more there are */
    for (const wrong of [false, true]) for (const e of seats) if (now.parts[e.id] === wrong) g.line([[e.x, e.y], [cx, base]], wrong ? P.hot : P.ink, wrong ? 2 : 1.4, null, wrong ? 0.75 : 0.12 + 0.3 / Math.sqrt(n));
    seats.forEach(e => {
      const { id: j, x, y } = e, r = e.round = Math.min(round, Math.max(4, 0.48 * seats.reduce((a, b) => (b === e ? a : Math.min(a, Math.hypot(b.x - x, b.y - y))), 99)));   // on their way to new places they make room, and never lie on each other
      if (broken.includes(j)) g.dot(x, y, r + 1, '#f5f2eb'); else if (!now.parts[j]) g.dot(x, y, r, '#f5f2eb');   // no thread shows through
      if (broken.includes(j)) for (const k of [0, 1]) { const a = Math.PI * (k - 0.3), m = 2.4; c.beginPath(); c.arc(x + m * Math.cos(a + Math.PI / 2), y + m * Math.sin(a + Math.PI / 2), r - 1.6, a, a + Math.PI); c.closePath(); c.strokeStyle = P.hot; c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke(); } else g.dot(x, y, r, now.parts[j] ? P.hot : P.ink, now.parts[j] ? 1 : 0.5);
    });
    /* and who counts, joined to that try in the ground */
    const heads = i.counters === 1 ? [[0, 0]] : now.count.map((_, k) => { const a = Math.PI * (0.12 + 0.76 * k / (i.counters - 1)), r = i.counters === 3 ? 0.9 : 1.45; return [-r * Math.cos(a), -r * Math.sin(a)]; });
    heads.forEach(([x, y], k) => { const p = [cx + x * q, base + y * q], r = r1; if (i.counters > 1) g.line([p, [cx, base]], P.ink, 1.4, null, 0.5); g.box(p[0] - r, p[1] - r, 2 * r, 2 * r, now.count[k] ? P.hot : P.ink); });
    g.line([[cx, base + (i.counters > 1 ? 0 : r1)], [cx, by - 9], [mark[0], by - 9], [mark[0], mark[1] - cell / 2 - 5]], P.ink, 1.4, null, 0.6);

    /* what the hand finds */
    const top_ = [cx, base - (room - NEAR) * q], off = p => Math.hypot(p[0] - top_[0], p[1] - top_[1]);   // the dot of the counters lies close under a part: whichever is nearer is meant
    const who = p => { const k = seats.findIndex(e => { const d = Math.hypot(p[0] - e.x, p[1] - e.y); return d < Math.max(round + 2, 12) && d < off(p); }); st.near = k + 1; return k; }, mend = (s, k) => { s.spots = { ...s.spots, [k]: spotOf(seats.find(e => e.id === k), s) }; s.broken = s.broken.includes(k) ? s.broken.filter(j => j !== k) : [...s.broken, k]; };
    h.hold('part', { at: null, on: [cx - R, base - R, 2 * R, R], near: p => who(p) >= 0, press: (s, p) => mend(s, p ? seats[who(p)].id : Math.max(0, [...seats.keys()].findIndex(j => !s.broken.includes(j)))) });
    if (hover && seats[hover - 1]) g.ring(seats[hover - 1].x, seats[hover - 1].y, round + 3, P.accent, 2);
    if (i.shared) {
      const widest = ends.slice(1).reduce((a, to, k) => (to - ends[k] > a[1] - a[0] + 1e-6 ? [ends[k], to] : a), [0, 0]), next = (widest[0] + widest[1]) / 2, can = st.cuts.length < SUPPLIES - 1;
      const on = p => Math.abs(Math.hypot(p[0] - cx, p[1] - base) - rim - 3) < 17 && p[1] < base - 10, along = p => clamp(Math.acos(clamp((cx - p[0]) / Math.hypot(p[0] - cx, p[1] - base), -1, 1)) / Math.PI, 0.03, 0.97), cutAt = a => st.cuts.find(e => Math.abs(e - a) * Math.PI * rim < 14);
      /* the mark that cuts comes to the hand, and stays where that left it; over a cut it is the piece that would join it again */
      const over = h.over?.startsWith('supply'), met = over ? cutAt(st.points) : undefined, to = st.points !== null && cutAt(st.points) === undefined ? st.points : next;
      h.hold('supply', { at: null, on: [cx - rim - 8, base - rim - 8, 2 * rim + 16, rim], near(p) { if (!on(p)) { st.fresh = null; return false; } st.points = along(p); if (!can && cutAt(st.points) === undefined) return false; if (cutAt(st.points) !== st.fresh) st.fresh = null; this.name = `supply ${Math.round(st.points * 400)}`; return true; },   // by another name at every place, so that it is drawn again there
        press: (s, p) => { const a = p ? along(p) : to, there = p ? cutAt(a) : undefined; if (there === undefined && !can) { if (!p) recut(s, i, []); return; } recut(s, i, there !== undefined ? s.cuts.filter(e => e !== there) : [...s.cuts, a].sort((x, y) => x - y)); s.fresh = there === undefined ? a : null; h.ease(`turned${s.turned.nth}`, 0); } });
      if (met !== undefined && met !== st.fresh) { c.save(); c.lineWidth = 9; c.strokeStyle = P.accent; c.beginPath(); c.arc(cx, base, rim, Math.PI * (1 + met) - 7 / rim, Math.PI * (1 + met) + 7 / rim); c.stroke(); c.restore(); }
      const shows = h.ease('mark', can && met === undefined ? 1 : 0, 0.08);
      if (can && met === undefined) { const x = h.ease(`to${st.turned?.nth}`, to, 0.05); for (const [tone, w] of [['#f5f2eb', 8], [P.accent, over ? 7 : 6]]) g.line([spot(rim - 13, x), spot(rim + 13, x)], tone, w, null, shows); }
    }
    h.hold('try', { at: mark, on: [B.x - 6, by - 14, B.w + 12, rows * cell + 28], jumps: true, by: [cell, cell], to: ([x, y], s) => { s.at = clamp(Math.floor((x - B.x) / cell), 0, cols - 1) * rows + clamp(Math.floor((y - by) / cell), 0, rows - 1); } });
    g.ring(...mark, cell / 2 + 5, '#f5f2eb', 5); g.ring(...mark, cell / 2 + 5, P.accent, 2.6);
    /* wider: more parts of the same kind; the other end: the same parts, larger and better; the middle: more who count */
    const knobs = [[cx - R, base], [cx + R, base], top_], across = r => hall * shown(size * (r + far), top) * (r - NEAR) / (r + far);
    h.hold('counters', { at: knobs[2], near: p => (off(p) < 34 && seats.every(e => Math.hypot(p[0] - e.x, p[1] - e.y) >= off(p))) || (Math.abs(p[0] - cx) < 20 && p[1] > top_[1] && p[1] < base + 10), on: [cx - 20, top_[1] - 20, 40, Math.max(34, room * q + 8)], by: [0, q / 2], to: ([, y], s) => { let [a, b] = [roomOf(1), roomOf(COUNTERS)]; for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (across(m) < base - y) a = m; else b = m; } const r = (a + b) / 2; s.room = r; s.counters = [1, 3, 5].reduce((a, b) => (Math.abs(roomOf(b) - r) < Math.abs(roomOf(a) - r) ? b : a)); } });
    h.hold('better', { at: knobs[0], by: [q / 5, 0], to: ([x], s) => { const u = roomOf(s.counters) + reach(s.crowd); s.size = clamp(farOf((cx - x) / hall, top) / u, sizeOf(WORST), Math.min(sizeOf(BEST), top / u)); } });
    h.hold('crowd', { at: knobs[1], by: [q / 5, 0], to: ([x], s) => { s.crowd = crowdOf(farOf((x - cx) / hall, top) / s.size - roomOf(s.counters)); } });
    /* the two at the ends lie on the edge of the crowd: while a hand pulls at one, the other is out of sight, and is there again when it lets go */
    const seen = [h.ease('left', h.held === 'crowd' ? 0 : 1, 0.12), h.ease('right', h.held === 'better' ? 0 : 1, 0.12), 1];
    knobs.forEach((k, n) => { if (seen[n] > 0.02) { g.dot(...k, 10, '#f5f2eb', seen[n]); g.dot(...k, 7, P.accent, seen[n]); } });

    /* the names */
    if (wide) for (const [k, x, name, side] of [[0, cx - rim - 16, 'labels.better', 'r'], [1, cx + rim + 16, 'labels.more', 'l']]) lab(x, base - 8, say(name), side, false, `rgba(85, 88, 95, ${seen[k].toFixed(2)})`);
    else { lab(B.x, base + 18, say('labels.better')); lab(B.x + B.w, base + 18, say('labels.more'), 'r'); }
    g.box(cx - 5, base + 17, 10, 17, '#f5f2eb'); lab(cx, base + 18, say(i.counters > 1 || h.held === 'counters' ? 'labels.counters' : B.w > 330 ? 'labels.counter' : 'labels.count'), 'c');   // the line to the ground goes on under it
    lab(B.x, B.y + B.h + 5, say('labels.tries', { n: TRIES })); if (holes) lab(B.x + B.w, B.y + B.h + 5, say('labels.wrong'), 'r', false, P.hot);
    const aired = wide && hall + 200 < B.w / 2, [xl, xr, wy] = aired ? [cx - hall - 44, cx + hall + 44, base - hall * 0.55] : [B.x, B.x + B.w, B.y - 22], [al, ar] = aired ? ['r', 'l'] : ['l', 'r'];
    /* the name of the supply is a way out: it lies beside its arc and not over it, where a hand comes to cut */
    if (i.shared) { const off = (rim + 32) * Math.SQRT1_2, [x, y] = wide ? [cx - off, base - off - 8] : [xl, wy]; h.way(x, y, say(st.cuts.length ? 'labels.supplies' : 'labels.one', { n: st.cuts.length + 1 }), 'machine/real.supply', al); } else h.way(xl, wy, say('labels.eight'), 'machine/stack.package', al);
    if (!broken.length && !o.often) saying(say('labels.break'));
    if (o.often && o.miscounts && i.counters === 1) saying(say('labels.miscount'));
    /* where it is the supply that makes it wrong, and not the parts by themselves: how many of them it takes along */
    if (o.often && i.shared && runEngine(engine, { ...i, shared: 0 }).values.whole < o.values.whole / 2) { const tied = Math.max(...ends.slice(1).map((_, k) => groups.filter(g => g === k).length)); saying(say(tied < n ? 'labels.tied' : 'labels.tiedAll', { n: tied, all: n })); }
    if (o.often && turned?.worse && st.at === turned.at && now.wrong) { const took = groups.filter(g => now.out[g]).length, more = now.parts.filter(Boolean).length - took; saying(say(took > n / 2 ? 'labels.worse' : 'labels.worseMore', { n: took, all: n, more, supplies: ends.length - 1 })); }
    if (i.shared) dragging(say('labels.drag'));
    queueMicrotask(() => document.querySelectorAll('.ask-reads p').forEach((e, k) => { if (wide) e.style.width = '172px'; else e.style.flex = `${k ? 1 : 1.4} 1 0`; }));   // each number keeps its place, whatever it is
    h.way(xr, wy, say('labels.carry'), 'blocks/larger.carry', ar);
  })
};
