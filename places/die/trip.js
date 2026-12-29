/* The Chip, Larger than life: one number of 16 bits travels to wherever it is sent. The clusters step back and the lanes
   between them open (road.js); its bits go side by side, tall where they are 1, each on a wire of its own. At every tick of the
   clock a station takes it over, and behind it the way cools. Where it is added there is one short blue light. What it
   takes: engines/trip.js. Orange is on its way, blue works, cream remembers, as everywhere; all else is pale and still. */

import { createBuilder, mix, smooth } from '../stack/parts.js';
import { PLACES, SIDE, ACROSS, drawn, wayTo, lengthOf } from './road.js';
import { PLACES as ATLAS, MACHINES } from '../../lab/atlas.js';
import { runEngine } from '../../engines/contract.js';
import trip, { BITS, STRETCH } from '../../engines/trip.js';
import { V_TOP } from '../../engines/clock.js';
import { first, onLevel } from '../../kit/touch.js';
import { part, word } from '../../words/index.js';

const N = 1e6, UP = 1.6e5;                 // nm in a mm; and how high over the chip of the way down it stands
const PALE = { bed: '#b4b1a9', cluster: '#bdb9af', core: '#c6c2b8', strip: '#c9c0a6', shared: '#d0c196', edge: '#aca89f', road: '#a6a299', wire: '#98948b', post: '#8b877e' };
const TOP = 1.05, ROAD = 1.5, WIDE = 3;   // mm, drawn: how high the cores stand, how high the wires run, and how wide sixteen of them are
const TICK = 0.3, REST = 2.4, COOL = 3.2;     // drawn: seconds for a tick at the highest voltage, for a rest, and that a way stays warm
const WAYS = 5, LEGS = 8, STOPS = 40, STRIPS = 52, NUMBER = 0b1011001110100110;
/* its bits lie in two rows, and on a small page in four, so that each can be seen */
const rowsOf = small => (small ? { rows: 4, gap: 0.8, deep: 0.3 } : { rows: 2, gap: 0.72, deep: 0.24 });
const HERE = ATLAS.find(p => p.id === 'chip').zoom, FLOWING = MACHINES.findIndex(m => m.id === 'flows');   // that machine has a chip of its own here (places/flows/across.js)
/* a place's box as it is drawn, how high it stands, and its tone */
const TALL = { io: 0.8, memory: 0.8, other: 0.6 }, TONE = p => (p.kind === 'memory' ? (p.core ? 'strip' : 'shared') : p.kind === 'logic' ? 'core' : 'edge'), highOf = p => (p.core ? TOP : TALL[p.kind]);
const nearest = (kind, core, x, z) => PLACES.filter(p => p.kind === kind && p.core === core).reduce((a, b) => (Math.hypot(b.at[0] - x, b.at[1] - z) < Math.hypot(a.at[0] - x, a.at[1] - z) ? b : a));
/* where it goes by itself, until a hand sends it: from the edge to a calculator, and back */
const EDGE = nearest('io', false, -13.5, 2.5), BY_ITSELF = [[4.5, -4.5], [-3.5, 1.5], [7.5, 7.5], [2, -11]].map(([x, z]) => nearest('logic', true, x, z));

/* where it stands in the room [x0, y0, x1, y1] that the words leave it: seen the flatter, the wider the room is against its
   height, so that it is always as large as it can be. unit: how many pixels a span is */
export function view([x0, y0, x1, y1], unit) {
  const room = Math.max(60, x1 - x0), high = Math.max(20, (y1 - y0) * 0.94), flat = Math.max(0.52, Math.min(0.76, high / Math.min(room, 760))), wide = Math.min(room, high / flat);
  return { span: SIDE * 1.1 * N * unit / wide, center: [0, UP, 0.2 * N], tilt: Math.asin(flat), turn: 0, wide, flat, at: [(x0 + x1) / 2, (y0 + y1) / 2 - high * 0.03] };
}

/* a trip in numbers, at a voltage */
const costOf = (way, supply) => { const far = lengthOf(way); return { far, ...runEngine(trip, { far, supply }).values }; };
const adds = v => (v < 9.95 && Math.abs(v - Math.round(v)) > 0.04 ? v.toFixed(1) : String(Math.round(v)));
const inWords = c => ({ mm: c.far < 1 ? c.far.toFixed(1) : String(Math.round(c.far)), ticks: word(`chip.trip.${c.ticks === 1 ? 'tick' : 'ticks'}`, { n: c.ticks }), adds: word(`chip.trip.${adds(c.energy) === '1' ? 'add' : 'adds'}`, { n: adds(c.energy) }) });

export function createTrip(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), b = createBuilder(stage, kit, group, PALE);
  scene.add(group);
  group.visible = false;
  /* a sheet of the sky, under which the way down goes out of sight */
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false })), ground = new THREE.Mesh(veil.geometry, new THREE.ShadowMaterial({ opacity: 0.12 }));
  for (const [m, y] of [[veil, 0], [ground, 0.02]]) { m.rotation.x = -Math.PI / 2; m.position.y = UP + (y - 0.1) * N; m.scale.setScalar(4000 * N); group.add(m); }
  ground.receiveShadow = true;
  const nm = (x0, x1, y0, y1, z0, z1) => [x0 * N, x1 * N, UP + y0 * N, UP + y1 * N, z0 * N, z1 * N];

  /* a bar from p to q along one side of the plan, h to either side of that, between two heights */
  const bar = (p, q, h, y0, y1, along = 0) => { const [hx, hz] = Math.abs(p[0] - q[0]) > Math.abs(p[1] - q[1]) ? [along, h] : [h, along]; return nm(Math.min(p[0], q[0]) - hx, Math.max(p[0], q[0]) + hx, y0, y1, Math.min(p[1], q[1]) - hz, Math.max(p[1], q[1]) + hz); };
  /* the box round all of a list */
  const around = list => list.reduce((a, q) => a.map((v, k) => (k % 2 ? Math.max(v, q[k]) : Math.min(v, q[k]))));

  const bed = b.add('bed', ...nm(-1, 1, 0, 0.3, -1, 1));
  const clusters = [...new Set(PLACES.map(p => p.cluster))].filter(c => c >= 0).map(c => ({ box: around(PLACES.filter(p => p.cluster === c).map(p => p.box)), i: b.add('cluster', ...nm(0, 1, 0, 1, 0, 1)) }));
  const tiles = PLACES.map(p => b.add(TONE(p), ...nm(0, 1, 0, 1, 0, 1)));
  const pool = (n, tone) => Array.from({ length: n }, () => b.add(tone));
  const ways = Array.from({ length: WAYS }, () => ({ strips: pool(STRIPS, 'road'), way: null, gone: 0 })), wires = pool(LEGS * BITS, 'wire'), posts = pool(STOPS, 'post'), bits = pool(BITS, 'moves');
  b.done();
  const hide = i => { if (b.box(i)) b.set(i, null); };

  /* where the number is or goes, and for how many ticks; what lit up last; and what was spent */
  let at = EDGE, going = null, asked = 0, ticks = 0, rested = 0, turn = 0, mine = false, supply = V_TOP, shown = 0, opened = -1, small = false, tight = false, last = null, spent = { way: 0, adds: 0 }, lay = rowsOf(false), close = null, lit = null, light = 0, calmed = 0, start = null;
  const spots = Array.from({ length: BITS }, () => [0, 0]);

  /* the sixteen wires of a way, beside each other. side: which way round, so that no bit changes places */
  function wiresOf(way, cost, side = 1) {
    const legs = way.slice(1).map((q, i) => { const p = way[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return { l, d: [(q[0] - p[0]) / l, (q[1] - p[1]) / l] }; });
    const normal = l => [-l.d[1] * side, l.d[0] * side];
    const lines = Array.from({ length: BITS }, (_, k) => {
      const off = ((k + 0.5) / BITS - 0.5) * WIDE;
      return way.map((p, i) => { const a = legs[Math.max(0, i - 1)], c = legs[Math.min(legs.length - 1, i)], n = normal(a), m = a === c ? [0, 0] : normal(c); return p.map((v, j) => v + (n[j] + m[j]) * off); });
    });
    let from = 0; for (const l of legs) { l.from = from; from += l.l; }
    /* and the band under them, in strips from station to station and from corner to corner: { leg, from, to, warm } */
    const stops = [...Array(Math.max(0, cost.ticks - 1)).keys()].map(i => (i + 1) * STRETCH / cost.far * from), cuts = [0, ...stops, ...legs.slice(1).map(l => l.from), from].sort((a, b) => a - b);
    const strips = cuts.slice(1).map((to, i) => ({ from: cuts[i], to, leg: legs.findLastIndex(l => l.from <= cuts[i] + 1e-6), warm: 0 })).filter(q => q.to - q.from > 1e-6).slice(0, STRIPS);
    return { way, legs, lines, long: from, stops, strips };
  }
  const between = (p, q, u) => p.map((v, i) => mix(v, q[i], u));
  /* where the way is after s of it, as drawn: which leg, how far along it, which way that runs, and the point */
  const along = (r, s) => { const i = Math.max(0, r.legs.findIndex(l => s <= l.from + l.l + 1e-9)); const l = r.legs[i], u = Math.max(0, Math.min(1, (s - l.from) / l.l)); return { i, u, d: l.d, at: between(r.way[i], r.way[i + 1], u) }; };
  /* a bit rides on its own wire, each row a little behind the one before */
  const behind = k => (k % lay.rows) * lay.gap;
  function spotOn(r, k, s) { const { i, u } = along(r, Math.max(0, Math.min(r.long, s - behind(k)))), line = r.lines[k]; return between(line[i], line[i + 1], u); }
  /* lying still it is a block of its sixteen bits over its place */
  const lying = (p, k) => [p.at[0] + ((k + 0.5) / BITS - 0.5) * WIDE, p.at[1] + ((k % lay.rows) - (lay.rows - 1) / 2) * lay.gap];

  /* ticks are counted on the plan, and the place on the picture is a share of the way */
  function send(to) {
    if (to === at && !going) { arrive(to); return; }
    if (going) { if (to === going.to) return; going.next = to; return; }
    const way = wayTo(at, to), away = way[1].map((v, i) => Math.sign(v - way[0][i])), cost = costOf(way, supply);
    ways.unshift(ways.pop());   // the ways it came by go on cooling
    const r = wiresOf(way, cost, -away[0] || (away[1] > 0 ? -1 : 1));
    Object.assign(ways[0], { way: r, gone: 0 });
    start = spots.map(p => [...p]);
    going = { to, r, cost, next: null }; ticks = 0; lit = null; last = cost;
  }
  /* what it cost is what it costs at the voltage there is now */
  const pay = share => { spent.way += runEngine(trip, { far: going.cost.far * share, supply }).values.energy; };
  function arrive(place) {
    if (going) pay(1);
    const next = going?.next;
    at = place; going = null; rested = 0; lit = place; light = 1;
    if (place.kind === 'logic') spent.adds += (supply / V_TOP) ** 2;
    if (next && next !== place) send(next);
  }
  /* sent elsewhere on its way: it is taken over at the next station, and goes on from there */
  function turnOff() {
    const { r, next, cost } = going, done = Math.min(1, Math.floor(ticks) * STRETCH / cost.far), s = done * r.long, now = along(r, s), ends = [r.way[now.i], r.way[now.i + 1]];
    pay(done);
    ways[0].gone = s;
    at = { at: now.at, exits: now.i ? ends : ends.slice(1), cluster: -1, kind: 'lane' };
    going = null; send(next);
  }

  /* where a station of a way stands, across its wires, `wide` times as wide as it is */
  function stationAt(r, at, wide = 1) {
    const p = along(r, at), w = (WIDE / 2 + 0.16) * wide, [dx, dz] = p.d;
    return bar([p.at[0] - dz * w, p.at[1] - dx * w], [p.at[0] + dz * w, p.at[1] + dx * w], 0.09, ROAD - 0.16, ROAD + 0.07);
  }
  /* the way whose station is looked at closely: the last one, or, before there was one with any, its first */
  const example = (() => { const way = wayTo(EDGE, BY_ITSELF[0]); return wiresOf(way, costOf(way, V_TOP)); })();
  const looked = () => (ways[0].way?.stops.length ? ways[0].way : example);

  /* state: places/own.js */
  function update({ zoom, level, made = 0, style, dt, still, held, room, unit, wait, set, heat, small: narrow, size, wider = 1, close: near }) {
    const by = made !== FLOWING && Math.abs(zoom - HERE) < 0.004 && level < 2.5 ? smooth(1.25, 1.9, level) : 0;
    shown = by; small = narrow; supply = set.supply ?? V_TOP; lay = rowsOf(small); close = near ?? null;
    group.visible = by > 0;
    if (!by) return null;
    const grown = smooth(1.3, 1.8, level), open = smooth(1.4, 1.95, level), ripe = smooth(0.6, 1, by);
    veil.material.color.setRGB(...style.sky, THREE.SRGBColorSpace); veil.material.opacity = smooth(1.3, 1.68, level); ground.material.opacity = 0.12 * grown;
    if (opened !== open + grown) {
      opened = open + grown;
      const lift = 0.02 + 0.98 * grown;
      b.set(bed, nm(-SIDE / 2, SIDE / 2, 0, 0.3 * lift, -SIDE / 2, SIDE / 2));
      for (const c of clusters) { const q = drawn(c.box, open); b.set(c.i, nm(q[0] - 0.08, q[1] + 0.08, 0, 0.6 * lift, q[2] - 0.08, q[3] + 0.08)); }
      PLACES.forEach((p, i) => { const q = drawn(p.box, open); p.now = q; b.set(tiles[i], nm(q[0] + 0.05, q[1] - 0.05, 0.1 * lift, highOf(p) * lift, q[2] + 0.05, q[3] - 0.05)); });
    }

    asked = Math.max(0, asked - 1);
    const run = level > 1.95 && !held;
    if (run) {
      if (going) {
        const was = Math.floor(ticks);
        ticks = still ? going.cost.ticks : Math.min(going.cost.ticks, ticks + dt * wait.pace / TICK);
        if (going.next && Math.floor(ticks) > was && ticks < going.cost.ticks) turnOff();
        else if (ticks >= going.cost.ticks) arrive(going.to);
      } else if (!mine && !close && !still && (rested += dt) > REST) send(at === EDGE ? BY_ITSELF[turn++ % BY_ITSELF.length] : EDGE);
      if (still && !mine && !last) send(BY_ITSELF[0]);
      light *= Math.exp(-dt / (lit?.kind === 'logic' ? 0.55 : 0.9));
      calmed = going ? 0 : calmed + dt;
    }
    /* within a tick it goes most of the way at once, and waits for the next */
    const tick = Math.floor(ticks), hop = tick + smooth(0, 0.78, ticks - tick), far = going ? Math.min(1, hop * STRETCH / going.cost.far) : 1;
    if (going) ways[0].gone = far * going.r.long;
    /* the way: a band, warm where it has been, and cooling from the far end until it is gone; followed, nothing cools */
    ways.forEach((w, n) => {
      const list = w.way?.strips ?? [], kept = !n && (going || close === 'station') ? 1 : 0;
      let left = kept;
      w.strips.forEach((i, j) => {
        const q = list[j];
        if (!q) { hide(i); return; }
        if (w.gone > q.from + 1e-6 && w.gone <= q.to + 1e-6 && !n && going) q.warm = 1; else if (run) q.warm *= heat > 0.5 ? 1 : Math.exp(-dt / COOL);
        if (run && w.gone >= q.to && !q.done) { q.done = true; q.warm = 1; }
        const wide = Math.max(kept, smooth(0.03, 0.4, q.warm)) * ripe; left = Math.max(left, wide);
        if (wide < 0.02) { hide(i); return; }
        const l = w.way.legs[q.leg], a = w.way.way[q.leg], half = WIDE / 2 + 0.08, s0 = q.from - l.from + (q.leg && q.from - l.from < 1e-6 ? half : 0), s1 = q.to - l.from + (q.leg < w.way.legs.length - 1 && l.from + l.l - q.to < 1e-6 ? half : 0), y = ROAD - 0.1 - n * 0.012, on = v => a.map((c, k) => c + l.d[k] * v);
        if (s1 - s0 < 0.01) { hide(i); return; }
        b.set(i, bar(on(s0), on(s1), half * wide, y - 0.06, y));
        b.tint(i, 'road', 'moves', q.warm * 0.62);
      });
      if (!left && w.way && n) w.way = null;
    });
    const r = close === 'station' ? looked() : ways[0].way, stays = (going || close === 'station' ? 1 : smooth(1, 0.35, calmed / COOL)) * ripe;
    /* its wires, each a thin line, as far as they still lie ahead; on a small page one for each column of bits */
    wires.forEach((q, i) => {
      const g = Math.floor(i / BITS), k = i % BITS, l = stays > 0.02 && r?.legs[g];
      if (!l || (small && k % 4 !== 1)) { hide(q); return; }
      const u = close === 'station' ? 0 : going ? Math.max(0, (ways[0].gone - behind(k) - l.from) / l.l) : 1;
      if (u >= 1) { hide(q); return; }
      const to = r.lines[k][g + 1], h = (small ? 0.05 : 0.02) * stays;
      b.set(q, bar(between(r.lines[k][g], to, u), to, h, ROAD - 0.1, ROAD - 0.06, h));
    });
    /* a station at the end of every tick, across the wires; it is lit as it takes the number over */
    posts.forEach((q, i) => {
      if (stays < 0.02 || r?.stops[i] === undefined) { hide(q); return; }
      b.set(q, stationAt(r, r.stops[i], stays));
      const since = going ? ticks - (i + 1) + 0.25 : 9; b.tint(q, 'post', 'work', since < 0 ? 0 : Math.exp(-Math.max(0, since - 0.3) * 1.6));
    });
    /* the number: from where it lay onto its wires, and off them again to lie down */
    const on = going ? smooth(0, 0.7, ticks) : 0, off = going ? smooth(going.cost.ticks - 0.75, going.cost.ticks, ticks) : 1;
    bits.forEach((q, k) => {
      const one = (NUMBER >> k) & 1, s = going ? between(between(start[k], spotOn(going.r, k, going.r.long * far), on), lying(going.to, k), off) : lying(at, k);
      spots[k] = s;
      const h = WIDE / BITS * lay.rows * 0.45, high = one ? 1 : 0.4, y = ROAD + 0.12 + 0.35 * (going ? Math.max(1 - on, off) : 1);
      b.set(q, by > 0.5 ? nm(s[0] - h, s[0] + h, y, y + high * smooth(0.5, 1, by), s[1] - lay.deep, s[1] + lay.deep) : null);
      b.tint(q, 'moves', 'edge', one ? 0 : 0.4);
    });
    PLACES.forEach((p, i) => { const rests = !going && p === at; b.tint(tiles[i], TONE(p), { logic: 'work', memory: 'memory' }[p.kind] ?? 'moves', Math.max(p === lit ? light : 0, rests ? { logic: 0.35, memory: 0.5 }[p.kind] ?? 0 : 0)); });
    b.send();
    const v = view(room, unit);
    tight = small || v.wide * v.flat < 400;
    return { by, span: v.span / wider, center: v.center, tilt: v.tilt, turn: v.turn, aside: [v.at[0] / size[0] - 0.5, v.at[1] / size[1] - 0.5], alone: 1, bent: true };
  }

  /* it speaks as soon as it is seen, and answers once it stands */
  const holds = (zoom, level, made = 0) => made !== FLOWING && Math.abs(zoom - HERE) < 0.004 && level > 1.35 && level <= 2.4;
  /* what lies under the pointer, the way there from where the number is, and what that would take */
  function pick(o, d, v) {
    const p = shown < 1 ? null : onLevel(o, d, UP + TOP * N);
    if (!p) return null;
    if (!going && at.kind !== 'logic' && first(o, d, itsBits())) return { ...part('chip', 'number', v), boxes: [], act: null };
    const x = p[0] / N, z = p[2] / N, off = ([x0, x1, z0, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
    if (Math.max(Math.abs(x), Math.abs(z)) > SIDE / 2 + 0.4) return null;
    const to = PLACES.reduce((a, b) => (off(b.now) < off(a.now) ? b : a));
    if (off(to.now) > 2.6) return null;   // between two places the nearer one is meant
    const q = to.now, top = highOf(to), what = to.kind === 'memory' && !to.core ? 'shared' : to.kind;
    const told = { ...(what === 'other' ? { ...part('blocks', 'other', v), key: undefined } : part('chip', what, v)), boxes: [nm(q[0] + 0.03, q[1] - 0.03, top, top + 0.03, q[2] + 0.03, q[3] - 0.03)], proud: 0.02 * N, act: null };
    if (what === 'other') return told;
    const say = (line, act, fill) => ({ ...told, line: word(`chip.trip.${line}`, fill), act: act && { do: byHand(to) } });
    if (going) return say('off', true);
    if (to === at) return what === 'logic' ? say('again', true) : say('here', false);
    asked = 12;   // its own trip is told by the number no longer, while another one is asked about
    const way = wayTo(at, to);
    told.boxes.push(...way.slice(1).map((q, i) => bar(way[i], q, 0.07, ROAD + 0.06, ROAD + 0.1, 0.07)));
    return say('go', true, inWords(costOf(way, supply)));
  }
  const byHand = to => () => { if (!mine) spent = { way: 0, adds: 0 }; mine = true; send(to); }, itsBits = () => bits.map(i => b.box(i)).filter(Boolean);

  /* its things, and where they lie: of the calculators and the memory beside them one cluster, of the others all */
  const boxOf = p => { const q = p.now ?? drawn(p.box); return nm(q[0], q[1], 0.1, highOf(p), q[2], q[3]); };
  /* what lies on both sides; on a small page only the right one is shown, for both have no room */
  const sides = kind => [-1, 1].map(s => around(PLACES.filter(p => p.kind === kind && !p.core && Math.sign(p.at[0]) === s && Math.abs(p.at[0]) > 11.5).map(boxOf)));
  function things() {
    const r = looked(), front = PLACES.filter(p => p.kind === 'io' && Math.abs(p.at[0]) < 11.5).map(boxOf), core = kind => PLACES.filter(p => p.cluster === 7 && p.kind === kind).map(boxOf);
    return { number: itsBits(), station: [stationAt(r, r.stops[Math.floor(r.stops.length / 2)])], shared: sides('memory').slice(small ? 1 : 0), logic: core('logic'), memory: core('memory'), io: small ? sides('io').slice(1) : [...sides('io'), ...front] };
  }
  const spotsOf = () => Object.entries(things()).map(([id, boxes]) => { const a = around(boxes); return { id, name: id === 'number' ? 'trip' : ['station', 'memory'].includes(id) ? undefined : id, boxes, at: [0, 2, 4].map(k => (a[k] + a[k + 1]) / 2), act: null, now: id === 'number' ? itsBits : undefined }; });

  const sofar = () => spent.way + (going ? runEngine(trip, { far: Math.min(going.cost.far, Math.floor(ticks) * STRETCH), supply }).values.energy : 0);
  const took = (c, k = 'took') => word(`chip.trip.${k}`, inWords({ ...c, ...runEngine(trip, { far: c.far, supply }).values }));
  /* each name stands on open ground, and a line leads to what it names; tight: a lane has no room for both */
  function labels() {
    if (shown < 1) return [];
    const t = things(), cluster = around(t.logic), io = small ? null : around(t.io.slice(2)), strip = t.shared.at(-1), side = t.io[small ? 0 : 1], [x, z] = [0, 1].map(k => spots.reduce((s, p) => s + p[k], 0) / BITS), c = going?.cost ?? last;
    const front = [mix(cluster[0], cluster[1], 0.5), cluster[3] * 0.4 + cluster[2] * 0.6, cluster[5]], names = [
      tight ? { id: 'logic', on: true, at: [...front.slice(0, 2), front[2] + 1.4 * N] } : { id: 'logic', down: true, at: front },
      { id: 'shared', left: true, at: [strip[0], strip[3], ACROSS[2] * N] },
      tight ? { id: 'io', left: true, at: [side[0], side[3], ACROSS[0] * N] } : { id: 'io', at: [-6.6 * N, io[3], io[4]] }
    ].filter(l => Math.hypot(l.at[0] / N - (l.left ? 4 : 0) - x, l.at[2] / N - z) > (small ? 9 : 4.5)).map(l => ({ ...l, text: word(`chip.labels.${l.id}`), w: 0.85 }));
    /* what this trip takes, at the number itself */
    return c && !small ? [{ id: 'trip', text: took(c, 'way'), at: [Math.max(-7, Math.min(7, x)) * N, UP + (ROAD + 1.9) * N, z * N], w: asked || (close && close !== 'number') ? 0 : 1 }, ...names] : names;
  }
  /* what all of it has taken so far; where there is no room for a name at the number, first what this trip takes */
  const telling = () => ({ on: !!going, text: small && going ? took(going.cost) : sofar() > 0 ? word('chip.trip.sofar', { all: adds(sofar() + spent.adds), adding: adds(spent.adds) }) : word('chip.trip.none') });

  return { update, holds, pick, labels, bars: () => [], telling, group, spots: spotsOf, beside: 34,   // its names stand on it
    /* for the look check and the tests: send it to the place of a kind that is nearest to a point, in mm */
    send: (kind, x, z, core = kind === 'logic') => byHand(nearest(kind, core, x, z))(), state: () => ({ going: !!going, at, mine, ticks, spent: { ...spent }, places: PLACES }) };
}
