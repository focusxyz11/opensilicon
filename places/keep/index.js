/* The Switch of memory that adds, cut open: a flat switch from a memory factory, and beside it, at the same true scale, the fast one that
   lies under this layer in today's machine (places/switch). Two vessels stand on the slow one. One is the store it keeps a number in: as full
   as it still is when memory is next written anew. The other is the wire it has to fill: as full as it gets while the fast
   switch fills its own. No time passes here and nothing moves by itself: the hand drags an end, and so the way between, or clicks the gate for a thinner
   skin under it, and both levels are the engine's answer (engines/keep.js). A skin that cannot stand its voltage has given way.

   What the hand makes of it here is the whole machine's from then on (engines/hurry.js), and the race says what that did.
   Joined by places/own.js; its head says what each of these answers. In nm; the current runs along x, the cut is at z = 0. */

import { createBuilder, middle, mix, smooth, within } from '../stack/parts.js';
import { layout, cutBox } from '../switch/layout.js';
import { SIZE } from '../switch/size.js';
import { fit } from '../free/view.js';
import { HEATS } from '../../kit/styles.js';
import { runEngine } from '../../engines/contract.js';
import keep, { SKIN, WAY, SKINS, WAYS } from '../../engines/keep.js';
import { first as firstHit } from '../../kit/touch.js';
import { MACHINES, PLACES } from '../../lab/atlas.js';
import { keepNumbers } from '../../lab/numbers.js';
import { part, word, labelsOf } from '../../words/index.js';

const HERE = PLACES.find(p => p.id === 'switch').zoom, MADE = MACHINES.findIndex(m => m.id === 'adds'), LEVEL = 1;
/* drawn, all but the skin, the way, and the fast switch: where the two stand, how deep they are cut, how tall gate and vessels are */
const SLOW = -70, FAST = 91, DEEP = 40, WALL = 8, SUNK = 24, UNDER = 5, ENDS = 96, FOOT = 70, GATE = 46, VESSEL = { low: SIZE.rise + SIZE.contact, half: 17, wall: 3 }, GROUND = -34, HOLE = 5;
export const TRIES = { skin: [SKIN, 3.5, 2.2], way: [WAY, 43, 35] };   // nm: what a click goes round
const TALL = [116, 156];   // drawn: how high the vessels end, on a low page and on any other

/* every box of the slow switch, by its thing */
export function slowAt(skin, way) {
  const g = way / 2, e = g + WALL / 2, x = (a, b) => [SLOW + a, SLOW + b], z = [-DEEP, 0], top = skin + GATE;
  return {
    pull: [[...x(-g, g), skin, top, ...z]], skin: [[...x(-g, g), 0, skin, ...z]],
    from: [[...x(-ENDS, -e), -SUNK, 0, ...z]], to: [[...x(e, ENDS), -SUNK, 0, ...z]], atoms: [[...x(-e, e), -UNDER, 0, ...z]],
    walls: [[...x(-g - WALL, -g), 0, top, ...z], [...x(g, g + WALL), 0, top, ...z]],
    ground: [[...x(-ENDS - 6, ENDS + 6), GROUND, -SUNK, ...z], [...x(-e, e), -SUNK, -UNDER, ...z], [...x(-ENDS - 6, -ENDS), -SUNK, 0, ...z], [...x(ENDS, ENDS + 6), -SUNK, 0, ...z]],
    plugs: [-1, 1].map(s => [...x(s * FOOT - 8, s * FOOT + 8), 0, VESSEL.low, -DEEP + 8, 0])
  };
}
/* a vessel over x, filled to a share: its two walls, its floor, its back, and what is in it */
const vesselAt = (x, full, high = TALL[1]) => { const { low, half, wall } = VESSEL, z = [-DEEP + 8, 0]; return [[x - half, x - half + wall, low, high, ...z], [x + half - wall, x + half, low, high, ...z], [x - half + wall, x + half - wall, low, low + wall, ...z], [x - half + wall, x + half - wall, low + wall, high, -DEEP + 8, -DEEP + 11], full > 0.004 ? [x - half + wall, x + half - wall, low + wall, mix(low + wall, high - 2, full), -DEEP + 11, -1] : null]; };
const STORE = SLOW - FOOT, WIRE = SLOW + FOOT, OTHER = FAST + SIZE.gatePitch / 2;
/* the fast one, cut through its middle: one gate and the two ends it shares with its neighbours */
export const fast = () => { const r = SIZE.gatePitch - SIZE.gateLength / 2 - SIZE.innerSpacer; return Object.entries(layout(0).parts).flatMap(([tone, list]) => (tone === 'silicon' || tone === 'copper' ? [] : list.map(b => cutBox(b, 0)).map(b => b && within(b, [-r, r, 0, 1e3, -DEEP, 0])).filter(Boolean).map(b => [tone, [b[0] + FAST, b[1] + FAST, ...b.slice(2)]]))); };

export function createKeep(stage, kit) {
  const { THREE } = stage, group = new THREE.Group();
  stage.scene.add(group);
  group.visible = false;
  const b = createBuilder(stage, kit, group, { charge: '#45bbe9', broken: HEATS[1] }), TONE = { pull: 'work', skin: 'oxide', from: 'doped', to: 'doped', atoms: 'sheet', walls: 'spacer', ground: 'silicon', plugs: 'contact' };
  const slow = Object.fromEntries(Object.entries(slowAt(SKIN, WAY)).map(([k, list]) => [k, list.map(q => b.add(TONE[k], ...q))]));
  const vessel = x => vesselAt(x, 1).map((q, i) => b.add(['spacer', 'spacer', 'spacer', 'oxide', 'charge'][i], ...q)), store = vessel(STORE), wire = vessel(WIRE);
  const other = vessel(OTHER);
  const FASTS = fast(); FASTS.forEach(([tone, q]) => b.add(tone, ...q));
  b.add('silicon', FAST - 38, FAST + 38, GROUND, 0, -DEEP, 0);
  const gap = b.add('broken');   // where the skin has given way: a hole through it, out of the gate into the silicon
  b.done();

  const to = { skin: SKIN, way: WAY }, now = { ...to };
  let high = TALL[1], phone = false, low = false, tight = false, close = null, w = 0, drawn = '', known = '', out = null;
  const whole = x => [x - VESSEL.half, x + VESSEL.half, VESSEL.low, high, -DEEP + 8, 0];
  let stands = true;
  const law = () => { const k = `${to.skin}|${to.way}`; if (k !== known) { known = k; const r = runEngine(keep, to); out = r.values; stands = r.passes; } return out; };
  const seen = { full: law().full, left: law().left, hole: 0 };
  let tell = null;   // what the hand does here is a change of the whole machine (lab/sliders.js)
  const bound = (k, v) => { const [a, c] = k === 'skin' ? SKINS : WAYS, step = k === 'skin' ? 10 : 1; to[k] = Math.round(Math.max(a, Math.min(c, v)) * step) / step; tell?.(k === 'skin' ? 'glass' : 'reach', to[k]); };

  const hole = () => [SLOW - HOLE * seen.hole, SLOW + HOLE * seen.hole, -UNDER * seen.hole, now.skin + 6 * seen.hole, -DEEP / 2, 1.5];
  function draw() {
    const key = [now.skin, now.way, seen.full, seen.left, seen.hole, high].map(v => v.toFixed(2)).join();
    if (key === drawn) return;
    drawn = key;
    for (const [k, list] of Object.entries(slowAt(now.skin, now.way))) list.forEach((q, i) => b.set(slow[k][i], q));
    for (const [x, ids, full] of [[STORE, store, seen.left], [WIRE, wire, seen.full], [OTHER, other, 100]]) vesselAt(x, full / 100, high).forEach((q, i) => b.set(ids[i], q));
    b.set(gap, seen.hole > 0.02 ? hole() : null);
    b.send();
  }

  function update({ zoom, level, made = 0, dt, still, size = [1440, 900], unit = 800, room = [0, 0, ...size], small = false, wider = 1, into = 1, away = 0, close: at = null, set = null, pull = null }) {
    tell = pull;
    if (set?.reach) Object.assign(to, { skin: set.glass, way: set.reach });
    group.visible = made === MADE && Math.abs(zoom - HERE) < 0.004 && level > 0.5 && level < 1.5;
    close = at;
    w = group.visible && into > 0.6 ? 1 : 0;
    if (!group.visible) { if (now.skin !== to.skin || now.way !== to.way) { const v = law(); Object.assign(now, to); Object.assign(seen, { full: v.full, left: v.left, hole: stands ? 0 : 1 }); } return null; }   // changed elsewhere: it is so when one comes
    const k = still ? 1 : 1 - Math.exp(-dt / 0.09), v = law(), near = (a, c, e) => (Math.abs(c - a) < e ? c : a + (c - a) * k);
    now.skin = near(now.skin, to.skin, 0.005); now.way = near(now.way, to.way, 0.02); seen.full = near(seen.full, v.full, 0.05); seen.left = near(seen.left, v.left, 0.05); seen.hole = near(seen.hole, stands ? 0 : 1, 0.01);
    const [x0, y0, right_, y1] = room, x1 = right_ + (small ? 0 : 130 * away);   // beside the page the room keeps a place for names at the right, and here none stands there
    high = small ? TALL[1] : mix(...TALL, smooth(250, 340, y1 - y0));
    draw();
    low = !small && y1 - y0 < 300;   // in a low room the names stand beside the vessels, or on the one that is always full, and all of it is larger
    const pad = small ? [6, 42, -24, -40] : low ? [110, 14, -30, -22] : [30, 48, -30, -22], left = SLOW - ENDS - 8, right = FAST + 39, points = [left, right].flatMap(x => [[x, GROUND, 0], [x, high, 0], [x, GROUND, -DEEP]]);
    const f = fit(points, [(left + right) / 2, 62, -DEEP / 2], 0.13, small ? 0.1 : 0.17, [x0 + pad[0], y0 + pad[1], x1 + pad[2], y1 + pad[3]], { size, unit });
    phone = small; tight = f.px < 1.7;
    return { by: 1, span: f.span / wider, center: f.center, tilt: f.tilt, turn: f.turn, aside: f.aside, alone: 1, turns: 0.6 };
  }

  const shape = () => slowAt(now.skin, now.way);
  const next = k => TRIES[k].find(v => v < to[k] - 0.05) ?? TRIES[k][0];
  const act = k => ({ do() { bound(k, next(k)); }, says: () => word(`adds.keep.${k}${next(k) === TRIES[k][0] ? 'Back' : TRIES[k].indexOf(next(k)) > 1 ? 'More' : 'Less'}`, said()) }), acts = { skin: act('skin'), way: act('way') };
  const boxesOf = id => ({ store: [whole(STORE)], wire: [whole(WIRE)], fast: [...FASTS.map(([, q]) => q)] }[id] ?? shape()[id]);
  const ACT = { skin: acts.skin, pull: acts.skin, atoms: acts.way };
  /* what stands forward with a thing of the slow one: both vessels, down to their feet, so that what the hand does to it is seen in them */
  const both = () => [STORE, WIRE].map(x => [x - VESSEL.half, x + VESSEL.half, 0, high, -DEEP + 8, 0]), near_ = id => (id === 'fast' ? boxesOf(id) : id === 'store' || id === 'wire' ? both() : [...boxesOf(id), ...(seen.hole > 0.02 && (id === 'skin' || id === 'pull') ? [hole()] : []), ...both()]);
  const list = () => ['pull', 'skin', 'from', 'to', 'atoms', 'store', 'wire'].flatMap(id => boxesOf(id).map(q => ({ id, q }))).concat(['walls', 'plugs', 'ground'].flatMap(id => shape()[id].map(q => ({ id: null, over: id, q }))), [{ id: 'fast', q: [FAST - 33, FAST + 33, 0, VESSEL.low, -DEEP, 0] }, { id: 'fast', q: whole(OTHER) }]);
  const under = (o, d) => { const all = list(), hit = firstHit(o, d, all.map(e => e.q)); return hit ? { ...all[hit.i], x: o[0] + d[0] * hit.t } : null; };

  function pick(o, d, v) {
    const hit = under(o, d);
    if (hit?.over === 'walls') hit.id = 'pull';   // whoever clicks beside a narrow gate means the gate
    if (!hit?.id) return null;
    return { ...part('switch', hit.id, v, 'adds'), boxes: hit.id === 'fast' ? [] : boxesOf(hit.id), proud: 0.4, whole: near_(hit.id), ...(hit.id === 'pull' ? { act: { do: acts.skin.do } } : ACT[hit.id] ? { act: ACT[hit.id] } : {}) };   // the gate answers a click at once
  }
  /* the hand takes an end, and the way gets longer or shorter by both. The end goes a third as far as the hand, for between the best way and one that keeps nothing lie a few nm */
  function grab({ o, d }) {
    const hit = under(o, d), is = hit?.id ?? hit?.over, x = r => r.o[0] - r.d[0] * r.o[2] / r.d[2];
    if (!['from', 'to', 'atoms', 'walls'].includes(is)) return null;
    const side = hit.x < SLOW ? -1 : 1, from = x({ o, d }), way = to.way;
    return r => bound('way', way + side * 2 / 3 * (x(r) - from));
  }
  const said = () => keepNumbers(to.skin, to.way);
  function labels() {
    if (!w) return [];
    const s = said(), names = labelsOf('switch', 'adds'), l = (id, text, at, more) => ({ id, text, at, w, ...more }), fill = (k, f) => word(`adds.keep.${k}`, f), out = tight ? 10 : 0, top = x => (low ? { at: [x - VESSEL.half, high - 14, 0], left: true } : {});
    return [
      l('store', fill('store', s), [STORE, high, 0], top(STORE)), l('wire', fill('wire', s), [WIRE, high, 0], top(WIRE)), l('fast', fill('fast'), [OTHER, high, 0], low ? { at: [OTHER, (VESSEL.low + high) / 2, 0], on: true } : {}),
      l('pull', names.gate, [SLOW, now.skin + GATE, 0]), l('skin', fill('skin', s), [SLOW, now.skin / 2, 0], tight && !close ? { is: 'does', do: acts.skin.do } : {}),   // on a small page it covers the gate, so a click on it does what the gate does
      l('from', names.from, [SLOW - FOOT - out, -SUNK, 0], { down: true }), l('to', names.to, [SLOW + FOOT + out, -SUNK, 0], { down: true })
    ];
  }
  const bars = () => (w ? [{ from: [SLOW - now.way / 2, -SUNK - 5, 0], to: [SLOW + now.way / 2, -SUNK - 5, 0], text: phone ? said().wayNow : word('adds.keep.way', said()), w }, { from: [FAST - SIZE.gateLength / 2, -SUNK - 5, 0], to: [FAST + SIZE.gateLength / 2, -SUNK - 5, 0], text: word(`adds.keep.fast${phone ? 'Short' : 'Way'}`, { size: `${SIZE.gateLength} nm` }), w }] : []);
  function spots() {
    const spot = (id, more) => { const boxes = near_(id); return { id, name: id === 'atoms' ? null : id, boxes, at: middle(boxesOf(id)), entire: true, ...(ACT[id] ? { act: ACT[id] } : {}), ...more }; };
    return ['pull', 'skin', 'from', 'to', 'atoms'].map(id => spot(id, { now: () => near_(id) })).concat([spot('store'), spot('wire'), { ...spot('fast'), boxes: [[FAST - 33, FAST + 33, 0, VESSEL.low, -DEEP, 0], whole(OTHER)], at: [FAST, 90, 0] }]);
  }

  return {
    group, update, labels, bars, spots, pick, grab,
    holds: (zoom, level, made = 0) => made === MADE && Math.abs(zoom - HERE) < 0.004 && Math.abs(level - LEVEL) < 0.5,
    values: said,
    telling: () => ({ on: false, text: word(`adds.keep.${stands ? 'telling' : 'broken'}`, said()) })
  };
}
