/* The block in the machine whose adders lie beneath the memory, Larger than life: what lies under one bank. At the back the ways
   come down from it, each over its control. A number falls, is caught, and runs forward past every row of adders; each row
   multiplies it by something of its own and adds it to its own total. A row is an answer. Everything that falls is read once.
   In front lies the time, to one scale: how long that one reading takes, and what as many answers take in memory that adds
   (places/adds/bank.js), a piece longer with every row.
   Nothing is played: the times are engines/under.js's, and every sum is really worked out there. Orange is a number on its way,
   as large as it is; blue is a part at work, cream remembers, grey waits.
   By hand: how many rows there are, which is how many answers the whole lab is asked for; and where the line lies between the controls and the adders. What a hand has set stays. */

import { createBuilder, createBalls, middle, mix, smooth } from '../stack/parts.js';
import under, { ABREAST, WAVES, AGAIN, fallen, ownOf, pass } from '../../engines/under.js';
import { controls, MOST } from '../../engines/data/beneath.js';
import { find } from '../../lab/atlas.js';
import { visitorsOwn } from '../../kit/visit.js';
import { first, onLevel } from '../../kit/touch.js';
import { labelsOf, part, word } from '../../words/index.js';

const K = 6.4e5, FLOAT = 5e5;          // drawn: as in places/adds/bank.js, its sister
const MORE = { floor: '#c7c8c8', bed: '#d2cec5', place: '#c6c2b8', step: '#bebab1', ink: '#a3a099', post: '#b98d63', mark: '#4a4d57', dim: '#b9cbf3', rest: '#c3beb3' };
export const STOPS = [256, 512, 1024], START = 1;   // the ways that can be set here; and how many answers are asked for before anybody has said so
export const RATE = 1;                 // drawn: ms in a second

/* where things stand: x from the left, z from the back to the front. The room under the bank is eleven places deep, for the controls and
   the rows together; a row keeps its place, counted from the front, wherever the line lies */
const HALF = 8, Y = 0.12, BACK = -5.9, PLACES = 11, PITCH = 0.8, DEEP = PLACES * PITCH, EDGE = BACK + DEEP, CELL = 1.72, xOf = i => -7.9 + CELL * (i + 0.5), END = -7.9 + CELL * ABREAST, TOTAL = [END + 0.28, HALF], zOf = j => EDGE - (j + 0.5) * PITCH, SLOTS = 9;
const HERE = 3.6, THERE = 4.42, FRONT = 4.95, LEFT = -HALF - 0.75, RIGHT = HALF + 0.75, POST = 1.45, LANES = 4, LINE = 0.09;
const lineOf = ways => BACK + DEEP * controls(ways), fits = ways => Math.min(SLOTS, Math.floor(PLACES * (1 - controls(ways)))), lanesOf = ways => Math.max(1, Math.min(LANES, Math.round(ways / 256)));
const FALL = 0.8, RUN = 0.32, SWEEP = 1.15, LEAVE = 1.7;   // drawn: s to fall, s for a place forward, s along a row, and for the answers to leave
const size = n => 0.05 * Math.cbrt(n);

const TILT = 0.88, AROUND = 0.463, UP = 0.066;   // how tall it is on the page against its width: what lies flat, and the bank that stands over it
export function view([x0, y0, x1, y1], { most, least, middle, unit }) {
  const high = Math.max(1, y1 - y0), wide = Math.max(least, Math.min(x1 - x0, most, high / 0.98 / (AROUND * 0.66 + UP))), deep = Math.max(0.66, Math.min(1.6, (high / wide - UP) / AROUND));
  const side = wide > x1 - x0 ? (x0 + x1) / 2 : Math.max(x0 + wide / 2, Math.min(x1 - wide / 2, middle));
  return { span: (RIGHT - LEFT) * 1.09 * K * unit / wide, center: [0, FLOAT + 0.35 * K, ((BACK - 0.62 + FRONT) / 2 * deep - 0.5) * K], tilt: TILT, turn: 0, wide, deep, at: [side, (y0 + y1) / 2] };
}

let now_ = null;   // the picture that is seen just now, for the hand (createGrip)
export function createUnder(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), b = createBuilder(stage, kit, group, MORE), at = (...box) => box.map(v => v * K), add = (tone, ...box) => b.add(tone, ...at(...box));
  scene.add(group);
  group.visible = false;
  const mine = visitorsOwn(), own = mine.own ?? 1;
  let ways = STOPS.reduce((a, w) => (Math.abs(w - (mine.ways ?? MOST)) < Math.abs(a - (mine.ways ?? MOST)) ? w : a)), want = START;
  add('floor', -70, 70, -0.4, 0, -60, 40);
  add('bed', LEFT, RIGHT, 0, Y, BACK - 0.25, FRONT);
  /* the ways and their controls, four lanes deep at most: each reaches as far as the line lets it */
  const posts = [], catches = [];
  for (let l = 0; l < LANES; l++) for (let i = 0; i < ABREAST; i++) { catches.push(b.add('contact')); posts.push(b.add('post')); }
  const bank = add('memory', -HALF, HALF, POST, POST + 0.35, BACK - 0.62, BACK + 0.12), line = b.add('mark'), ends = [b.add('mark'), b.add('mark')];
  /* a place for a row: its bed, its adders with a number of their own in each, the way its sum takes, and its total */
  const rows = Array.from({ length: SLOTS }, (_, j) => ({ j, place: b.add('place'), cells: Array.from({ length: ABREAST }, () => b.add('wait')), keeps: Array.from({ length: ABREAST }, () => b.add('memory')), sum: b.add('ink'), tray: b.add('step'), bar: b.add('work'), is: j < START ? 1 : 0, on: new Float32Array(ABREAST), total: 0, shown: 0 }));
  const times = [HERE, THERE].map(z => ({ z, bed: Array.from({ length: SLOTS }, () => b.add('step')), gone: Array.from({ length: SLOTS }, () => b.add('work')) }));
  b.done();
  const balls = createBalls(stage, group, (WAVES + 1) * (ABREAST + SLOTS) + SLOTS, 'moves', 0.32);

  /* t: seconds since the bank began to be read; over: since both were done; sent: the round before this, whose numbers fall next */
  let t = 0, q = [0, 0], done = 0, round = 0, share = controls(ways), presence = Array(LANES).fill(0).map((_, l) => (l < lanesOf(ways) ? 1 : 0)), scale = 0, deep = 1, small = false, fade = 1, stands = null, moving = false, seen = 0, long = 1, unit = 40, tells = null;
  const count = () => Math.min(want, fits(ways)), cost = (n = count(), w = ways) => under.run({ ways: w, answers: n, own }).values;
  const laneOf = k => k % lanesOf(ways), laneZ = l => BACK + DEEP * share * (l + 0.5) / lanesOf(ways), launch = k => k * cost().here / RATE / WAVES;
  const meets = (k, j) => launch(k) + FALL + (zOf(j) - laneZ(laneOf(k))) * RUN, begins = () => Math.max(0, FALL + (zOf(0) - laneZ(0)) * RUN + SWEEP - cost().here / RATE / WAVES), waveOf = k => round * WAVES + k;
  /* what a hand has changed begins at once from the beginning, so that every row has had the same numbers */
  function anew() { t = 0; q = [0, 0]; done = 0; fade = 0; stands = null; rows.forEach(r => { r.total = 0; }); }
  function setRows(n) { const to = Math.max(1, Math.min(fits(ways), n)); if (to === count()) return; want = to; anew(); tells?.('answers', to); }
  function setWays(w) { if (w === ways) return; ways = w; anew(); }
  const touchRow = j => setRows(j === count() - 1 ? j : j + 1), other = () => setWays(STOPS[(STOPS.indexOf(ways) + STOPS.length - 1) % STOPS.length]);
  function step(dt) {
    t += dt;
    const c = cost(), all = [c.here, c.there], from = begins();
    if (t > from) q = q.map((v, i) => Math.min(all[i], v + Math.min(dt, t - from) * RATE * (q[0] >= c.here ? 2 : 1)));   // what is still read there goes on a little quicker once all is done here
    for (const r of rows.slice(0, count())) { let total = 0; for (let k = 0; k < WAVES; k++) if (t > meets(k, r.j) + SWEEP) total = pass(waveOf(k), r.j, total).total; r.total = total; }
    if (q[0] >= c.here) done += dt;
    if (q[0] >= c.here && q[1] >= c.there && done > LEAVE + 1.4) { round = (round + 1) % 50; anew(); fade = 1; }
  }
  /* with less motion: a moment that stands, with numbers on every step of their way */
  function stand() { if (stands) return; anew(); t = Math.max(meets(1, 0), meets(0, 0) + SWEEP) + 0.45; fade = 1; const c = cost(); q = [c.here, c.there]; stands = true; for (const r of rows.slice(0, count())) { let total = 0; for (let k = 0; k < WAVES; k++) if (t > meets(k, r.j) + SWEEP) total = pass(waveOf(k), r.j, total).total; r.total = total; } }

  /* state: as the bank's (places/adds/bank.js) */
  function update({ level, dt, still, held, wide, deep: d }) {
    const grown = smooth(0.55, 1.75, level);
    group.visible = grown > 0;
    now_ = level > 1.95 ? api : null;
    if (!group.visible) return;
    scale = mix(0.03, 1, grown ** 1.5); deep = mix(1, d, grown); small = wide < 420; unit = wide / ((RIGHT - LEFT) * 1.09) || 40;
    group.scale.set(scale, scale, scale * deep);
    group.position.set(0, FLOAT * smooth(0.5, 1.4, level), 0);
    moving = !still && !held && level > 1.95;
    if (still && level > 1.95) stand(); else if (moving) for (let left = Math.min(dt, 2); left > 1e-6; left -= 0.05) step(Math.min(left, 0.05));
    const ease = s => (still ? 1 : 1 - Math.exp(-dt / s)), n = count(), c = cost();
    fade += (1 - fade) * ease(0.12);
    share += (controls(ways) - share) * ease(0.14);
    /* the controls, up to the line */
    const lanes = lanesOf(ways), edge = BACK + DEEP * share, depth = DEEP * share / lanes, lit = Array(LANES).fill(0);
    for (let k = 0; k < WAVES; k++) { const u = t - launch(k); if (u > FALL * 0.8 && u < FALL + 0.45) lit[laneOf(k)] = 1; }
    for (let l = 0; l < LANES; l++) {
      presence[l] += ((l < lanes ? 1 : 0) - presence[l]) * ease(0.14);
      const p = presence[l], z = BACK + depth * (l + 0.5), half = Math.min(depth / 2 - 0.08, 0.42);
      for (let i = 0; i < ABREAST; i++) { const k = l * ABREAST + i, x = xOf(i); b.set(catches[k], p > 0.03 && z < edge ? at(x - CELL / 2 + 0.1, x + CELL / 2 - 0.1, Y, Y + 0.32 * p, z - half, z + half) : null); b.set(posts[k], p > 0.03 && z < edge ? at(x - 0.07, x + 0.07, Y + 0.32, Y + 0.32 + (POST - 0.32) * p, z - 0.07, z + 0.07) : null); b.tint(catches[k], 'contact', 'work', lit[l] * 0.7 * fade); }
    }
    b.set(line, at(LEFT + 0.1, RIGHT - 0.1, Y, Y + 0.3, edge - LINE, edge + LINE));
    ends.forEach((e, i) => b.set(e, at(...(i ? [RIGHT - 0.35, RIGHT + 0.25] : [LEFT - 0.25, LEFT + 0.35]), Y, Y + 0.42, edge - 0.24, edge + 0.24)));
    /* the rows: those there are, and the room for more */
    const cap = fits(ways);
    for (const r of rows) {
      r.is += ((r.j < n ? 1 : 0) - r.is) * ease(0.16);
      const z = zOf(r.j), room = r.j < cap && z - PITCH * 0.44 > edge, on = r.is > 0.02 && z - 0.3 > edge ? r.is : 0, h = 0.36 * on;
      b.set(r.place, room ? at(-7.9, TOTAL[1], Y, Y + 0.03, z - PITCH * 0.45, z + PITCH * 0.45) : null);
      b.set(r.sum, on ? at(-7.8, TOTAL[0], Y + 0.03, Y + 0.09, z + 0.29, z + 0.36) : null);
      b.set(r.tray, on ? at(...TOTAL, Y, Y + 0.12 + 0.05 * on, z - 0.3, z + 0.3) : null);
      const left = done > 0 ? smooth(0.5, 0.1, done) : 1, full = r.total / 2200;
      r.shown += (full * left - r.shown) * ease(0.18);
      b.set(r.bar, on && r.shown > 0.04 ? at(TOTAL[0] + 0.08, TOTAL[0] + 0.08 + (TOTAL[1] - TOTAL[0] - 0.16) * Math.min(1, r.shown), Y + 0.17, Y + 0.42, z - 0.22, z + 0.22) : null);
      const keep = ownOf(r.j);
      let runs = 0;
      for (let i = 0; i < ABREAST; i++) {
        const x = xOf(i);
        let is = 0;
        for (let k = 0; k < WAVES; k++) { const u = t - meets(k, r.j); if (u > -0.08 && u < 0.1 + SWEEP * (i + 0.7) / ABREAST) is = 1; if (u > 0 && u < SWEEP) runs = 1; }
        r.on[i] += ((r.j < n ? is : 0) - r.on[i]) * ease(is ? 0.07 : 0.35);
        b.set(r.cells[i], on ? at(x - CELL / 2 + 0.09, x + CELL / 2 - 0.09, Y, Y + h, z - 0.3, z + 0.27) : null);
        b.tint(r.cells[i], 'wait', 'work', r.on[i]);
        b.set(r.keeps[i], on ? at(x - CELL / 2 + 0.16, x - CELL / 2 + 0.16 + 0.12 * Math.sqrt(keep[i]) + 0.04, Y + h, Y + h + 0.06 * on, z - 0.2, z + 0.17) : null);
      }
      b.tint(r.sum, 'ink', 'moves', 0.6 * runs);
    }
    /* the time, to one scale: one reading here; there one for each answer */
    const scaleTo = 15.4 / Math.max(19.6, c.here, c.there);
    long += (scaleTo - long) * (long === 1 ? 1 : ease(0.14));
    times.forEach(({ z, bed, gone }, w) => {
      const each = w ? AGAIN : c.here, many = w ? n : 1, gap = 0.035;
      for (let i = 0; i < SLOTS; i++) {
        const x0 = -7.7 + i * each * long, x1 = x0 + each * long, g = Math.max(0, Math.min(1, (q[w] - i * each) / each));
        b.set(bed[i], i < many ? at(x0 + (i ? gap : 0), x1 - gap, Y, Y + 0.06, z - 0.2, z + 0.2) : null);
        b.set(gone[i], i < many && g > 0.01 ? at(x0 + (i ? gap : 0), mix(x0 + gap, x1 - gap, g), Y, Y + 0.2, z - 0.2, z + 0.2) : null);
        b.tint(gone[i], w ? 'rest' : 'work', 'ink', w ? 0.7 : 0);
      }
    });
    /* numbers on their way */
    let m = 0;
    const put = (x, y, z, r) => { if (r > 0.001) balls.put(m++, x * K, y * K, z * K * deep, r * K * fade); }, bulge = u => smooth(0, 0.12, u) * smooth(1, 0.9, u);
    for (let k = 0; k < WAVES; k++) {
      const u = t - launch(k), z0 = laneZ(laneOf(k)), w = fallen(waveOf(k)), last = zOf(0) + 0.35, z = z0 + Math.max(0, u - FALL) / RUN;
      if (u > 0 && z < last) for (let i = 0; i < ABREAST; i++) put(xOf(i) + 0.3 * smooth(0, 0.6, z - z0), u < FALL ? mix(POST, 0.62, (u / FALL) ** 1.8) : mix(0.62, 0.74, smooth(0, 0.6, z - z0)), z, 1.25 * size(w[i]) * smooth(0, 0.15, u) * smooth(last, last - 0.4, z));
      for (const r of rows.slice(0, n)) { const s = (t - meets(k, r.j)) / SWEEP; if (s > 0 && s < 1) { const { along } = pass(waveOf(k), r.j), x = mix(-7.6, TOTAL[0] + 0.1, s); put(x, 0.55, zOf(r.j) + 0.32, size(along[Math.min(ABREAST - 1, Math.floor(s * ABREAST))]) * 0.9 * bulge(s)); } }
    }
    if (done > 0 && done < LEAVE) for (const r of rows.slice(0, n)) { const s = done / LEAVE; put(mix(TOTAL[0] + 0.5, RIGHT + 0.5, smooth(0.1, 1, s)), Y + 0.45, zOf(r.j), 0.24 * smooth(0, 0.15, s) * smooth(1, 0.8, s)); }
    const drawn = m; while (m < seen) balls.put(m++, 0, 0, 0, 0); seen = drawn;
    balls.mesh.scale.z = 1 / deep;
    balls.send();
    b.send();
  }
  const placed = (x, h, z) => [group.position.x + x * K * scale, group.position.y + h * K * scale, group.position.z + z * K * scale * deep];

  /* in words: what so many answers take, here and there; and while it is still read there, how far that is */
  const say = (id, fill) => word(`beneath.under.${id}`, fill), ms = v => `${v.toFixed(1)} ms`;
  const fill = () => { const c = cost(); return { n: String(count()), underOnce: ms(c.here), underAll: ms(c.there), underRoom: c.room.toLocaleString('en-US'), waysBeneath: ways.toLocaleString('en-US'), controlsBeneath: `${Math.round(100 * controls(ways))}%` }; };
  function telling() {
    const c = cost(), n = count(), ahead = moving && want <= n && q[0] >= c.here && q[1] < c.there - 0.01;
    if (ahead) return { on: true, text: say('ahead', { n: String(n), k: String(Math.floor(q[1] / AGAIN)) }) };
    const some = want > n ? say('drawn', { n: String(n), all: want.toLocaleString('en-US') }) : say(n > 1 ? 'answers' : 'one', { n: String(n) }), which = Math.abs(c.here / c.there - 1) < 0.05 ? 'even' : c.here < c.there ? 'here' : 'there', both = small && want <= n ? say('both', fill()) : say(which);
    return { on: moving && !done, text: `${some}: ${both}` };
  }
  const spare = () => (count() < fits(ways) ? count() : -1);
  function labels() {
    const c = cost(), names = labelsOf('blocks', 'beneath'), end = RIGHT + 0.35, edge = BACK + DEEP * share, l = (id, x, h, z, more) => ({ id, text: names[id], at: placed(x, h, z), on: true, beside: true, ...more }), n = count(), j = spare(), more = j < 0 ? [] : [{ id: 'place', text: say('more'), is: 'does', do: () => setRows(n + 1) }];
    const tall = 23 / (unit * deep * Math.sin(TILT));
    /* the names of the two times each where its line ends; the lower one further on, where there is no room under the other */
    const [here, there] = [[ 'here', c.here], ['there', c.there]].map(([id, v]) => ({ id, x: -7.45 + v * long, text: small ? names[id].split(':')[0] : names[id].replace(/\{(\w+)\}/, (_, k) => fill()[k]) }));
    const px = t => (t.length * 7.1 + 18) / unit, fit = ({ x, text }) => x + px(text) < RIGHT + (small ? 0.6 : 9);
    if (THERE - HERE < tall && there.x < here.x + px(here.text)) there.x = Math.max(there.x, here.x + px(here.text));
    const times_ = [l('here', here.x, 0.1, HERE, { text: here.text }), l('there', there.x, 0.1, THERE, { text: there.text })].filter((_, i) => fit([here, there][i]));
    if (small) return [{ id: 'ways', text: names.ways, at: placed(0, POST + 0.5, BACK - 0.4) }, ...more.map(m => ({ ...m, at: placed(0, 0.1, (zOf(j) + zOf(fits(ways) - 1)) / 2), on: true })), ...times_];
    /* the names at its right, from the back to the front, none closer to the last than a line of words is high */
    const right = [['ways', 0.9, BACK], ...(edge - BACK > 1.7 ? [['controls', 0.3, (BACK + edge) / 2 + 0.2]] : []), ['line', 0.3, edge], ...(j < 0 ? [] : [['place', 0.1, zOf(j)]]), ['row', 0.3, zOf(0)]];
    let far = -99;
    const names_ = right.map(([id, h, z]) => { far = Math.max(z, far + tall); return l(id, id === 'line' ? end + 0.2 : end, h, far, id === 'place' ? more[0] : {}); });
    return [...names_, ...times_];
  }
  /* its things, back to front, each a list of boxes; where they lie in the world (kit/things.js); and a name of the picture for each */
  function things() {
    const edge = BACK + DEEP * share, n = count(), j = spare(), row = (k, x0, x1, h) => [x0, x1, Y, Y + h, zOf(k) - 0.38, zOf(k) + 0.4];
    return {
      line: [[LEFT - 0.25, RIGHT + 0.25, Y, Y + 0.42, edge - 0.26, edge + 0.26]],
      ways: [[-HALF, HALF, 0.55, POST + 0.35, BACK - 0.8, edge - 0.3]], controls: [[-HALF, HALF, Y, Y + 0.32, BACK, edge - 0.27]],
      adders: Array.from({ length: n }, (_, k) => row(k, -7.9, END, 0.42)), answer: Array.from({ length: n }, (_, k) => row(k, ...TOTAL, 0.42)),
      ...(j < 0 ? {} : { place: Array.from({ length: fits(ways) - n }, (_, k) => row(n + k, -7.9, TOTAL[1], 0.05)) }),
      here: [[-7.7, -7.7 + cost().here * long, Y, Y + 0.2, HERE - 0.25, HERE + 0.25]], there: [[-7.7, -7.7 + n * AGAIN * long, Y, Y + 0.2, THERE - 0.25, THERE + 0.25]]
    };
  }
  const boxOf = v => { const a = placed(v[0], v[2], v[4]), c = placed(v[1], v[3], v[5]); return a.flatMap((x, i) => [x, c[i]]); };
  const DOES = { place: () => ({ says: () => say('more'), do: () => setRows(count() + 1) }), adders: () => ({ says: () => say('less'), do: () => setRows(count() - 1) }), line: () => ({ says: () => say(ways === STOPS[0] ? 'most' : 'fewer'), do: other }) };
  const spots = () => Object.entries(things()).map(([id, own]) => { const boxes = own.map(boxOf); return { id, name: id === 'adders' ? 'row' : id === 'answer' ? null : id, boxes, at: middle(boxes), fill: fill(), act: DOES[id]?.() ?? null, now: ['line', 'adders'].includes(id) ? () => things()[id].map(boxOf) : undefined }; });
  /* what lies under the pointer. A place is filled and a row taken off by a click; the line is dragged, and a click moves it to its next stop */
  const local = (o, d) => { const to = [group.position.x, group.position.y, group.position.z], by = [K * scale, K * scale, K * scale * deep]; return [o.map((x, i) => (x - to[i]) / by[i]), d.map((x, i) => x / by[i])]; };
  function pick(o, d, v) {
    const [O, D] = local(o, d), t_ = things(), all = [...['line', 'controls', 'adders', 'answer', 'place', 'here', 'there'].flatMap(id => (t_[id] ?? []).map((box, k) => ({ box, id, k }))), ...posts.map((p, k) => b.box(p) && { box: [xOf(k % ABREAST) - 0.16, xOf(k % ABREAST) + 0.16, 0.5, POST, b.box(p)[4] / K, b.box(p)[5] / K], id: 'ways' }).filter(Boolean), { box: [-HALF, HALF, POST, POST + 0.35, BACK - 0.8, BACK + 0.12], id: 'ways' }];
    const near = first(O, D, [[LEFT - 0.4, RIGHT + 0.4, Y, Y + 0.45, t_.line[0][4] - 0.12, t_.line[0][5] + 0.12]]), hit = near ? { i: 0 } : first(O, D, all.map(a => a.box));
    if (!hit) return null;
    const { box, id, k } = all[hit.i], give = (more, boxes, act) => ({ ...part('blocks', id, { ...v, ...fill(), ...more }, 'beneath'), boxes: boxes.map(boxOf), proud: 0.02 * K, act });
    if (id === 'line') return give({}, [box], { do: other });
    if (id === 'place') { const j = count() + k; return give({ n: String(j + 1) }, t_.place.slice(0, k + 1), { do: () => setRows(j + 1) }); }
    if (id === 'adders') return { ...give({}, [box], count() > 1 ? { do: () => touchRow(k) } : null) };
    return give({}, id === 'ways' ? [] : [box]);
  }
  /* the line between them, taken hold of: it goes to the nearest of its stops */
  function grab({ o, d }) {
    const hit = pick(o, d, {});
    if (hit?.key !== 'line') return null;
    return ray => { const [O, D] = local(ray.o, ray.d), p = onLevel(O, D, 0.3); if (!p) return; const at_ = (p[2] - BACK) / DEEP; setWays(STOPS.reduce((a, w) => (Math.abs(controls(w) - at_) < Math.abs(controls(a) - at_) ? w : a))); };
  }
  const api = {
    group, update, telling, labels, spots, pick, grab, flip() {}, values: fill,
    asked(n, pull) { tells = pull; if (n === want) return; const was = count(); want = n; if (count() !== was) anew(); },   // so many answers are asked for: a row for each, as many as fit. pull: a hand here asks for them too
    set: ({ rows: n, ways: w }) => { if (w) setWays(w); if (n) setRows(n); },
    after(s) { for (let k = 0; k < s; k += 0.05) step(0.05); },   // for the look check: so many seconds on
    now: () => ({ t, q: [...q], done, round, rows: count(), ways, room: fits(ways), totals: rows.slice(0, count()).map(r => r.total) })
  };
  return api;
}

/* the hand on it: a place that stands by itself is asked what is taken hold of, and one that is drawn at the Block is not. So this level is joined
   once more, by a line in places/own.js that draws nothing (as places/gate/hand.js does) */
export const createGrip = stage => ({ group: new stage.THREE.Group(), update({ set, pull }) { now_?.asked(set.answers, pull); return null; }, values: () => { const { n, ...more } = now_.values(); return more; }, holds: (zoom, level) => !!now_ && level > 1.95 && level < 2.05 && find('blocks/larger').at.zoom === zoom, pick: (...a) => now_.pick(...a), grab: ray => now_.grab(ray), spots: () => now_.spots(), labels: () => [], bars: () => [] });
