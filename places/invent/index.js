/* The city as an idea, where a visitor makes a machine of their own. It is the same floor plan as at Real, with nothing
   left on it but what matters: blue adds, cream remembers, and what is orange moves and costs energy, as much of it as
   the engine says (engines/machine.js). A memory that adds carries adders on its roof, or the wires that let its
   currents join; the memory outside is a stack that can be drawn nearer by hand, up to standing on the chip, where the
   chip warms under it. The moves themselves are lab/machine.js. */

import { BLOCKS } from '../chip/blocks.js';
import { MEMORIES, adding } from '../../lab/machine.js';
import { DOES, HEATS, INK } from '../../kit/styles.js';
import { first } from '../../kit/touch.js';
import { part, word } from '../../words/index.js';

const M = 1e6, HALF = 6 * M, LANE = 1.15 * M;
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const TALL = { logic: 0.42 * M, memory: 0.72 * M, other: 0.2 * M };
const PLAN = BLOCKS.filter(b => b[5] === 0 && b[4] !== 'io'), LOGIC = PLAN.filter(b => b[4] === 'logic');
const mid = b => [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2];
const nearest = p => LOGIC.map(mid).sort((a, b) => Math.hypot(a[0] - p[0], a[1] - p[1]) - Math.hypot(b[0] - p[0], b[1] - p[1]))[0];
/* where the memory outside stands: on the board, beside the chip, on top of it */
export const STANDS = [{ x: 15.5 * M, y: 0 }, { x: 10 * M, y: 0 }, { x: 0, y: 2.7 * M }];
export const standAt = x => (x > 12.7 * M ? 0 : x > 6 * M ? 1 : 2);
const STACK = { w: 3.5 * M, d: 4.2 * M, layers: 4, tall: 0.3 * M, gap: 0.1 * M };
const ADDERS = [4, 3], RODS = 7, MOST = 150, FULL = 62;   // drawn: how many runners stand for all of today's energy

export function createInvent(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const look = (order = 0) => { const m = kit.copy('silicon'); m.transparent = true; m.userData.order = order; return m; };
  const paper = look(), cream = look(), blue = look(), pale = look(), orange = look(), far = look(), farBlue = look();
  const made = (n, l, order = 0) => { const m = kit.mesh(group, n, l, false); m.renderOrder = order; m.receiveShadow = false; return m; };
  const board = made(1, pale), chip = made(1, paper), others = made(3, pale), logic = made(LOGIC.length, blue), cells = made(MEMORIES.length, cream), adders = made(MEMORIES.length * Math.max(ADDERS[0] * ADDERS[1], RODS), blue), stack = made(STACK.layers, far, 2), base = made(1, farBlue, 2), runners = made(MOST, orange, 3);
  /* ink along every edge, as at Idea everywhere */
  const EDGES = 2 + PLAN.length + STACK.layers + 1, at = new Float32Array(EDGES * 72), lines = new THREE.BufferGeometry(), pen = new THREE.LineBasicMaterial({ color: INK, transparent: true });
  lines.setAttribute('position', new THREE.BufferAttribute(at, 3));
  const ink = new THREE.LineSegments(lines, pen);
  ink.frustumCulled = false; ink.renderOrder = 4;
  group.add(ink);
  let e = 0;
  const outline = b => { const [x0, x1, y0, y1, z0, z1] = b, p = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]; for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) { at.set(p[i], e); at.set(p[j], e + 3); e += 6; } };

  const tone = new THREE.Color(), quiet = new THREE.Color('#dcd8ce'), hotTone = new THREE.Color(HEATS[1]);
  const now = { on: MEMORIES.map(() => 0), rods: 0, x: STANDS[0].x, y: 0, base: 0, across: MEMORIES.map(() => 0), out: 0, hot: 0 };
  let hold = null, clock = 0, boxes = { cells: [], stack: null, logic: [] }, last = null;

  /* state: machine: lab/machine.js; answer: the engine's, for the job that is running; other: the % of that job that is not adding; show: how much of Idea there is;
     heat: how far heat is followed; dt; still */
  function update({ machine, answer, other, show, heat, dt, still }) {
    group.visible = show > 0.01;
    if (!group.visible) return;
    last = { machine, answer };
    clock += still ? 0 : dt;
    const to = (v, w, tau = 0.22) => (still ? w : v + (w - v) * (1 - Math.exp(-dt / tau))), v = answer.values, rise = smooth(0.1, 1, show);
    const where = STANDS[machine.nearer];
    now.x = hold === null ? to(now.x, where.x, 0.2) : to(now.x, hold, 0.05);
    now.y = to(now.y, where.y, 0.2);
    now.base = to(now.base, machine.outAdds);
    now.rods = to(now.rods, machine.currents, 0.15);
    now.out = to(now.out, v.outside, 0.35);
    now.hot = to(now.hot, machine.nearer === 2 ? smooth(60, 105, v.degrees) : 0, 0.5);
    const paint = (m, c, a = 1) => { m.color.set(c); m.color.lerp(quiet, 0.75 * heat); m.userData.side.copy(m.color).multiplyScalar(0.9); m.roughness = 1; m.metalness = 0; m.opacity = a * smooth(0, 0.7, show); };
    const over = smooth(4 * M, 1 * M, now.x) * smooth(0, 1 * M, now.y);
    paint(paper, '#e6e3da'); paint(cream, DOES.remembers); paint(blue, DOES.adds); paint(pale, '#d9d5ca'); paint(orange, DOES.moves); paint(far, DOES.remembers, 1 - 0.72 * over); paint(farBlue, DOES.adds, 1 - 0.5 * over);
    far.depthWrite = farBlue.depthWrite = over < 0.5;   // on top it is glass: what goes on under it is the point
    orange.color.set(DOES.moves); orange.userData.side.copy(orange.color);
    paper.color.lerp(hotTone, 0.8 * now.hot); paper.userData.side.copy(paper.color).multiplyScalar(0.9);
    pen.opacity = 0.62 * smooth(0.4, 1, show);

    e = 0;
    const put = (m, i, b, edge = true) => { kit.set(m, i, b); if (edge && b) outline(b); return b; };
    put(board, 0, [-HALF - 0.9 * M, Math.max(HALF, now.x + STACK.w) + 0.9 * M, -0.62 * M, -0.5 * M, -HALF - 0.9 * M, HALF + 0.9 * M]);
    put(chip, 0, [-HALF, HALF, -0.5 * M, 0, -HALF, HALF]);
    PLAN.filter(b => b[4] === 'other').forEach((b, i) => put(others, i, [b[0], b[1], 0, TALL.other * rise, b[2], b[3]]));
    boxes.logic = LOGIC.map((b, i) => put(logic, i, [b[0], b[1], 0, TALL.logic * rise, b[2], b[3]]));
    /* the memories, and what adds on their roofs */
    const per = adders.count / MEMORIES.length, sum = MEMORIES.reduce((s, b) => s + (b[1] - b[0]) * (b[3] - b[2]), 0);
    boxes.cells = MEMORIES.map((b, i) => put(cells, i, [b[0], b[1], 0, TALL.memory * rise, b[2], b[3]]));
    /* each memory's own share of what crosses the chip: one that adds sends only what is not adding */
    const sends = MEMORIES.map((b, i) => ((b[1] - b[0]) * (b[3] - b[2]) / sum) * (adding(machine, i) ? other / 100 : 1)), sent = sends.reduce((a, b) => a + b, 0) || 1;
    MEMORIES.forEach((b, i) => {
      now.on[i] = to(now.on[i], adding(machine, i) ? 1 : 0, 0.14);
      now.across[i] = to(now.across[i], (v.across * sends[i]) / sent, 0.35);
      const w = b[1] - b[0], d = b[3] - b[2], y = TALL.memory * rise, up = now.on[i];
      for (let k = 0; k < per; k++) {
        let box = null;
        if (up > 0.02) {
          const c = k % ADDERS[0], r = Math.floor(k / ADDERS[0]), rod = now.rods > 0.5, t = Math.abs(now.rods - 0.5) * 2 * up;
          if (rod && k < RODS) { const z = b[2] + (d * (k + 0.5)) / RODS, h = (d / RODS) * 0.14; box = [b[0] + w * 0.04, b[0] + w * (0.04 + 0.92 * t), y, y + 0.09 * M, z - h, z + h]; }
          else if (!rod && r < ADDERS[1]) { const x = b[0] + (w * (c + 0.5)) / ADDERS[0], z = b[2] + (d * (r + 0.5)) / ADDERS[1], q = Math.min(w / ADDERS[0], d / ADDERS[1]) * 0.3 * t; box = [x - q, x + q, y, y + 0.3 * M * t, z - q, z + q]; }
        }
        kit.set(adders, i * per + k, box);
      }
    });
    /* the memory outside: a stack, whose lowest floor turns blue when it adds */
    const s = STACK, floors = [...Array(s.layers).keys()].map(k => [now.x - s.w, now.x + s.w, now.y - 0.5 * M + k * (s.tall + s.gap) + 0.34 * M, now.y - 0.5 * M + k * (s.tall + s.gap) + 0.34 * M + s.tall, -s.d, s.d]);
    floors.forEach((b, k) => put(stack, k, b));
    put(base, 0, now.base > 0.02 ? [now.x - s.w, now.x + s.w, now.y - 0.5 * M, now.y - 0.5 * M + 0.3 * M * now.base, -s.d, s.d] : null);
    boxes.stack = [now.x - s.w, now.x + s.w, now.y - 0.5 * M, floors.at(-1)[3], -s.d, s.d];

    /* numbers on their way: how many follows the engine, against all of today's energy */
    let n = 0;
    const lane = (path, amount, seed) => {
      const legs = path.slice(1).map((p, i) => Math.hypot(...p.map((q, k) => q - path[i][k]))), all = legs.reduce((a, b) => a + b, 0), many = (amount / 100) * FULL, long = 0.62 * M, thin = 0.13 * M;
      for (let k = 0; k < Math.ceil(many) && n < MOST; k++) {
        const size = Math.min(1, many - k);
        let s0 = (((k + 0.5 * seed) / Math.max(1, Math.ceil(many)) + clock * (2.6 * M) / all) % 1) * all, i = 0;
        while (i < legs.length - 1 && s0 > legs[i]) s0 -= legs[i++];
        const a = path[i], b = path[i + 1], L = legs[i] || 1, p = Math.max(0, s0 - long / 2) / L, q = Math.min(L, s0 + long / 2) / L, h = thin * size, side = ((k % 3) - 1) * 0.34 * M;
        const c = a.map((v, k) => [mix(v, b[k], p), mix(v, b[k], q)]), along = c.findIndex(([u, w]) => Math.abs(u - w) > 1), off = along === 0 ? [0, 0, side] : along === 2 ? [side, 0, 0] : [side, 0, side];
        kit.set(runners, n++, c.flatMap(([u, w], k) => [Math.min(u, w) - h + off[k], Math.max(u, w) + h + off[k]]));
      }
    };
    MEMORIES.forEach((b, i) => { const [x, z] = mid(b), [u, w] = nearest([x, z]); lane([[x, TALL.memory, z], [x, LANE, z], [u, LANE, z], [u, LANE, w], [u, TALL.logic, w]], now.across[i], i); });
    const main = mid(LOGIC[1]);
    if (now.y > 0.5 * M) lane([[main[0], now.y - 0.3 * M, main[1]], [main[0], TALL.logic, main[1]]], now.out, 1);
    else lane([[now.x - s.w, 0.5 * M, 0], [HALF * 0.97, LANE * 1.25, 0].map((v, k) => (k === 1 ? 0.5 * M : v)), [HALF * 0.97, LANE * 1.25, 0], [main[0], LANE * 1.25, 0], [main[0], TALL.logic, 0]], now.out, 1);
    for (let k = n; k < MOST; k++) kit.set(runners, k, null);
    for (const m of [board, chip, others, logic, cells, adders, stack, base, runners]) kit.sent(m);
    if (heat > 0) { const r = x => Math.min(1, Math.sqrt(x / 100)); kit.warm(cells, i => r(now.across[i] * 3 + v.reading + v.converting)); kit.warm(logic, () => r(v.adding + v.checking)); kit.warm(stack, () => r(now.out)); kit.warm(runners, () => 0.7); }
    at.fill(0, e);
    lines.attributes.position.needsUpdate = true;
  }

  /* where the camera stands: over the chip and whatever stands on its board */
  const frame = () => { const right = Math.max(HALF, now.x + STACK.w), left = -HALF; return { span: (right - left) * 0.72 + 8.2 * M + now.y * 2.6, center: [(left + right) / 2, now.y * 0.42, 0.4 * M], tilt: 0.6, turn: 0.2, page: mix(1.14, 0.76, now.y / STANDS[2].y) }; };   // page: how much of that the plate of the page needs

  function pick(o, d) {
    const b = first(o, d, [boxes.stack, ...boxes.cells, ...boxes.logic]);
    if (!b || !last) return null;
    if (b.i === 0) return { ...part('blocks', last.machine.outAdds ? 'stackAdds' : 'stack'), boxes: [], act: { stack: true } };
    const i = b.i - 1;
    if (i < MEMORIES.length) return { ...part('blocks', adding(last.machine, i) ? 'cellAdds' : 'cell'), boxes: [boxes.cells[i]], proud: 0.03 * M, act: { cell: i } };
    return { ...part('blocks', 'adders'), boxes: [] };
  }
  function labels(show) {
    const w = smooth(0.8, 1, show), [cx, cz] = mid(MEMORIES[0]), [lx, lz] = mid(LOGIC[1]), hot = now.hot > 0.35;
    const name = (id, fill) => ({ id, text: word(`blocks.labels.${id}`, fill) });
    return [
      { ...name('remembers'), at: [cx, TALL.memory, cz], w: w * (last?.machine.cells ? 0 : 1) },
      { ...name('adds'), at: [lx, TALL.logic, lz], w: w * (now.y > M ? 0 : 1), down: true },
      { ...name('outside'), at: [now.x, now.y + 1.5 * M, -STACK.d * 0.4], w },
      { ...name('hot', { degrees: `${Math.round(last?.answer.values.degrees ?? 0)} °C` }), at: [-HALF, 0, HALF * 0.7], w: hot ? w : 0, left: true }
    ];
  }
  return { update, frame, pick, labels, hold: x => { hold = x === null ? null : Math.max(-1 * M, Math.min(17 * M, x)); }, ground: 0 };
}
