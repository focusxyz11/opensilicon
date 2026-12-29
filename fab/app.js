/* The fab: the lab's own eight layers, read the other way, from the ground up: how each is made. It is a page of its own, made of
   the lab's stage, stack, spine, matter, sizes and rules, and the two names at the top left change between the two ways of reading
   (kit/ways.js).

   Where: the whole stack, which time builds from the ground up (dial `built`), or inside one of its layers (dial `into`: 0 the
   stack, 1 one plate alone, 2 inside). What a layer looks like while it is made: in the Switch one spot is made while you watch
   (places/fab/spot.js, dial `t`); the Gate and the Block go on in the same spot, where their wires begin; the Atom has the crystal
   (places/fab/crystal.js), the Chip the wafer (places/fab/wafer.js), the Machine the box (places/fab/box.js) and the Mind its lessons
   (places/fab/mind.js), on the same dial; in the Package the chip lies apart as floors, to be put in another order (places/fab/pile.js),
   which engines/pile.js judges. From the finished spot a way leads to the floors too (dial `pile`).

   Whatever has a name here can be looked at closely, as in the lab (dial `near`): what there is stands in fab/things.js, its story
   in words/en/stories/fab.js, how it comes forward in fab/closer.js. */

import { createStage } from '../kit/stage.js';
import { createBoxes } from '../kit/boxes.js';
import { createDials } from '../kit/dials.js';
import { createTouch, first } from '../kit/touch.js';
import { createSpine } from '../kit/spine.js';
import { createWays, hashOf } from '../kit/ways.js';
import { leaving, arrived, placeOf, asItStood, stackAt, settling } from '../kit/flight.js';
import { createStack, PILE, viewOf } from '../places/stack/index.js';
import { LAYERS } from '../lab/atlas.js';
import { word } from '../words/index.js';
import { createSpot, HALF, BACK } from '../places/fab/spot.js';
import { UNDER } from '../places/fab/grow.js';
import { createPile, heights, tallOf, flatAt } from '../places/fab/pile.js';
import { STYLE } from '../places/fab/look.js';
import { createCrystal } from '../places/fab/crystal.js';
import { createWafer, DICE } from '../places/fab/wafer.js';
import { createBox } from '../places/fab/box.js';
import { createJoin } from '../places/fab/join.js';
import { createAdds } from '../places/fab/adds.js';
import { createMind, readAt } from '../places/fab/mind.js';
import { WORDS, rightAt } from '../engines/learn.js';
import { createRedesign } from './line.js';
import { createMaking } from './adds.js';
import { createBeside } from './beside.js';
import { createCloser, tied, plain } from './closer.js';
import { THINGS, askedAt, meet, partsOf } from './things.js';
import { createAsks } from './asks.js';
import { createPage } from './page.js';
import { plateAt } from '../kit/sheet.js';
import { lapOf, TODAY } from '../engines/lap.js';
import { doerOf, STEPS, BEGINS, GROWN, stepAt, standsAt } from '../engines/steps.js';
import { FLOORS, KINDS, MOST, judgeOrder } from '../engines/pile.js';
import { MAKING, sourceOf, making as figure } from '../engines/data/making.js';
import { SIZE } from '../places/switch/size.js';
import SAID from '../words/en/fab.js';
import TOLD from '../words/en/stories/fab.js';
import PAGE from '../words/en/made.js';

const W = { ...SAID, things: TOLD, page: PAGE }, NOW = lapOf(TODAY);
/* every number a sentence names, from the facts */
const C = (id, k) => `${figure(id, k).toLocaleString('en-US')}\u00a0°C`, FILL = {
  hot: C('hot-switches', 'hot'), cold: C('hot-switches', 'cold'), done: C('switches-stand', 'most'), safe: C('one-chip-many-floors', 'most'), pitsFrom: figure('memory-in-pits', 'least'), pitsTo: C('memory-in-pits', 'most'), growFrom: figure('grown-crystal', 'least'), growTo: C('grown-crystal', 'most'),
  pitsYear: figure('memory-in-pits', 'year'), floorsYear: figure('one-chip-many-floors', 'year'), held: `${figure('memory-in-pits', 'held')} MB`, small: figure('one-chip-many-floors', 'small'), large: `${figure('one-chip-many-floors', 'large')} nm`, thick: `${SIZE.sheetThick} nm`,
  melts: C('melted-silicon', 'melts'), drawings: figure('layers-in-all', 'layers'), pieces: figure('seven-pieces', 'pieces'), dice: DICE.length,
  packages: figure('one-box', 'packages'), supplies: figure('one-box', 'supplies'), draws: `${figure('one-box', 'draws')} kW`, weighs: `${figure('one-box', 'weighs')} kg`, count: WORDS ** 2, tiles: `about ${Math.round(figure('one-mind-taught', 'numbers') / WORDS ** 2)} billion`,
  slower: figure('adders-in-memory', 'slower'), looser: figure('adders-in-memory', 'looser'),
  steps: figure('steps-in-all', 'steps').toLocaleString('en-US'), lapDays: Math.round(NOW.days), lapWork: Math.round(NOW.work),
  promised: figure('one-at-a-time', 'promised'), usual: figure('one-at-a-time', 'usual'),
  short: figure('who-makes-what', 'short').toLocaleString('en-US'),
  numbers: `${figure('one-mind-taught', 'numbers')} billion`, read: `${figure('one-mind-taught', 'read')} trillion`, years: 10 * Math.round(figure('one-mind-taught', 'hours') / 87660)
};
const say = (path, fill = {}) => { const s = path.split('.').reduce((o, k) => o?.[k], W); if (Array.isArray(s)) return s; if (typeof s !== 'string') throw new RangeError(`no word at "${path}" (words/en/fab.js)`); return s.replace(/\{(\w+)\}/g, (all, k) => fill[k] ?? FILL[k] ?? all); };
const el = (tag, cls = '', text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text, on) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', on); return b; };
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const deg = n => say('degrees', { n: n.toLocaleString('en-US') }), standOf = n => (n < figure('switches-stand', 'most') ? say('about', { n: figure('hot-switches', 'cold') }) : deg(n)), heatOf = n => (n >= figure('hot-switches', 'hot') ? say('hotter', { n: n.toLocaleString('en-US') }) : deg(n));
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const LAST = STEPS.length - 1, ALL = LAYERS.length, INSIDE = { mind: 'mind', machine: 'box', atom: 'crystal', switch: 'spot', gate: 'spot', blocks: 'spot', chip: 'wafer', package: 'join' }, layerOf = id => LAYERS.findIndex(p => p.id === id);

const world = document.getElementById('world'), frame = document.getElementById('frame');
world.append(Object.assign(document.createElement('i'), { className: 'veil' }));   // under the story of a thing the sky is even (kit/style.css)
const stage = createStage(world), kit = createBoxes(stage), touch = createTouch(stage, kit, 4);
const stack = createStack(stage, kit), spot = createSpot(stage, kit), pile = createPile(stage, kit), scenes = { crystal: createCrystal(stage), wafer: createWafer(stage, kit), box: createBox(stage, kit), join: createJoin(stage, kit), adds: createAdds(stage, kit), mind: createMind(stage, kit) };
/* the steps of what stands inside: the spot's, or those of the crystal or the wafer */
const wayNow = () => scenes[room_]?.way ?? { ids: STEPS.map(s => s.id), begins: BEGINS, at: stepAt };
pile.group.position.y = UNDER;
const dials = createDials({
  built: { min: 0, max: ALL, value: ALL, tau: 0.12, speed: 9 },
  into: { min: 0, max: 2, value: 0, speed: 0.95, gain: 1.4 },
  t: { min: 0, max: 1, value: 1, tau: 0.09, speed: 9 },
  pile: { min: 0, max: 1, value: 0, speed: 0.6, gain: 0.9 },
  twin: { min: 0, max: 2, value: 0, speed: 0.8, gain: 1.4 },   // 0: the chip alone, 1: the factory beside it, 2: the factory alone
  near: { min: 0, max: 1, value: 0, speed: 1.15, gain: 2.2 },   // 1: close to one thing, and the rest has stepped back; in the factory fab/line.js keeps it
  ask: { min: 0, max: 1, value: 0, speed: 1.05, gain: 2.2 },   // 1: a big question is open, and the picture stands small at its foot
  read: { min: 0, max: 1, value: 0, tau: 0.22 },   // 0: looking, 1: reading, the picture a plate beside the words
  making: { min: 0, max: MOST, value: 2, speed: 0.62, gain: 3 },
  turn: { min: -0.9, max: 0.9, value: 0, tau: 0.18 }, tilt: { min: -0.2, max: 0.6, value: 0, tau: 0.18 }
});

/* the frame's words */
const caption = el('header', 'caption'), level = el('p', 'level-line'), where = el('span'), keeps = el('p', 'keeps'), title = el('h1'), lead = el('p', 'lead'), so = el('p', 'madeso'), acts = el('p', 'acts');
const trust = button('trust', say('partly'), () => trust.setAttribute('aria-expanded', keeps.classList.toggle('on')));
trust.setAttribute('aria-expanded', 'false');
level.append(where, trust);
title.setAttribute('aria-live', 'polite');
const act = { doer: button('', say('line.back'), () => be(`#line-${doerOf(STEPS[stepAt(dials.value('t')).i])}`)), redesign: button('', say('line.door'), () => enterLine()), reset: button('', say('line.reset'), () => redo.reset()), works: button('big', say('works'), () => toLab()), play: button('big', say('play'), play), stay: button('', say('stay'), stay), onward: button('big', '', () => pick(sel - 1)), build: button('big', say('whole.act'), build), door: button('big', '', () => enter(sel)), move: button('big', '', () => making_.move()), yours: button('', say('adds.redesign'), () => enterLine()), watch: button('', say('adds.watch'), () => { toStep(0, 1.2, 0); running = false; setTimeout(play, still() ? 0 : 1300); }), invent: button('', word('adds.whatIf'), () => enter(layerOf('package'), false, 'adds')), down: button('', '', () => pick(sel + 1)), up: button('', '', () => pick(sel - 1)), back: button('', say('back'), () => go(-1)), next: button('', say('next'), () => go(1)), what: button('', say('whatIf'), () => (room_ === 'join' ? be('#order-switches-wires') : open(true))), turn: button('big', say('opening.act'), turnBack), again: button('', say('again'), () => remake(0)), spot: button('', say('toSpot'), () => open(false)), make: button('big', say('line.make'), () => { redo.films(); be('#line'); }) };
act.up.className = 'step up'; act.down.className = 'step down';
acts.append(act.make, act.play, act.stay, act.build, act.door, act.down, act.up, act.turn, act.back, act.next, act.what, act.move, act.yours, act.watch, act.invent, act.again, act.spot, act.onward, act.works, act.redesign, act.reset, act.doer);
caption.append(keeps, level, title, lead, so, acts);

const time = el('section', 'time'), marks = el('div', 'marks'), slider = el('input'), ends = el('p');
let marked = null;
function mark() { const w = wayNow(); if (marked === (scenes[room_] ? w : room_)) return; marked = scenes[room_] ? w : room_; marks.replaceChildren(...w.begins.map((b, i) => { const m = el('i', scenes[room_] || STEPS[i].layer === undefined || STEPS[i].kind === 'cover' ? 'first' : ''); m.style.left = `${b * 100}%`; return m; })); }
const rungs = el('div', 'marks');
for (let n = 0; n <= ALL; n++) { const m = el('i', 'first'); m.style.left = `${n / ALL * 100}%`; rungs.append(m); }
Object.assign(slider, { type: 'range', min: 0, max: 1, step: 0.001, value: 1 });
const from = el('span'), to = el('span');
ends.append(from, el('span', '', say('drag')), to);
time.append(rungs, marks, slider, ends);

const stand = el('section', 'stand'), can = el('b'), bar = el('div', 'much'), line = el('i'), tick = el('u'), takes = el('p', 'takes'), took = el('span');
{ const p = el('p'); p.append(el('span', '', say('can')), can); bar.append(line, tick); takes.append(el('span', '', say('takes')), took); stand.append(p, bar, takes); }

const names = el('div', 'names'), tip = el('div', 'tip'), tipName = el('b'), tipLine = el('span');
tip.append(tipName, tipLine);
const tray = el('nav', 'tray'), dare = el('p', 'dare', say('pile.dare'));
tray.append(el('h2', '', say('floors.tray')), el('p', '', say('floors.how')));
for (const k of KINDS) { const b = el('button', '', say(`floors.${k}.name`)); b.type = 'button'; b.append(el('small', '', say(`floors.${k}.line`))); b.dataset.kind = k; tray.append(b); }
frame.append(dare, names, caption, tray, stand, time, tip);
let over = null;   // the layer whose name is pointed at
const spine = createSpine(frame, { onGo: i => pick(i), onHome: () => pick(null), onOver: i => { over = i; } }), ways_ = createWays(frame, 'made', { onForm: on => (on ? readHere() : page.setOpen(false)) });

const redo = createRedesign({ stage, kit, frame, names, say, still: () => still() });
const making_ = createMaking({ scene: scenes.adds, redo, frame, say });
const beside = createBeside({ stage, redo, names, say, still: () => still() });
const closer = createCloser(frame, { say, still: () => still(), onThing: id => look(id), onRead: () => readHere() });
const page = createPage(frame, { say, still: () => still(), onOpen: on => { dials.set('read', on ? 1 : 0); if (on) { halt(); running = opening = false; } else { page.tell(null); if (alone) alone = false; } }, onThing: (id, r) => { if (openNow() === id) { leave(); return; } r.classList.add('asked'); look(id); bringTime(id); }, onAsk: q => asks.open(q) });
const toLab = at => { const url = ways_.root.querySelector('[data-way=works]').href; location.href = at ? url.split('#')[0] + hashOf(at) : url; };

/* what is being made: names for the one or two things that are new, on the picture */
const G = SIZE.gatePitch, MARKS = {
  films: [['films', 66, 45, 0], ['filmsOut', -66, 40, 0]], rowsPrint: [['mask', 60, 123, 14]], rowsCarve: [['resist', 40, 53, 0]], standCover: [['standin', 0, 59, -30]], standCarve: [['standin', 0, 59, 0]], sides: [['sides', 8.5, 59, 0]],
  endsGrow: [['ends', G / 2, 50, 0]], glass: [['glass', G * 1.5, 59, -40]], free: [['sheets', 0, 45, 0]], wrap: [['gate', 0, 59, 0]], plugs: [['plugs', G / 2, 72, 0]], 'wire-fill': [['wire', 0, 99, 0]], 'wire-print': [['mask', 60, 176, 14]]
};
const labels = [el('div', 'label up'), el('div', 'label up')];
names.append(...labels);

/* state */
const ways = new Set();   // the ways that worked, on this visit
/* sel: the layer in view, or null for all of them; room_: what stands inside, once something does: 'spot', 'floors', one of the scenes, or 'line', which is all layers at once */
let alone = false, eye = null, eyeR = null, cameFrom = null, wanted = null, sinceLine = 1;   // alone: the visitor wants the chip only; eye, eyeR: how the two pictures are looked at
let sel = null, room_ = null, builds = false, running = false, opening = true, wants = false, hand = null, order = [], hover = null, W0 = 1, H0 = 1, frames = 0, saidKey = '', lastHash = '';
const floorNames = new Map(), inside = () => pile.floors().filter(f => !f.away), kindsNow = () => inside().map(f => f.kind);

/* one thing, looked at closely: { id, n: which one, at: the point that was meant }; in the factory fab/line.js keeps it. replay: a step that is run through once more */
let close = null, replay = null, hovered = [], shone = [], hoverNow = 0, picked = [], pickedNow = 0;
const nearNow = () => (room_ === 'line' ? redo.near() : dials.value('near')), openNow = () => (room_ === 'line' ? (redo.inside() ? redo.thing() : null) : dials.target('near') ? close?.id ?? null : null);
const thingsNow = () => { const { i, p } = stepAt(dials.value('t')); return scenes[room_] ? scenes[room_].things() : spot.things(i === LAST ? smooth(0.1, 0.8, p) : 0); };
const boxesOf = (id, n) => { const all = thingsNow().filter(s => s.id === id); return (all.find(s => s.n === n) ?? all[0])?.boxes ?? []; }, boxesNow = () => (room_ === 'line' ? redo.boxes() : close ? boxesOf(close.id, close.n) : []);
function look(id, hit = null) {
  if (!THINGS[room_]?.[id]) return;
  if (room_ === 'line') { if (hit?.go) hit.go(); else redo.look(id); return; }
  if (room_ === 'adds') making_.need(id);
  builds = running = opening = false; replay = null; close = { id, n: hit?.n ?? (id === 'number' ? 1 : undefined), at: hit?.at ?? null }; dials.set('near', 1);
}
function leave() { replay = null; if (room_ === 'line') redo.leave(); else dials.set('near', 0); }
/* time goes back to where the thing begins, and through that step once more, slowly enough to be followed */
const stepOf = h => (scenes[room_] ? scenes[room_].way.ids.indexOf(h) : STEPS.findIndex(s => h === s.id + (s.layer === undefined ? '' : `-${s.layer + 1}`)));
function watch(h) { const i = stepOf(h), from = wayNow().begins[i] + 0.0004; running = opening = false; if (still()) { toStep(i); return; } dials.pace('t', Math.max(0.05, Math.abs(from - dials.value('t')) / 0.9)); dials.set('t', from); replay = i; }
/* the name of a thing, of a step, and the way to another place: in this picture time goes there; from the picture of the chip into the factory the view goes over */
const nameOfThing = (room, id) => W.things[room][id].name ?? W.line.kinds[id]?.name ?? say(`line.houses.${id}`);
const asks = createAsks(frame, { world, still: still(), called: () => say('closer.back'), room: () => (page.isOpen() ? plateAt(W0, H0, 1, 0) : openNow() ? besideIt(H0 - 104) : [0, 0, W0, H0]), onPlace: toLab });
const nameOfStep = (room, h) => { const m = h.match(/^wire-(\w+)-\d$/); return room === 'adds' && h === 'works' ? say('adds.where') : room !== 'spot' ? say(`${room}.steps.${h}.name`, { k: FILL.drawings }) : m ? say(`loops.${m[1]}.name`) : say(`steps.${h}.name`); };
function wayTo(to) {
  if (!to.startsWith('#')) return { name: word(`${to.split('/')[0]}.rail`), small: say('closer.works'), on: () => toLab(to) };
  const { room, step, id } = partsOf(to);
  return { name: id ? nameOfThing(room, id) : room === 'order' ? say('closer.order') : room === 'line' ? say('closer.factory') : nameOfStep(room, step), small: say(`closer.rooms.${room}`), on: () => {
    if (room === room_ && room === 'line') { if (id) look(id); else leave(); return; }
    if (room === room_) { if (id) look(id); else leave(); toStep(stepOf(step), 1.8, THINGS[room][id]?.when); return; }
    if (room === 'line' && roomy()) { goIn(id); dials.set('near', 0); return; }
    if (room_ === 'line') back(to); else be(to);
  } };
}
/* what its story says, and what the hand can do to it. The numbers in it are said as they stand */
function storyNow() {
  const id = openNow(), room = room_;
  if (!id) return null;
  const story = W.things[room][id], thing = THINGS[room][id], kind = room === 'line' && W.line.kinds[id], n = close?.n;
  const fill = () => { if (room === 'line') return redo.fill(id); if (room === 'adds') return making_.fill(); if (id !== 'number') return {}; const { row, column, chance } = scenes.mind.tells(n ?? 0); return { said: W.mind.words[row], next: W.mind.words[column], chance: Math.round(100 * chance) }; };
  const told = k => (story[k] ? say(`things.${room}.${id}.${k}`, fill()) : '');
  return {
    key: `${room}|${id}|${room === 'line' ? '' : n ?? ''}`, id, name: nameOfThing(room, id), story: { ...story, is: told('is') }, there: () => boxesNow().length > 0, now: () => (kind ? say('line.kind', fill()) : told('now')),
    acts: room === 'line' ? redo.acts(id) : room === 'adds' ? making_.acts(id) : thing.by ? [{ says: () => say('closer.watch'), on: () => watch(thing.by) }] : [],
    asks: thing.asks ? { says: word(`questions.${thing.asks}.ask`), on: () => asks.open(thing.asks) } : null,
    from: thing.from ? sourceOf(thing.from) : null, ways: thing.ways.map(wayTo), whole: say(room !== 'line' ? 'closer.whole' : thing.of ? 'closer.machine' : 'closer.factory'), onWhole: thing.of ? () => look(thing.of) : leave
  };
}
/* reading: the page opens where the picture stands, and from then on the picture goes where the reader is */
function readHere() {
  const into = dials.target('into'), id = room_ === 'line' && into > 0 ? 'line' : sel === null ? null : LAYERS[sel].id, steps = wayNow().ids.map((s, i) => (scenes[room_] || STEPS[i].layer === undefined ? s : `${s}-${STEPS[i].layer + 1}`));
  /* in the one spot the step says which layer it is; once all of it is made, it is the one that was asked for */
  let at = null;
  if (id && into > 0 && room_ !== 'line' && !(room_ === 'spot' && wayNow().at(dials.value('t')).i === LAST)) { const s = steps[wayNow().at(dials.value('t')).i]; for (const l of room_ === 'spot' ? ['switch', 'gate', 'blocks'] : [id]) { const x = page.at(l, s, steps); if (x?.part) at = x; } }
  page.setOpen(true, at ?? (id ? page.at(id) : null));
}
function follow() {
  const p = page.place();
  if (page.passed() && openNow()) leave();
  if (!p) { if (sel !== null || dials.target('into') > 0) pick(null); return; }
  if (p.chapter === 'line') {
    if (room_ !== 'line' || dials.target('into') === 0) { if (dials.value('into') > 0 && room_ !== 'line') { if (dials.target('into') > 0) pick(null); return; } enterLine(); }
    if (dials.value('into') < 2 || readsOf === p.e) return;
    readsOf = p.e; if (p.thing) redo.look(p.thing); else redo.leave();
    return;
  }
  readsOf = null;
  const l = layerOf(p.chapter), room = p.room ?? INSIDE[p.chapter];
  if (p.room === 'adds') making_.read(p.part, p.far);
  if (!p.part) { if (sel !== l || dials.target('into') > 0) pick(l); return; }
  if (room_ !== room || sel !== l || dials.target('into') < 2) {
    if (dials.value('into') > 0 && (room_ !== room || sel !== l)) { if (dials.target('into') > 0 || sel !== l) pick(l); return; }
    enter(l, false, room); opening = false; dials.jump('t', timeOf(p, 0)); return;
  }
  /* while a thing is looked at, time stays with it; then it goes on where the reader is */
  if (openNow()) { readsAt = null; return; }
  const t = timeOf(p, p.far);
  if (readsAt !== t && replay === null) { readsAt = t; opening = running = false; dials.pace('t', 0.9); dials.set('t', t); }
}
let readsOf = null, readsAt = null, rested = 0;
/* a thing that is not there yet, or not any more, brings the moment with it at which it is seen */
function bringTime(id) { const { by, when } = THINGS[room_]?.[id] ?? {}; if (room_ !== 'line' && by && !boxesOf(id).length) toStep(stepOf(by), 1.8, when); }
function timeOf(p, far) { const { begins, ids } = wayNow(), a = stepOf(p.steps[0]), b = stepOf(p.steps[1]), end = b >= ids.length - 1 ? 1 : begins[b] + (begins[b + 1] - begins[b]) * 0.999; return begins[a] + 0.0004 + (end - begins[a] - 0.0004) * far; }
/* a picture made for the page as it is looked at, seated on the plate it has while reading. fit(wide, high): how large its span is in a room; wide, high: the room it was made for */
function seat(cam, fit, wide, high) {
  const r = dials.value('read'); if (!r) return cam;
  const q = plateAt(W0, H0, 1, 0), k = fit(q[2] - q[0], (q[3] - q[1]) * 0.88) / fit(wide, high);
  return { ...cam, span: cam.span * Math.exp(Math.log(k) * r), aside: [mix(cam.aside[0], (q[0] + q[2]) / 2 / W0 - 0.5, r), mix(cam.aside[1], (q[1] + q[3]) / 2 / H0 - 0.5, r)] };
}
/* the room that the story leaves of the page */
const besideIt = foot => { const q = small() ? [10, 54, W0 - 10, H0 * 0.43] : [150, 70, W0 - (W0 <= 1240 ? 392 : 512), foot], r = dials.value('read'); if (!r) return q; const p = plateAt(W0, H0, 1, 0), e = (p[2] - p[0]) * 0.05; return q.map((v, k) => mix(v, p[k] + (k < 2 ? e : -e), r)); };
/* the thing stands forward; or what is pointed at does, a little */
function bring(dt) {
  const n = nearNow();
  if (n > 0) { hoverNow = 0; closer.forward(stage, boxesNow(), smooth(0, 1, n), dt); return; }
  /* what the reader has asked for on the page stands forward, all of it */
  const asked = room_ === 'line' ? page.picked() : [];
  if (asked.length) picked = redo.allOf(asked);
  pickedNow = Math.max(0, Math.min(1, pickedNow + (still() ? 9 : dt / 0.45) * (asked.length ? 1 : -1)));
  if (pickedNow > 0) { stage.forward(picked, [], smooth(0, 1, pickedNow)); return; }
  if (hovered.length) shone = hovered;
  hoverNow += ((hovered.length ? 1 : 0) - hoverNow) * (still() ? 1 : 1 - Math.exp(-dt / 0.1));
  stage.forward(shone, [], hoverNow > 0.02 ? 0.34 * hoverNow : 0);
}
/* a sentence whose things can be looked at */
function tellTied(e, text) { if (e.said === text) return; e.said = text; e.replaceChildren(tied(text)); }
caption.addEventListener('click', e => { const r = e.target.closest('.ref'); if (r) look(r.dataset.ref); });
caption.addEventListener('keydown', e => { const r = e.target.closest?.('.ref'); if (r && e.key === 'Enter') { look(r.dataset.ref); closer.take(); } });

/* the line itself: every layer comes from it, so it opens out of the whole stack */
function enterLine(now = false) { dials.jump('near', 0); room_ = 'line'; sel = null; builds = running = opening = wants = false; dials.jump('pile', 0); dials.jump('built', ALL); if (now) dials.jump('into', 2); else dials.set('into', 2); }
/* the stack: time stands where a layer has just been made */
function pick(i) {
  if (i !== null && (i < 0 || i >= ALL)) return;
  leave(); builds = false; sel = i; dials.set('into', 0);
  const to = i === null ? ALL : ALL - i;
  dials.pace('built', Math.max(1.2, Math.abs(to - dials.value('built')) / 1.6));
  dials.set('built', to);
}
/* from the ground to the last layer, each long enough to be read; it can be stopped at any moment by touching anything */
function build() { sel = null; builds = true; dials.jump('built', 0); dials.pace('built', 1 / 3.2); dials.set('built', ALL); }
const halt = () => { if (!builds) return; builds = false; pick(Math.min(ALL - 1, Math.max(0, ALL - Math.ceil(dials.value('built') - 0.3)))); };
function enter(i, now = false, as = INSIDE[LAYERS[i].id]) {
  room_ = as; close = null; replay = null; dials.jump('near', 0);
  if (!room_) return;
  sel = i; builds = false;
  if (dials.value('into') < 2 || now) {
    /* the Switch is entered as it stands finished, and time is turned back; the others where their making begins */
    const id = LAYERS[i].id, from_ = id === 'switch' || room_ === 'adds' || room_ === 'floors' ? 1 : id === 'gate' || id === 'blocks' ? BEGINS[STEPS.findIndex(s => s.layer === (id === 'gate' ? 0 : 1))] + 0.0005 : 0;
    opening = id === 'switch'; running = false; dials.jump('t', from_); dials.jump('built', ALL - i); wants = room_ === 'floors'; dials.jump('pile', wants ? 1 : 0); dials.jump('twin', now && couple() ? 1 : 0); camSpan = null;
    if (wants && !pile.floors().length) start();
  }
  if (now) dials.jump('into', 2); else dials.set('into', 2);
}
/* the whole making by itself, slowly; anything that is touched stops it */
function play() { opening = false; running = true; dials.pace('t', 1 / 30); dials.set('t', 1); }
function stay() { if (running) { running = false; dials.jump('t', dials.value('t')); } }
function toStep(i, secs = scenes[room_] ? 3.2 : 2.6, far = 0.999) { running = false; const { ids, begins } = wayNow(), to = i >= ids.length - 1 ? 1 : begins[i] + (begins[i + 1] - begins[i]) * far; opening = false; dials.pace('t', Math.max(0.004, Math.abs(to - dials.value('t')) / secs)); dials.set('t', to); }
/* a step that has only begun is watched first, and the button says so */
const begun = () => { const { i, p } = wayNow().at(dials.target('t')); return p < 0.9 ? i : null; };
function go(by) { const w = wayNow(), { i } = w.at(dials.target('t')); toStep(Math.max(0, Math.min(w.ids.length - 1, i + (by > 0 && begun() !== null ? 0 : by)))); }
function turnBack() { toStep(0, 9); running = true; }
/* let go between two layers, time goes on to the nearer one */
/* the handle stands where the picture is; in the hand it stands where the hand is */
let holds = false;
slider.addEventListener('pointerdown', () => { holds = true; });
for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(e, () => { holds = false; });
slider.addEventListener('change', () => { if (dials.target('into') === 0 && !builds) { const n = Math.max(1, Math.round(dials.target('built'))); sel = n === ALL && sel === null ? null : ALL - n; dials.pace('built', 1.6); dials.set('built', n); } });
slider.addEventListener('input', () => {
  if (dials.target('into') === 0) { builds = false; const v = Number(slider.value) * ALL; dials.pace('built', 9); dials.set('built', v); sel = Math.min(ALL - 1, Math.max(0, ALL - Math.ceil(v - 0.02))); return; }
  opening = running = false; replay = null; dials.pace('t', 9); dials.set('t', Number(slider.value)); });
/* the one way between the spot and the floors is through the finished chip */
function open(on) {
  leave();
  room_ = on ? 'floors' : 'spot';
  wants = on;
  sel = layerOf(on ? 'package' : 'switch');
  if (on) { if (dials.value('t') < 1) toStep(LAST, 1.6); }
  opening = false;
}
function start(kinds = ['switches', 'wires']) { pile.set(kinds.map(pile.make)); dials.jump('making', kinds.length); }
function remake(from) { const n = inside().length; dials.jump('making', Math.min(from, dials.value('making'))); dials.set('making', n); }

/* the floors by hand */
const kindAt = k => { const f = pile.make(k); f.rise = 1; return f; };
function place(f, y) { const rest = inside().filter(x => x !== f), h = heights(rest.map(x => x.kind)), mid = y + tallOf(f.kind) * flatAt(1) / 2; let i = 0; while (i < rest.length && h.at[i] + tallOf(rest[i].kind) * flatAt(1) / 2 < mid) i++; const list = [...rest.slice(0, i), f, ...rest.slice(i)], away = pile.floors().filter(x => x.away && x !== f); if (list.some((x, k) => x !== inside()[k])) pile.set([...list, ...away]); }
const scaleAt = () => { const a = stage.project(0, 0, BACK / 2), b = stage.project(0, 100, BACK / 2), c = stage.project(100, 0, BACK / 2); return a && b && c ? { y: 100 / Math.max(1, a[1] - b[1]), x: 100 / Math.max(1, c[0] - a[0]) } : { x: 1, y: 1 }; };
function take(f, e, fresh = false) {
  const s = scaleAt(), p = stage.project(0, UNDER, BACK / 2);
  hand = { f, fresh, x: e.clientX, y: e.clientY, s, y0: fresh ? (p[1] - e.clientY) * s.y - tallOf(f.kind) * flatAt(1) / 2 : f.y, x0: fresh ? (e.clientX - p[0]) * s.x : 0, from: inside().indexOf(f), was: kindsNow().join(' '), moved: fresh };
  if (fresh) { f.held = hand.y0; f.aside = hand.x0; f.y = hand.y0; f.away = true; pile.set([...pile.floors(), f]); }
}
function drag(e) {
  const { f, s } = hand;
  if (!hand.moved && Math.hypot(e.clientX - hand.x, e.clientY - hand.y) < 6) return;
  hand.moved = true;
  f.held = Math.max(-20, hand.y0 + (hand.y - e.clientY) * s.y);
  const x = hand.x0 + (e.clientX - hand.x) * s.x, out = Math.abs(x) > HALF * 1.5;
  f.aside = out || hand.fresh ? x : x * 0.35;
  if (out !== f.away) { f.away = out; if (!out && inside().length > MOST) f.away = true; }
  if (!f.away) place(f, f.held);
}
function letGo() {
  const { f, from, was, moved } = hand;
  hand = null;
  if (!moved) return;
  f.held = null; f.aside = 0;
  if (f.away) { pile.set(pile.floors().filter(x => x !== f)); f.away = false; if (from < 0) return; remake(Math.min(from, inside().length)); return; }
  if (kindsNow().join(' ') !== was) remake(Math.max(0, Math.min(from < 0 ? Infinity : from, inside().indexOf(f))));
}
function add(kind) { if (inside().length >= MOST) return; pile.set([...pile.floors(), pile.make(kind)]); remake(inside().length - 1); }
function shift(f, by) { const list = inside(), i = list.indexOf(f), j = i + by; if (by === 0) { pile.set(list.filter(x => x !== f)); remake(Math.min(i, list.length - 1)); return; } if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; pile.set(list); remake(Math.min(i, j)); }

tray.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || e.button) return; hand = { waits: b.dataset.kind, x: e.clientX, y: e.clientY }; });
tray.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !tray.dataset.dragged) add(b.dataset.kind); delete tray.dataset.dragged; });

/* pointing: turn the picture, take a floor, or ask what something is */
let turning = null, pointer = null;
const rayAt = e => { const r = touch.ray(e.clientX, e.clientY, W0, H0); return r; };
/* the machine under the pointer in the picture at the right: that one is looked at from elsewhere */
const doerAt = e => { if (!eyeR || dials.value('twin') !== 1 || !e || e.clientX < W0 * SPLIT()) return null; stage.setCamera(eyeR); const { o, d } = rayAt(e), m = redo.pick(o, d); stage.setCamera(eye); return m; };
const floorAt = e => { const { o, d } = rayAt(e); return pile.pick([o[0], o[1] - UNDER, o[2]], d); };
world.addEventListener('pointerdown', e => {
  if (e.button) return;
  if (builds) halt();
  if (room_ === 'adds' && !openNow() && hitAt(e)?.id === 'adders') { world.setPointerCapture(e.pointerId); running = false; turning = { far: 0, x: e.clientX, y: e.clientY, adders: scenes.adds.under(), now: 0, per: fallOf() }; return; }
  if (scenes[room_]) stay();
  replay = null;
  const f = pile.group.visible && dials.value('pile') > 0.95 ? floorAt(e)?.f : null;
  world.setPointerCapture(e.pointerId);
  const m = room_ === 'line' && !redo.inside() ? hitAt(e)?.i ?? null : null;
  if (m !== null) turning = { far: 0, x: e.clientX, y: e.clientY, machine: m };
  else if (f) take(f, e); else turning = { far: 0, x: e.clientX, y: e.clientY, turn: dials.target('turn'), tilt: dials.target('tilt') };
});
addEventListener('pointermove', e => {
  pointer = e.pointerType === 'touch' ? null : e;
  if (hand?.waits) { if (Math.hypot(e.clientX - hand.x, e.clientY - hand.y) > 8) { if (inside().length >= MOST) { hand = null; return; } tray.dataset.dragged = '1'; take(kindAt(hand.waits), e, true); } return; }
  if (hand) { drag(e); return; }
  if (turning?.adders !== undefined) { turning.far = Math.max(turning.far, Math.hypot(e.clientX - turning.x, e.clientY - turning.y)); if (turning.far > 5) { if (dials.target('t') < 1) dials.jump('t', 1); turning.now = turning.adders + (e.clientY - turning.y) / turning.per; scenes.adds.hold(turning.now); } return; }
  if (turning?.machine !== undefined) { turning.far = Math.max(turning.far, Math.hypot(e.clientX - turning.x, e.clientY - turning.y)); if (turning.far > 5) { if (!turning.taken) { turning.taken = true; redo.grab(turning.machine); } const { o, d } = rayAt(e); turning.over = redo.carry(o, d); } return; }
  if (turning) { turning.far = Math.max(turning.far, Math.hypot(e.clientX - turning.x, e.clientY - turning.y)); if (turning.far > 5) dials.set('turn', turning.turn - (e.clientX - turning.x) * 0.005); if (turning.far > 5) dials.set('tilt', turning.tilt + (e.clientY - turning.y) * 0.004); }
});
/* how far down the page the adders go, from the memory to the chip beneath, in pixels */
const fallOf = () => { const a = stage.project(0, scenes.adds.lift, 0), b = stage.project(0, 0, 0); return a && b ? Math.max(40, b[1] - a[1]) : 200; };
const layerUnder = e => { if (!e || dials.value('into') > 0) return null; const { o, d } = rayAt(e), i = stack.pick(o, d, 0, 0)?.plate; return i !== undefined && ALL - i <= dials.value('built') + 0.01 ? i : null; };
/* the thing under the pointer, in the picture that can be asked */
const hitAt = e => {
  if (!e || !room_ || room_ === 'floors' || dials.value('into') < 2 || pile.group.visible || (eyeR && e.clientX > W0 * SPLIT())) return null;
  const { o, d } = rayAt(e);
  return room_ === 'line' ? redo.meets(o, d) : meet(o, d, thingsNow(), first);
};
const up = e => {
  if (turning?.taken) redo.put();
  if (turning?.adders !== undefined && turning.far > 5) making_.drop(turning.now);
  if (turning && turning.far <= 5 && e.type === 'pointerup') {
    const n = doerAt(e), i = layerUnder(e), hit = n === null && i === null ? hitAt(e) : null;
    if (n !== null) goIn(redo.state.floor[n]); else if (i !== null) pick(i); else if (hit) look(hit.id, hit); else if (openNow()) leave();
  }
  if (hand?.waits) hand = null;
  if (hand) letGo();
  turning = null;
  setTimeout(() => { delete tray.dataset.dragged; }, 0);
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
/* over the plate the wheel turns the page too */
addEventListener('wheel', e => { if (asks.now()) { if (!asks.question.root.contains(e.target)) asks.question.root.scrollTop += e.deltaY; return; } if (page.isOpen() && !page.page.contains(e.target)) { e.preventDefault(); page.page.scrollTop += e.deltaY; } }, { passive: false });
addEventListener('keydown', e => {
  if (asks.now()) { if (e.key === 'Escape') asks.close(); return; }
  if (page.isOpen()) { if (e.key === 'Escape') { if (openNow() && page.page.querySelector('.page-thing')) leave(); else page.setOpen(false); } return; }
  if (dials.target('into') === 0) {
    const by = { ArrowUp: -1, ArrowRight: -1, ArrowDown: 1, ArrowLeft: 1 }[e.key];
    if (e.key === 'Escape') { builds = false; pick(null); }
    if (!by) return;
    e.preventDefault();
    if (sel === null && !builds) { pick(by < 0 ? ALL - 1 : 0); return; }
    halt(); pick(Math.max(0, Math.min(ALL - 1, (sel ?? 0) + by)));
    return;
  }
  if (e.key === 'Escape' && openNow()) { leave(); return; }
  if (room_ === 'line' && e.key !== 'Escape') return;
  if (e.key === 'Escape' && !(dials.target('pile') > 0 && room_ === 'spot')) { pick(sel); return; }
  if (e.target === slider && ['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); return; }
  if (dials.target('pile') > 0) { if (e.key === 'Escape') open(false); return; }
  if (!e.target.closest?.('input, .floor, .tray') && ['ArrowLeft', 'ArrowRight'].includes(e.key)) go(e.key === 'ArrowRight' ? 1 : -1);
});

function nameOf(f) {
  if (floorNames.has(f)) return floorNames.get(f);
  const b = el('button', 'floor'), n = el('span', '', say(`floors.${f.kind}.name`)), l = el('small');
  b.type = 'button';
  b.append(n, l);
  b.setAttribute('aria-description', say('floors.hint'));
  b.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); b.focus(); take(f, e); });
  b.addEventListener('keydown', e => { const by = { ArrowUp: 1, ArrowDown: -1, Delete: 0, Backspace: 0 }[e.key]; if (by === undefined) return; e.preventDefault(); shift(f, by); if (by) nameOf(f).focus(); });
  b.line = l;
  names.append(b);
  floorNames.set(f, b);
  return b;
}
const put = (e, k, v) => { if (e[k] !== v) e[k] = v; };
const off = (e, v) => e.classList.toggle('off', v);

/* the same at the stack: all of it, or the layer that has just been made */
function tellStack(i) {
  const id = LAYERS[i]?.id, at = id ? `layers.${id}` : 'whole', key = `stack|${at}|${builds}`;
  if (key === saidKey) return;
  saidKey = key;
  put(title, 'textContent', say(`${at}.name`)); tellTied(lead, say(`${at}.lead`)); put(so, 'textContent', ''); so.style.display = 'none';
  put(where, 'textContent', id ? say('whole.at', { n: ALL - i, all: ALL }) : '');
  put(keeps, 'textContent', `${say('keeps.whole')} ${say('guess', { what: say('guesses.whole') })} ${MAKING.map(f => f.id).filter(x => /melted|layers|pieces|hot/.test(x)).map(x => say(`sources.${x}`)).join(' ')}`);
  for (const b of Object.values(act)) b.hidden = true;
  if (builds) return;
  act.build.hidden = act.redesign.hidden = !!id; if (!id) return;
  act.door.hidden = !INSIDE[id]; if (INSIDE[id]) put(act.door, 'textContent', say(`doors.${id}`));
  act.up.hidden = !i; act.down.hidden = i === ALL - 1;
  if (i) put(act.up, 'textContent', word(`${LAYERS[i - 1].id}.rail`));
  if (i < ALL - 1) put(act.down, 'textContent', word(`${LAYERS[i + 1].id}.rail`));
}
/* a machine from the lab: at work, what the engine says of it as it is made just now; before, the step that is being done */
function tellAdds(i, ids) {
  const j = making_.judge(small()), end = i === ids.length - 1, at = `adds.${making_.set.where ? 'steps' : 'alone'}.${ids[i]}`, name = end ? j.name : say(`${at}.name`), text = end ? j.lead : say(`${at}.lead`), key = [name, text, j.note, j.dare, running, end].join('|');
  if (key === saidKey) return;
  saidKey = key;
  put(title, 'textContent', name); tellTied(lead, text); put(so, 'textContent', end ? j.note : ''); so.style.display = end ? '' : 'none'; put(dare, 'textContent', j.dare);
  put(where, 'textContent', end ? '' : say('step', { n: i + 1, all: ids.length }));
  put(keeps, 'textContent', `${say('adds.keeps')} ${say('guess', { what: say('adds.guess') })} ${['adders-in-memory', 'doors-or-adders', 'whole-or-tried', 'layers-before', 'laps-to-learn'].map(x => say(`sources.${x}`)).join(' ')}`);
  for (const b of Object.values(act)) b.hidden = true;
  put(act.move, 'textContent', say(making_.set.where ? 'adds.up' : 'adds.down')); act.move.classList.toggle('big', !making_.set.where);
  act.move.hidden = act.watch.hidden = !end || running; act.yours.hidden = !end || running || making_.set.where !== 2;
  act.back.hidden = !i || end || running; act.next.hidden = end || running; act.stay.hidden = !running;
}
/* and at the crystal or the wafer */
function tellScene(i, p, ids) {
  if (room_ === 'adds') { tellAdds(i, ids); return; }
  const at = `${room_}.steps.${ids[i]}`, k = room_ === 'wafer' ? scenes.wafer.round(i, p, FILL.drawings) : room_ === 'mind' ? Math.floor(readAt(i, p)) : 0, said = scenes[room_].say?.() ?? [], key = `${at}|${k}|${running}|${said}`, end = i === ids.length - 1;
  if (key === saidKey) return;
  saidKey = key;
  put(title, 'textContent', say(`${at}.name`, { k })); tellTied(lead, say(`${at}.lead`, room_ === 'mind' ? { right: `${Math.round(100 * rightAt(k))}%` } : {}));
  /* what a mind says, up to its first full stop, or as far as it gets */
  const stop = said.indexOf(WORDS - 1, 1), line = said.slice(0, stop > 0 ? stop : said.length).filter(w => w < WORDS - 1).map(w => W.mind.words[w]).join(' ');
  so.style.display = line ? '' : 'none'; put(so, 'textContent', line && say('mind.says', { said: line }));
  put(where, 'textContent', say('step', { n: i + 1, all: ids.length }));
  put(keeps, 'textContent', `${say(`${room_}.keeps`)} ${say('guess', { what: say(`${room_}.guess`) })} ${({ crystal: ['melted-silicon'], wafer: ['layers-in-all'], box: ['one-box'], mind: ['one-mind-taught'], join: ['seven-pieces'] }[room_]).map(x => say(`sources.${x}`)).join(' ')}`);
  for (const b of Object.values(act)) b.hidden = true;
  act.back.hidden = !i || running; act.next.hidden = end || running; act.play.hidden = end || running; act.stay.hidden = !running; act.what.hidden = act.invent.hidden = !(end && room_ === 'join'); act.onward.hidden = !end || !sel; act.works.hidden = !end || !!sel;
  if (end && sel) put(act.onward, 'textContent', say('onward', { layer: word(`${LAYERS[sel - 1].id}.rail`) }));
}
/* the words under the picture, inside */
function tell(i, p, piling, making, n) {
  const fresh = opening && !piling;
  let name, text, note = '', at = '';
  if (piling) {
    const kinds = kindsNow(), r = judgeOrder(kinds), busy = making < n - 0.02 || hand?.moved;
    const f = hand?.moved ? hand.f : null, why = !n ? 'empty' : busy ? 'making' : r.made === 'today' ? 'today' : r.why;
    /* of several that are ruined, the one that stood the least says why */
    const spoiled = r.by.flatMap((j, k) => (j >= 0 ? [k] : [])), worst = spoiled.sort((a, b) => FLOORS[kinds[a]].stands - FLOORS[kinds[b]].stands)[0];
    const over = why === 'ruined' ? { n: spoiled.length, who: say(`floors.${kinds[worst]}.name`), hot: heatOf(FLOORS[kinds[r.by[worst]]].made), stood: standOf(FLOORS[kinds[worst]].stands) } : {};
    if (why === 'works' && !f) ways.add(kinds.filter(k => k !== 'wires').join());
    put(dare, 'textContent', say(why === 'works' ? ways.size > 1 ? 'pile.moreToo' : 'pile.more' : ways.size ? 'pile.again' : 'pile.dare'));
    const said = `pile.${why === 'ruined' && spoiled.length > 1 ? 'ruinedMany' : why}`;
    name = f ? say(`floors.${f.kind}.name`) : say(`${said}.name`, over); text = f ? say(`floors.${f.kind}.tells`) : say(`${said}.lead`, over);
    if (!f && why === 'works') note = say(`made.${r.made ?? 'none'}`);
  } else if (fresh) { name = say('opening.name'); text = say('opening.lead'); } else if (running) { name = say('opening.running'); text = say('opening.back'); } else {
    const s = STEPS[i], own = s.layer === undefined ? `steps.${s.id}` : `loops.${s.kind}`, f = { k: s.layer + 1 };
    name = say(`${own}.name`); text = say(`${own}.lead`, f); at = say('step', { n: i, all: LAST });
    if (i === LAST) note = say('all');
    if (!i) at = '';
  }
  const key = [name, text, note, at, piling, !n, fresh, running, i === LAST, i === 0].join('|');
  if (key === saidKey) return;
  saidKey = key;
  put(title, 'textContent', name); tellTied(lead, text); put(so, 'textContent', note); put(where, 'textContent', at);
  so.style.display = piling || i === LAST && !fresh && !running ? '' : 'none';
  put(keeps, 'textContent', `${say(`keeps.${piling ? 'pile' : 'spot'}`)} ${say('guess', { what: say(`guesses.${piling ? 'pile' : 'spot'}`) })} ${[...MAKING.map(f => f.id).filter(id => (piling ? /hot|stand|floors|pits/ : /order|crystal|hot|stand|steps/).test(id)), ...(piling ? [] : ['sizes'])].map(id => say(`sources.${id}`)).join(' ')}`);
  for (const b of Object.values(act)) b.hidden = true;
  act.make.hidden = !(piling && !running && making >= n - 0.02 && !hand?.moved && kindsNow().includes('film') && judgeOrder(kindsNow()).why === 'works');
  act.doer.hidden = piling || fresh || running || couple() || doerOf(STEPS[i]) === null;
  act.turn.hidden = !fresh; act.back.hidden = piling || fresh || running || !i; act.next.hidden = piling || fresh || running || i === LAST;
  act.what.hidden = piling || i !== LAST || fresh || running; act.spot.hidden = !piling; act.again.hidden = !piling || !n;
}
/* what it can stand by now, and what this step takes */
function heat(stands, now) {
  put(can, 'textContent', Number.isFinite(stands) ? standOf(stands) : say('any'));
  line.style.width = `${Math.min(1, stands / 1200) * 100}%`;
  tick.style.left = `${Math.min(1, (now ?? 0) / 1200) * 100}%`;
  tick.style.opacity = takes.style.opacity = now ? 1 : 0;
  if (now) put(took, 'textContent', now === GROWN ? say('range') : heatOf(now));
}
function hint(e) {
  overPlate = null; hovered = [];
  let what = null, can = false;
  const free = e && !turning && !hand, onWorld = free && e.target.closest?.('#world');
  if (dials.value('into') < 2) { overPlate = onWorld ? layerUnder(e) : null; can = overPlate !== null; }
  else if (pile.group.visible) { const f = onWorld && dials.value('pile') > 0.95 ? floorAt(e)?.f : null; if (f) { what = { name: say(`floors.${f.kind}.name`), line: say(`floors.${f.kind}.tells`) }; can = true; } }
  else if (turning?.adders !== undefined && e) { what = { name: say('things.adds.adders.name'), line: say(turning.adders < 0.5 ? 'adds.drag' : 'adds.dragUp') }; can = true; }
  else if (turning?.taken && e) { what = redo.tipOf(turning.over, true); can = true; }
  else if (free) {
    /* a word that names a thing shows it too */
    const r = e.target.closest?.('.ref'), hit = onWorld ? hitAt(e) : null;
    if (r && caption.contains(r) && room_ !== 'line') hovered = boxesOf(r.dataset.ref);
    if (hit) { can = true; hovered = hit.boxes; if (hit.id !== openNow()) what = hit.i !== undefined && !redo.inside() ? redo.tipOf(hit.i) : { name: nameOfThing(room_, hit.id), line: say(room_ === 'adds' && hit.id === 'adders' ? making_.set.where ? 'adds.dragUp' : 'adds.drag' : 'closer.hint') }; }
  }
  tip.classList.toggle('on', !!what);
  world.classList.toggle('can', can);
  if (!what) return;
  put(tipName, 'textContent', what.name); put(tipLine, 'textContent', what.line);
  tip.style.translate = `${Math.min(W0 - 290, e.clientX + 18)}px ${Math.max(10, e.clientY - 64)}px`;
}

/* the page's room for the pile is the lab's own (kit/app.js): left of the middle, for the column stands beside it */
const small = () => W0 <= 900, midOf = () => (small() ? W0 / 2 : W0 * 0.385), pxOf = () => Math.min(H0 / 1.12, W0 / 1.624);
const fitted = (f, r) => ({ ...f, span: pxOf() / Math.min((r[2] - r[0]) / f.wide, (r[3] - r[1]) / f.high) });
const tagOf = [...spine.root.querySelectorAll('.spine-name')], takeOf = [...spine.root.querySelectorAll('.spine-take')], TAKES = LAYERS.map(l => ({ much: say(`layers.${l.id}.much`), of: say(`layers.${l.id}.of`), new: false }));
let before = performance.now(), camY = 60, camSpan = 360, overPlate = null;
/* a thing that comes from the lab comes as it stood there (kit/flight.js), and one that goes there goes as it stands here; the stack too */
const came = arrived(), settle = settling(came, stage, stack, ALL - 1), seenAt = boxes => cam => { stage.setCamera(cam); return placeOf(boxes, stage.project, W0, H0); };
leaving(() => (page.isOpen() ? null : !dials.value('into') ? stackAt(stage, stack, ALL - 1, W0, H0) : openNow() && nearNow() > 0.5 ? placeOf(boxesNow(), stage.project, W0, H0) : null));
/* the stack, built as far as time has come. into: 0, all of it; to 1, the plate that is gone into, alone. Returns where the names stand */
function drawStack(dt, { into, cur, hold }) {
  beside.away(); eyeR = null; if (dials.value('into') <= 1) dials.jump('twin', 0);
  stack.group.visible = true; spot.group.visible = pile.group.visible = false; for (const s of Object.values(scenes)) s.group.visible = false;
  const e = room_ === 'line' ? 0 : smooth(0, 1, Math.min(1, into)), i = sel ?? 0, built = dials.value('built'), foot = room.stack;
  kit.applyStyle(STYLE, 0); stage.setStyle(STYLE);
  kit.heat.value = 0; kit.bevel.value = 0.22;
  stack.point(into > 0 ? null : over ?? overPlate ?? cur);
  stack.tick(dt, { still: still(), pace: LAYERS.map((_, k) => (k === cur ? 0.7 : 0)), linked: null, busy: 0.01, made: 0.01, of: [LAYERS.map(() => 0)], troubles: [-1, -1] });
  stack.show({ open: e, at: i, apart: 1, of: LAYERS.map(() => 0) });
  stack.sets[0].forEach((q, k) => { const g = smooth(ALL - 1 - k, ALL - 1 - k + 0.75, built); q.g.scale.y = Math.max(0.001, g); if (g < 0.01) q.g.visible = false; });
  const pileRoom = small() ? [84, 72, W0 - 8, foot] : [midOf() - W0 * 0.24, 46, midOf() + W0 * 0.24, foot], plateRoom = small() ? [40, 90, W0 - 6, foot] : [205, 90, W0 - 205, foot], q = pileRoom.map((v, k) => mix(v, plateRoom[k], e));
  const A = fitted(PILE, q), V = viewOf(i), B = fitted({ ...V, center: [V.center[0], V.center[1] + stack.yOf(i), V.center[2]] }, q);
  /* while it is read of, the view stays with what is built so far */
  const read = dials.value('read'), low = stack.yOf(ALL - 1) - 2;
  A.span *= mix(1, 0.7 + 0.3 * built / ALL, read); A.center = [A.center[0], low + (A.center[1] - low) * mix(1, 0.3 + 0.7 * built / ALL, read), A.center[2]];
  stage.setCamera(seat({ span: Math.exp(mix(Math.log(A.span), Math.log(B.span), e)), center: A.center.map((c, k) => mix(c, B.center[k], e)), tilt: Math.max(0.12, mix(A.tilt, B.tilt, e) + dials.value('tilt')), turn: mix(A.turn, B.turn, e) + dials.value('turn'), shade: 0.8, aside: [(q[0] + q[2]) / 2 / W0 - 0.5, (q[1] + q[3]) / 2 / H0 - 0.5] }, (w, h) => Math.max(mix(A.wide, B.wide, e) / w, mix(A.high, B.high, e) / h), q[2] - q[0], q[3] - q[1]));
  if (into === 0) settle(dt, still(), W0, H0);
  const ends = LAYERS.map((_, k) => stack.cornersOf(k).map(c => stage.project(...c) ?? [0, 0])), column = small() ? null : Math.max(...LAYERS.map((_, k) => stage.project(...stack.edgeOf(k))?.[0] ?? 0)) + 54;
  stage.render({ hold });
  return { ends, column: column !== null && W0 - column > 250 ? column : null };
}
function draw(nowMs) {
  const dt = Math.max(0, Math.min(0.05, (nowMs - before) / 1000));
  before = nowMs;
  dials.tick(dt, { still: still(), hurry: 1 + 0.8 * dials.value('read') });
  /* under an open question the picture comes to rest, and is not drawn again until it closes */
  dials.set('ask', asks.question.open() ? 1 : 0);
  { const r = dials.value('read'), q = plateAt(W0, H0, 1, 0), p = [q[0] * r, q[1] * r, mix(W0, q[2], r), mix(H0, q[3], r)], v = dials.value('ask'), c = asks.at(v, p, W0, H0), cut = r > 0.001 || v ? `inset(${c[1].toFixed(1)}px ${(W0 - c[2]).toFixed(1)}px ${(H0 - c[3]).toFixed(1)}px ${c[0].toFixed(1)}px round ${small() ? 0 : (6 * Math.max(r, v)).toFixed(1)}px)` : ''; if (world.style.clipPath !== cut) { world.style.clipPath = cut; if (!v) names.style.clipPath = cut; } document.body.style.setProperty('--read', r.toFixed(3)); rested = v === 1 && dials.settled() && nearNow() % 1 === 0 ? rested + 1 : 0; if (rested > 24) { frames++; return; } }
  const into = dials.value('into'), built = dials.value('built'), cur = builds ? Math.min(ALL - 1, ALL - Math.max(1, Math.ceil(built - 0.02))) : sel;
  if (builds && built >= ALL) builds = false;
  const whole = into < 1, seen = into <= 1 ? 1 - smooth(0, 0.5, into) : smooth(1.5, 2, into);
  document.body.classList.toggle('whole', whole);
  if (replay !== null && dials.value('t') === dials.target('t')) { const w = THINGS[room_][close?.id]?.when; toStep(replay, 4.2, w > 0.5 ? w : 0.999); replay = null; }
  if (into <= 1) { close = null; dials.jump('near', 0); } else if (room_ !== 'line' && !dials.value('near') && !dials.target('near')) close = null;
  closer.show(into > 1 ? storyNow() : null); closer.at(into > 1 ? nearNow() * (1 - Math.min(1, 3 * dials.value('read'))) : 0);
  if (page.isOpen()) { follow(); page.tell(into > 1 && nearNow() > 0 && !(room_ === 'line' && !page.page.querySelector('.ref.asked, .ref.open')) ? storyNow() : null); }
  if (into > 1) bring(dt); else stage.forward([], [], 0);
  sinceLine = Math.min(1, sinceLine + dt / 0.5);
  frame.style.setProperty('--said', (seen * (room_ === 'line' ? sinceLine : 1 - smooth(0, 0.6, dials.value('twin') - 1))).toFixed(3));
  frame.style.setProperty('--col', `${small() ? 20 : W0 * 0.589}px`);
  caption.style.left = whole ? `${midOf()}px` : '';
  { const on = into > 1 && room_ === 'adds'; document.body.classList.toggle('making', on); off(making_.panel, !on); if (!on) making_.tell(false); }
  let A = null;
  if (into < 2) A = drawStack(dt, { into, cur, hold: into > 1 });
  for (const [k, sc] of Object.entries(scenes)) if (into <= 1 || room_ !== k) sc.group.visible = false;
  if (into <= 1 || room_ !== 'line') { redo.scene.group.visible = false; redo.away(); }
  if (into <= 1 || room_ !== 'line') { document.body.classList.remove('lining'); }
  off(redo.strip, into <= 1 || room_ !== 'line' || (small() && redo.inside())); off(redo.panel, into <= 1 || room_ !== 'line' || redo.inside());
  if (into > 1) (room_ === 'line' ? drawLine(dt, 1 - smooth(0, 1, into - 1)) : scenes[room_] ? drawScene(dt, 1 - smooth(0, 1, into - 1)) : drawInside(dt, nowMs, 1 - smooth(0, 1, into - 1)));
  if (into <= 1 || room_ !== 'mind') tellWords([]);
  mark();
  if (whole) {
    tellStack(cur);
    put(slider, 'value', String((builds ? built : dials.target('built')) / ALL));
    put(from, 'textContent', say('whole.first')); put(to, 'textContent', say('whole.last')); slider.setAttribute('aria-label', say('whole.way'));
    document.body.classList.remove('piling');
    for (const l of labels) l.style.opacity = 0;
    for (const [f, b] of floorNames) { b.remove(); floorNames.delete(f); }
  } else { const w = scenes[room_] ? `${room_}.` : ''; put(from, 'textContent', say(`${w}first`)); put(to, 'textContent', say(`${w}last`)); slider.setAttribute('aria-label', say(`${w}way`)); }
  marks.hidden = whole; rungs.hidden = !whole;
  off(stand, whole || !!scenes[room_] || room_ === 'line'); if (!whole && room_ === 'line') off(time, true);
  if (whole) { off(time, false); off(tray, true); off(dare, true); }
  /* the layers by name, the lab's own spine: beside their plates, or gathered at the left with a mark that says which is being made */
  const { i, p } = stepAt(dials.value('t')), lineAt = room_ === 'line' && into > 1 ? followed : 0, first = STEPS.findIndex(s => s.layer === 0), rung = n => ALL - 3 - Math.min(1, STEPS[n].layer ?? -1), made = i < first - 1 ? ALL - 1 - Math.min(1, (i + p) / (first - 1)) : mix(rung(i), rung(Math.min(LAST, i + 1)), smooth(0.7, 1, p));
  spine.update({ gathered: smooth(0, 1, Math.min(1, into)), ends: A?.ends ?? null, column: A?.column ?? null, at: into < 2 || opening || scenes[room_] || room_ === 'line' || dials.value('pile') > 0.5 ? sel ?? lineAt : made, problem: -1, there: false, show: 1, width: '', wires: false, named: over ?? overPlate, active: cur, takes: TAKES });
  LAYERS.forEach((_, k) => { const waits = whole && built < ALL - k - 0.4; tagOf[k].classList.toggle('waits', waits); takeOf[k].classList.toggle('waits', waits); });
  ways_.reading(page.isOpen()); ways_.at(cur === null ? null : LAYERS[into === 2 && room_ === 'spot' && !opening && !wants ? Math.round(made) : cur].id, room_ === 'adds' && into > 1 ? making_.machine() : null);
  hint(pointer);
  if (!act.next.hidden) put(act.next, 'textContent', say(begun() === null ? 'next' : 'see'));
  if (dials.settled() && !hand && !builds && !asks.now()) {
    const s = STEPS[i]; let hash = into === 0 ? (sel === null ? '' : `#layer-${LAYERS[sel].id}`) : room_ === 'line' ? `#line${openNow() ? `-${openNow()}` : ''}` : scenes[room_] ? `#${room_ === 'adds' ? making_.machine() : room_}-${wayNow().ids[wayNow().at(dials.value('t')).i]}` : dials.value('pile') > 0 ? `#order-${kindsNow().join('-')}` : opening ? '#made' : `#${s.id}${s.layer === undefined ? '' : `-${s.layer + 1}`}`;
    if (openNow() && room_ !== 'line') hash += `.${openNow()}`;
    if (page.isOpen()) { const p = page.place(); hash = `#read${p ? `-${p.chapter}${p.part ? `-${p.part}` : ''}` : ''}`; }
    if (hash !== lastHash || location.hash.startsWith('#ask-')) { lastHash = hash; history.replaceState(null, '', hash || location.pathname + location.search); }
  }
  frames++;
}
/* the line: as wide as it can become, so that the picture stays where it is while a house is dragged */
let followed = 0;
/* how the whole factory is looked at; n: how far into one of its machines, 0 to 1 */
function lineEye(f, n) {
  const wide = W0 / H0, by = 1.12 * Math.max(1, 1.45 / wide), left = small() ? 16 : 130, across = small() ? W0 - 56 : W0 - left - 70, tilt = f.tilt + dials.value('tilt');
  const top = (room.lineDare + (W0 < 1300 && !small() ? 34 : 0)), foot = room.line - (small() ? 34 : 40), of = Math.max((f.high * Math.cos(f.tilt) + f.deep * Math.sin(f.tilt)) * H0 / (by * Math.max(110, foot - top)), 1.02 * f.broad * H0 / (by * across));
  /* close to one thing: the same picture, only nearer, in the room its story leaves */
  const p = f.looks ?? { x: 0, y: f.mid, z: 0, wide: 40, high: 20, tilt: f.tilt, turn: f.turn }, q = besideIt(H0 - 136), near = Math.max(p.high * H0 / (by * (q[3] - q[1])), p.wide * H0 / (by * (q[2] - q[0])));
  const whole = seat({ span: of, aside: [left / 2 / W0, (top + foot) / 2 / H0 - 0.5] }, (w, h) => Math.max((f.high * Math.cos(f.tilt) + f.deep * Math.sin(f.tilt)) / h, 1.02 * f.broad / w), across, foot - top);
  return ({ span: Math.exp(mix(Math.log(whole.span), Math.log(near), n)), center: [p.x * n, mix(f.mid, p.y, n), p.z * n], tilt: Math.max(0.05, mix(tilt, p.tilt + dials.value('tilt'), n)), turn: mix(f.turn, p.turn, n) + dials.value('turn'), shade: 0.9, aside: [mix(whole.aside[0], (q[0] + q[2]) / 2 / W0 - 0.5, n), mix(whole.aside[1], (q[1] + q[3]) / 2 / H0 - 0.5, n)] });
}
function drawLine(dt, under) {
  stack.group.visible = spot.group.visible = pile.group.visible = false; redo.scene.group.visible = true;
  kit.applyStyle(STYLE, 0); stage.setStyle({ ...STYLE, shadow: 0.34 });
  kit.bevel.value = 0.25; kit.heat.value = 0;
  beside.away(); eyeR = null;
  const f = redo.update(dt);
  stage.setCamera((c => ({ ...c, span: c.span * (1 + 0.35 * smooth(0, 1, under)) }))(lineEye(f, smooth(0, 1, redo.near()))));
  followed = f.me.layer;
  const s = redo.judge();
  put(dare, 'textContent', s.dare); off(dare, redo.inside());
  put(title, 'textContent', s.name); tellTied(lead, s.lead); put(so, 'textContent', s.note); so.style.display = ''; put(where, 'textContent', '');
  if (saidKey !== 'line') { saidKey = 'line'; for (const b of Object.values(act)) b.hidden = true; put(keeps, 'textContent', `${say('line.keeps')} ${say('guess', { what: say('line.guess') })} ${['layers-in-all', 'small-boxes', 'one-at-a-time', 'laps-to-learn', 'half-the-time', 'one-roof', 'film-masks', 'film-holds', 'road-on-top'].map(x => say(`sources.${x}`)).join(' ')}`); }
  act.reset.hidden = !s.changed; act.invent.hidden = false; document.body.classList.add('lining');
  off(tray, true); document.body.classList.remove('piling');
  for (const l of labels) l.style.opacity = 0;
  for (const [f, b] of floorNames) { b.remove(); floorNames.delete(f); }
  redo.after(f, small(), W0 < 1300);
  stage.render({ under });
}
/* the words a small mind knows, at its rows and its columns; a row can be clicked, and it goes on from there */
const wordTags = [];
function tellWords(list) {
  while (wordTags.length < list.length) { const b = button('word', '', () => scenes.mind.ask(b.k)); wordTags.push(b); names.append(b); }
  wordTags.forEach((b, n) => {
    const t = list[n], at = t && stage.project(...t.at), show = at && (t.row || !small() || t.on > 0.3) && at[0] < mix(W0, besideIt(0)[2], nearNow()) && at[1] < H0 - 100 * nearNow() ? t.w : 0;
    b.style.opacity = show.toFixed(2); b.style.visibility = show > 0.05 ? '' : 'hidden';
    if (!at) return;
    b.k = t.word; b.tabIndex = t.row ? 0 : -1;
    put(b, 'textContent', W.mind.words[t.word]);
    b.classList.toggle('row', t.row); b.classList.toggle('lit', t.on > 0.4);
    b.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px) translate(${t.row ? '-100%, -50%' : '-50%, 0'})`;
  });
}
/* the chip and the factory stand beside each other where the page is wide enough, unless the visitor wants one of them */
const roomy = () => W0 >= 1000 && !small(), couple = () => roomy() && !alone && room_ !== 'line' && room_ !== 'floors' && room_ !== 'adds' && !wants && !openNow() && !page.isOpen();
const LEFT = 150, SPLIT = () => (LEFT + W0) / 2 / W0;
/* the part of the page that belongs to the chip: its top, its width, how far its middle lies from the page's; on: 0 alone, 1 beside */
function region() { const tw = room_ === 'line' ? 0 : dials.value('twin'), on = smooth(0, 1, Math.min(1, tw)); return { on, top: mix(room.top, 92, on), wide: SPLIT() * W0 - LEFT, aside: on * ((LEFT / W0 + SPLIT()) / 2 - 0.5) }; }
/* into the factory, out of its half of the page; id: the thing to go on to, or null */
function goIn(id = null) { wanted = id; cameFrom = null; running = false; dials.set('t', dials.value('t')); dials.set('twin', 2); }
/* and back: the factory draws aside, and the chip comes to stand beside it */
function back(hash) { const from = stage.seen(); be(hash); if (couple()) { cameFrom = from; dials.jump('twin', 2); } }
beside.left.addEventListener('click', () => { alone = true; });
beside.right.addEventListener('click', () => { if (alone) alone = false; else goIn(); });
/* the chip's picture is drawn: show it, and beside it the factory at this moment */
function finish(dt, under, i, p, id, mine) {
  if (dials.value('into') === 2 && dials.target('into') === 2 && !(dials.target('twin') === 2 && !cameFrom)) dials.set('twin', couple() ? 1 : 0);
  const tw = dials.value('twin');
  eye = stage.seen();
  if (tw < 0.002 || !roomy()) { eyeR = null; if (roomy() && alone && under === 0) beside.after({ slot: null }, { on: 0, two: 0, mid: W0, W: W0, L: LEFT, alone }); else beside.away(); stage.render({ under }); return; }
  stage.render({ keep: true });
  for (const g of mine) g.visible = false;
  stage.forward([], [], 0); redo.scene.group.visible = true;
  kit.bevel.value = 0.25; kit.heat.value = 0;
  const one = smooth(0, 1, Math.min(1, tw)), two = smooth(0, 1, Math.max(0, tw - 1)), g = beside.guide(room_, i, p, id), f = redo.beside(dt, { ...g, calm: 0.6 * (1 - two) }), wide = W0 / H0, by = 1.12 * Math.max(1, 1.45 / wide);
  const half = beside.camera(f, dt, room_, { x0: SPLIT() * W0 + 6, x1: W0 - 18, top: 92, foot: room.spot, W: W0, H: H0, by });
  let cam = half;
  if (two > 0) { const to = cameFrom ?? lineEye(f, 0); cam = { span: Math.exp(mix(Math.log(half.span), Math.log(to.span), two)), center: half.center.map((c, k) => mix(c, to.center[k], two)), tilt: mix(half.tilt, to.tilt, two), turn: mix(half.turn, to.turn, two), shade: 0.9, aside: half.aside.map((c, k) => mix(c, to.aside[k], two)) }; }
  stage.setCamera({ ...cam, span: cam.span * (1 + 0.35 * smooth(0, 1, under)) }); eyeR = stage.seen();
  beside.after(g, { on: one * (1 - smooth(0, 1, under)), two, mid: SPLIT() * W0, W: W0, L: LEFT, alone });
  stage.render({ beside: two > 0 ? mix(SPLIT(), -0.1, two) : mix(1.03, SPLIT(), one), top: mix(1 - 78 / H0, 1.1, two), foot: mix(1 - (room.spot + 16) / H0, -0.1, two), under });
  redo.scene.group.visible = false;
  stage.setCamera(eye);
  if (tw === 2 && !cameFrom) { room_ = 'line'; sel = null; sinceLine = 0; dials.jump('twin', 0); beside.away(); if (wanted !== null) redo.look(wanted); wanted = null; } else if (tw === 1) cameFrom = null;
}
/* the view leans toward the thing that stands forward */
function leanNow(dt, cam) {
  const n = dials.value('near');
  if (!close || n <= 0) return closer.lean(cam, [], null, 0, {});
  const boxes = boxesNow(), q = boxes[0], s = thingsNow().find(s => s.id === close.id), moves = dials.value('t') !== dials.target('t') || replay !== null;
  return closer.lean(cam, boxes, close.at ?? (q ? [(q[0] + q[1]) / 2, (q[2] + q[3]) / 2, (q[4] + q[5]) / 2] : [0, 0, 0]), n, { dt, room: besideIt(H0 - 104), W: W0, H: H0, entire: !!s?.entire, least: s?.least, tau: moves ? 1.6 : 0.3, stood: came.seen && boxes.length ? to => asItStood(to, seenAt(boxes), came.seen, W0, H0) : null });
}
/* the crystal or the wafer: the picture says how much room it takes */
function drawScene(dt, under) {
  const sc = scenes[room_], w = sc.way.at(dials.value('t'));
  stack.group.visible = spot.group.visible = pile.group.visible = false; sc.group.visible = true;
  kit.applyStyle(STYLE, 0); stage.setStyle({ ...STYLE, shadow: 0.34 });
  kit.bevel.value = 0.3; kit.heat.value = 0;
  const invents = room_ === 'adds', f = sc.update(w, { dt, still: still(), small: small(), flow: invents ? making_.flow() : 0 }), foot = invents ? room.adds : sc.say ? room.said : room.spot, tilt = f.tilt + dials.value('tilt'), wide = W0 / H0, by = 1.12 * Math.max(1, 1.45 / wide), r = invents ? { on: 0, top: Math.max(room.addsDare, making_.foot()), wide: W0, aside: 0 } : region(), across = small() ? W0 * 0.9 : invents ? W0 - 460 : mix(W0 - 420, r.wide - 24, r.on);
  const fit = (w, h) => 1.12 * Math.max((f.high * Math.cos(f.tilt) + f.deep * Math.sin(f.tilt)) * H0 / (by * Math.max(120, h)), f.broad * H0 / (by * w)), span = fit(across, foot - r.top);
  stage.setCamera(leanNow(dt, seat({ span: span * (1 + 0.35 * smooth(0, 1, under)), center: [f.side ?? 0, f.mid, 0], tilt: Math.max(0.05, tilt), turn: f.turn + dials.value('turn'), shade: 0.9, aside: [r.aside, (r.top + foot) / 2 / H0 - 0.5] }, fit, across, foot - r.top)));
  if (running && dials.value('t') === dials.target('t')) running = false;
  tellScene(w.i, w.p, sc.way.ids);
  put(slider, 'value', String(dials[holds ? 'target' : 'value']('t')));
  off(stand, true); off(time, false); off(tray, true); { const for_ = making_.tell(room_ === 'adds' && invents && !openNow() && !page.isOpen()); off(dare, !invents || !!openNow() || for_); } document.body.classList.remove('piling');
  for (const l of labels) l.style.opacity = 0;
  for (const [f, b] of floorNames) { b.remove(); floorNames.delete(f); }
  tellWords(sc.names?.() ?? []);
  finish(dt, under, w.i, w.p, sc.way.ids[w.i], [sc.group]);
}
/* inside a layer. under: how much of the plate still shows over it, on the way in and out */
function drawInside(dt, nowMs, under) {
  stack.group.visible = false;
  const t = dials.value('t'), { i, p } = stepAt(t), clear = i === LAST ? smooth(0.1, 0.8, p) : 0;
  if (wants && t >= 1 && dials.target('pile') === 0) { if (!pile.floors().length) start(); dials.set('pile', 1); }
  if (!wants && dials.target('pile') === 1) dials.set('pile', 0);
  const pl = dials.value('pile'), piling = pl > 0.001, n = inside().length, making = dials.value('making');
  /* the way out leads through today's chip: what the visitor built stays where it is until the next time */
  spot.group.visible = !piling; pile.group.visible = piling;
  if (running && t === dials.target('t')) running = false;
  kit.applyStyle(STYLE, 0);
  stage.setStyle({ ...STYLE, shadow: 0.34 });
  const now = spot.update({ i, p, clear, quiet: running });
  kit.bevel.value = 0.4;
  kit.heat.value = piling ? 1 : now.hot;
  kit.beat.value = nowMs / 1000;
  const apart = smooth(0, 1, pl), wide = W0 / H0;
  pile.tick(dt, { making, apart, still: still(), calm: !!hand?.moved });
  /* the camera rises with what is made, and stands so far off that the picture fills the room the words leave it (room, below).
     Its place depends on the moment alone, so going back shows the same again */
  const H = heights(kindsNow(), 1), last = i === LAST ? smooth(0, 0.6, p) : 0, tilt = mix(0.42, 0.24, apart), turn = mix(0.62, 0.56, apart);
  const high = mix(mix(118, 262, smooth(50, 215, now.top)) + 60 * now.hang, Math.max(150, H.tall + 10), apart), mid = mix(mix(-14, 78, smooth(45, 215, now.top)) + 26 * now.hang, UNDER + H.tall / 2, apart);
  const free = mix(mix(room.spot, room.done, last), room.pile, apart), r = region(), from = mix(r.top, room.dare, apart), narrow = wide < 0.9;
  /* how much of the page's height the picture would take, at a span of 1 */
  const tall = high * Math.cos(tilt) + 1.16 * (2 * HALF * Math.sin(turn) + -BACK * Math.cos(turn)) * Math.sin(tilt), broad = 1.16 * (2 * HALF * Math.cos(turn) - BACK * Math.sin(turn));
  const by = 1.12 * Math.max(1, 1.45 / wide), toSpan = Math.max(tall * H0 / (by * Math.max(120, free - from)), (broad + (piling ? (narrow ? 130 : 240) * apart : 60)) * H0 / (by * (narrow ? W0 * 0.94 : mix(W0 * 0.62, r.wide - 10, r.on)))) * 1.04, soft = piling && !still() ? 1 - Math.exp(-dt / 0.35) : 1;
  if (camSpan === null) { camY = mid; camSpan = toSpan; }
  if (!hand) { camY += (mid - camY) * soft; camSpan += (toSpan - camSpan) * soft; }
  stage.setCamera(leanNow(dt, seat({ span: camSpan * (1 + 0.35 * smooth(0, 1, under)), center: [0, camY, BACK / 2], tilt: tilt + dials.value('tilt'), turn: turn + dials.value('turn'), shade: 1, aside: [narrow ? -0.12 * apart : (W0 < 1300 ? -0.07 : -0.03) * apart + r.aside, ((from + free) / 2) / H0 - 0.5] }, (w, h) => Math.max(tall / h, (broad + 60) / w), narrow ? W0 * 0.94 : W0 * 0.62, free - from)));

  tell(i, p, piling, making, n);
  if (piling) { const k = Math.min(n - 1, Math.floor(making)), kinds = kindsNow(); heat(kinds.slice(0, Math.ceil(making)).reduce((s, x) => Math.min(s, FLOORS[x].stands), Infinity), making < n && k >= 0 ? FLOORS[kinds[k]].made : null); } else heat(standsAt(p > 0.93 ? i + 1 : i), STEPS[i].heat);
  put(slider, 'value', String(dials[holds ? 'target' : 'value']('t')));
  off(time, piling); off(tray, pl < 0.9); off(dare, pl < 0.9); document.body.classList.toggle('piling', piling);

  /* names on the picture */
  const s = STEPS[i], list = piling || opening || running ? [] : MARKS[s.layer === undefined ? s.id : s.layer ? '' : `wire-${s.kind}`] ?? [];
  labels.forEach((l, k) => { const m = list[k], at = m && stage.project(m[1], m[2], m[3]), shown = at && smooth(m[0] === 'mask' ? 0.35 : 0.45, 0.6, p) * (m[0] === 'mask' ? 1 - smooth(0.72, 0.8, p) : 1); l.style.opacity = (shown || 0) * (1 - Math.min(1, 3 * nearNow())); if (!at) return; put(l, 'textContent', say(`marks.${m[0]}`)); l.style.left = `${at[0]}px`; l.style.top = `${at[1]}px`; });
  for (const [f, b] of floorNames) if (!piling || !pile.floors().includes(f)) { b.remove(); floorNames.delete(f); }
  if (piling) {
    const kinds = kindsNow(), { by } = judgeOrder(kinds), few = !narrow || kinds.length < 4, gap = few ? 40 : 21, list = [];
    for (const f of pile.floors()) {
      const b = nameOf(f), k = inside().indexOf(f), at = stage.project(HALF + f.aside, UNDER + (f.y ?? 0) + tallOf(f.kind) * flatAt(apart) / 2, BACK), bad = f.ruin > 0.5;
      if (!at) continue;
      b.style.opacity = f.away ? 0 : smooth(0.75, 1, pl) * (f.rise > 0.4 ? 1 : 0);
      b.classList.toggle('ruined', bad); b.classList.toggle('held', hand?.f === f); b.classList.toggle('short', !few);
      put(b.line, 'textContent', bad && by[k] >= 0 ? say('floors.ruined') : say(`floors.${f.kind}.line`));
      if (!f.away) list.push({ b, x: at[0] + 12, y: at[1] - (few ? 22 : 11) });
    }
    /* names that would lie on each other make room, up and down alike */
    list.sort((a, b) => a.y - b.y);
    for (let n = 0; n < 12; n++) for (let k = 1; k < list.length; k++) { const over = gap - (list[k].y - list[k - 1].y); if (over > 0) { list[k].y += over / 2; list[k - 1].y -= over / 2; } }
    for (const { b, x, y } of list) { b.style.left = `${Math.min(x, W0 - (narrow ? 136 : small() ? 190 : 400))}px`; b.style.top = `${y}px`; }
  }
  if (piling) { beside.away(); eyeR = null; stage.render({ under }); } else finish(dt, under, i, p, STEPS[i].id, [spot.group]);
}
/* an address: a layer, a step inside the Switch, or an order of floors */
function be(address) {
  const q = address.match(/^#?ask-(\w+)$/)?.[1];   // a question that is linked to stands over a thing that raises it
  if (q && askedAt(q).length) { be(askedAt(q)[0]); dials.jump('near', 1); asks.open(q, address); dials.jump('ask', 1); return; }
  const [hash, thing] = address.split('.');
  if (/^#?read(-|$)/.test(hash)) { const [, chapter, part] = hash.split('-'); page.setOpen(true, page.named(chapter, part)); return; }
  if (page.isOpen()) page.setOpen(false);
  reach(hash);
  if (thing && THINGS[room_]?.[thing] && room_ !== 'line') {
    const { when } = THINGS[room_][thing], { begins } = wayNow(), i = wayNow().at(dials.value('t')).i;
    if (when) dials.jump('t', begins[i] + ((begins[i + 1] ?? 1) - begins[i]) * when);
    look(thing); dials.jump('near', 1);
  }
}
function reach(hash) {
  const h = hash.replace('#', ''), i = STEPS.findIndex(s => h === s.id + (s.layer === undefined ? '' : `-${s.layer + 1}`)), l = h.startsWith('layer-') ? layerOf(h.slice(6)) : -1;
  if (h.startsWith('order-')) { const kinds = h.slice(6).split('-').filter(k => KINDS.includes(k)).slice(0, MOST); start(kinds); enter(layerOf('package'), true, 'floors'); opening = false; return; }
  for (const [k, id] of [['crystal', 'atom'], ['wafer', 'chip'], ['join', 'package'], ['adds', 'package'], ['beneath', 'package'], ['box', 'machine'], ['mind', 'mind']]) if (h.startsWith(`${k}-`)) { if (k === 'adds' || k === 'beneath') making_.as(k); enter(layerOf(id), true, k === 'beneath' ? 'adds' : k); const { ids, begins } = wayNow(), n = ids.indexOf(h.slice(k.length + 1)); if (n >= 0) dials.jump('t', n === ids.length - 1 ? 1 : begins[n] + (begins[n + 1] - begins[n]) * 0.999); return; }
  if (h === 'line' || h.startsWith('line-')) { enterLine(true); if (THINGS.line[h.slice(5)]) redo.at(h.slice(5)); return; }
  if (h === 'made' || i >= 0) { enter(layerOf('switch'), true); if (i >= 0) { opening = false; dials.jump('t', i === LAST ? 1 : BEGINS[i] + (BEGINS[i + 1] - BEGINS[i]) * 0.999); } return; }
  if (h.startsWith('make-')) { const m = layerOf(h.slice(5)); if (m >= 0 && INSIDE[h.slice(5)]) { enter(m, true); return; } if (m >= 0) { reach(`#layer-${h.slice(5)}`); return; } }
  pick(l >= 0 ? l : null);
  dials.jump('into', 0); dials.jump('built', l >= 0 ? ALL - l : ALL);
}
/* the room between what stands at the top and the words under the picture, in pixels: measured with the longest words that can stand
   there, so that the picture never moves because a sentence is longer */
const room = { adds: 480, addsDare: 90, stack: 690, top: 40, dare: 90, spot: 500, said: 480, line: 480, lineDare: 90, done: 480, pile: 560 };
function measure() {
  const twin = caption.cloneNode(true), dareTwin = dare.cloneNode(true), [k, , h, l, note] = twin.children, body = document.body.classList, was = body.contains('piling');
  twin.style.visibility = dareTwin.style.visibility = 'hidden';
  k.classList.remove('on');
  frame.append(twin, dareTwin);
  const rise = (texts, about) => { let y = H0; note.style.display = about.length ? '' : 'none'; for (const [a, b] of texts) for (const c of about.length ? about : ['']) { h.textContent = a; l.textContent = plain(b); note.textContent = c; y = Math.min(y, twin.getBoundingClientRect().top); } return y - 6; };
  const filled = t => t.replace(/\{(\w+)\}/g, (all, k) => FILL[k] ?? '00'), of = o => Object.values(o).filter(x => x.name).map(x => [x.name, x.lead]);
  const stood = body.contains('whole');
  body.remove('piling'); body.add('whole'); twin.style.left = `${midOf()}px`;
  room.stack = rise([[W.whole.name, W.whole.lead], ...of(W.layers)].map(t => t.map(filled)), []) - 4;
  body.remove('whole'); twin.style.left = '';
  room.spot = rise([...of(W.steps), ...of(W.loops), ...of(W.crystal.steps), ...of(W.wafer.steps), ...of(W.box.steps), ...of(W.join.steps)].map(t => t.map(filled)), []); room.said = rise(of(W.mind.steps).map(t => t.map(filled)), [W.mind.says]); room.done = rise([[W.steps.done.name, W.steps.done.lead]], [W.all]);
  body.add('lining'); room.line = rise([[W.line.name, W.line.lead.replace('{longest}', W.line.kinds.polish.name)]].map(t => t.map(filled)), [W.line.few, W.line.slow].map(filled)); dareTwin.textContent = filled(W.line.dare); room.lineDare = dareTwin.getBoundingClientRect().bottom + 6; body.remove('lining');
  body.add('making'); room.adds = rise(['memory', 'old', 'own'].map(k => [W.adds[k].name, W.adds[k].lead]), [W.adds.dear].map(filled)) - (W0 < 1500 ? 24 : 4); dareTwin.textContent = filled(W.adds.dare); room.addsDare = dareTwin.getBoundingClientRect().bottom + 6; body.toggle('making', room_ === 'adds');
  body.add('piling');
  room.pile = Math.min(rise([[W.pile.works.name, W.pile.works.lead]], Object.values(W.made).map(filled)), rise(of(W.pile), ['']));
  room.dare = 0; for (const t of [W.pile.dare, W.pile.more, W.pile.moreToo, W.pile.again]) { dareTwin.textContent = t; room.dare = Math.max(room.dare, dareTwin.getBoundingClientRect().bottom + 10); }
  body.toggle('piling', was); body.toggle('whole', stood);
  twin.remove(); dareTwin.remove();
}
const size = () => { [W0, H0] = stage.resize(); measure(); };
document.fonts?.ready.then(() => measure());
new ResizeObserver(size).observe(world);
size();
be(location.hash);
addEventListener('hashchange', () => { if (!asks.came() && location.hash !== lastHash) be(location.hash); });
const loop = ms => { draw(ms); requestAnimationFrame(loop); };
/* the first picture at once, for the page that is left turns into this one */
if (came.near) { draw(performance.now()); draw(performance.now()); }
requestAnimationFrame(loop);
window.__fab = { ready: true, ways: () => Object.entries(THINGS).flatMap(([room, all]) => Object.entries(all).flatMap(([id, t]) => t.ways.map(to => ({ at: `${room}.${id}`, to, name: wayTo(to).name })))), stage, adds: scenes.adds, page, readHere, look, leave, watch, hitAt, get near() { return nearNow(); }, get open() { return openNow(); }, get things() { return thingsNow(); }, line: redo, project: (...p) => stage.project(...p), dials, be, go, open, add, get frames() { return frames; }, get forward() { return pickedNow; }, pick, build, enter, scene: (id, t) => { enter(layerOf(id), true); dials.jump('t', t); }, at: (i, p) => { enter(layerOf('switch'), true); opening = false; dials.jump('t', Math.min(1, BEGINS[i] + ((BEGINS[i + 1] ?? 1) - BEGINS[i]) * p)); }, pile, STEPS };
