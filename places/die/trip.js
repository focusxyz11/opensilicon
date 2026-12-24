/* The Chip, Larger than life: one number of 16 bits travels over it, to wherever it is sent. The clusters step back and
   the lanes between them open (road.js); the number goes along sixteen wires, all its bits side by side, tall where they
   are 1. At every tick of the clock it gets as far as a wire carries it, and is taken over by a station there. Behind it the way
   is one warm band that cools, so that only the number is bright. Where it is added there is one short blue light. How many ticks and how much energy: engines/trip.js. Orange is the number
   on its way, blue what works, cream what remembers, as everywhere; all else is pale and still. */

import { createBuilder, mix, smooth } from '../stack/parts.js';
import { PLACES, SIDE, ACROSS, drawn, wayTo, lengthOf } from './road.js';
import { PLACES as ATLAS } from '../../lab/atlas.js';
import { runEngine } from '../../engines/contract.js';
import trip, { BITS, STRETCH } from '../../engines/trip.js';
import { V_TOP } from '../../engines/clock.js';
import { first, onLevel } from '../../kit/touch.js';
import { part, word } from '../../words/index.js';

const N = 1e6, UP = 1.6e5;                 // nm in a mm; and how high over the chip of the way down it stands
const PALE = { bed: '#b4b1a9', cluster: '#bdb9af', core: '#c6c2b8', strip: '#c9c0a6', shared: '#d0c196', edge: '#aca89f', road: '#a6a299', wire: '#98948b', post: '#8b877e' };
const TOP = 1.05, ROAD = 1.5, WIDE = 3;   // mm, drawn: how high the cores stand, how high the wires run, and how wide sixteen of them are
const TICK = 0.3, REST = 2.4, COOL = 3.2;     // drawn: seconds for a tick at the highest voltage, that it rests until a hand sends it, and that a way stays warm
const WAYS = 5, LEGS = 8, STOPS = 40, STRIPS = 52, NUMBER = 0b1011001110100110;
/* its bits lie in rows, one row behind the other: two, and on a small page four, so that each is large enough to be seen */
const rowsOf = small => (small ? { rows: 4, gap: 0.8, deep: 0.3 } : { rows: 2, gap: 0.72, deep: 0.24 });
const HERE = ATLAS.find(p => p.id === 'chip').zoom;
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

  const bed = b.add('bed', ...nm(-1, 1, 0, 0.3, -1, 1));
  const clusters = [...new Set(PLACES.map(p => p.cluster))].filter(c => c >= 0).map(c => { const all = PLACES.filter(p => p.cluster === c).map(p => p.box), box = [Math.min(...all.map(q => q[0])), Math.max(...all.map(q => q[1])), Math.min(...all.map(q => q[2])), Math.max(...all.map(q => q[3]))]; return { box, i: b.add('cluster', ...nm(...box, 0, 1).slice(0, 6)) }; });
  const tiles = PLACES.map(p => b.add(TONE(p), ...nm(0, 1, 0, 1, 0, 1)));
  const pool = (n, tone) => Array.from({ length: n }, () => b.add(tone));
  const ways = Array.from({ length: WAYS }, () => ({ strips: pool(STRIPS, 'road'), way: null, gone: 0 })), wires = pool(LEGS * BITS, 'wire'), posts = pool(STOPS, 'post'), bits = pool(BITS, 'moves');
  const mesh = b.done(), hide = i => { if (b.box(i)) b.set(i, null); };

  /* the number: where it is or goes, by which way, how many ticks it has been under way; what lit up last; and what was spent */
  let at = EDGE, going = null, asked = 0, ticks = 0, rested = 0, turn = 0, mine = false, supply = V_TOP, shown = 0, opened = -1, small = false, tight = false, last = null, spent = { way: 0, adds: 0 }, lay = rowsOf(false), close = null, lit = null, light = 0, calmed = 0, start = null;
  const spots = Array.from({ length: BITS }, () => [0, 0]);

  /* the sixteen wires of a way: each runs beside the middle of it and turns where it turns. side: which way round, so that no bit changes places */
  function wiresOf(way, cost, side = 1) {
    const legs = way.slice(1).map((q, i) => { const p = way[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return { l, d: [(q[0] - p[0]) / l, (q[1] - p[1]) / l] }; });
    const normal = l => [-l.d[1] * side, l.d[0] * side];
    const lines = Array.from({ length: BITS }, (_, k) => {
      const off = ((k + 0.5) / BITS - 0.5) * WIDE;
      return way.map((p, i) => { const a = legs[Math.max(0, i - 1)], c = legs[Math.min(legs.length - 1, i)], n = normal(a), m = normal(c), same = Math.abs(n[0] - m[0]) + Math.abs(n[1] - m[1]) < 1e-6 || i === 0 || i === way.length - 1; return [p[0] + (same ? (i === 0 ? m : n)[0] : n[0] + m[0]) * off, p[1] + (same ? (i === 0 ? m : n)[1] : n[1] + m[1]) * off]; });
    });
    let from = 0; for (const l of legs) { l.from = from; from += l.l; }
    /* and the band under them, in strips from station to station and from corner to corner: { leg, from, to, warm } */
    const stops = [...Array(Math.max(0, cost.ticks - 1)).keys()].map(i => (i + 1) * STRETCH / cost.far * from), cuts = [0, ...stops, ...legs.slice(1).map(l => l.from), from].sort((a, b) => a - b);
    const strips = cuts.slice(1).map((to, i) => ({ from: cuts[i], to, leg: legs.findLastIndex(l => l.from <= cuts[i] + 1e-6), warm: 0 })).filter(q => q.to - q.from > 1e-6).slice(0, STRIPS);
    return { way, legs, lines, long: from, stops, strips };
  }
  /* where the way is after s of it, as drawn: which leg, and how far along it */
  const along = (r, s) => { const i = Math.max(0, r.legs.findIndex(l => s <= l.from + l.l + 1e-9)); const l = r.legs[i]; return { i, u: Math.max(0, Math.min(1, (s - l.from) / l.l)), l }; };
  /* a bit rides on its own wire; each row a little behind the one before, so that they have room beside each other */
  const behind = k => (k % lay.rows) * lay.gap;
  function spotOn(r, k, s) { const { i, u } = along(r, Math.max(0, Math.min(r.long, s - behind(k)))), a = r.lines[k][i], c = r.lines[k][i + 1]; return [mix(a[0], c[0], u), mix(a[1], c[1], u)]; }
  /* lying still it is a block of its sixteen bits over its place */
  const lying = (p, k) => [p.at[0] + ((k + 0.5) / BITS - 0.5) * WIDE, p.at[1] + ((k % lay.rows) - (lay.rows - 1) / 2) * lay.gap];

  /* a way is drawn as it was gone, so its ticks are counted on the plan and its place on the picture is a share of it */
  function send(to, by = 'hand') {
    if (by === 'hand') mine = true;
    if (to === at && !going) { arrive(to); return; }
    if (going) { if (to === going.to) return; going.next = to; return; }
    const from = at, way = wayTo(from, to), away = [Math.sign(way[1][0] - way[0][0]), Math.sign(way[1][1] - way[0][1])], cost = costOf(way, supply);
    ways.unshift(ways.pop());   // the ways it came by go on cooling
    const r = wiresOf(way, cost, (away[0] ? -away[0] : 0) || (away[1] > 0 ? -1 : 1));
    Object.assign(ways[0], { way: r, gone: 0 });
    start = spots.map(p => [...p]);
    going = { to, r, cost, next: null }; ticks = 0; lit = null; last = cost;
  }
  /* what it cost is what it costs at the voltage there is now */
  const pay = share => { spent.way += runEngine(trip, { far: going.cost.far * share, supply }).values.energy; };
  function arrive(place) {
    if (going) { pay(1); last = going.cost; }
    const next = going?.next;
    at = place; going = null; rested = 0; lit = place; light = 1;
    if (place.kind === 'logic') spent.adds += (supply / V_TOP) ** 2;
    if (next && next !== place) send(next);
  }
  /* sent elsewhere on its way: it is taken over at the next station, and goes on from there */
  function turnOff() {
    const { r, next, cost } = going, done = Math.floor(ticks) * STRETCH / cost.far, s = Math.min(1, done) * r.long, { i, u } = along(r, s), a = r.way[i], c = r.way[i + 1];
    pay(Math.min(1, done));
    ways[0].gone = s;
    at = { at: [mix(a[0], c[0], u), mix(a[1], c[1], u)], exits: [a, c].filter(p => p !== r.way[0] || i === 0), cluster: -1, kind: 'lane' };
    if (a === r.way[0] && !(at.exits.length > 1)) at.exits = [c];
    going = null; send(next);
  }

  /* where a station of a way stands, across its wires, `wide` times as wide as it is */
  function stationAt(r, at, wide = 1) {
    const { l, u } = along(r, at), a = r.way[r.legs.indexOf(l)], x = a[0] + l.d[0] * l.l * u, z = a[1] + l.d[1] * l.l * u, w = (WIDE / 2 + 0.16) * wide, h = Math.abs(l.d[0]) > 0.5 ? [0.09, w] : [w, 0.09];
    return nm(x - h[0], x + h[0], ROAD - 0.16, ROAD + 0.07, z - h[1], z + h[1]);
  }
  /* the station that is looked at closely: one in the middle of the last way, or, before there was one with any, of its first */
  const example = (() => { const way = wayTo(EDGE, BY_ITSELF[0]); return wiresOf(way, costOf(way, V_TOP)); })();
  const looked = () => (ways[0].way?.stops.length ? ways[0].way : example);

  /* state: places/own.js */
  function update({ zoom, level, style, dt, still, held, room, unit, wait, set, heat, small: narrow, size, wider = 1, close: near }) {
    const by = Math.abs(zoom - HERE) < 0.004 ? smooth(1.25, 1.9, level) : 0;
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
      } else if (!mine && !close && !still && (rested += dt) > REST) { if (at === EDGE) send(BY_ITSELF[turn++ % BY_ITSELF.length], 'itself'); else send(EDGE, 'itself'); }
      if (still && !mine && !last) send(BY_ITSELF[0], 'itself');
      light *= Math.exp(-dt / (lit?.kind === 'logic' ? 0.55 : 0.9));
      calmed = going ? 0 : calmed + dt;
    }
    /* within a tick it goes most of the way at once, and waits for the next */
    const tick = Math.floor(ticks), hop = tick + smooth(0, 0.78, ticks - tick), far = going ? Math.min(1, hop * STRETCH / going.cost.far) : 1;
    if (going) ways[0].gone = far * going.r.long;
    /* the way: a band, paler than the number ever is, warm where it has been and cooling from the far end; while heat is
       followed nothing cools. Old ways grow narrow and are gone */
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
        const l = w.way.legs[q.leg], a = w.way.way[q.leg], half = WIDE / 2 + 0.08, s0 = q.from - l.from + (q.leg && q.from - l.from < 1e-6 ? half : 0), s1 = Math.min(q.to - l.from + (q.leg < w.way.legs.length - 1 && l.from + l.l - q.to < 1e-6 ? half : 0), 1e3);
        if (s1 - s0 < 0.01) { hide(i); return; }
        const x = [a[0] + l.d[0] * s0, a[0] + l.d[0] * s1], z = [a[1] + l.d[1] * s0, a[1] + l.d[1] * s1], h = half * wide, hx = Math.abs(l.d[0]) > 0.5 ? 0 : h, hz = hx ? 0 : h, y = ROAD - 0.1 - n * 0.012;
        b.set(i, nm(Math.min(...x) - hx, Math.max(...x) + hx, y - 0.06, y, Math.min(...z) - hz, Math.max(...z) + hz));
        b.tint(i, 'road', 'moves', q.warm * 0.62);
      });
      if (!left && w.way && n) w.way = null;
    });
    const r = close === 'station' ? looked() : ways[0].way, stays = (going || close === 'station' ? 1 : smooth(1, 0.35, calmed / COOL)) * ripe;
    /* its wires, each a thin line, as far as they still lie ahead; on a small page one for each column of bits */
    wires.forEach((q, i) => {
      const g = Math.floor(i / BITS), k = i % BITS, l = stays > 0.02 && r?.legs[g];
      if (!l || (small && k % 4 !== 1)) { hide(q); return; }
      const u = going && close !== 'station' ? Math.max(0, (ways[0].gone - behind(k) - l.from) / l.l) : close === 'station' ? 0 : 1;
      if (u >= 1) { hide(q); return; }
      const c = r.lines[k][g + 1], a = r.lines[k][g].map((v, j) => mix(v, c[j], u)), h = (small ? 0.05 : 0.02) * stays;
      b.set(q, nm(Math.min(a[0], c[0]) - h, Math.max(a[0], c[0]) + h, ROAD - 0.1, ROAD - 0.06, Math.min(a[1], c[1]) - h, Math.max(a[1], c[1]) + h));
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
      const one = (NUMBER >> k) & 1, want = going ? spotOn(going.r, k, going.r.long * far) : lying(at.kind === 'lane' ? going?.to ?? at : at, k);
      let s = want;
      if (going) { s = start ? start[k].map((v, i) => mix(v, want[i], on)) : want; const end = lying(going.to, k); s = s.map((v, i) => mix(v, end[i], off)); }
      spots[k] = s;
      const h = WIDE / BITS * lay.rows * 0.45, high = one ? 1 : 0.4, y = ROAD + 0.12 + 0.35 * (going ? Math.max(1 - on, off) : 1);
      b.set(q, by > 0.5 ? nm(s[0] - h, s[0] + h, y, y + high * smooth(0.5, 1, by), s[1] - lay.deep, s[1] + lay.deep) : null);
      b.tint(q, 'moves', 'edge', one ? 0 : 0.4);
    });
    PLACES.forEach((p, i) => { const mine_ = p === lit ? light : 0, tone = p.kind === 'logic' ? 'work' : p.kind === 'memory' ? 'memory' : 'moves', lying_ = !going && p === at && p.kind !== 'io' ? 0.5 : 0; b.tint(tiles[i], TONE(p), tone, Math.max(mine_, lying_ * (p.kind === 'logic' ? 0.7 : 1))); });
    b.send();
    const v = view(room, unit);
    tight = small || v.wide * v.flat < 400;
    return { by, span: v.span / wider, center: v.center, tilt: v.tilt, turn: v.turn, aside: [v.at[0] / size[0] - 0.5, v.at[1] / size[1] - 0.5], alone: 1, bent: true };
  }

  /* it speaks as soon as it is seen, and answers once it stands */
  const holds = (zoom, level) => Math.abs(zoom - HERE) < 0.004 && level > 1.35;
  /* what lies under the pointer, the way there from where the number is, and what that would take */
  function pick(o, d, v) {
    const p = shown < 1 ? null : onLevel(o, d, UP + TOP * N);
    if (!p) return null;
    const proud = 0.02 * N, box16 = bits.map(i => b.box(i));
    if (!going && at.kind !== 'logic' && first(o, d, box16)) return { ...part('chip', 'number', v), boxes: [], act: null };
    const x = p[0] / N, z = p[2] / N, off = ([x0, x1, z0, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
    if (Math.max(Math.abs(x), Math.abs(z)) > SIDE / 2 + 0.4) return null;
    const to = PLACES.reduce((a, b) => (off(b.now) < off(a.now) ? b : a));
    if (off(to.now) > (small ? 1.6 : 0.5)) return null;
    const q = to.now, box = nm(q[0] + 0.03, q[1] - 0.03, highOf(to), highOf(to) + 0.03, q[2] + 0.03, q[3] - 0.03), here = to === at && !going, key = { logic: 'Logic', memory: 'Memory', io: 'Io' }[to.kind], act = { do: () => send(to) };
    if (to.kind === 'other') return { ...part('blocks', 'other', v), key: undefined, boxes: [box], proud, act: null };
    if (here) return { ...part('chip', `here${key}`, v), key: to.kind === 'memory' && !to.core ? 'shared' : to.kind, boxes: [box], proud, act: to.kind === 'logic' ? act : null };
    if (going) return { ...part('chip', `later${key}`, v), boxes: [box], proud, act };
    asked = 12;   // its own trip is told by the number no longer, while another one is asked about
    const way = wayTo(at, to), legs = way.slice(1).map((q, i) => { const p = way[i], h = 0.07; return nm(Math.min(p[0], q[0]) - h, Math.max(p[0], q[0]) + h, ROAD + 0.06, ROAD + 0.1, Math.min(p[1], q[1]) - h, Math.max(p[1], q[1]) + h); });
    return { ...part('chip', `to${key}`, { ...v, ...inWords(costOf(way, supply)) }), boxes: [box, ...legs], proud, act };
  }

  /* its things, and where they lie: of the calculators and the memory beside them one cluster, of the others all */
  const CLUSTER = 7, boxOf = p => { const q = p.now ?? drawn(p.box); return nm(q[0], q[1], 0.1, highOf(p), q[2], q[3]); }, around = list => list.reduce((a, q) => a.map((v, k) => (k % 2 ? Math.max(v, q[k]) : Math.min(v, q[k]))));
  /* on a small page only the right side of what lies on both, for there is no view of both from close by */
  const sides = kind => [-1, 1].map(s => around(PLACES.filter(p => p.kind === kind && !p.core && Math.sign(p.at[0]) === s && Math.abs(p.at[0]) > 11.5).map(boxOf)));
  function things() {
    const r = looked(), front = PLACES.filter(p => p.kind === 'io' && Math.abs(p.at[0]) < 11.5).map(boxOf), core = kind => PLACES.filter(p => p.cluster === CLUSTER && p.kind === kind).map(boxOf);
    return { number: bits.map(i => b.box(i)).filter(Boolean), station: [stationAt(r, r.stops[Math.floor(r.stops.length / 2)])], shared: sides('memory').slice(small ? 1 : 0), logic: core('logic'), memory: core('memory'), io: small ? sides('io').slice(1) : [...sides('io'), ...front] };
  }
  const NAME = { number: 'trip', shared: 'shared', logic: 'logic', io: 'io' };
  const spotsOf = () => Object.entries(things()).map(([id, boxes]) => { const a = around(boxes); return { id, name: NAME[id], boxes, at: [0, 2, 4].map(k => (a[k] + a[k + 1]) / 2), act: null, now: id === 'number' ? () => bits.map(i => b.box(i)).filter(Boolean) : undefined }; });

  const took = c => word('chip.trip.took', inWords({ ...c, ...runEngine(trip, { far: c.far, supply }).values }));
  /* each name stands on open ground, beside what it names, and a line leads there; tight: a lane has no room for name and line */
  function labels() {
    if (shown < 1) return [];
    const t = things(), cluster = around(t.logic), io = small ? null : around(t.io.slice(2)), strip = t.shared.at(-1), side = t.io[small ? 0 : 1], x = spots.reduce((s, p) => s + p[0], 0) / BITS, z = spots.reduce((s, p) => s + p[1], 0) / BITS, c = going?.cost ?? last;
    const front = [mix(cluster[0], cluster[1], 0.5), cluster[3] * 0.4 + cluster[2] * 0.6, cluster[5]], names = [
      tight ? { id: 'logic', on: true, at: [front[0], front[1], front[2] + 1.4 * N] } : { id: 'logic', down: true, at: front },
      { id: 'shared', left: true, at: [strip[0], strip[3], ACROSS[2] * N] },
      tight ? { id: 'io', left: true, at: [side[0], side[3], ACROSS[0] * N] } : { id: 'io', at: [-6.6 * N, io[3], io[4]] }
    ].filter(l => Math.hypot(l.at[0] / N - (l.left ? 4 : 0) - x, l.at[2] / N - z) > 4.5).map(l => ({ ...l, text: word(`chip.labels.${l.id}`), w: 0.85 }));
    /* what this trip takes, at the number itself */
    return c && !small ? [{ id: 'trip', text: took(c), at: [x * N, UP + (ROAD + 1.9) * N, z * N], w: asked ? 0 : 1 }, ...names] : names;
  }
  /* what all of it has taken so far; where there is no room for a name at the number, first what this trip takes */
  const telling = () => ({ on: !!going, text: small && going ? took(going.cost) : spent.way || going ? word('chip.trip.sofar', { way: adds(spent.way + (going ? runEngine(trip, { far: Math.min(going.cost.far, Math.floor(ticks) * STRETCH), supply }).values.energy : 0)), adding: adds(spent.adds) }) : word('chip.trip.none') });

  return { update, holds, pick, labels, bars: () => [], telling, group, spots: spotsOf,
    /* for the look check and the tests: send it to the place of a kind that is nearest to a point, in mm */
    send: (kind, x, z, core = kind === 'logic') => send(nearest(kind, core, x, z)), state: () => ({ going: !!going, at, mine, ticks, spent: { ...spent }, places: PLACES, mesh }) };
}
