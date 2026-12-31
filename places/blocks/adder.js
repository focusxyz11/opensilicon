/* The block, Larger than life: one adder out of the middle of the city, laid out as a sum is on paper: one number over the
   other, the smallest digit at the right, and the answer under them. Between them stands a step for each digit, nine gates
   each, and through all of them runs the lane of the carry. Every digit can be set by hand.
   The gates' answers are worked out tick by tick (engines/adder.js). Blue is a digit that is 1, and for a moment a gate that
   has just changed; orange is the carry. On a phone it has half as many digits, each as wide as a finger. */

import { createBuilder, createBalls, middle, mix, smooth } from '../stack/parts.js';
import { DIGITS, NANDS, SUM, CARRY, follow, reads, furthest } from '../../engines/adder.js';
import { part, word } from '../../words/index.js';
import { find } from '../../lab/atlas.js';
import { createWaiting, lay, paneOf, round, FLAT, BROAD } from '../queue/index.js';
import { createBank, view as viewBank } from '../adds/bank.js';
import { createUnder, view as viewUnder } from '../beneath/index.js';
import { createField, view as viewField } from '../flows/index.js';

const K = 6.4e5, FLOAT = 5e5;        // drawn: nm of the city for the width of a digit, and how high over the city it lies
const PALE = { bed: '#c5c1b8', step: '#cdc9c0', gate: '#d3cfc5', zero: '#d5d0c6', ink: '#8f8d88', nought: '#625f59', one: '#ffffff' };   // what stands still, the quieter the less it does
const TICK = 0.15;                   // drawn: seconds a gate takes, at the highest voltage
export const WAYS = [[1023, 1], [21845, 10922], [1969, 57]];   // sums it does by itself until a hand sets one: a long carry, none, a few short ones
const FIRST = 2.2, HOLD = 5;         // seconds until the second number comes in, and that the answer is left standing

/* digit i, the smallest at 0, stands at the right; four and four a little apart, as thousands are on paper */
const xOf = i => 8.2 - i - 0.34 * Math.floor(i / 4);
const FEW = 8, leftOf = n => xOf(n) - 0.5, LEFT = leftOf(DIGITS), RIGHT = xOf(0) + 0.5, ROWS = [-3.05, -2.05], STEP = [-1.36, 1.62], OUT = 2.3, LANE = 0.42, HALF = 0.31;
/* a step's nine gates, [x, z] from its middle: numbers come in at the back, the answer leaves at the front, the carry goes from right to left */
const GATES = [[0, -1.05], [-0.24, -0.6], [0.24, -0.6], [0, -0.13], [0.22, LANE], [-0.24, 0.92], [0.24, 0.92], [0, 1.34], [-0.25, LANE]];

function createOne(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), b = createBuilder(stage, kit, group, PALE), at = (...box) => box.map(v => v * K);
  scene.add(group);
  group.visible = false;
  const y = 0.12, key = (x, z, on) => at(x - HALF, x + HALF, y, y + mix(0.1, 0.42, on), z - 0.32, z + 0.32), wire = (x, z0, z1) => at(x - 0.035, x + 0.035, y, y + 0.05, z0, z1);
  const bed = b.add('bed', ...at(LEFT - 0.35, RIGHT + 0.35, 0, y, -3.75, 3));
  /* the digit on its tile, which lies so high (h): the two sides of a nought, and its two ends; as it turns to 1 the sides close into one stroke */
  const stroke = (x, z, on, h) => { const big = small ? 1.4 : 1, w = 0.15 * big * (1 - on), t = 0.27 * big / deep, e = small ? 0.055 : 0.032, f = e / deep, side = x => at(x - e, x + e, h, h + 0.03, z - t, z + t), end = z => (on > 0.97 ? null : at(x - w, x + w, h, h + 0.03, z - f, z + f)); return [side(x - w), side(x + w), end(z - t + f), end(z + t - f)]; };
  const steps = [], gates = [], wires = [], keys = [[], [], []], runs = [], spare = [];   // spare: the boxes of the digits a phone does without
  for (let i = 0; i < DIGITS; i++) {
    const x = xOf(i);
    steps.push(b.add('step', ...at(x - 0.45, x + 0.45, y, y + 0.08, ...STEP)));
    wires.push([b.add('ink', ...wire(x - 0.39, ROWS[0], STEP[0])), b.add('ink', ...wire(x + 0.39, ROWS[1], STEP[0])), b.add('ink', ...wire(x, STEP[1], OUT))]);
    b.add('ink', ...at(x - 0.39, x - HALF, y, y + 0.05, ROWS[0] - 0.035, ROWS[0] + 0.035)); b.add('ink', ...at(x + HALF, x + 0.39, y, y + 0.05, ROWS[1] - 0.035, ROWS[1] + 0.035));
    for (const [gx, gz] of GATES) gates.push(b.add('gate', ...at(x + gx - 0.15, x + gx + 0.15, y + 0.08, y + 0.2, gz - 0.13, gz + 0.13)));
    keys[0].push(b.add('zero', ...key(x, ROWS[0], 0))); keys[1].push(b.add('zero', ...key(x, ROWS[1], 0)));
    if (i >= FEW) for (let k = steps[i]; k <= keys[1][i]; k++) spare.push([k, b.box(k)]);
  }
  for (let i = 0; i <= DIGITS; i++) keys[2].push(b.add('zero', ...key(xOf(i), OUT, 0)));
  const last = b.add('ink', ...wire(xOf(DIGITS), LANE, OUT));
  for (let i = 0; i < DIGITS; i++) runs.push(b.add('moves'));
  const marks = keys.map(l => l.map(() => [0, 1, 2, 3].map(() => b.add('nought'))));
  const mesh = b.done(), heads = createBalls(stage, group, DIGITS, 'moves', 0.35);

  let N = DIGITS;   // how many digits it has now
  function count(n) {
    N = n; b.set(last, wire(xOf(n), LANE, OUT));
    for (const [k, box] of spare) b.set(k, n > FEW ? box : null);
    put(...set, true);
  }
  /* the two numbers; what every gate says from the tick they were put in; the tick it is now, and when each gate last changed */
  let set = [0, 0], all = [follow(0, 0).at(-1)], from = 0, now = 0, seen = 0, mine = false, played = 0, stage_ = -1, pace = 1, asked = 1, deep = 1, small = false, scale = 0, rest = 0;
  const when = new Float64Array(DIGITS * NANDS).fill(-1e3), high = keys.map(l => l.map(() => 0)), flips = new Uint16Array(DIGITS * NANDS);
  const says = () => all[Math.min(seen, all.length - 1)], done = () => seen >= all.length - 1, bit = (n, i) => Math.floor(n / 2 ** i) % 2;
  function put(a, c, anew = false) {
    const last_ = says();
    set = [a, c].map(n => n % 2 ** N); all = follow(...set, anew ? null : last_); from = now; seen = 0; asked = pace;
    flips.fill(0);
    if (anew) all[0].forEach((v, k) => { if (v !== last_[k]) when[k] = now; });
  }
  const flip = (row, i) => { mine = true; put(...set.map((n, k) => (k === row ? n + (bit(n, i) ? -1 : 1) * 2 ** i : n))); };
  /* a number made larger, or smaller, by what one of its places is worth */
  const more = (by, [row, i]) => { const n = set[row] + by * 2 ** i; if (n < 0 || n >= 2 ** N) return; mine = true; put(...set.map((v, k) => (k === row ? n : v))); };
  function run() {
    const to = Math.min(all.length - 1, Math.floor(now - from));
    while (seen < to) { seen++; all[seen].forEach((v, k) => { if (v !== all[seen - 1][k]) { when[k] = from + seen; flips[k]++; } }); }
  }
  /* by itself: nothing, one number, the other, and the answer is left standing for a while */
  function play(dt) {
    played += dt; rest -= dt;
    const [a, c] = WAYS[Math.max(0, Math.floor(stage_ / 3)) % WAYS.length], ready = done() && now - from > all.length + 1;
    if (stage_ < 0 || (stage_ % 3 === 2 && ready && played > HOLD && rest <= 0)) { stage_ = stage_ < 0 ? 0 : stage_ + 1; played = 0; put(0, 0); }
    else if (stage_ % 3 === 0 && ready && played > 0.9) { stage_++; played = 0; put(a, 0); }
    else if (stage_ % 3 === 1 && ready && played > FIRST) { stage_++; played = 0; put(a, c); }
    else if (!ready) played = Math.min(played, stage_ % 3 === 2 ? 0 : played);
  }

  /* state: { level: 0 at Real to 2 here; pace: how fast its gates go, against their fastest (engines/clock.js); dt; still;
     held: the clock is held; wide: how many pixels it is wide; deep: how far apart the rows stand; heat: 0 to 1; each: the heat of one
     change at this voltage, against the most } */
  function update({ level, pace: speed, dt, still, held, wide, deep: d, heat, each = 1, lies }) {
    const grown = smooth(0.55, 1.75, level);
    group.visible = grown > 0;
    if (!group.visible) { if (!mine) stage_ = -1; return; }
    if (digits !== N) count(digits);
    b.set(bed, at(mix(leftOf(N), LEFT, smooth(2.03, 2.1, level)) - 0.35, RIGHT + 0.35, 0, y, -3.75, 3));   // as broad as the block it closes into
    /* it comes up out of the middle of the city, and grows */
    scale = mix(0.03, 1, grown ** 1.5); deep = mix(1, d, grown);
    group.scale.set(scale, scale, scale * (lies || deep));
    group.position.set(0, FLOAT * smooth(0.5, 1.4, level), BED[1] * (deep - (lies || deep)) * K);
    pace = speed;
    if (!held && level > 1.95) {
      if (still) { if (!mine && stage_ < 0) { stage_ = 2; put(...WAYS[0]); } now += 1e3; run(); }
      else {
        now += dt * pace / TICK; run();
        if (!mine) play(dt);
        /* at another voltage the hand's own sum is done once more */
        else if (done() && now - from > all.length + 2 && Math.abs(asked - pace) > 0.02 * pace) put(...set, true);
      }
    }
    const ease = still || held ? 1 : 1 - Math.exp(-dt / 0.13), gate = says(), calm = 1 - 0.6 * heat;   // while heat is followed nothing else has much colour
    small = wide < 420;
    keys.forEach((l, r) => l.forEach((k, i) => {
      if (i > N || (i === N && r < 2)) { if (b.box(k)) for (const m of [k, ...marks[r][i]]) b.set(m, null); return; }
      const want = r < 2 ? bit(set[r], i) : i < DIGITS ? gate[i * NANDS + SUM] : gate[(DIGITS - 1) * NANDS + CARRY], v = high[r][i] += (want - high[r][i]) * ease;
      b.set(k, key(xOf(i), r < 2 ? ROWS[r] : OUT, v)); b.tint(k, 'zero', 'work', v * calm);
      stroke(xOf(i), r < 2 ? ROWS[r] : OUT, v, y + mix(0.1, 0.42, v)).forEach((s, n) => { b.set(marks[r][i][n], s); b.tint(marks[r][i][n], small ? 'nought' : 'ink', 'one', v); });
      if (i < N) b.tint(wires[i][r], small ? 'bed' : 'ink', 'work', v * calm); else b.tint(last, 'ink', 'moves', v);
    }));
    gates.forEach((g, k) => { const t = now - when[k], lit = t < 0 ? 0 : Math.min(1, t * 3) * Math.exp(-t / 2.4); b.tint(g, small ? 'step' : 'gate', 'work', small ? lit * 0.5 : lit); });
    kit.warm(mesh, heat > 0 ? i => (i >= gates[0] && warmOf.has(i) ? Math.min(1, flips[warmOf.get(i)] / 2.5) * (0.25 + 0.75 * each) * (flips[warmOf.get(i)] ? 1 : 0) : 0) : () => 0);
    /* the carry of each step runs on into the next, and through it if that one hands it on */
    runs.forEach((r, i) => {
      const k = i * NANDS + CARRY, on = gate[k], x0 = xOf(i) + GATES[CARRY][0], whole = i === N - 1 ? xOf(N) : xOf(i + 1) + GATES[CARRY][0], here = i < N - 1 && bit(set[0], i + 1) + bit(set[1], i + 1) !== 1 ? xOf(i + 1) + GATES[4][0] : whole;
      const gone = Math.max(0, now - when[k]) / 2 * (x0 - whole), to = Math.max(here, x0 - gone), start = on ? x0 : to, end = on ? to : here, moving = on && to > here + 1e-3;
      b.set(r, start - end > 0.02 ? at(end - 0.06, start + 0.06, y + 0.18, y + 0.36, LANE - 0.1, LANE + 0.1) : null);
      heads.put(i, ...at(end, y + 0.34, LANE * deep), moving ? 0.21 * K * (1 - heat) : 0); b.tint(r, 'moves', 'ink', heat);
    });
    heads.mesh.scale.z = 1 / deep;   // round, however far apart the rows stand
    heads.send();
    b.send();
  }
  const warmOf = new Map(gates.map((g, k) => [g, k]));
  const placed = (x, h, z) => [group.position.x + x * K * scale, group.position.y + h * K * scale, group.position.z + z * K * scale * deep];

  /* what it says just now, in words: the sum, and what the answer reads until the carry has come by */
  const figure = n => n.toLocaleString('en-US');
  function telling() {
    const [a, c] = set.map(figure), far = furthest(...set), read = reads(says());
    return done() ? { on: true, text: word(`blocks.adding.${far > 1 ? 'far' : far ? 'one' : 'none'}`, { a, b: c, sum: figure(read), far }) } : { on: false, text: word('blocks.adding.still', { a, b: c, sum: figure(read) }) };
  }
  function labels() {
    const name = (id, fill) => ({ id, text: word(`blocks.labels.${id}`, fill) }), end = RIGHT + 0.35, gate = says();
    const made = [...Array(DIGITS).keys()].find(i => gate[i * NANDS + CARRY]);
    const one = { ...name('one', { n: figure(set[0]) }), at: placed((leftOf(N) + RIGHT) / 2, 0.2, ROWS[0] - 0.3) };
    if (small) return paged ? [] : [one];   // no room beside it
    if (paged) return [one, { ...name('answer', { n: figure(reads(gate)) }), at: placed(0, 0.2, OUT + 0.3), down: true }];
    return [
      { ...name('one', { n: figure(set[0]) }), at: placed(end, 0.2, ROWS[0]), on: true, beside: true },
      { ...name('other', { n: figure(set[1]) }), at: placed(end, 0.2, ROWS[1]), on: true, beside: true },
      { ...name('answer', { n: figure(reads(gate)) }), at: placed(end, 0.2, OUT), on: true, beside: true },
      ...(made === undefined ? [] : [{ ...name('carry'), at: placed(xOf(made) - 0.5, 0.5, LANE) }])
    ];
  }
  const lit = (x0, x1, y0, y1, z0, z1) => { const p = placed(x0, y0, z0), q = placed(x1, y1, z1); return [p[0], q[0], p[1], q[1], p[2], q[2]]; };
  const keyBox = (row, i) => lit(xOf(i) - HALF, xOf(i) + HALF, y, y + mix(0.1, 0.42, high[row][i]), (ROWS[row] ?? OUT) - 0.32, (ROWS[row] ?? OUT) + 0.32), stepBox = (i, tall) => lit(xOf(i) - 0.45, xOf(i) + 0.45, y, y + tall, ...STEP);
  const digitOf = (row, i) => ({ digit: [row, i] }), onward = () => (small ? null : { go: 'gate/larger' });
  /* what lies under the pointer; while something does, no new sum begins. A click flips the nearest digit, on a narrow page from
     further off; a step is the way on to its gates */
  function pick(o, d, v) {
    const t = (group.position.y + 0.3 * K * scale - o[1]) / d[1], x = (o[0] + d[0] * t - group.position.x) / K / scale, z = (o[2] + d[2] * t - group.position.z) / K / scale / deep;
    const reach = small ? 0.9 : 0.5, off = k => Math.abs(x - xOf(k)), i = [...Array(N + 1).keys()].reduce((a, k) => (off(k) < off(a) ? k : a));
    if (off(i) > reach || z < ROWS[0] - reach || z > OUT + reach) return null;
    rest = HOLD;
    const worth = figure(2 ** i);
    const row = z > ROWS[1] + reach ? -1 : z < (ROWS[0] + ROWS[1]) / 2 ? 0 : 1;
    if (row >= 0) return i < N ? { ...part('blocks', 'digit', { ...v, n: worth }), boxes: [keyBox(row, i)], proud: 0.02 * K, act: digitOf(row, i) } : null;
    if (Math.abs(z - OUT) < Math.min(reach, 0.66)) return { ...part('blocks', 'answer', { ...v, n: worth }), boxes: [] };
    if (i === N || z < STEP[0] || z > STEP[1]) return null;
    if (Math.abs(z - LANE) < 0.2 && says()[i * NANDS + CARRY]) return { ...part('blocks', 'carry', v), boxes: [] };
    return { ...part('blocks', 'step', v), boxes: [stepBox(i, 0.02)], proud: 0.02 * K, act: onward() };
  }
  return {
    group, update, telling, labels, pick, flip, more,
    /* where its things lie (kit/things.js): a digit, its step, the row of the answer, and every carry there is just now */
    spots() {
      const i = N / 2, n = { n: figure(2 ** i) }, own = (id, boxes, at, more) => ({ id, boxes, at: at ?? middle(boxes), ...more }), gate = says();
      const carries = runs.map(r => b.box(r)).filter(Boolean).map(c => lit(...c.map(v => v / K))), made = Math.max(0, [...Array(DIGITS).keys()].findIndex(k => gate[k * NANDS + CARRY]));
      return [
        own('digit', [keyBox(0, i)], null, { name: ['one', 'other'], act: digitOf(0, i), fill: n }), own('answer', keys[2].slice(0, N + 1).map((_, k) => keyBox(2, k)), middle([keyBox(2, i)]), { name: 'answer', entire: true, fill: n }),
        carries.length ? own('carry', carries, null, { name: 'carry' }) : { id: 'carry', name: 'carry', at: placed(xOf(made) - 0.5, 0.25, LANE), r: 0.5 * K * scale }, own('step', [stepBox(i, 0.2)], null, { act: onward() })
      ];
    },
    /* for the look check: these numbers, so many ticks after they were put in, the first number having been there before */
    show(a, c, ticks) { mine = true; put(0, 0); seen = all.length; put(a, 0, true); seen = all.length - 1; when.fill(-1e3); put(a, c); now = from + ticks; run(); }
  };
}
/* how much larger than its own size it is drawn: what so many switches take on the chip, against this */
export const drawnTimes = (perSwitch, switches) => (RIGHT - LEFT) * K / Math.sqrt(perSwitch * switches);

/* The door to what stands at the Block: this adder, and at Idea what it is one of (places/queue), which has lain round it all
   along: the view draws back, and its board closes into a plain block. In memory that adds it is a whole bank of them
   (places/adds/bank.js), and with the adders beneath it is what lies under one (places/beneath); where numbers flow it is a field of them (places/flows); each made when it is first seen. kit/app.js asks for the view before it draws, so the level is kept here.
   made: in which machine, by its number */
const BED = [(LEFT + RIGHT) / 2, -0.375, RIGHT - LEFT + 0.7, 6.75];   // its board: middle x and z, width, depth
let stood = 0, far = { deep: 1 }, idea = null, first = null, digits = DIGITS, paged = false, pane = null;   // digits: as many as the page has room for; paged: it stands beside its page; pane: paneOf
const back = () => smooth(2.03, 2.97, stood), to = (x, y, v) => x.map((p, i) => mix(p, y[i], v));
export function view(room, how) {
  const its = how.made && [viewBank, viewUnder, viewField][how.made - 1]; if (its) return its(room, how);   // another brings its own (places/meet)
  const [x0, top, x1] = room, hand = how.most === 2 * how.middle;   // hand: a page as narrow as a hand (kit/app.js)
  /* beside its page it stands in the middle, its names over and under it: the room they would take at its right is its own */
  const by = hand ? 0 : smooth(255, 80, x0); room = [x0, top + (hand && 26 * smooth(20, 80, top)), x1 + 148 * by, room[3]]; paged = hand ? top < 50 : by > 0.5;
  digits = hand && x1 - x0 < 420 ? FEW : DIGITS;
  const wide = (RIGHT + 0.7 - leftOf(digits)) / BED[2], a = lay(room, how, 0.304 / wide, BED[2] * wide * K * 1.075, 2.5), t = back();
  far = lay([x0, top + 26, ...room.slice(2)], how, FLAT, BROAD * round(BED).n * K);   // its names stand over it
  const { n, x, z } = round(BED, a.deep, far.deep), span = Math.exp(mix(Math.log(a.span), Math.log(far.span), t));
  const center = to([(leftOf(digits) + RIGHT) / 2 * K, FLOAT, BED[1] * K * a.deep], [(x - 0.7 * n) * K, FLOAT, z * K], (span - a.span) / (far.span - a.span)), tilt = mix(1.12, 0.98, t);
  pane = paneOf(center, tilt, span / how.unit / 2, a, wide, far, room, t);
  return { ...a, span, center, tilt, turn: 0, at: to(a.at, far.at, t) };
}
export function createAdder(stage, kit) {
  const one = first = createOne(stage, kit), all = idea = createWaiting(stage, kit, BED, K, FLOAT), here = () => (made ? other[made] : stood > 2.5 ? all : one), near = () => (made ? other[made] : stood < 2.03 ? one : null), other = [], MAKE = [null, createBank, createUnder, createField];
  let made = 0;
  return {
    show: one.show,
    update(s) {
      made = s.made && MAKE[s.made] && (other[s.made] || s.level > 0) ? s.made : 0;
      if (s.made && !MAKE[s.made]) s = { ...s, level: 0, made: 0 };   // what stands in that machine draws itself
      if (made) other[made] ??= MAKE[made](stage, kit);
      other.forEach((o, m) => o.update(m === made ? s : { ...s, level: 0 }));
      stood = made ? 0 : s.level;
      const t = back(), deep = mix(s.deep / round(BED).fits, far.deep, t);
      one.update({ ...s, level: stood, held: s.held || t > 0, lies: t && round(BED, 1, deep).fits });
      one.group.visible &&= t < 0.55;
      all.update({ ...s, t, near: s.deep, deep, pane });
    },
    telling: () => here().telling(), labels: () => near()?.labels() ?? [], spots: () => (made ? other[made] : one).spots(), pick: (...a) => near()?.pick(...a) ?? null,
    flip: (what, i) => (made ? other[made] : typeof what === 'string' ? all : one).flip(what, i), now: () => here()
  };
}
/* at Idea its things and names are asked for as those of a place that stands by itself (places/own.js), but it is drawn from here */
export const createIdea = stage => ({ group: new stage.THREE.Group(), update: () => null, holds: (zoom, level) => level > 2.97 && find('blocks/idea').at.zoom === zoom, pick: (...a) => idea.pick(...a), spots: () => idea.spots(), labels: () => (stood > 2.97 ? idea.labels() : []), bars: () => [] });
export const standing = () => (stood > 2.97 ? idea : first);   // for the hand on it (places/queue/hand.js)
