/* The block in the machine whose numbers flow, Larger than life: a field of adders that hand on what they are given. From the left come
   the numbers of a word, a row for each, every row a beat after the one behind it. A number runs along its row and is used by
   every adder it passes; the sums run from the back to the front and grow on the way. What the mind has learned stays where it is, a
   cream piece on each adder. So a word goes over the field as one slanting front, and all that is not on it waits.
   Nothing is played: where everything is follows from the beat alone, and every sum is really worked out (engines/onward.js). Orange
   is on its way, a ball as large as its number and a sum as high as it has grown; blue is at work, cream remembers, grey waits.
   By hand: a number or a sum is taken hold of and pulled, forward or back, and the whole field goes with it, for they all go in step. An
   adder is stopped by a click. How many words come right behind each other is the slider's (lab/sliders.js, words). */

import { createBuilder, createBalls, middle, mix, smooth } from '../stack/parts.js';
import onward, { ROWS, ALONG, keptBy, given, works, sumAt, isWrong, harm } from '../../engines/onward.js';
import { find } from '../../lab/atlas.js';
import { first, onLevel } from '../../kit/touch.js';
import { labelsOf, part, word } from '../../words/index.js';

const K = 6.4e5, FLOAT = 5e5;          // drawn: as in places/adds/bank.js
const MORE = { floor: '#c7c8c8', bed: '#d2cec5', lane: '#c4c0b6', step: '#bebab1', off: '#6f6c66', lost: '#a9a59c', dull: '#d9cfb8' };
const BEAT = 0.62, REST = 3;           // drawn: seconds for a beat; and beats until the next word's numbers come
const PAUSE = 1.6;                     // seconds it stands still after a hand has let go of it

/* where things stand: x from the left, z from the back to the front; an adder in the middle of its place, the row's lane behind it, the column's at its right */
const PX = 1.62, PZ = 1.26, Y = 0.12, BACK = -5.1, xOf = c => (c - (ALONG - 1) / 2) * PX - 0.1, zOf = r => BACK + (r + 0.62) * PZ, HALF = ALONG * PX / 2;
const LANE = -0.52, SIDE = 0.68, LEFT = -HALF - 1.5, RIGHT = HALF + 1.15, OUT = zOf(ROWS - 1) + 0.62 * PZ, GAUGE = OUT + 1.2, FRONT = GAUGE + 0.5;
const size = n => 0.075 + 0.05 * Math.cbrt(n), bulge = u => (Math.abs(u) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * u) : 0);   // two that come right behind each other keep an adder evenly at work
const costOf = words => onward.run({ words, rows: ROWS, along: ALONG }).values, ALL = ROWS * ALONG;

const TILT = 0.92, AROUND = 0.47;      // how tall it is on the page against its width
export function view([x0, y0, x1, foot], { most, least, middle: mid, unit }) {
  const y1 = foot - (x1 - x0 < 420 ? 24 : foot - y0 > 300 ? 14 : 0), high = Math.max(1, y1 - y0), wide = Math.max(least, Math.min(x1 - x0, most, high / 0.98 / (AROUND * 0.66))), deep = Math.max(0.66, Math.min(1.7, high / wide / AROUND));
  return { span: (RIGHT - LEFT) * 1.09 * K * unit / wide, center: [(LEFT + RIGHT) / 2 * K, FLOAT + 0.3 * K, (BACK - 0.2 + FRONT) / 2 * deep * K], tilt: TILT, turn: 0, wide, deep, at: [wide > x1 - x0 ? (x0 + x1) / 2 : Math.max(x0 + wide / 2, Math.min(x1 - wide / 2, mid)), (y0 + y1) / 2] };
}

/* calls `done` when the finger or the mouse that has just taken hold lets go; false if it was the arrow keys, which never do */
export function whileHeld(done) {
  if (globalThis.event?.type !== 'pointerdown') return false;
  const ends = ['pointerup', 'pointercancel'], up = () => { ends.forEach(k => removeEventListener(k, up)); done(); };
  ends.forEach(k => addEventListener(k, up));
  return true;
}

let now_ = null;   // the picture that is seen just now, for the hand (createHand)
export function createField(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), b = createBuilder(stage, kit, group, MORE), at = (...box) => box.map(v => v * K), add = (tone, ...box) => b.add(tone, ...at(...box));
  scene.add(group);
  group.visible = false;
  add('floor', -70, 70, -0.4, 0, -60, 40);
  add('bed', LEFT, RIGHT, 0, Y, BACK - 0.2, FRONT);
  const cells = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < ALONG; c++) cells.push({ r, c, lane: b.add('lane'), down: b.add('lane'), body: b.add('wait'), keep: b.add('memory'), on: 0, off: 0, gets: 1 });
  }
  const enters = Array.from({ length: ROWS }, (_, r) => add('lane', LEFT + 0.12, xOf(0) - 0.8, Y, Y + 0.05, zOf(r) + LANE - 0.07, zOf(r) + LANE + 0.07));
  const SUMS = ALONG * (ROWS + 2), sums = Array.from({ length: SUMS }, () => b.add('moves'));
  add('step', -HALF, HALF, Y, Y + 0.06, GAUGE - 0.2, GAUGE + 0.2);
  const fill = b.add('work');
  b.done();
  const BALLS = ROWS * (ALONG + 3), balls = createBalls(stage, group, BALLS, 'moves', 0.32);

  /* beat: where the time stands, in beats since the first number was used; the whole field follows from it. want: words behind each other */
  let beat = -1.5, want = 1, round = 0, held = false, rests = 0, scale = 0, deep = 1, small = false, unit = 40, moving = false, stands = false, seen = 0, seenSums = 0, near = null, fade = 1, still_ = false, level_ = 0;
  const stopped = new Set(), cost = () => costOf(want), last = () => cost().beats + REST, wordOf = k => k + round * want;
  const flip = (r, c) => { const key = `${r},${c}`; if (!stopped.delete(key)) stopped.add(key); };
  const clampBeat = v => Math.max(-1.5, Math.min(last(), v));
  function step(dt) {
    if (held) return;
    if (rests > 0) { rests -= dt; return; }
    beat += dt / BEAT;
    if (beat > last()) { beat = -1.5; round++; }
  }

  /* state: as the bank's (places/adds/bank.js) */
  function update({ level, dt, still, held: paused, wide, deep: d }) {
    const grown = smooth(0.55, 1.75, level);
    group.visible = grown > 0; level_ = level; still_ = still;
    now_ = level > 1.95 ? api : null;
    if (!group.visible) return;
    scale = mix(0.03, 1, grown ** 1.5); deep = mix(1, d, grown); small = wide < 420; unit = wide / ((RIGHT - LEFT) * 1.09) || 40;
    group.scale.set(scale, scale, scale * deep);
    group.position.set(0, FLOAT * smooth(0.5, 1.4, level), 0);
    moving = !still && !paused && level > 1.95;
    if (still && level > 1.95 && !stands) { beat = Math.min(cost().beats - 5, 5.4 + want / 2); stands = true; }
    else if (moving) { stands = false; step(Math.min(dt, 0.1)); }
    const ease = s => (still ? 1 : 1 - Math.exp(-dt / s));
    fade += (1 - fade) * ease(0.15);
    /* each adder: how much it works at this beat, whether it is stopped, and whether anything still comes to it */
    const lively = mix(1, 0.72, smooth(4, 16, want));   // a whole field at work is quieter than one front
    let busy = 0;
    for (const m of cells) {
      const { r, c } = m, off = stopped.has(`${r},${c}`), gets = works(r, c, stopped), x = xOf(c), z = zOf(r), u = beat - r - c;
      let on = 0;
      if (gets) for (let k = Math.max(0, Math.floor(u)); k <= Math.min(want - 1, Math.ceil(u)); k++) on += bulge(u - k);
      busy += on;
      m.on = on; m.off += ((off ? 1 : 0) - m.off) * ease(0.1); m.gets += ((gets || off ? 1 : 0) - m.gets) * ease(0.16);
      const h = mix(0.42, 0.14, m.off), keep = 0.2 + 0.13 * Math.sqrt(keptBy(r)[c]);
      b.set(m.body, at(x - 0.66, x + 0.44, Y, Y + h, z - 0.34, z + 0.5));
      if (m.off > 0.5) b.tint(m.body, 'off'); else b.tint(m.body, 'wait', on > 0.01 ? 'work' : 'bed', on > 0.01 ? on * fade * lively : 0.55 * (1 - m.gets));
      b.set(m.keep, at(x - 0.6, x - 0.6 + keep, Y + h, Y + h + 0.08, z - 0.24, z + 0.4));
      b.tint(m.keep, 'memory', 'dull', Math.max(m.off, 0.7 * (1 - m.gets)));
      const from = c ? xOf(c - 1) + SIDE : xOf(0) - 0.8;
      b.set(m.lane, at(from, x + SIDE, Y, Y + 0.05, z + LANE - 0.07, z + LANE + 0.07)); b.tint(m.lane, 'lane', 'bed', 0.75 * (1 - m.gets));
      b.set(m.down, at(x + SIDE - 0.06, x + SIDE + 0.06, Y, Y + 0.05, r ? zOf(r - 1) + 0.5 : z + LANE, r === ROWS - 1 ? OUT + 0.5 : z + 0.5));
    }
    b.set(fill, busy > 0.04 ? at(-HALF, -HALF + 2 * HALF * Math.min(1, busy / ALL), Y, Y + 0.24, GAUGE - 0.2, GAUGE + 0.2) : null);
    works_ = busy;
    /* the numbers on their way along the rows, and the sums on their way down */
    let m = 0;
    for (let r = 0; r < ROWS; r++) {
      const u = beat - r, z = (zOf(r) + LANE) * deep, end = [...Array(ALONG).keys()].find(c => stopped.has(`${r},${c}`)) ?? ALONG;
      for (let k = Math.max(0, Math.ceil(u - ALONG - 0.5)); k <= Math.min(want - 1, Math.floor(u + 1.6)) && m < BALLS; k++) {
        const c = u - k, shown = smooth(-1.55, -1, c) * (end < ALONG ? smooth(end + 0.05, end - 0.45, c) : smooth(ALONG - 0.3, ALONG - 0.85, c));
        if (shown > 0.01) balls.put(m++, (xOf(0) + c * PX) * K, (Y + 0.42) * K, z * K, size(given(wordOf(k))[r]) * shown * fade * K);
      }
    }
    const drawn = m; while (m < seen) balls.put(m++, 0, 0, 0, 0); seen = drawn;
    let n = 0;
    for (let c = 0; c < ALONG; c++) {
      const u = beat - c, x = xOf(c) + SIDE;
      for (let k = Math.max(0, Math.ceil(u - ROWS - 0.6)); k <= Math.min(want - 1, Math.floor(u + 0.2)) && n < SUMS; k++) {
        const r = u - k, i = Math.min(ROWS - 1, Math.floor(r + 0.15)), before = i ? sumAt(wordOf(k), i - 1, c, stopped) : 0, after = sumAt(wordOf(k), Math.max(0, i), c, stopped);
        const v = mix(before, after, smooth(i - 0.15, i + 0.35, r)), shown = smooth(ROWS + 0.35, ROWS - 0.2, r) * smooth(-0.2, 0.15, r);
        if (v < 1 || shown < 0.02) continue;
        const h = (0.1 + v / 380 * 0.85) * shown * fade, z = zOf(0) + r * PZ;
        b.set(sums[n], at(x - 0.13, x + 0.13, Y + 0.05, Y + 0.05 + h, z - 0.2, z + 0.2)); b.tint(sums[n], isWrong(wordOf(k), i, c, stopped) ? 'lost' : 'moves'); n++;
      }
    }
    const put = n; while (n < seenSums) b.set(sums[n++], null); seenSums = put;
    balls.mesh.scale.z = 1 / deep;
    balls.send();
    b.send();
  }
  let works_ = 0;
  const placed = (x, h, z) => [group.position.x + x * K * scale, group.position.y + h * K * scale, group.position.z + z * K * scale * deep];

  const say = (id, more) => word(`flows.field.${id}`, more), few = n => n.toLocaleString('en-US');
  const fillOf = () => { const c = cost(), h = harm(stopped); return { n: few(want), beats: few(c.beats), rowsWork: String(Math.round(works_)), field: String(ALL), used: String(ALONG), rows: String(ROWS), idle: String(h.idle), wrong: String(h.wrong), columns: String(ALONG) }; };
  /* what it says just now: how much of the time an adder works; and once one is stopped, what that does */
  function telling() {
    const f = fillOf(), s = stopped.size;
    return { on: moving && beat < cost().beats && !held && rests <= 0, text: s ? say('stopped', { ...f, s: String(s) }) : say(want > 1 ? 'words' : 'word', f) };
  }
  function labels() {
    const names = labelsOf('blocks', 'flows'), end = RIGHT + 0.3, l = (id, z, more) => ({ id, text: names[id], at: placed(end, 0.2, z), on: true, beside: true, ...more }), f = fillOf(), gauge = { id: 'share', text: say('share', f) };
    const adder = { id: 'adder', text: names.adder, at: placed(xOf(one.c) - 0.1, 0.55, zOf(0) - 0.3) }, mend = at => (stopped.size ? [{ id: 'mend', text: say('mend'), is: 'does', do: () => stopped.clear(), ...at }] : []);
    if (small) return [{ ...gauge, at: placed(HALF - 2.6, 0.3, GAUGE), on: true }, adder, ...mend({ at: placed(xOf(6), 0.55, zOf(0) - 0.3) })];
    if (near) return [{ ...gauge, at: placed(-HALF + 2, 0.3, GAUGE), on: true }];
    return [{ id: 'number', text: names.number, at: placed(LEFT + 1.4, 0.3, zOf(0) + LANE - 0.2) }, adder, l('sum', zOf(4)), l('share', GAUGE, gauge), ...mend({ at: placed(end, 0.2, zOf(2)), on: true, beside: true })];
  }
  /* its things, each a list of boxes: of the adders one in the last row, over which there is room for its name */
  const cellBox = m => [xOf(m.c) - 0.66, xOf(m.c) + 0.44, Y, Y + 0.44, zOf(m.r) - 0.34, zOf(m.r) + 0.5], rowBox = r => [LEFT + 0.1, xOf(ALONG - 1) + SIDE, Y, Y + 0.2, zOf(r) + LANE - 0.2, zOf(r) + LANE + 0.17], columnBox = c => [xOf(c) + SIDE - 0.2, xOf(c) + SIDE + 0.2, Y, Y + 0.7, zOf(0) - 0.2, OUT + 0.4], gaugeBox = [-HALF, HALF, Y, Y + 0.24, GAUGE - 0.26, GAUGE + 0.26];
  const one = cells[2], keepBox = m => [xOf(m.c) - 0.6, xOf(m.c) - 0.6 + 0.2 + 0.13 * Math.sqrt(keptBy(m.r)[m.c]), Y, Y + 0.52, zOf(m.r) - 0.24, zOf(m.r) + 0.4];
  const things = () => ({ number: [rowBox(0)], adder: [cellBox(one)], kept: [keepBox(one)], sum: [columnBox(ALONG - 1)], share: [gaugeBox, ...Array.from({ length: ROWS }, (_, r) => { const [a, b] = [0, ALONG - 1].map(c => cellBox(cells.find(m => m.r === r && m.c === c))); return a.map((v, k) => (k % 2 ? Math.max(v, b[k]) : Math.min(v, b[k]))); })] });   // the bar counts the adders, so they stand clear with it
  const boxOf = v => { const a = placed(v[0], v[2], v[4]), c = placed(v[1], v[3], v[5]); return a.flatMap((x, i) => [x, c[i]]); };
  const stop = m => ({ says: () => say(stopped.has(`${m.r},${m.c}`) ? 'goOn' : 'stop'), do: () => flip(m.r, m.c) });
  const spots = () => Object.entries(things()).map(([id, own]) => { const boxes = own.map(boxOf); return { id, name: id === 'kept' ? null : id, boxes, at: middle(boxes), fill: { ...fillOf(), k: String(keptBy(one.r)[one.c]) }, act: id === 'adder' ? stop(one) : null, entire: id === 'share' }; });
  const local = (o, d) => { const to = [group.position.x, group.position.y, group.position.z], by = [K * scale, K * scale, K * scale * deep]; return [o.map((x, i) => (x - to[i]) / by[i]), d.map((x, i) => x / by[i])]; };
  function pick(o, d, v) {
    const [O, D] = local(o, d), all = [...cells.map(m => ({ id: 'adder', m, box: cellBox(m) })), ...cells.map(m => ({ id: 'kept', m, box: keepBox(m) })), ...Array.from({ length: ROWS }, (_, r) => ({ id: 'number', r, box: rowBox(r) })), ...Array.from({ length: ALONG }, (_, c) => ({ id: 'sum', c, box: columnBox(c) })), { id: 'share', box: gaugeBox }];
    const hit = first(O, D, all.map(a => a.box));
    if (!hit) return null;
    const { id, m, box, r } = all[hit.i], more = id === 'kept' ? { k: String(keptBy(m.r)[m.c]) } : {};
    /* where a number runs, or a sum: all that go with it */
    return { ...part('blocks', id, { ...v, ...fillOf(), ...more }, 'flows'), boxes: [boxOf(id === 'number' ? [box[0], box[1], Y, Y + 0.08, zOf(r) + LANE - 0.12, zOf(r) + LANE + 0.12] : id === 'sum' ? [box[0] + 0.08, box[1] - 0.08, Y, Y + 0.08, box[4], box[5]] : box)].slice(m && stopped.has(`${m.r},${m.c}`) ? 1 : 0), proud: 0.02 * K, act: m ? { do: () => flip(m.r, m.c) } : undefined };   // a click on an adder is answered at once; its story opens by its name
  }
  /* anything on the field taken hold of: the whole field goes with the hand, forward and back, as far as it goes along the row; from a sum, down its column */
  function grab({ o, d }) {
    const hit = pick(o, d, {});
    if (!hit || hit.key === 'share') return null;
    const across = hit.key !== 'sum', where = ray => { const [O, D] = local(ray.o, ray.d), p = onLevel(O, D, 0.4); return p && (across ? p[0] / PX : p[2] / PZ); };
    let was = where({ o, d });
    held = whileHeld(() => { held = false; });
    return ray => { const to = where(ray); if (to === null || was === null || Math.abs(to - was) < 1e-4) return; rests = PAUSE; beat = clampBeat(beat + to - was); was = to; };
  }
  const api = {
    group, update, telling, labels, spots, pick, grab, flip() {}, values: fillOf,
    asked(set, pull, close = null) { near = close; const n = set.words ?? 1; if (n === want) return; want = n; beat = Math.min(beat, last()); fade = 0.3; },
    after(s) { for (let k = 0; k < s; k += 0.05) { rests = 0; step(0.05); } }, to(v) { beat = clampBeat(v); rests = PAUSE; }, stop: (r, c) => flip(r, c),   // for the look check
    now: () => ({ beat, round, want, busy: works_, stopped: [...stopped], beats: cost().beats })
  };
  return api;
}

/* the hand on it, joined by a line in places/own.js that draws nothing, as places/beneath does */
export const createHand = stage => ({ group: new stage.THREE.Group(), update({ set, pull, close }) { now_?.asked(set, pull, close); return null; }, values: () => { const { n, ...more } = now_.values(); return more; }, holds: (zoom, level) => !!now_ && level > 1.95 && level < 2.05 && find('blocks/larger').at.zoom === zoom, pick: (...a) => now_.pick(...a), grab: ray => now_.grab(ray), spots: () => now_.spots(), labels: () => [], bars: () => [] });
