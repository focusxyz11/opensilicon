/* The Chip as an idea: its eight clusters are eight blocks, and how high one stands is how fast it goes. Behind them lies the work,
   in front the heat they give off, in a tray as long as the cooler can carry. The hand pushes the blocks up and down, and moves the line between
   the work that waits for one and the work all can share. What comes of it, and the runner that shows the most this cooler
   allows, are the engine's (engines/dark.js). It begins on the clusters of Larger than life (places/die/trip.js), and they
   move apart. Blue works, orange is heat, dark is off. */

import { createBuilder, middle, mix, smooth } from '../stack/parts.js';
import { PLACES as PLAN, drawn } from '../die/road.js';
import { PLACES as ATLAS } from '../../lab/atlas.js';
import dark, { CLUSTERS, LIMIT, LARGEST, SLOWEST, ENOUGH, heatOf, heldBack, bestFor } from '../../engines/dark.js';
import { runEngine } from '../../engines/contract.js';
import { styleAt } from '../../kit/styles.js';
import { weightsAt } from '../../kit/levels.js';
import { first, onLevel } from '../../kit/touch.js';
import { part, word } from '../../words/index.js';

const N = 1e6, UP = 1.6e5 + 3.1 * N;   // nm in a mm; the sheet all of it stands on, just over the number on its way
const HERE = ATLAS.find(p => p.id === 'chip').zoom, EIGHT = [...Array(CLUSTERS).keys()];
const PALE = { floor: '#dfe4e8', open: '#eef1f3', idle: '#b9c6df', off: '#7d7a74', ask: '#cfc9be', best: '#55565b' };
const HIGH = 3.7, FOOT = 0.4, LINE = 0.055, LAP = 5, REST = 1.1, SIZE = [7.2, 3.35], MOST_ALONE = dark.inputs.alone.range[1];   // mm: a block at full speed, and one that is off; s: a run at full speed without a cooler's limit, and before the next
/* where all of it lies: the blocks, the ends of the two strips, and how deep each lies */
const HALF = 16.4, WORK = -11.4, HEAT = 10.5, placeOf = i => [((i % 2) * 2 + ((i >> 1) % 2) - 1.5) * 8.5, i >> 2 ? 3.4 : -3.9];
const FROM = EIGHT.map(c => { const b = PLAN.filter(p => p.cluster === c).map(p => drawn(p.box)), lo = k => Math.min(...b.map(q => q[k])), hi = k => Math.max(...b.map(q => q[k])); return [(lo(0) + hi(1)) / 2, (lo(2) + hi(3)) / 2]; });

export function createDark(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), b = createBuilder(stage, kit, group, PALE);
  scene.add(group); group.visible = false;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(4000 * N, 4000 * N).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, fog: false }));
  sheet.position.y = UP; sheet.renderOrder = 1; group.add(sheet);
  const many = (n, tone) => Array.from({ length: n }, () => b.add(tone));
  const blocks = many(CLUSTERS, 'work'), alone = b.add('open'), shared = many(CLUSTERS, 'open'), done1 = b.add('work'), done8 = many(CLUSTERS, 'work'), line = b.add('best'), track = b.add('ask'), runner = b.add('best'), tray = b.add('open'), end = b.add('best'), heats = many(CLUSTERS, 'moves'), over = b.add('ask'), asks = many(CLUSTERS * 7, 'ask');
  b.done();
  /* the line of ink round a solid is the same box, a little larger, seen from inside */
  const inks = kit.copy('oxide'), hull = kit.mesh(group, asks[0], inks, false), ink = new THREE.Color('#55565b');
  inks.side = THREE.BackSide;
  const nm = q => q && q.map((v, k) => (k === 2 || k === 3 ? UP + v * N : v * N));
  const put = (i, q) => { b.set(i, nm(q)); if (i < asks[0]) { kit.set(hull, i, q && nm(q.map((v, k) => v + (k % 2 ? LINE : -LINE)))); hull.setColorAt(i, ink); } };

  /* what the hand asks of each, at first all of it, as a maker names it; the share of the work that waits for one */
  let asked = EIGHT.map(() => 1), share = 0.2, limit = LIMIT, law = null, clock = 0, shown = 0, narrow = false, close = null, at = FROM, px = N, mine = false;
  const stands = EIGHT.map(() => 1);
  function reckon() {
    if (law) return law;
    const goes = heldBack(asked, limit).goes, out = runEngine(dark, { ...Object.fromEntries(asked.map((r, i) => [`c${i}`, r])), alone: share, limit }), best = bestFor(share, limit).goes;
    /* how long the two parts of the work take, for these and for the best there is */
    const laps = list => { const top = Math.max(...list), all = list.reduce((x, y) => x + y, 0), full = LAP / (share + (1 - share) / CLUSTERS); return top ? [full * share / top, full * (1 - share) / all] : [Infinity, Infinity]; };
    return (law = { ...out, goes, laps: laps(goes), best: laps(best), quickest: goes.indexOf(Math.max(...goes)) });
  }
  const change = f => { f(); law = null; mine = true; };
  const wayOf = ([one, all], t) => (t < one ? share * t / one : Math.min(1, share + (1 - share) * (t - one) / all));

  function view([x0, y0, x1, y1], unit) {
    const room = Math.max(60, x1 - x0), high = Math.max(20, y1 - y0), deep = HEAT - WORK + 4.6, flat = 0.78, up = Math.sqrt(1 - flat * flat), fits = Math.min(room / (2 * HALF + 2), high / (deep * flat + HIGH * up));
    return { span: N * unit / fits, center: [0, UP + HIGH * 0.35 * N, (HEAT + WORK) / 2 * N], tilt: Math.asin(flat), turn: 0, at: [(x0 + x1) / 2, (y0 + y1) / 2], per: N / fits / up };
  }

  /* state: places/own.js */
  function update({ zoom, level, dt, still, held, room, unit, set, size, small = false, wider = 1, close: near = null }) {
    narrow = small; close = near;
    const by = Math.abs(zoom - HERE) < 0.004 ? smooth(2.12, 2.9, level) : 0;
    shown = by; group.visible = Math.abs(zoom - HERE) < 0.004 && level > 2.02;
    if ((set.carries ?? LIMIT) !== limit) { limit = set.carries ?? LIMIT; law = null; }
    if (!group.visible) { clock = 0; return null; }
    const come = smooth(2.02, 2.3, level), apart = smooth(2.3, 2.9, level), rise = smooth(2.2, 2.85, level), { goes, laps, best, quickest, values: { asks: wants } } = reckon();
    sheet.material.opacity = come;
    group.traverseAncestors(a => a.background && sheet.material.color.copy(a.background).multiplyScalar(1 / styleAt(weightsAt(level)).exposure));
    for (const c of [inks.color, inks.userData.side]) c.set('#fff');
    const ends = Math.max(laps[0] + laps[1] < 60 ? laps[0] + laps[1] : 0, best[0] + best[1]);
    if (level > 2.95 && !held) clock = still ? best[0] + best[1] : clock > ends + REST ? 0 : clock + dt;
    const gone = Number.isFinite(laps[0]) ? wayOf(laps, clock) : 0, first_ = gone < share - 1e-9, idle = gone >= 1;
    at = EIGHT.map(i => placeOf(i).map((v, k) => mix(FROM[i][k], v, apart)));
    const soft = still ? 1 : 1 - Math.exp(-dt / 0.09), [w, d] = SIZE.map(v => v / 2);
    EIGHT.forEach(i => {
      stands[i] += (goes[i] - stands[i]) * soft;
      const [x, z] = at[i], tall = r => FOOT + HIGH * r, on = goes[i] > 0, busy = on && !idle && (!first_ || i === quickest);
      put(blocks[i], [x - w, x + w, 0, Math.max(0.05, tall(stands[i]) * rise), z - d, z + d]);
      b.tint(blocks[i], on ? 'idle' : 'off', on ? 'work' : 'off', busy ? 1 : 0);
      /* what was asked of it, where the heat holds it back: a frame, empty, and open to the front */
      const y = tall(asked[i]) * rise, held_ = y - tall(stands[i]) * rise > 0.12, t = 0.05;
      const frame = [[x - w, x + w, y - t, y, z - d - t, z - d + t]].concat([x - w, x + w].map(p => [p - t, p + t, y - t, y, z - d, z + d]), [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([p, q]) => [x + p * w - t, x + p * w + t, 0, y, z + q * d - t, z + q * d + t]));
      frame.forEach((q, k) => b.set(asks[i * 7 + k], held_ ? nm(q) : null));
    });

    /* the work: one bar where it waits for one, eight thin ones where all can take their part; what is done turns blue */
    const X = HALF, wx = v => mix(-X, X, v), show = apart > 0.02, z0 = WORK, tall = 0.5 * apart, bar = (i, p, q, y, a, c) => put(i, show && q - p > 0.02 ? [p, q, 0, y, a, c] : null), lane = k => [z0 - 1.5 + k * 0.38, z0 - 1.5 + k * 0.38 + 0.26];
    bar(alone, wx(0), wx(share) - 0.12, tall, z0 - 1.5, z0 + 1.42);
    bar(done1, wx(0), Math.min(wx(gone), wx(share) - 0.12), tall + 0.14, z0 - 1.5, z0 + 1.42);
    EIGHT.forEach(k => { bar(shared[k], wx(share) + 0.12, wx(1), tall, ...lane(k)); bar(done8[k], wx(share) + 0.12, wx(gone), tall + 0.14, ...lane(k)); });
    bar(line, wx(share) - 0.1, wx(share) + 0.1, tall + 0.75, z0 - 1.9, z0 + 1.82);
    { const v = wx(wayOf(best, clock)); bar(track, wx(0), wx(1), 0.06, z0 + 2.2, z0 + 2.36); bar(runner, v - 0.28, v + 0.28, tall + 0.7, z0 + 1.95, z0 + 2.6); }

    /* the heat, each block's in its turn, laid end to end; and what was asked for and may not be */
    const hx = v => mix(-X, X, v / LARGEST), h0 = HEAT;
    bar(tray, hx(0), hx(limit), 0.12 * apart, h0 - 1.1, h0 + 1.1); bar(end, hx(limit), hx(limit) + 0.22, 1.5 * apart, h0 - 1.35, h0 + 1.35);
    let sum = 0;
    EIGHT.forEach(i => { const q = heatOf(stands[i] < SLOWEST * 0.98 ? 0 : Math.max(SLOWEST, stands[i])); bar(heats[i], hx(sum) + 0.08, hx(sum + q) - 0.04, 0.75 * apart, h0 - 0.8, h0 + 0.8); sum += q; });
    bar(over, hx(limit) + 0.3, hx(Math.min(LARGEST, wants)), 0.3 * apart, h0 - 0.8, h0 + 0.8);
    kit.sent(hull); hull.instanceColor.needsUpdate = true; b.send();
    const v = view(room, unit); px = v.per / N;
    return by ? { by, span: v.span / wider, center: v.center, tilt: v.tilt, turn: 0, turns: 0.3, aside: [v.at[0] / size[0] - 0.5, v.at[1] / size[1] - 0.5], alone: 1, bent: true } : null;
  }

  const holds = (zoom, level) => Math.abs(zoom - HERE) < 0.004 && level > 2.4;
  /* a block is taken hold of anywhere on it, and by the frame that stands over it */
  const boxAt = i => { const [x, z] = at[i], [w, d] = SIZE.map(v => v / 2); return nm([x - w, x + w, 0, FOOT + HIGH * Math.max(asked[i], stands[i]), z - d, z + d]); };
  const workAt = (o, d) => { const p = onLevel(o, d, UP + 0.5 * N); return p && Math.abs(p[2] / N - WORK) < 2.1 && Math.abs(p[0] / N) < HALF + 0.6 ? p[0] / N : null; };
  const blockAt = (o, d) => first(o, d, EIGHT.map(boxAt))?.i;
  function grab({ o, d }) {
    if (shown < 1) return null;
    const i = blockAt(o, d);
    if (i !== undefined) { let r = asked[i] || SLOWEST * 0.9; return ({ dy }) => { r = Math.max(0, Math.min(1, r - dy * px / HIGH)); change(() => { asked = asked.map((v, k) => (k === i ? (r < SLOWEST ? 0 : r) : v)); }); }; }
    if (workAt(o, d) === null) return null;
    return ({ o, d }) => { const p = onLevel(o, d, UP + 0.5 * N); if (p) change(() => { share = Math.round(Math.max(0, Math.min(MOST_ALONE, (p[0] / N / HALF + 1) / 2)) * 100) / 100; clock = 0; }); };
  }
  /* a click turns a block off, and on again as fast as it was */
  const was = EIGHT.map(() => 1);
  const flip = i => change(() => { if (asked[i]) was[i] = asked[i]; asked = asked.map((v, k) => (k === i ? (v ? 0 : was[i]) : v)); });
  const stripOf = (z, h, x0 = -HALF, x1 = HALF) => nm([x0, x1, 0, h, z - 1.5, z + 1.5]);
  function pick(o, d, v) {
    if (shown < 1) return null;
    const i = blockAt(o, d);
    if (i !== undefined) return { ...part('chip', 'cluster', v), line: word(`chip.dark.${asked[i] ? 'on' : 'off'}`, { speed: Math.round(asked[i] * 100) }), boxes: [boxAt(i)], proud: 0.04 * N, act: { do: () => flip(i) } };
    if (workAt(o, d) !== null) return { ...part('chip', 'work', v), boxes: [stripOf(WORK, 0.7)], act: null };
    const p = onLevel(o, d, UP + 0.5 * N);
    return p && Math.abs(p[2] / N - HEAT) < 1.7 && Math.abs(p[0] / N) < HALF + 0.6 ? { ...part('chip', 'cooler', v), boxes: [stripOf(HEAT, 0.8)], act: null } : null;
  }

  const placed = (x, y, z) => nm([x, x, y, y, z, z]).filter((_, k) => k % 2 === 0);
  /* they are looked at together: one alone says nothing about which to leave dark */
  const around = list => list.reduce((a, q) => a.map((v, k) => (k % 2 ? Math.max : Math.min)(v, q[k])));
  const spots = () => [['cluster', 'cluster', [around(EIGHT.map(boxAt))]], ['work', 'work', [stripOf(WORK, 0.7)]], ['cooler', 'cooler', [stripOf(HEAT, 0.8)]], ['best', narrow ? null : 'best', [nm([-HALF, HALF, 0, 1, WORK + 1.95, WORK + 2.55])]]].map(([id, name, boxes]) => ({ id, name: name ?? undefined, boxes, at: middle(boxes), act: null }));
  function labels() {
    if (shown < 1 || close) return [];
    const x = -HALF, both = share > 0.1, y = v => mix(-HALF, HALF, v);
    return [
      { id: 'work', text: word(`chip.labels.${both ? 'waits' : 'work'}`), at: placed(both ? y(share / 2) : x + 5, 0.6, WORK - 1.6), w: 1 },
      ...(both && share < 0.9 ? [{ id: 'work', text: word('chip.labels.shares'), at: placed(y((1 + share) / 2), 0.6, WORK - 1.6), w: 1 }] : []),
      { id: 'cooler', down: narrow, text: word('chip.labels.cooler'), at: placed(mix(-HALF, HALF, limit / LARGEST), narrow ? 0 : 1.3, HEAT + (narrow ? 1.3 : -0.9)), w: 1 },
      ...(narrow ? [] : [{ id: 'best', on: true, text: word('chip.labels.best'), at: placed(HALF + 2.4, 0, WORK + 2.3), w: 1 }])
    ];
  }
  /* what it asks for, what it gets done, and how near that is to the most this cooler allows. Never how to get there */
  function telling() {
    const { values: v, passes } = reckon(), n = x => Math.round(x).toLocaleString('en-US');
    const say = !v.done ? 'none' : v.asks > limit + 0.5 ? 'slows' : passes ? 'enough' : 'more';
    return { on: say === 'enough', text: word(`chip.dark.${say}`, { asks: n(v.asks), heat: n(v.heat), limit: n(limit), near: n(v.near) }) };
  }
  return { update, holds, pick, grab, spots, labels, bars: () => [], telling, group, view, beside: 84,
    /* for the look check and the tests */
    ask(list, alone = share) { change(() => { asked = [...list]; share = alone; clock = 0; }); }, state: () => ({ asked: [...asked], share, limit, mine, enough: ENOUGH, boxes: EIGHT.map(boxAt), ...reckon() }) };
}
