/* The Chip, Larger than life: one number of 16 bits travels over it, to wherever it is sent. The clusters step back and
   the lanes between them open (road.js); the number goes along sixteen wires, all its bits side by side, tall where they
   are 1. At every tick of the clock it gets as far as a wire carries it, and is taken over by a station there. Behind it the way stays
   warm for a while. Where it is added there is one short blue light. How many ticks and how much energy: engines/trip.js. Orange is the number
   on its way, blue what works, cream what remembers, as everywhere; all else is pale and still. */

import { createBuilder, mix, smooth } from '../stack/parts.js';
import { PLACES, SIDE, LANE, drawn, wayTo, lengthOf } from './road.js';
import { PLACES as ATLAS } from '../../lab/atlas.js';
import { runEngine } from '../../engines/contract.js';
import trip, { BITS, STRETCH } from '../../engines/trip.js';
import { V_TOP } from '../../engines/clock.js';
import { onLevel } from '../../kit/touch.js';
import { part, word } from '../../words/index.js';

const N = 1e6, UP = 1.6e5;                 // nm in a mm; and how high over the chip of the way down it stands
const PALE = { bed: '#b4b1a9', cluster: '#bdb9af', core: '#c6c2b8', strip: '#c9c0a6', shared: '#d0c196', edge: '#aca89f', wire: '#94908a', post: '#a29e95' };
const TOP = 1.05, ROAD = 1.5, WIDE = 3;   // mm, drawn: how high the cores stand, how high the wires run, and how wide sixteen of them are
const TICK = 0.3, REST = 2.4, COOL = 5;     // drawn: seconds for a tick at the highest voltage, that it rests until a hand sends it, and that a way stays warm
const WAYS = 5, LEGS = 8, STOPS = 40, NUMBER = 0b1011001110100110;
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
  const ways = Array.from({ length: WAYS }, () => ({ wires: pool(LEGS * BITS, 'wire'), warm: pool(LEGS * BITS, 'moves'), way: null, gone: 0, age: 1e3 })), posts = pool(STOPS, 'post'), bits = pool(BITS, 'moves');
  const mesh = b.done(), hide = i => { if (b.box(i)) b.set(i, null); };

  /* the number: where it is or goes, by which way, how many ticks it has been under way; what lit up last; and what was spent */
  let at = EDGE, going = null, asked = 0, now = 0, ticks = 0, rested = 0, turn = 0, mine = false, supply = V_TOP, shown = 0, opened = -1, small = false, last = null, spent = { way: 0, adds: 0 }, lit = null, light = 0, start = null;
  const spots = Array.from({ length: BITS }, () => [0, 0]);

  /* the sixteen wires of a way: each runs beside the middle of it and turns where it turns. side: which way round, so that no bit changes places */
  function wiresOf(way, side = 1) {
    const legs = way.slice(1).map((q, i) => { const p = way[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return { l, d: [(q[0] - p[0]) / l, (q[1] - p[1]) / l] }; });
    const normal = l => [-l.d[1] * side, l.d[0] * side];
    const lines = Array.from({ length: BITS }, (_, k) => {
      const off = ((k + 0.5) / BITS - 0.5) * WIDE;
      return way.map((p, i) => { const a = legs[Math.max(0, i - 1)], c = legs[Math.min(legs.length - 1, i)], n = normal(a), m = normal(c), same = Math.abs(n[0] - m[0]) + Math.abs(n[1] - m[1]) < 1e-6 || i === 0 || i === way.length - 1; return [p[0] + (same ? (i === 0 ? m : n)[0] : n[0] + m[0]) * off, p[1] + (same ? (i === 0 ? m : n)[1] : n[1] + m[1]) * off]; });
    });
    let from = 0; for (const l of legs) { l.from = from; from += l.l; }
    return { way, legs, lines, long: from, side };
  }
  /* where the way is after s of it, as drawn: which leg, and how far along it */
  const along = (r, s) => { const i = Math.max(0, r.legs.findIndex(l => s <= l.from + l.l + 1e-9)); const l = r.legs[i]; return { i, u: Math.max(0, Math.min(1, (s - l.from) / l.l)), l }; };
  /* a bit rides on its own wire; every second one a little behind, so that they have room beside each other */
  const behind = k => (k % 2 ? 0.72 : 0);
  function spotOn(r, k, s) { const { i, u } = along(r, Math.max(0, Math.min(r.long, s - behind(k)))), a = r.lines[k][i], c = r.lines[k][i + 1]; return [mix(a[0], c[0], u), mix(a[1], c[1], u)]; }
  /* lying still it is a block of its sixteen bits over its place */
  const lying = (p, k) => [p.at[0] + ((k + 0.5) / BITS - 0.5) * WIDE, p.at[1] + (k % 2 ? 0.36 : -0.36)];

  /* a way is drawn as it was gone, so its ticks are counted on the plan and its place on the picture is a share of it */
  function send(to, by = 'hand') {
    if (by === 'hand') mine = true;
    if (to === at && !going) { arrive(to); return; }
    if (going) { if (to === going.to) return; going.next = to; return; }
    const from = at, way = wayTo(from, to), first = [Math.sign(way[1][0] - way[0][0]), Math.sign(way[1][1] - way[0][1])], cost = costOf(way, supply);
    ways.unshift(ways.pop());   // the ways it came by go on cooling
    const r = wiresOf(way, (first[0] ? -first[0] : 0) || (first[1] > 0 ? -1 : 1));
    Object.assign(ways[0], { way: r, gone: 0, age: 0 });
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

  /* state: places/own.js */
  function update({ zoom, level, style, dt, still, held, room, unit, wait, set, heat, small: narrow, size }) {
    const by = Math.abs(zoom - HERE) < 0.004 ? smooth(1.15, 1.9, level) : 0;
    shown = by; small = narrow; supply = set.supply;
    group.visible = by > 0;
    if (!by) return null;
    const grown = smooth(1.2, 1.8, level), open = smooth(1.3, 1.95, level);
    veil.material.color.setRGB(...style.sky, THREE.SRGBColorSpace); veil.material.opacity = smooth(1.15, 1.6, level); veil.visible = by < 1; ground.material.opacity = 0.12 * grown;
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
      now += dt;
      if (going) {
        const was = Math.floor(ticks);
        ticks = still ? going.cost.ticks : Math.min(going.cost.ticks, ticks + dt * wait.pace / TICK);
        if (going.next && Math.floor(ticks) > was && ticks < going.cost.ticks) turnOff();
        else if (ticks >= going.cost.ticks) arrive(going.to);
      } else { rested += dt; if (!mine && rested > REST && !still) { if (at === EDGE) send(BY_ITSELF[turn++ % BY_ITSELF.length], 'itself'); else send(EDGE, 'itself'); } }
      if (still && !mine && !last) send(BY_ITSELF[0], 'itself');
      for (const w of ways) if (!(going && w === ways[0])) w.age = heat > 0.5 ? Math.min(w.age, COOL) * Math.exp(-dt) : w.age + dt;   // while heat is followed nothing cools
      light *= Math.exp(-dt / (lit?.kind === 'logic' ? 0.55 : 0.9));
    }
    /* within a tick it goes most of the way at once, and waits for the next */
    const tick = Math.floor(ticks), hop = tick + smooth(0, 0.78, ticks - tick), far = going ? Math.min(1, hop * STRETCH / going.cost.far) : 1;
    if (going) ways[0].gone = far * going.r.long;
    ways.forEach((w, n) => {
      const heat = w.way ? Math.exp(-w.age / COOL) : 0, seen = w.way && (n === 0 ? 1 : smooth(0.12, 0.5, heat));
      for (let g = 0; g < LEGS; g++) for (let k = 0; k < BITS; k++) {
        const i = g * BITS + k, l = seen && w.way.legs[g];
        if (!l) { hide(w.wires[i]); hide(w.warm[i]); continue; }
        const a = w.way.lines[k][g], c = w.way.lines[k][g + 1], u = Math.max(0, Math.min(1, (w.gone - behind(k) * (going && !n ? 1 : 0) - l.from) / l.l)), m = [mix(a[0], c[0], u), mix(a[1], c[1], u)], one = (NUMBER >> k) & 1;
        const line = (p, q, h, y) => nm(Math.min(p[0], q[0]) - h, Math.max(p[0], q[0]) + h, ROAD + y - 0.05, ROAD + y, Math.min(p[1], q[1]) - h, Math.max(p[1], q[1]) + h);
        b.set(w.wires[i], n === 0 || seen > 0 ? line(a, c, 0.022 * seen, 0) : null);
        b.set(w.warm[i], u > 0 && heat > 0.02 ? line(a, m, (one ? 0.04 : 0.028) * Math.min(1, seen), 0.02) : null);
        b.tint(w.warm[i], 'moves', 'wire', 1 - heat * (one ? 0.95 : 0.5));
      }
    });
    /* a station at the end of every tick, across the wires; it is lit as it takes the number over */
    const r = ways[0].way, cost = going?.cost ?? last;
    posts.forEach((p, i) => {
      const s = r && cost && i + 1 < cost.ticks ? (i + 1) * STRETCH / cost.far * r.long : null;
      if (s === null || s >= r.long) { hide(p); return; }
      const { l, u } = along(r, s), a = r.way[r.legs.indexOf(l)], x = a[0] + l.d[0] * l.l * u, z = a[1] + l.d[1] * l.l * u, w = WIDE / 2 + 0.14, stays = going ? 1 : smooth(0.08, 0.6, Math.exp(-ways[0].age / COOL)), h = Math.abs(l.d[0]) > 0.5 ? [0.07, w * stays] : [w * stays, 0.07];
      if (stays < 0.02) { hide(p); return; }
      b.set(p, nm(x - h[0], x + h[0], ROAD - 0.16, ROAD + 0.05, z - h[1], z + h[1]));
      const since = going ? ticks - (i + 1) + 0.25 : 9; b.tint(p, 'post', 'work', since < 0 ? 0 : Math.exp(-Math.max(0, since - 0.3) * 1.6));
    });
    /* the number: from where it lay onto its wires, and off them again to lie down */
    const on = going ? smooth(0, 0.7, ticks) : 0, off = going ? smooth(going.cost.ticks - 0.75, going.cost.ticks, ticks) : 1;
    bits.forEach((q, k) => {
      const one = (NUMBER >> k) & 1, want = going ? spotOn(going.r, k, going.r.long * far) : lying(at.kind === 'lane' ? going?.to ?? at : at, k);
      let s = want;
      if (going) { s = start ? start[k].map((v, i) => mix(v, want[i], on)) : want; const end = lying(going.to, k); s = s.map((v, i) => mix(v, end[i], off)); }
      spots[k] = s;
      const h = 0.175, high = one ? 1 : 0.4, y = ROAD + 0.12 + 0.35 * (going ? Math.max(1 - on, off) : 1);
      b.set(q, by > 0.5 ? nm(s[0] - h, s[0] + h, y, y + high * smooth(0.5, 1, by), s[1] - 0.24, s[1] + 0.24) : null);
      b.tint(q, 'moves', 'edge', one ? 0 : 0.4);
    });
    PLACES.forEach((p, i) => { const mine_ = p === lit ? light : 0, tone = p.kind === 'logic' ? 'work' : p.kind === 'memory' ? 'memory' : 'moves', lying_ = !going && p === at ? 0.5 : 0; b.tint(tiles[i], TONE(p), tone, Math.max(mine_, lying_ * (p.kind === 'logic' ? 0.7 : 1))); });
    b.send();
    const v = view(room, unit);
    return { by, span: v.span, center: v.center, tilt: v.tilt, turn: v.turn, aside: [v.at[0] / size[0] - 0.5, v.at[1] / size[1] - 0.5], alone: level > 1.62 };
  }

  const holds = (zoom, level) => Math.abs(zoom - HERE) < 0.004 && level > 1.95;
  /* what lies under the pointer, the way there from where the number is, and what that would take */
  function pick(o, d, v) {
    const p = onLevel(o, d, UP + TOP * N);
    if (!p) return null;
    const x = p[0] / N, z = p[2] / N, off = ([x0, x1, z0, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
    if (Math.max(Math.abs(x), Math.abs(z)) > SIDE / 2 + 0.4) return null;
    const to = PLACES.reduce((a, b) => (off(b.now) < off(a.now) ? b : a));
    if (off(to.now) > (small ? 1.6 : 0.5)) return null;
    const q = to.now, box = nm(q[0] + 0.03, q[1] - 0.03, highOf(to), highOf(to) + 0.03, q[2] + 0.03, q[3] - 0.03), here = to === at && !going, proud = 0.02 * N, key = { logic: 'Logic', memory: 'Memory', io: 'Io' }[to.kind], act = { do: () => send(to) };
    if (to.kind === 'other') return { ...part('blocks', 'other', v), boxes: [box], proud, act: null };
    if (here) return { ...part('chip', `here${key}`, v), boxes: [box], proud, act: to.kind === 'logic' ? act : null };
    if (going) return { ...part('chip', `later${key}`, v), boxes: [box], proud, act };
    asked = 12;   // its own trip is told by the number no longer, while another one is asked about
    const way = wayTo(at, to), legs = way.slice(1).map((q, i) => { const p = way[i], h = 0.07; return nm(Math.min(p[0], q[0]) - h, Math.max(p[0], q[0]) + h, ROAD + 0.06, ROAD + 0.1, Math.min(p[1], q[1]) - h, Math.max(p[1], q[1]) + h); });
    return { ...part('chip', `to${key}`, { ...v, ...inWords(costOf(way, supply)) }), boxes: [box, ...legs], proud, act };
  }

  const took = c => word('chip.trip.took', inWords({ ...c, ...runEngine(trip, { far: c.far, supply }).values }));
  const NAMES = [['io', nearest('io', false, 13.5, -6)], ['shared', nearest('memory', false, 12.3, 4)], ['logic', nearest('logic', true, 5.5, 8.5)]];
  function labels() {
    if (shown < 1) return [];
    const x = spots.reduce((s, p) => s + p[0], 0) / BITS, z = spots.reduce((s, p) => s + p[1], 0) / BITS, c = going?.cost ?? last;
    const names = NAMES.filter(([, p]) => Math.hypot(p.at[0] - x, p.at[1] - z) > 5).map(([id, p]) => ({ id, text: word(`chip.labels.${id}`), at: [p.at[0] * N, UP + highOf(p) * N, p.at[1] * N], w: small ? 0 : 0.85, on: true }));
    /* what this trip takes, at the number itself */
    return c && !small ? [{ id: 'trip', text: took(c), at: [x * N, UP + (ROAD + 1.9) * N, z * N], w: asked ? 0 : 1 }, ...names] : names;
  }
  /* and what all of it has taken so far; where there is no room for a name at the number, first what this trip takes */
  const telling = () => shown > 0 ? { show: smooth(0.7, 1, shown), on: !!going, text: small && going ? took(going.cost) : spent.way || going ? word('chip.trip.sofar', { way: adds(spent.way + (going ? runEngine(trip, { far: Math.min(going.cost.far, Math.floor(ticks) * STRETCH), supply }).values.energy : 0)), adding: adds(spent.adds) }) : word('chip.trip.none') } : null;

  return { update, holds, pick, labels, bars: () => [], telling, group,
    /* for the look check and the tests: send it to the place of a kind that is nearest to a point, in mm */
    send: (kind, x, z, core = kind === 'logic') => send(nearest(kind, core, x, z)), state: () => ({ going: !!going, at, mine, ticks, spent: { ...spent }, places: PLACES, mesh }) };
}
