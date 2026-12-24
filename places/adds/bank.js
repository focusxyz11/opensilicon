/* The block in memory that adds, Larger than life: one bank. Behind lies the memory. A row of it opens: it stands up as
   a wall of 16 pieces and goes down like a candle, all of them together, 16 numbers at a time. Each meets a number from
   the store that all banks share, and what comes of it goes down the tree of adders, two by two, onto the running total.
   When the row is used up one number leaves, the row closes, and the next one opens.
   Nothing is played: how long opening, using and closing take is engines/bank.js's, to one scale, and every number is
   really worked out there. An orange ball is a number on its way, and its size is how large the number is: two that meet
   make one as large as both. Blue is a part at work, cream remembers, grey waits.
   By hand: how far down the wall is used, and one bite at a time. What a hand has set stays. */

import { createBuilder, createBalls, middle, mix, smooth, wayOf } from '../stack/parts.js';
import bank, { ABREAST, BITES, HOLDS, OPEN, CLOSE, EACH, DIGITS, rowOf, bite } from '../../engines/bank.js';
import { first } from '../../kit/touch.js';
import { labelsOf, part, word } from '../../words/index.js';

const K = 6.4e5, FLOAT = 5e5;          // drawn: nm of the city for the width of a column, and how high over the city it lies
const MORE = { floor: '#c7c8c8', air: '#d5d6d7', bed: '#d2cec5', quiet: '#d9cfb8', rail: '#d8cba9', ink: '#a3a099', step: '#bebab1', sign: '#ffffff', dim: '#b9cbf3', mark: '#1f232b' };
export const RATE = 5;                 // drawn: ns in a second
const GROUP = 4, SLOW = 2.1;           // drawn: so many bites go down as one; and how much slower the one that is followed goes
const FULL = bank.run({ bites: BITES }).values, costOf = bites => bank.run({ bites }).values;

/* where things stand, from the back to the front */
const xOf = i => i - (ABREAST - 1) / 2, HALF = ABREAST / 2;
const Y = 0.12, ROWS = 6, rowZ = r => -7.1 + r * 0.5, WALL = [-3.98, -3.5], TALL = 2.5, STORE_Z = -2.75, MULT = -1.72, TREE = [-0.72, 0.2, 1.12, 2.04], TOTAL = 3.22, TIME = 4.28, FRONT = 4.72, BACK = -7.35, LEFT = -HALF - 0.75, RIGHT = HALF + 0.75;
const LEVELS = [MULT, ...TREE], atOf = (r, i) => ((i + 0.5) * 2 ** r) - HALF, wideOf = r => 0.37 + 0.06 * r;
const keyX = i => 5.95 - i * 0.76 - 0.2 * Math.floor(i / 4), LONG = 15 / FULL.ns;   // a digit of the total; and what a ns is on the line of time

/* where it stands on the page: as the adder's (places/blocks/adder.js), seen a little lower, so that the wall stands up */
const TILT = 0.88, AROUND = 0.5, UP = 0.01;   // how tall it is on the page against its width: what lies flat, and what stands
export function view([x0, y0, x1, y1], { most, least, middle, unit }) {
  const high = Math.max(1, y1 - y0), wide = Math.max(least, Math.min(x1 - x0, most, high / 0.98 / (AROUND * 0.66 + UP))), deep = Math.max(0.66, Math.min(1.6, (high / wide - UP) / AROUND));
  const side = wide > x1 - x0 ? (x0 + x1) / 2 : Math.max(x0 + wide / 2, Math.min(x1 - wide / 2, middle));
  return { span: (RIGHT - LEFT) * 1.09 * K * unit / wide, center: [0, FLOAT + 0.35 * K, ((BACK + FRONT) / 2 * deep + 0.36) * K], tilt: TILT, turn: 0, wide, deep, at: [side, (y0 + y1) / 2] };
}

/* the time a bite is on its way, in seconds, when it is not slowed down: it falls, is multiplied, goes from one row of
   adders to the next, and onto the total */
const FALL = 0.72, MAKE = 0.24, LEG = 0.44, REST = 0.1, LAST = 0.42;
const leaves = r => FALL + MAKE + r * (LEG + REST), LANDS = leaves(4) + LAST;
const LEGS = LEVELS.slice(0, 4).flatMap((z, r) => Array.from({ length: ABREAST >> r }, (_, i) => { const x = atOf(r, i), to = atOf(r + 1, i >> 1), turn = (z + LEVELS[r + 1]) / 2; return { r, i, way: wayOf([[x, 0.4, z + 0.2], [x, 0.4, turn], [to, 0.4, turn], [to, 0.4, LEVELS[r + 1] - 0.15]]) }; }));
const size = n => 0.047 * Math.cbrt(n);   // a ball as large as its number

export function createBank(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), b = createBuilder(stage, kit, group, MORE), at = (...box) => box.map(v => v * K);
  scene.add(group);
  group.visible = false;
  const works = [], add = (tone, ...box) => b.add(tone, ...at(...box)), flat = (x0, x1, z0, z1) => add('ink', x0, x1, Y, Y + 0.05, z0, z1);
  const floor = add('floor', -70, 70, -0.4, 0, -60, 40);
  add('bed', LEFT, RIGHT, 0, Y, BACK, FRONT);
  const cell = (r, i, up) => at(xOf(i) - 0.44, xOf(i) + 0.44, Y, Y + mix(0.2, 0.5, up), rowZ(r), rowZ(r) + 0.42);
  const cells = Array.from({ length: ROWS }, (_, r) => Array.from({ length: ABREAST }, (_, i) => b.add('quiet', ...cell(r, i, 0))));
  const wall = [], flame = [], stored = [], mult = [], tree = [], lines = LEVELS.map(() => []), keys = [];
  for (let i = 0; i < ABREAST; i++) { wall.push(b.add('memory')); flame.push(b.add('moves')); }
  for (const s of [-1, 1]) add('ink', s * (HALF + 0.12) - 0.05, s * (HALF + 0.12) + 0.05, Y, Y + TALL, WALL[0] + 0.15, WALL[1] - 0.1);
  const mark = b.add('mark');
  add('rail', -HALF - 1.5, HALF + 1.5, Y, Y + 0.16, STORE_Z - 0.3, STORE_Z + 0.3);
  for (let i = 0; i < ABREAST; i++) stored.push(add('memory', xOf(i) - 0.3, xOf(i) + 0.3, Y + 0.16, Y + 0.32, STORE_Z - 0.2, STORE_Z + 0.2));
  LEVELS.forEach((z, r) => { for (let i = 0; i < ABREAST >> r; i++) (r ? tree : mult).push({ r, i, box: [atOf(r, i) - wideOf(r), atOf(r, i) + wideOf(r), Y, Y + 0.5, z - 0.27, z + 0.27], on: 0 }); });
  for (const p of [...mult, ...tree]) { p.id = add('wait', ...p.box); works.push(p.id); }
  /* the ways between them: down, across to the middle of the two, and on */
  LEVELS.slice(0, 4).forEach((z, r) => {
    const turn = (z + LEVELS[r + 1]) / 2, w = 0.03 + 0.008 * r;
    for (let i = 0; i < ABREAST >> r; i++) { const x = atOf(r, i), to = atOf(r + 1, i >> 1); lines[r].push(flat(x - w, x + w, z + 0.27, turn + w), flat(Math.min(x, to), Math.max(x, to), turn - w, turn + w)); if (i % 2) lines[r].push(flat(to - w, to + w, turn, LEVELS[r + 1] - 0.27)); }
  });
  lines[4].push(flat(-0.06, 0.06, TREE[3] + 0.27, TOTAL - 0.36));
  const tray = add('step', keyX(DIGITS - 1) - 0.5, keyX(0) + 0.5, Y, Y + 0.14, TOTAL - 0.4, TOTAL + 0.4), way = flat(keyX(0) + 0.5, RIGHT, TOTAL - 0.06, TOTAL + 0.06);
  const key = (i, on) => at(keyX(i) - 0.27, keyX(i) + 0.27, Y + 0.14, Y + 0.2 + 0.34 * on, TOTAL - 0.27, TOTAL + 0.27);
  for (let i = 0; i < DIGITS; i++) keys.push({ id: b.add('wait', ...key(i, 0)), on: 0 });
  const plan = [0, 1, 2].map(() => b.add('wait')), gone = [0, 1, 2].map(() => b.add('ink'));
  const mesh = b.done();
  /* what each does, on its top: a cross for times, and a plus */
  const signs = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1 }), 2 * (mult.length + tree.length)), m4 = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  signs.frustumCulled = false;
  [...mult, ...tree].forEach((p, k) => { for (const s of [0, 1]) signs.setMatrixAt(2 * k + s, m4.compose(new THREE.Vector3((p.box[0] + p.box[1]) / 2 * K, (Y + 0.505) * K, LEVELS[p.r] * K), turn.setFromAxisAngle(up, (p.r ? 0 : Math.PI / 4) + s * Math.PI / 2), new THREE.Vector3((0.26 + 0.03 * p.r) * K, 0.02 * K, 0.07 * K))); });
  group.add(signs);
  const MOST = 14, balls = createBalls(stage, group, MOST * 2 * ABREAST + 1, 'moves', 0.32);

  /* phase: open, eat, close; q: ns into it; eaten: bites used, begun: bites sent down, landed: bites in the total; use: as
     many as a hand lets it use; mine: null, or how many bites a hand has asked for while time stands still */
  let phase = 'open', q = OPEN * 0.55, eaten = 0, begun = 0, landed = 0, use = BITES, mine = null, k = 0, waves = [], row = rowOf(0), sums = [], leaving = -1, sent = 0, followed = true, said = 0, risen = 0, cut = false, scale = 0, deep = 1, small = false, hot = false, settled = false;
  const total = () => (landed ? sums[landed - 1].total : 0);
  const know = n => { while (sums.length < n) sums.push(bite(row, sums.length, sums.at(-1)?.total)); };
  const some = (from, to, get) => { know(to); let n = 0; for (let j = from; j < to; j++) n += get(sums[j], j); return n; };
  /* bites go down as one: what each ball carries on its way */
  function send(n, slow) {
    const from = begun, to = begun + n, all = l => Array.from({ length: ABREAST >> l }, (_, i) => some(from, to, s => s.levels[l][i]));
    waves.push({ t: 0, slow, to, levels: [0, 1, 2, 3, 4].map(all), took: Array.from({ length: ABREAST }, (_, i) => some(from, to, (_, j) => row[j * ABREAST + i])) });
    begun = to;
  }
  function next() { k++; phase = 'open'; q = 0; eaten = begun = landed = 0; cut = false; row = rowOf(k); sums = []; leaving = -1; }
  function step(dt) {
    said = Math.max(0, said - dt);
    for (const w of waves) { w.t += dt / w.slow; if (w.t >= LANDS && landed < w.to) landed = w.to; }
    waves = waves.filter(w => w.t < LANDS + 0.3);
    const soon = mine === null ? 1 : 4;   // a hand that asks for a bite does not wait for the whole of an opening or a closing
    if (phase === 'open') { q += dt * RATE * soon; know(Math.min(BITES, sums.length + (q > 4 ? 1 : 0))); if (q >= OPEN) { phase = 'eat'; q = 0; } }
    else if (phase === 'eat') {
      const end = Math.max(1, use);
      if (mine !== null) { if (mine > 0 && begun < end) { send(1, SLOW); mine--; } eaten += (begun - eaten) * (1 - Math.exp(-dt / 0.35)); if (begun >= end) mine = 0; }
      else if (followed) { if (!begun) send(1, SLOW); eaten = Math.min(1, waves[0] ? waves[0].t / FALL : 1); if (landed) followed = false; }
      else { eaten = Math.min(end, eaten + dt * RATE / EACH); while (begun < end && begun <= eaten) send(Math.min(GROUP, end - begun), 1); }
      if (begun >= end && eaten > end - 0.01 && (mine === null || !waves.length)) { phase = 'close'; q = 0; }
    } else {
      q += dt * RATE * Math.max(soon, cut ? 2.5 : 1); eaten += (begun - eaten) * (1 - Math.exp(-dt / 0.2));
      if (leaving < 0 && landed >= begun) { leaving = 0; sent = total(); }
      if (leaving >= 0) leaving += dt;
      if (q >= CLOSE && leaving > (mine === null ? 2.5 : 1.2)) next();
    }
  }
  /* a hand: how much of a row is used, from now on; or the next bite, and time stands still */
  function flip(what, n) {
    said = 7;
    if (what === 'use') { use = n; mine = null; if (phase === 'eat') { if (begun > n) { phase = 'close'; q = 0; cut = true; } followed = false; } }
    else { mine = (mine ?? 0) + 1; if (phase !== 'eat' || begun >= use) mine = Math.min(mine, 1); followed = false; }
    settled = false;
  }
  /* with less motion: a moment that stands, the row half used and numbers on every step of their way; or what a hand asked for */
  function stand() {
    if (settled) return;
    settled = true; waves = []; phase = 'eat'; q = 0; leaving = -1; followed = false;
    if (mine) { begun = Math.min(use, begun + 1); mine = 0; }
    else begun = use < BITES ? use : BITES / 2;
    know(begun); eaten = begun; landed = begun;
    if (mine === null && use === BITES) { const on = [2.8, 2.28, 1.74, 1.2, 0.45]; landed = begun -= on.length; for (const t of on) { send(1, 1); waves.at(-1).t = t; } }
  }

  /* state: as the adder's (places/blocks/adder.js) */
  function update({ level, dt, still, held, wide, deep: d, heat }) {
    const grown = smooth(0.55, 1.75, level);
    group.visible = grown > 0;
    if (!group.visible) return;
    scale = mix(0.03, 1, grown ** 1.5); deep = mix(1, d, grown); small = wide < 420;
    group.scale.set(scale, scale, scale * deep);
    group.position.set(0, FLOAT * smooth(0.5, 1.4, level), 0);
    if (!held && level > 1.95) { if (still) stand(); else for (let left = Math.min(dt, 2); left > 1e-6; left -= 0.05) step(Math.min(left, 0.05)); }
    const ease = (s, by = dt) => (still || held ? 1 : 1 - Math.exp(-by / s));
    /* the row: up while it opens, used from the top, and what is left goes back unused */
    const shut = phase === 'close' ? smooth(0, CLOSE * 0.8, q) : 0, open = phase === 'open' ? smooth(0, OPEN, q) : 1 - shut;
    risen = TALL * open * (1 - eaten / BITES);
    const eats = phase === 'eat' && (mine === null ? 1 : waves.length ? 1 : 0), r = (k * 5 + 2) % ROWS;
    cells.forEach((l, j) => l.forEach((c, i) => { const v = j === r ? open : 0; b.set(c, cell(j, i, v)); b.tint(c, 'quiet', 'memory', v); }));
    for (let i = 0; i < ABREAST; i++) {
      b.set(wall[i], risen > 0.02 ? at(xOf(i) - 0.45, xOf(i) + 0.45, Y, Y + risen, ...WALL) : null); b.tint(wall[i], 'memory', 'wait', phase === 'close' ? smooth(0, 6, q) : 0);
      b.set(flame[i], eats && risen > 0.02 ? at(xOf(i) - 0.45, xOf(i) + 0.45, Y + risen - 0.06, Y + risen + 0.03, WALL[1] - 0.12, WALL[1] + 0.03) : null);
    }
    const line = Y + TALL * (1 - use / BITES);
    b.set(mark, use < BITES ? at(-HALF - 0.3, HALF + 0.3, line - 0.025, line + 0.025, WALL[1] + 0.02, WALL[1] + 0.08) : null);
    /* what works is blue, for as long as a number is in it */
    const busy = [0, 1, 2, 3, 4].map(l => ((still && waves.length) || waves.some(w => w.t > leaves(l) - (l ? REST + 0.08 : MAKE + 0.06) && w.t < leaves(l) + 0.12) ? 1 : 0)), onto = waves.some(w => w.t > LANDS - 0.1) ? 1 : 0;
    const colour = 1 - 0.75 * heat;
    b.tint(floor, 'floor', 'air', heat);
    for (const p of [...mult, ...tree]) { p.on += (busy[p.r] - p.on) * ease(busy[p.r] ? 0.1 : 0.6); b.tint(p.id, 'wait', 'work', p.on * colour); }
    lines.forEach((l, j) => { const on = j < 4 ? (mult.concat(tree).find(p => p.r === j).on) : tree.at(-1).on; l.forEach(i => b.tint(i, 'ink', 'moves', 0.55 * on * (1 - heat))); });
    /* the total, in digits: what has been added so far, until it leaves */
    const reads = leaving > 0.25 ? 0 : total();
    keys.forEach((c, i) => { const want = Math.floor(reads / 2 ** i) % 2; c.on += (want - c.on) * ease(0.12); b.set(c.id, key(i, c.on)); b.tint(c.id, 'wait', 'work', c.on * colour); });
    b.tint(tray, 'step', 'dim', onto); b.tint(way, 'ink', 'moves', leaving >= 0 && leaving < 2.4 ? 0.6 : 0);
    /* the time of this row, to one scale */
    const uses = phase === 'close' ? begun : Math.max(begun, use), spans = [OPEN, uses * EACH, CLOSE], now = [phase === 'open' ? q : OPEN, phase === 'open' ? 0 : Math.min(eaten, uses) * EACH, phase === 'close' ? Math.min(q, CLOSE) : 0];
    let x = -7.5; spans.forEach((s, i) => { const box = (n, h) => (n > 0.05 ? at(x, x + n * LONG, Y, Y + h, TIME - 0.13, TIME + 0.13) : null); b.set(plan[i], box(s, 0.05)); b.tint(plan[i], i === 1 ? 'dim' : 'step'); b.set(gone[i], box(now[i], 0.13)); b.tint(gone[i], i === 1 ? 'work' : 'ink'); x += s * LONG; });
    /* numbers on their way */
    let n = 0;
    const put = (p, r_) => { if (n < balls.mesh.count) balls.put(n++, p[0] * K, p[1] * K, p[2] * K * deep, r_ * K); }, bulge = u => smooth(0, 0.12, u) * smooth(1, 0.9, u);
    for (const w of waves) {
      const t = w.t;
      if (t < FALL) for (let i = 0; i < ABREAST; i++) {
        const u = t / FALL, top = Y + Math.max(risen, 0) + 0.15, out = smooth(0, 0.3, u);
        put([xOf(i) - 0.12 * u, mix(top + 0.18 * Math.sin(Math.PI * Math.min(1, u * 2.2)), Y + 0.4, Math.max(0, (u - 0.18) / 0.82) ** 1.8), mix(WALL[1] - 0.2, WALL[1] + 0.3, out) + (MULT - WALL[1] - 0.3) * smooth(0.35, 1, u)], size(w.took[i]) * bulge(u));
        const s = (u - 0.45) / 0.55; if (s > 0) put([xOf(i) + 0.14 * s, Y + 0.4 + 0.55 * Math.sin(Math.PI * s), mix(STORE_Z, MULT, s)], 0.085 * bulge(s));
      }
      for (const { r: l, i, way: to } of LEGS) { const u = (t - leaves(l)) / LEG; if (u > 0 && u < 1) put(to.at(smooth(0, 1, u)), size(w.levels[l][i]) * bulge(u)); }
      const u = (t - leaves(4)) / LAST; if (u > 0 && u < 1) put([0, 0.45, mix(TREE[3] + 0.2, TOTAL - 0.2, smooth(0, 1, u))], size(w.levels[4][0]) * bulge(u));
    }
    if (leaving > 0 && leaving < 2.4) { const u = leaving / 2.4; put([mix(0, RIGHT + 0.3, smooth(0.08, 0.96, u)), Y + 0.5 + 0.3 * Math.sin(Math.PI * Math.min(1, u * 3)) , TOTAL], Math.min(0.62, size(sent)) * smooth(0, 0.15, u) * smooth(1, 0.84, u)); }
    const last = n; while (n < seen) balls.put(n++, 0, 0, 0, 0); seen = last;
    balls.mesh.scale.z = 1 / deep;
    balls.mesh.material.emissiveIntensity = 0.32;
    balls.send();
    if (heat > 0 || hot) { hot = heat > 0; const parts = [...mult, ...tree], heats = new Map(parts.map(p => [p.id, p.on * 0.6])); cells[r].forEach(c => heats.set(c, open)); wall.forEach(c => heats.set(c, 0.8 * open)); kit.warm(mesh, i => (hot ? heats.get(i) ?? 0 : 0)); }
    b.send();
  }
  let seen = 0;
  const placed = (x, h, z) => [group.position.x + x * K * scale, group.position.y + h * K * scale, group.position.z + z * K * scale * deep];

  /* in words: what happens just now, and what a row costs that is used like this */
  const figure = n => n.toLocaleString('en-US'), say = (id, fill) => word(`adds.bank.${id}`, fill);
  function telling() {
    const cost = costOf(Math.max(1, use)), all = { all: figure(HOLDS), most: String(FULL.ns) }, does = waves.length > 0;
    if (mine !== null && phase === 'eat') return { on: does, text: say(does ? 'one' : 'stopped', { n: figure(begun * ABREAST), ...all }) };
    if (mine !== null) return { on: false, text: say(phase === 'open' ? 'soon' : 'shut') };
    if (said > 0 && mine === null) return { on: does, text: say(use < BITES ? 'cost' : 'whole', { n: figure(cost.used), ns: String(cost.ns), ...all }) };
    if (phase === 'open') return { on: false, text: say('opening', { n: figure(cost.used), ...all }) };
    if (phase === 'eat') return { on: true, text: say('eating', { n: figure(Math.round(eaten) * ABREAST), ...all }) };
    const done = costOf(Math.max(1, begun));
    return { on: does, text: say('closing', { n: figure(done.used), ns: String(done.ns), ...all }) };
  }
  function labels() {
    const names = labelsOf('blocks', 'adds'), l = (id, x, h, z, text = names[id]) => ({ id, text, at: placed(x, h, z), on: true, beside: true }), end = RIGHT + 0.35, cost = costOf(Math.max(1, phase === 'close' ? begun : use));
    /* on a phone there is no room beside it: the names of what a finger can do stand on the picture */
    if (small) return [{ id: 'row', text: names.row, at: placed(0, Y + TALL, WALL[0]) }, { id: 'total', text: say('sum', { n: figure(leaving > 0.25 ? 0 : total()) }), at: placed(0, 0.2, TIME), down: true }];
    return [l('memory', end, 0.3, -6.3), ...(risen < 0.4 ? [] : [l('row', end, Y + Math.min(risen * 0.6, TALL * 0.5), WALL[1])]), l('store', end + 0.55, 0.2, STORE_Z), l('adders', end, 0.3, TREE[1]), l('total', end, 0.3, TOTAL, say('sum', { n: figure(leaving > 0.25 ? 0 : total()) })), ...(cut ? [] : [l('time', end, 0.1, TIME + 0.25, say('time', { ns: String(cost.ns) }))])];
  }
  /* its things, back to front, each a list of boxes; where they lie in the world (kit/things.js); and a name of the picture for each */
  const [zs, ze] = [STORE_Z - 0.3, STORE_Z + 0.3], things = {
    row: [[-HALF - 0.2, HALF + 0.2, Y, Y + TALL + 0.3, ...WALL]], times: mult.map(p => p.box), adder: tree.map(p => p.box), store: [[-HALF - 1.5, HALF + 1.5, Y, Y + 0.32, zs, ze]],
    memory: [[-HALF, HALF, Y, Y + 0.3, rowZ(0), rowZ(ROWS - 1) + 0.42]], total: [[keyX(DIGITS - 1) - 0.5, keyX(0) + 0.5, Y, Y + 0.55, TOTAL - 0.4, TOTAL + 0.4]], time: [[-7.5, 7.5, Y, Y + 0.13, TIME - 0.2, TIME + 0.2]]
  };
  const boxOf = q_ => { const a = placed(q_[0], q_[2], q_[4]), c = placed(q_[1], q_[3], q_[5]); return a.flatMap((v, i) => [v, c[i]]); };
  const share = () => { const c = costOf(Math.max(1, use)); return { ns: String(c.ns), n: figure(c.used), share: c.works < 1.5 ? c.works.toFixed(1) : String(Math.round(c.works)) }; };
  const spots = () => Object.entries(things).map(([id, own]) => { const boxes = own.map(boxOf); return { id, name: id === 'adder' ? 'adders' : id === 'times' ? null : id, boxes, at: middle(boxes), fill: share() }; });
  /* what lies under the pointer. The wall is used as far down as it is clicked, and the multipliers take one bite */
  function pick(o, d, v) {
    const to = [group.position.x, group.position.y, group.position.z], by = [K * scale, K * scale, K * scale * deep], O = o.map((x, i) => (x - to[i]) / by[i]), D = d.map((x, i) => x / by[i]);
    const all = Object.entries(things).flatMap(([id, l]) => l.map(box => [box, id])), hit = first(O, D, all.map(t => t[0]));
    if (!hit) return null;
    const [box, id] = all[hit.i], give = (fill, boxes, act) => ({ ...part('blocks', id, { ...v, ...share(), ...fill }, 'adds'), boxes: boxes.map(boxOf), proud: 0.02 * K, act });
    if (id === 'row') {
      const h = O[1] + D[1] * hit.t - Y, n = Math.max(1, Math.min(BITES, Math.round((1 - h / TALL) * BITES))), much = h < TALL * 0.05 ? BITES : n, cost = costOf(much);
      return give({ n: figure(cost.used), ns: String(cost.ns) }, [[-HALF, HALF, Y + TALL * (1 - much / BITES), Y + TALL, ...WALL]], { digit: ['use', much] });
    }
    if (id === 'times') return give({}, mult.map(p => p.box), { digit: ['bite'] });
    if (id === 'adder') return give({}, [box]);
    return give({}, id === 'store' ? [box] : []);
  }
  return {
    group, update, telling, labels, spots, pick, flip,
    /* for the look check: so many seconds on */
    after(s, state = {}) { for (let t = 0; t < s; t += 0.05) step(0.05); return { phase, q, eaten, landed, total: total(), waves: waves.length, ...state }; },
    now: () => ({ phase, q, eaten, begun, landed, total: total(), row: k, waves: waves.length, use, leaving, sent, risen })
  };
}
