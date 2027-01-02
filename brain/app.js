/* A brain beside today's machine: the same eight layers, one picture, and a line between the two that the hand moves. It is a page of
   its own, made of the lab's stage, stack, spine and matter, as the fab is; the names at the top left change between the ways of reading
   (kit/ways.js). The brain does not run in the race of the machines, for it does other work: what is compared is what does the same
   job (words/en/brain.js), and at the Package how much each spends on moving for what it spends on calculating (engines/moving.js).

   Two stacks lie at the same place, today's own and one whose plates are the brain's (places/brain/). Both are drawn by one camera, and
   of each the part on its side of the line is shown. aim: the layer to go to, or null for all of them; dials: open, 0 the pile to 1 one
   plate; deep, which one; seam, how far the line stands from the middle, -1 to 1; near, how far one thing has come forward; far, how much
   of the way is left. Address: `#gate`, or `#gate.speaks` close to one thing.

   Parts can be borrowed (brain/parts.js): each is pulled over the line, or put there, and today's machine has it from then on, at
   every layer. dials: gate, how far it has come in; turned, how far the machine that was has become the one that is, for contacts and a cell make
   another one of it; supply, the voltage of a borrowed gate; room, how closely contacts lie; lets, how open one is; veins, how far vessels have come in. asked: how many answers at once;
   piled: how many pieces lie on each other where a fold is in.
   Somebody may need a machine here too (lab/needs.js), and it is the same person as in the lab, on the same visit: need, been: whether anything was seen here yet.
   Address: `#switch~gate`, `#blocks~both`, `#~gate+fold`: whoever is sent it finds the same machine, and every step has its own, written when it is taken (mark). At the whole a layer is pulled over the
   line as it lies there, and back again. */

import { createStage } from '../kit/stage.js';
import { createBoxes } from '../kit/boxes.js';
import { createDials } from '../kit/dials.js';
import { createTouch } from '../kit/touch.js';
import { sideways } from '../kit/sideways.js';
import { createSpine } from '../kit/spine.js';
import { createWays, atWork } from '../kit/ways.js';
import { stackStyle } from '../kit/styles.js';
import { load, save, again, batchOf, needKept, keepNeed, keepUse } from '../kit/visit.js';
import { createNeed } from '../kit/need.js';
import { needOf, whoComes, THINKS } from '../lab/needs.js';
import { leaving, arrived, stackAt, settling, placeOf } from '../kit/flight.js';
import { createStack, TODAY, PILE, COUNT, viewOf } from '../places/stack/index.js';
import { mix, smooth } from '../places/stack/parts.js';
import adds from '../places/stack/adds.js';
import { LAYERS, MACHINES } from '../lab/atlas.js';
import { valuesAt, waitAt, joules, aSecond } from '../lab/numbers.js';
import { word, part, labelsOf, takesOf } from '../words/index.js';
import { SHARED } from '../places/brain/look.js';
import { upper } from '../places/brain/upper.js';
import { lower } from '../places/brain/lower.js';
import sums from '../places/brain/sums.js';
import beneath from '../places/stack/beneath.js';
import { veined } from '../places/brain/veins.js';
import { learned, tabletAt, TABLETS } from '../places/brain/learns.js';
import { createLearner, DAYS } from './learner.js';
import pinching, { AS_BRAIN, LEAST, SODIUM, easeOf } from '../engines/pinch.js';
import { DREAMS, SAYS } from '../engines/learns.js';
import { SLOWEST } from '../engines/veins.js';
import { LOWEST as FLAT, HIGHEST, MOST_WARM } from '../engines/warm.js';
import { higher } from '../places/brain/higher.js';
import { nearer } from '../places/brain/near.js';
import { joined, KEEPS } from '../places/brain/joined.js';
import moving, { PUSH } from '../engines/moving.js';
import { LOWEST } from '../engines/borrow.js';
import { FITS } from '../engines/today.js';
import { PARTS, CELL, BESIDE, beside, partAt, partsOf, setOf, without, thanOf, measureOf, judge, servedBy, numbersOf, saysOf, webSays, about } from './parts.js';
import { figure, FACTS } from '../engines/data/facts.js';
import { brainFact, ofBrain } from '../engines/data/brain.js';
import { V_TOP } from '../engines/clock.js';
import SAID from '../words/en/brain.js';

const MIND = PARTS.web.layer, PROBLEM = 2, BOX = PARTS.veins.layer, SWITCH = PARTS.gate.layer, SHOWN = 0.3, SIDE = ['brain', 'machine'], FROM = { whole: ['brain-from-scans', 'brain-cells'], machine: ['brain-spends', 'brain-from-scans'], package: ['brain-spends', 'brain-from-scans'], chip: ['brain-cells', 'folded-sheet'], switch: ['gate-atoms', 'steep-gate'], atom: ['coat-of-water', 'salt-gets-on', 'salt-of-a-brain', 'electrons-get-on', 'pure-water', 'pure-silicon'] };
const QUICK = ['tight-and-quick', 'memory-recipe'];   // who says what a steep gate does in a memory
const BUSY = waitAt(1).busy / 100, NUMBERS = valuesAt({ supply: V_TOP, alive: 240, heat: 44, passes: true, reads: '0', least: 0.6, most: 0.67 }), waters = ofBrain('coat-of-water', 'waters');
const FILL = {
  get brain() { return many(AS_BRAIN); },
  watts: ofBrain('brain-spends', 'sugar'), most: MOST_WARM, boxWatts: (figure('nvidia-dgx-h100', 'power').value * 1000).toLocaleString('en-US'), all: ofBrain('brain-cells', 'all'), cells: Math.round(ofBrain('brain-cells', 'all') * ofBrain('brain-cells', 'sheet') / 100), switches: figure('nvidia-h100', 'transistors').value,
  thick: ofBrain('folded-sheet', 'thick'), step: ofBrain('steep-gate', 'step'), push: Math.round(PUSH), times: Math.round(PUSH / ofBrain('steep-gate', 'step')), charges: ['', 'one', 'two', 'three', 'four'][ofBrain('gate-atoms', 'charges')], waters: `${Math.floor(waters)} or ${Math.ceil(waters)}`
};
const say = (path, fill = {}) => { const s = path.split('.').reduce((o, k) => o?.[k], SAID); if (typeof s !== 'string') throw new RangeError(`no word at "${path}" (words/en/brain.js)`); return s.replace(/\{(\w+)\}/g, (all, k) => fill[k] ?? FILL[k] ?? all); };
const el = (tag, cls = '', text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, on) => { const b = el('button', cls); b.type = 'button'; b.addEventListener('click', on); return b; };
const put = (e, k, v) => { if (e[k] !== v) e[k] = v; }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const round = n => (n > 1000 ? String(Math.round(n / 100) * 100) : n < 10 ? n.toFixed(1).replace('.0', '') : String(n > 40 ? Math.round(n / 5) * 5 : Math.round(n)));   // as fine as the sums are, and no finer

/* the world: today's stack at once, the brain's as soon as its shapes are here, and last the machines that borrowed contacts make, and a cell, and a fold */
const world = document.querySelector('#world'), frame = document.querySelector('#frame'), stage = createStage(world), kit = createBoxes(stage), paper = stackStyle(), touch = createTouch(stage, kit);
world.setAttribute('role', 'img'); world.setAttribute('aria-label', say('about'));
const stacks = [null, createStack(stage, kit, TODAY.map((p, i) => (i === MIND ? learned(p) : i === PROBLEM ? veined(nearer(p), 'die') : i === BOX ? veined(p, 'box') : i === SWITCH ? joined(p) : p))), null, null, null], NONE = LAYERS.map(() => 0);
const dials = createDials({
  open: { min: 0, max: 1, value: 0, speed: 0.62, gain: 0.9 }, deep: { min: 0, max: COUNT - 1, value: 0, speed: 0.46, gain: 0.7 }, seam: { min: -1, max: 1, value: -1, speed: 1.1, gain: 1.3 }, near: { min: 0, max: 1, value: 0, speed: 1.15, gain: 2.2 },
  far: { min: 0, max: 1, value: 1, tau: 0.1 }, supply: { min: LOWEST, max: V_TOP, value: V_TOP, tau: 0.1 }, gate: { min: 0, max: 1, value: 0, speed: 0.5, gain: 0.8 }, turned: { min: 0, max: 1, value: 1, speed: 0.5, gain: 0.8 }, room: { min: 0, max: 1, value: 0, tau: 0.16 }, lets: { min: 0, max: 1, value: 0.5, tau: 0.12 }, veins: { min: 0, max: 1, value: 0, speed: 0.6, gain: 0.9 }, stream: { min: SLOWEST, max: 1, value: 1, tau: 0.16 }, web: { min: 0, max: 1, value: 0, speed: 0.55, gain: 0.8 }, pinch: { min: 0, max: 1, value: 1, tau: 0.08 }, ease: { min: 0, max: 1, value: 0.8, tau: 0.05 }, rest: { min: 0, max: 1, value: 0, tau: 0.05 }, turn: { min: -0.7, max: 0.7, value: 0, tau: 0.18 }, tilt: { min: -0.12, max: 0.45, value: 0, tau: 0.18 }
}), V = dials.value;

/* the frame */
const caption = el('section', 'caption'), keeps = el('div', 'keeps'), title = el('h1', 'now'), lead = el('p', 'lead now'), acts = el('div', 'acts'), names = el('div', 'names'), link = el('p', 'link'), tip = el('div', 'tip'), tipName = el('b'), tipLine = el('span'), tipDo = el('small'), seam = el('div', 'seam');
const needs = createNeed(what => (what === 'next' ? serve(true, whoComes(visit.helped, batch, x => servedBy(x.id, taken, { ...now(), answers: x.n }).met)) : serve(what === 'take')));
title.setAttribute('aria-live', 'polite'); keeps.id = 'keeps';
tip.append(tipName, tipLine, tipDo);
const act = { put: button('big', () => add(partAt(aim))), down: button('big', () => go(main(aim) || aim === COUNT - 1 ? null : aim === null ? problem() : aim + 1)), give: button('', () => (aim === null ? take([]) : take(parts.filter(p => p !== lies(aim))))), back: button('', () => look(null)), story: el('a'), trust: button('trust', () => trust(!keeps.classList.contains('on'))) };
act.trust.setAttribute('aria-controls', 'keeps');
acts.append(...Object.values(act)); caption.append(keeps, title, lead, needs.home, acts);
seam.innerHTML = '<b><svg width="20" height="14" viewBox="0 0 20 14" fill="none" stroke="#f5f2eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 1.5 7 6 12M14 2l4.5 5L14 12"/></svg></b>';
for (const [k, v] of Object.entries({ role: 'slider', tabindex: 0, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': say('seam') })) seam.setAttribute(k, v);
const heads = SIDE.map((_, s) => { const root = el('div', `side ${s ? 'right' : 'left'}`), name = el('strong'), bar = el('div', 'spends'), i = el('i'), sub = el('span'); bar.append(el('b'), i); root.append(name, bar, sub); return { root, name, bar, i, sub }; });
const foot = el('div', 'foot'), controls = el('div', 'controls'), control = el('div', 'control'), alive = el('p', 'alive');
/* what a hand can change, each with a slider of its own; which of them are there is said in tell() */
const HANDS = Object.fromEntries(Object.entries({ far: [0, 100, 1], room: [0, 100, 1], lets: [0, 100, 1], stream: [Math.round(SLOWEST * 100), 100, 1], pinch: [0, 100, 1], ease: [0, 100, 1], rest: [0, 100, 5], days: [0, DAYS, 1], high: [FLAT, HIGHEST, 1], answers: [1, FITS, 1], supply: [LOWEST, V_TOP, 0.01] }).map(([id, [min, max, step]]) => {
  const root = el('div', 'hand'), head = el('label', 'control-head'), share = el('output', 'volts'), slider = el('input');
  Object.assign(slider, { type: 'range', min, max, step, id }); head.htmlFor = id; head.append(el('span', 'control-name', say(id === 'far' ? 'far.name' : `borrow.${id}.name`)), share); root.append(head, slider);
  slider.addEventListener('input', () => { const v = Number(slider.value); if (id === 'answers') asked = v; else if (id === 'high') piled = v; else if (id === 'days') { days = v; byItself = false; } else dials.set(id, id === 'supply' ? v : v / 100); });
  return [id, { root, share, slider }];
}));
/* what came of it: the machine without the borrowed part and with it, by what a word takes, as the race shows it */
const race = el('div', 'race'), raceHeads = el('div', 'race-heads'), raceBy = el('span'), runs = ['before', 'after'].map(k => { const root = el('div', 'run'), took = el('output'), i = el('i'), name = el('b'); root.append(name, took, i); if (k === 'after') root.setAttribute('aria-pressed', 'true'); else root.classList.add('today'); return { root, name, took, i }; });
raceHeads.append(el('span'), raceBy); race.append(raceHeads, ...runs.map(r => r.root));
/* and at the whole all that was tried, beside each other; on a phone the stack is worth more than a table, and what came of the parts is said (saysOf, alone) */
const table = el('table', 'tried'), tried = new Set(), rows = new Map();
{ const tr = el('tr'); tr.append(el('th'), el('th', '', say('borrow.words')), el('th', '', say('borrow.joules')), el('th', '', say('borrow.sheets')), el('th', '', say('borrow.degrees'))); table.append(tr); }
const rowFor = p => { if (!rows.has(p)) { const q = el('tr'), name = el('th', '', afterOf(p)), of = ['all', 'energy', 'room', 'warm'].map(() => el('td')); name.scope = 'row'; q.append(name, ...of); rows.set(p, { q, of }); } return rows.get(p); };
control.append(...Object.values(HANDS).map(h => h.root), alive, race, table); controls.append(control); foot.append(controls);
frame.append(names, ...heads.map(h => h.root), seam, link, needs.layer, caption, foot, tip);
let over = null, aim = null, close = null, wanted = null, before = performance.now(), frames = 0, t = 0, pointed = null, hold = null, floor = 0, keepSeam = 0, parts = [], taken = null, asked = 1, piled = FLAT, was_ = 1, is_ = 1, moved = null, held = null, cutting = null;   // parts: what is borrowed; taken: the name of that; moved: the part that came or went last
const spine = createSpine(frame, { onGo: i => go(i), onHome: () => go(null), onOver: i => { over = i; } }), ways = createWays(frame, 'brain');
const TAKES = LAYERS.map(l => ({ much: say(`layers.${l.id}.much`), of: say(`layers.${l.id}.of`), new: false }));
const has = p => !!p && parts.includes(p);
/* the borrowed part that lies at a layer, or null; main: whether that is the layer it was put in at */
const lies = k => (k === null ? null : has('cell') && ['blocks', 'gate', 'switch'].includes(LAYERS[k].id) ? 'cell' : has(partAt(k)) ? partAt(k) : null), main = k => !!lies(k) && PARTS[lies(k)].layer === k;
/* what is borrowed is judged as it stands in the hand */
const now = () => ({ supply: V('supply'), answers: asked, room: V('room'), high: piled, stream: Math.round(V('stream') * 100) / 100 }), result = () => judge(taken, now()), problem = () => (taken ? result().problem : PROBLEM);
/* who needs a machine on this visit, and whether it is being built for them (as in kit/app.js) */
const visit = load(), batch = batchOf(0, visit.batch), kept_ = needKept(), need = kept_ && needOf(kept_.who) && visit.helped.at(-1) !== kept_.who ? kept_ : { who: whoComes(visit.helped, batch), taken: false };
let been = visit.met.some(a => !a.startsWith('whole/'));
if (need.taken) asked = needOf(need.who).n;
const comes = () => !!stacks[0] && (need.taken || been || has('web')), servedNow = () => ({ who: need.who, ...servedBy(need.who, taken, now()) });
function serve(on, who = need.who) { Object.assign(need, { who, taken: on }); keepNeed(need); if (on) keepUse({ answers: asked = needOf(who).n }); }   // the lab asks for as many then
/* the small mind, once the brain's web lies in the machine's: days, how many the boy has spoken with it; they go by by themselves until a hand takes them.
   Whoever is there, it is him, as long as nobody else is being served */
let learner = null, days = 0, byItself = false;
const whoIs = () => (has('web') && !need.taken ? 'voice' : need.who), learnt = () => { const { his, old } = learner.knows, { all } = learner; return { his: his / all.his, old: old / all.old }; }, webFill = () => { const q = learner ? learnt() : { his: 0, old: 1 }; return { day: Math.round(days), ease: Math.round(V('ease') * 100), dreams: Math.round(Math.round(V('rest') * DREAMS) * SAID.borrow.web.his.length * SAYS), lost: Math.round((1 - q.old) * 100), words: learner ? learner.state.words.length - 1 : 0, size: ofBrain('large-ones-forget', 'size'), least: ofBrain('large-ones-forget', 'least'), most: ofBrain('large-ones-forget', 'most') }; };
/* these parts lie in the machine from now on, and no other; the line makes room, so that they are seen where they lie. again: they come with a step back, and what a hand
   had set for them stands as it was left */
const lay_ = new Set();
function take(those, again = false) {
  const fresh = p => those.includes(p) && !has(p) && !(again && lay_.has(p));
  look(null); if (fresh('gate')) dials.jump('supply', those.length > 1 ? SHOWN : V_TOP);   // among others it comes as low as it goes well
  if (fresh('veins')) dials.jump('stream', 1);
  const learns = fresh('web'); for (const p of those) lay_.add(p);
  const came = those.filter(p => !has(p)); moved = came.length > 1 ? null : came[0] ?? parts.find(p => !those.includes(p) && beside(those, p).length > those.length) ?? null;
  if (those.includes('fold') && piled === FLAT && those.some(p => p === 'contact' || p === 'cell')) piled = FLAT + 2;
  parts = those; taken = setOf(those); saidKey = ''; for (const p of ['gate', 'veins', 'web']) dials.set(p, has(p) ? 1 : 0); if (has('web')) { learner ??= createLearner({ old: SAID.borrow.web.old.map(q => q.split(' ')), his: SAID.borrow.web.his.map(q => q.split(' ')), seed: batch }); if (learns) { days = 0; byItself = true; } }
  const next = has('cell') ? 3 : has('contact') ? 2 : has('fold') ? 4 : 1; if (next !== is_) { was_ = V('turned') > 0.5 ? is_ : was_; is_ = next; dials.jump('turned', 0); dials.set('turned', 1); }
  for (const k of [...(those.length === 2 ? those : []), taken]) if (k) { tried.delete(k); tried.add(k); }   // beside two together, what each does alone
  byHand = false; dials.set('seam', restOf(aim)); been = true; mark();
}
const add = p => { if (!has(p)) take(beside(parts, p)); };
/* the part that has something to say at this layer although it was put in at another, or null */
const away = k => (k === null || main(k) ? null : Object.keys(BESIDE).find(p => has(p) && BESIDE[p].includes(LAYERS[k].id)) ?? null);
/* where the line rests at a layer, as long as no hand has moved it: where the borrowed part lies it makes room for the machine. On a phone it keeps clear of
   the nerve cell's body, for a finger that wants the cell would take the line; and there a hand's own place for it holds for one layer, or it would cover what was borrowed at the next */
let byHand = false;
const restOf = k => (small() ? (lies(k) ? -0.87 : away(k) ? (partAt(k) ? 0 : -0.87) : k === PARTS.cell.layer ? 0.2 : 0) : lies(k) || away(k) ? 2 * 344 / W - 1 : 0);
/* the stack at a side of the line: the machine is another one once contacts, or a cell, are in it. was_, is_: which it was, and which it is */
const stands = () => { const n = V('turned') > 0.5 ? is_ : was_; return stacks[n] ? n : 1; }, at = s => stacks[s ? stands() : 0];

let W = 1, H = 1;
const resize = () => { stage.resize(); W = world.clientWidth; H = world.clientHeight; floor = 0; };
resize(); addEventListener('resize', resize);
const small = () => W <= 900, midOf = o => (small() ? W / 2 : mix(W * 0.385, W / 2, o)), wideOf = () => Math.min(H / 1.12, W / 1.624);
/* where the line stands: at the whole it keeps off the names and off the column beside the pile */
let columnAt = null, leftAt = null;
const seamAt = () => { const out = small() ? 0 : 1 - V('open'); return clamp(midOf(V('open')) + V('seam') * W / 2, stacks[0] ? mix(26, leftAt ?? W * 0.2, out) : -40, mix(W - 26, (columnAt ?? W) - 24, out)); };

/* where to go. A layer beside this one is reached through its door, a far one over the whole stack */
const trust = on => { keeps.classList.toggle('on', on); act.trust.setAttribute('aria-expanded', on); };
function look(thing) {
  if (thing && !close) keepSeam = dials.target('seam');
  if (!thing && close) dials.set('seam', keepSeam);
  if (thing) { const s = small() ? 0.7 : 1 - 2 * 344 / W; dials.set('seam', thing.side ? Math.min(keepSeam, -s) : Math.max(keepSeam, s)); }   // it gets the room it needs
  if (thing) close = thing;
  dials.set('near', thing ? 1 : 0); trust(false);
  leaving_ = !thing; wanted = null; mark();
}
let leaving_ = false;
function go(k) { if (k !== null && (k < 0 || k >= COUNT)) return; look(null); if (small() && k !== aim) byHand = false; if (!byHand && stacks[0] && dials.target('seam') !== restOf(k)) dials.set('seam', restOf(k)); aim = k; if (k !== null) been = true; mark(); }
function steer() {
  const open = V('open'), deep = V('deep'), there = Number.isInteger(deep);
  if (V('near') > 0.3 && leaving_) return;
  if (aim === null) { if (there) dials.set('open', 0); else dials.set('deep', Math.round(deep)); return; }
  if (open === 0) { dials.jump('deep', aim); dials.set('open', 1); } else if (deep === aim) dials.set('open', 1); else if (open === 1 && Math.abs(aim - deep) < 1.001) dials.set('deep', aim); else if (there) dials.set('open', 0); else dials.set('deep', Math.round(deep));
}

/* a thing of one side, by its name: { side, id, spot } */
const spotOf = c => at(c.side)?.spots(Math.round(V('deep'))).find(s => s.id === c.id);
const MINE = ['joined', 'veins', 'small'], machineOf = () => MACHINES[{ 2: 1, 4: 2 }[stands()] ?? 0].id, ours = (side, k) => !!side && stands() === 3 && BESIDE.cell.includes(LAYERS[k]?.id), filled = () => ({ ...NUMBERS, hottest: numbersOf(taken, now()).warm }), IN_CELL = { sheets: ofBrain('contacts-that-sum', 'sheets'), lines: ofBrain('contacts-that-sum', 'lines'), few: 120, many: (ofBrain('contacts-that-sum', 'lines') ** 2).toLocaleString('en') };   // the borrowed charges, by their name; and which of the lab's machines stands there
const tells = (side, k, id) => (ours(side, k) ? SAID.borrow.cell.parts[LAYERS[k].id]?.[id] ? { name: say(`borrow.cell.parts.${LAYERS[k].id}.${id}.name`), line: say(`borrow.cell.parts.${LAYERS[k].id}.${id}.line`, IN_CELL) } : null : side && !MINE.includes(id) ? part(LAYERS[k].id, id, filled(), machineOf()) : SAID.parts[LAYERS[k].id]?.[id] ? { name: say(`parts.${LAYERS[k].id}.${id}.name`), line: say(`parts.${LAYERS[k].id}.${id}.line`) } : null);

/* what is said under the picture; it changes with a short fade */
let saidKey = '', fading = 0;
/* the words at a layer; with a borrowed part in the machine some of them are others: [where they stand, their key] */
function leadAt(k, id, far) {
  if (held) return held.from ? 'borrow.heldBack' : 'borrow.held';
  const of = (...a) => saysOf(taken, ...a).split('&').map(q => `borrow.${q}`).join('&');
  if (k === MIND && has('web')) return `borrow.${learner?.ready ? webSays(learnt(), Math.round(days), V('rest') > 0.05) : 'web.start'}`;
  if (taken && (k === null || main(k))) return of(k === null ? null : partAt(k), now(), moved, small());
  if (away(k)) return of(id, now());
  if (has('contact') && k === PROBLEM) return result().hot ? 'borrow.mix.now.hot' : `borrow.contact.${problem() === PROBLEM ? 'package' : 'packageLater'}`;
  if (has('contact') && !has('gate') && k === SWITCH && problem() === SWITCH) return 'borrow.contact.switch';
  if (id === 'atom') { const q = wakes(); return `layers.atom.${q.none ? 'pure' : V('pinch') > 0.985 ? 'lead' : q.wetter < 3 ? 'few' : 'less'}`; }
  if (id !== 'package') return `layers.${id}.lead`;
  return far < 0.04 ? 'layers.package.none' : far <= 0.97 ? 'layers.package.less' : has('gate') && V('supply') < V_TOP / 2 ? 'borrow.gate.package' : 'layers.package.now';
}
/* the pinch at the Atom: nothing at the left end, then from one in a billion to as much salt as a brain has. Told as roughly as it is known */
const ATOM = LAYERS.length - 1, many = n => { const two = Number(n.toPrecision(2)); return two >= 1e9 ? `${two / 1e9} billion` : two >= 1e6 ? `${two / 1e6} million` : String(two).replace(/\B(?=(\d{3})+$)/g, ','); };
const among = () => LEAST * (AS_BRAIN / LEAST) ** V('pinch'), wakes = () => { const none = V('pinch') < 0.005; return { none, ...(none ? { wetter: 1, dryer: 1 } : pinching.run({ among: among() }).values) }; };
const pinchFill = () => { const q = wakes(), a = many(among()); return { among: a, brain: many(AS_BRAIN), wet: q.wetter < 10 ? q.wetter.toFixed(1) : many(q.wetter), silicon: many(q.dryer), pinch: q.none ? say('borrow.none') : say('borrow.one', { among: a }), easier: (easeOf(1e14) / SODIUM / 1e6).toFixed(0) }; };
/* a machine has one name, and that is what it is made of, `With gate and fold`: in the bar, beside the line, in the table and the race; and what is said at a layer where a part has something to say that was put in at another */
const afterOf = set => { if (!set) return say('borrow.before'); if (SAID.borrow[set]?.after) return say(`borrow.${set}.after`); const l = partsOf(set).map(p => say(`borrow.mix.short.${p}`)); return say('borrow.mix.after', { parts: `${l.slice(0, -1).join(', ')} ${say('borrow.mix.and')} ${l.at(-1)}` }); };
const awayOf = (what, p, id) => { const at_ = [taken, p === 'fold' ? 'mix' : p].find(q => SAID.borrow[q]?.[what]?.[id]); return say(`borrow.${at_}.${what}.${id}`, numbers()); };
let listed = '';
/* the numbers that go into the words now */
const numbers = (k = null) => { const part = main(k) ? partAt(k) : null, p = part ?? moved; return { ...numbersOf(taken, now(), taken ? thanOf(taken, part, moved) : null), With: p ? say(has(p) ? 'borrow.mix.with' : 'borrow.mix.without', { part: say(`borrow.mix.parts.${p}`) }) : say('borrow.mix.together'), ...webFill(), ...pinchFill(), steps: STEPS, lets: 1 + Math.round(V('lets') * (STEPS - 1)) }; }, telling = (state, k) => state.split('&').map(q => say(q, taken || k === ATOM ? numbers(k) : {})).join(' ').replace(/ °C/g, '\u00a0°C'), STEPS = ofBrain('contacts-in-depth', 'steps');
const sourceOf = id => FACTS.find(f => f.id === id) ?? brainFact(id);
function tell() {
  const k = V('open') > 0.5 ? Math.round(V('deep')) : null, id = k === null ? 'whole' : LAYERS[k].id, thing = close && !leaving_ && k !== null ? close : null, far = V('far'), can = partAt(k), mine = lies(k), own = main(k), r = result(), other = away(k), story = thing && (!thing.side || MINE.includes(thing.id) || ours(1, k));
  const state = leadAt(k, id, far), key = `${id}|${state}|${need.taken ? need.who : ''}|${thing ? `${thing.side}.${thing.id}` : ''}|${taken}|${taken && problem()}`, part_ = q => q.split('|').filter((_, i) => i !== 1 && i !== 2).join();
  if (key !== saidKey) {
    const fresh = () => {
      const w = thing && tells(thing.side, k, thing.id);
      put(title, 'textContent', w ? w.name[0].toUpperCase() + w.name.slice(1) : taken && k === null ? say('borrow.came') : own ? say(`borrow.${can}.name`) : other ? awayOf('titles', other, id) : say(`layers.${id}.name`));
      put(lead, 'textContent', !w ? telling(state, k) : story ? say(ours(thing.side, k) ? `borrow.cell.parts.${id}.${thing.id}.story` : `parts.${id}.${thing.id}.story`, { ...IN_CELL, ...webFill(), ...pinchFill(), wires: numbers().wires }) : w.line);
      if (can) put(act.put, 'textContent', say(`borrow.${can}.put`)); put(act.give, 'textContent', k === null && parts.length > 1 ? SAID.borrow[taken]?.back ?? say('borrow.mix.back') : say('borrow.back')); put(act.down, 'textContent', own ? say('borrow.whole') : k === null ? say(taken ? 'borrow.where' : 'both') : k < COUNT - 1 ? `${word(`${LAYERS[k + 1].id}.rail`)} ↓` : say('whole')); put(act.back, 'textContent', say('back')); put(act.story, 'textContent', say('story')); put(act.trust, 'textContent', word('lab.frame.partly'));
      act.put.hidden = !can || !!mine || (!!thing && !(thing.side === 0 && PARTS[can].grips.includes(thing.id))); act.give.hidden = !taken || !!thing || !(mine || k === null); act.down.hidden = !!thing; act.down.classList.toggle('big', act.put.hidden); act.back.hidden = !thing; act.trust.hidden = !!thing; act.story.hidden = !thing || story; if (thing && !story) act.story.href = atWork(`${id}/stack${machineOf() === 'today' ? '' : `~${machineOf()}`}.${thing.id}`);
      const as = own && (has('contact') && can === 'gate' ? 'both' : can), mixed = k === null && parts.length > 1, room = other && (id === 'package' || id === 'chip'), wet = other && has('veins'), real = say(mixed ? 'borrow.mix.keeps' : wet ? 'borrow.veins.keeps' : room ? `borrow.${other}.roomKeeps` : other ? `borrow.${other}.keeps` : own ? `borrow.${as}.keeps` : `layers.${id}.keeps`), from = wet ? PARTS.veins.from : other ? PARTS[other].from : own ? (as === 'both' ? QUICK : PARTS[can].from) : FROM[id];
      keeps.replaceChildren(el('p', '', k === null ? real : say('real', { what: real.replace(/^./, c => c.toLowerCase()) })), el('p', '', word('lab.frame.guess', { what: mixed ? say('borrow.mix.guess') : wet ? say('borrow.veins.guess') : room ? say(`borrow.${other}.roomGuess`) : other ? say(`borrow.${other}.guess`) : own ? say(`borrow.${as}.guess`) : say(`layers.${id}.guess`) })));
      if (comes() && need.taken) keeps.append(el('p', '', say('needs', { thinks: THINKS })));
      if (from) { const p = el('p', '', `${say('from')} `); from.forEach((f, i) => { const { source, url } = sourceOf(f), a = el('a', '', source); a.href = url; a.target = '_blank'; a.rel = 'noopener'; p.append(i ? ', ' : '', a); }); keeps.append(p); }
      heads.forEach((h, s) => put(h.sub, 'textContent', k === null || (s && (own || (has('fold') && id === 'blocks'))) ? '' : s && has('contact') && k === PROBLEM ? say('borrow.contact.packageAt') : say(`layers.${id}.${SIDE[s]}`)));   // what lies there; not where a part lies that came, nor of a road that a fold took away
      for (const e of [title, lead]) e.classList.remove('away');
      fading = 0;
    };
    const soft = saidKey && part_(saidKey) !== part_(key);
    clearTimeout(fading); fading = 0; if (saidKey.split('|')[0] !== id || soft) trust(false);
    saidKey = key;
    if (soft && !still()) { for (const e of [title, lead]) e.classList.add('away'); fading = setTimeout(fresh, 180); } else fresh();
  } else if (!thing && !fading) put(lead, 'textContent', telling(state, k));   // its numbers go with the hand
  /* the one thing a hand changes here */
  if (other) put(heads[1].sub, 'textContent', awayOf('sides', other, id));
  const on = id === 'package' && !thing && !has('contact') && !other, spends = on ? moving.run({ far, cheap: r.cheap }).values : null, unit = on && Math.min(small() ? 0.85 : 1.75, (small() ? 130 : 330) / spends.machine);
  heads.forEach((h, s) => { h.bar.hidden = !on; if (on) { h.i.style.width = `${Math.max(1, spends[SIDE[s]] * unit).toFixed(1)}px`; put(h.sub, 'textContent', say('spends', { n: round(spends[SIDE[s]]).replace(/\B(?=(\d{3})+$)/g, ',') })); } });
  const salt = k === ATOM && !thing && !other, hands = on ? ['far'] : salt ? ['pinch'] : thing ? [] : own ? (parts.length > 1 && can === 'gate' ? ['answers', 'supply'] : can === 'web' ? ['ease', 'rest', 'days'] : can === 'veins' ? ['stream', 'answers'] : [PARTS[can].hand]) : k === null && (W > 1200 ? tried.size : taken) ? ['answers'] : other && id === 'package' ? (other === 'fold' ? ['high', has('veins') ? 'stream' : 'answers'] : has('fold') ? ['high', 'room'] : ['room']) : other && id === 'switch' ? ['lets'] : [], n = hands.length ? numbers() : null;
  control.hidden = !n; const minds = own && can === 'web'; race.hidden = !salt && (!own || !n || (parts.length > 1 && !r.passes && !minds)); table.hidden = k !== null || !n || small(); alive.hidden = !hands.includes('supply') || (hands.length > 1 && r.passes);
  for (const [h, { root, share, slider }] of Object.entries(HANDS)) {
    root.hidden = !hands.includes(h); if (root.hidden) continue;
    put(slider, 'value', String(h === 'answers' ? asked : h === 'high' ? piled : h === 'days' ? Math.round(days) : h === 'supply' ? Math.round(dials.target('supply') * 100) / 100 : Math.round(dials.target(h) * 100))); put(share, 'textContent', h === 'far' ? say('far.share', { far: Math.round(far * 100) }) : say(`borrow.${h}.at`, n));
  }
  if (!alive.hidden) { put(alive, 'textContent', say('borrow.chips', n)); alive.classList.toggle('few', !r.passes); }
  if (!race.hidden && minds) {
    const { knows, all } = learner; race.classList.remove('less'); put(raceBy, 'textContent', say('borrow.web.right'));
    ['his', 'old'].forEach((q, i) => { put(runs[i].name, 'textContent', SAID.borrow.web.of[i]); put(runs[i].took, 'textContent', say('borrow.web.in', { n: knows[q], all: all[q] })); runs[i].i.style.scale = `${Math.max(0.004, knows[q] / all[q])} 1`; });
  }
  if (!salt) put(raceHeads.firstChild, 'textContent', '');
  race.classList.toggle('minds', !!minds || salt); race.classList.toggle('salt', salt);
  if (salt) {
    /* so large are these numbers that a bar can only show how many zeros they have */
    const q = wakes(); race.classList.remove('less'); put(raceBy, 'textContent', say('layers.atom.times')); put(raceHeads.firstChild, 'textContent', say('layers.atom.by'));
    [q.wetter, q.dryer].forEach((v, i) => { put(runs[i].name, 'textContent', SAID.layers.atom.pinch[i]); put(runs[i].took, 'textContent', v < 10 ? v.toFixed(v < 1.05 ? 0 : 1) : many(v)); runs[i].i.style.scale = `${Math.max(0.004, Math.log10(v) / 9)} 1`; });
  }
  if (!race.hidden && !minds && !salt) {
    /* the machine without this part, and with it */
    const by = measureOf(taken, can, now()), less = by !== 'all', bare = without(taken, can), two = [judge(bare, now()), r], most = Math.max(...two.map(v => v[by]));
    race.classList.toggle('less', less); put(raceBy, 'textContent', say({ energy: 'borrow.joules', warm: 'borrow.warmest', all: 'borrow.together', piles: 'borrow.places' }[by]));
    two.forEach((v, i) => { const q = i ? taken : bare; put(runs[i].name, 'textContent', afterOf(q)); put(runs[i].took, 'textContent', by === 'all' ? aSecond(v.all) : by === 'warm' ? String(Math.round(v.warm)) : by === 'piles' ? about(v.piles) : joules(v.energy)); runs[i].i.style.scale = `${v[by] / most} 1`; });
  }
  const last_ = W > 1200 ? [...tried].slice(-3) : [taken].filter(Boolean);   // no more than the eye can hold beside each other, nor than there is room for under the names of the layers
  if (!table.hidden) {
    /* the machines that were made last, and in each column the best of them: seldom is one the best in all */
    const list = [null, ...last_], got = list.map(p => judge(p, now())), stand = list.some(p => ['cell', 'fold'].every(q => partsOf(p).includes(q))) ? 'piles' : 'room', read = { all: v => aSecond(v.all), energy: v => joules(v.energy), [stand]: v => about(v[stand]), warm: v => String(Math.round(v.warm)) }, good = got.filter(v => v.passes);
    put(table.rows[0].cells[3], 'textContent', say(stand === 'piles' ? 'borrow.places' : 'borrow.sheets'));   // of a cell that is folded the chips are as many as before: what it saves is places; of the others nobody has counted them
    if (list.join() !== listed) { listed = list.join(); for (const { q } of rows.values()) q.remove(); table.append(...list.map(p => rowFor(p).q)); }
    list.forEach((p, i) => {
      const w = rowFor(p), v = got[i]; w.q.classList.toggle('in', p === taken); w.q.classList.toggle('few', !v.passes);
      Object.keys(read).forEach((c, n) => { const best = read[c]((good.length ? good : got).reduce((a, b) => ((c === 'all' ? b[c] > a[c] : b[c] < a[c]) ? b : a))); const none = c === 'piles' && !partsOf(p).includes('cell'); put(w.of[n], 'textContent', none ? '–' : read[c](v)); w.of[n].classList.toggle('best', c !== 'piles' && list.length > 2 && v.passes && read[c](v) === best); w.of[n].classList.toggle('hot', c === 'warm' && v.hot); });
    });
  }
  /* whoever needs a machine: at the whole under its name, at a layer over the picture; once they have it, that is remembered */
  { const here = comes(), building = here && need.taken, served = building ? servedNow() : null;
    if (served?.met && dials.settled() && !hold && visit.helped.at(-1) !== need.who) { visit.helped = again(visit.helped, need.who); save(visit); }
    needs.tell(here && k === null ? served ?? { who: need.who } : null, building && k !== null && !thing ? served : null); document.body.classList.toggle('building', building); }
  const c = document.body.classList; c.toggle('whole', k === null); c.toggle('sliding', !!n); c.toggle('told', !!thing); document.body.style.setProperty('--hands', `${control.offsetHeight}px`);
}

/* names on the picture, each on its own side of the line */
const tags = new Map();
function nameThem(x, foot_) {
  const deep = V('deep'), show = V('open') === 1 && Number.isInteger(deep) && !hold?.seam, seen = new Set(), taken = heads.filter(h => h.root.style.opacity > 0.1).map(h => h.root.getBoundingClientRect()); if (small() && show) taken.push(...[...frame.querySelectorAll('.spine-name b')].filter(b => +getComputedStyle(b.parentElement).opacity > 0.3 && +getComputedStyle(b).opacity > 0.3).map(b => b.getBoundingClientRect()));
  if (show) [0, 1].forEach(side => at(side)?.names(deep).forEach(n => {
    const near = close && V('near') > 0.05, key = `${side}|${deep}|${n.id}|${n.id === 'caller' ? whoIs() : side ? stands() : ''}`, text = n.id === 'caller' ? word(`lab.needs.who.${whoIs()}.is`) : ours(side, deep) ? (n.door ? say(`borrow.cell.next.${LAYERS[deep].id}`) : say(SAID.borrow.cell.labels[n.name] ? `borrow.cell.labels.${n.name}` : `labels.${n.name}`)) : n.door ? (side ? word(`${LAYERS[deep + 1].id}.rail`) : say(`layers.${LAYERS[deep].id}.next`)) : side && !MINE.includes(n.name) && n.name !== 'lowest' ? labelsOf(LAYERS[deep].id, machineOf())[n.name].replace(/\{(\w+)\}/g, (_, k) => NUMBERS[k]) : say(`labels.${n.name}`);
    if (near && !(close.side === side && close.id === n.id)) return;
    if (deep === ATOM && side && n.id === 'other' && V('pinch') < 0.005) return;   // no guest, no name
    if (deep === MIND && side && n.id === 'next' && has('web')) return;   // the small mind's words stand in the row
    const p = stage.project(...n.at); let e = tags.get(key);
    if (!p) return;
    if (!e) { e = el('span', `label ${n.down ? 'down' : 'up'}${n.door ? ' door' : ''}`, text); e.setAttribute('role', 'button'); e.dataset.thing = n.id; e.dataset.side = side; e.addEventListener('click', () => (n.id === 'caller' ? (need.taken ? go(null) : serve(true, whoIs())) : n.door ? go(deep + 1) : look({ side, id: n.id }))); names.append(e); tags.set(key, e); }
    const w = e.offsetWidth / 2 + 8, r = { left: p[0] - w, right: p[0] + w, top: p[1] + (n.down ? 18 : -50), bottom: p[1] + (n.down ? 50 : -18) };
    if (!((side ? r.left > x : r.right < x) && r.left > (small() ? 34 : 150) && r.right < W - 8 && r.top > 74 && r.bottom < foot_ - 6) || taken.some(q => q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top)) return;
    taken.push(r); seen.add(key);
    e.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px)`;
    e.dataset.lit = pointed?.side === side && pointed.id === n.id ? 'on' : '';
  }));
  for (const [key, e] of tags) { const on = seen.has(key); e.style.opacity = on ? 1 : 0; e.style.pointerEvents = on ? 'auto' : 'none'; if (!on && !key.includes(`|${deep}|`)) { e.remove(); tags.delete(key); } }
}

/* what the small mind says stands on its tablets; and a word that is pointed at has its name */
const said_ = Array.from({ length: TABLETS + 1 }, () => { const e = el('span', 'label token'); e.style.opacity = 0; names.append(e); return e; });
let ballAt = -1;
const ballsOpen = () => !!learner && V('web') === 1 && V('open') === 1 && V('deep') === MIND && (!close || close.id === 'small'), ballNear = (px, py) => { let best = 20, i = -1; learner.state.at.forEach((q, k) => { if (!k) return; const c = stage.project(q[0], q[1] + stacks[1].yOf(MIND), q[2]), d = c ? Math.hypot(c[0] - px, c[1] - py) : 99; if (d < best && c[0] > seamAt()) { best = d; i = k; } }); return i; };
function sayThem(x) {
  const on = ballsOpen(), y = on ? stacks[1].yOf(MIND) : 0, { said, at: balls, words } = learner?.state ?? {};
  /* a phone has no room for them on the tablets: there they stand in one line under the plate, in the middle */
  const line = on && small() ? said_.slice(0, TABLETS).map((e, i) => { put(e, 'textContent', said[i]?.word ?? ''); return said[i] ? e.offsetWidth + 5 : 0; }) : null, front = line && stage.project(0, y, 21); let from = line && (W - line.reduce((a, b) => a + b, 0)) / 2;
  said_.forEach((e, i) => {
    if (line && i < TABLETS) { e.style.opacity = said[i] ? 1 : 0; e.classList.toggle('wrong', said[i]?.right === false); e.classList.toggle('own', !!said[i]?.own); e.style.transform = `translate(${from.toFixed(1)}px, ${(front[1] + 34).toFixed(1)}px)`; from += line[i]; return; }
    const ball = i === TABLETS, w = !on ? null : ball ? (ballAt > 0 && close ? { word: words[ballAt] } : null) : said[i], q = !w ? null : ball ? balls[ballAt] : tabletAt(i), c = q && stage.project(q[0], q[1] + y + (ball ? 1 : 0), q[2]);
    if (!c || c[0] < x + 14) { e.style.opacity = 0; return; }
    put(e, 'textContent', w.word); e.style.opacity = 1; e.classList.toggle('over', ball); e.classList.toggle('wrong', w.right === false); e.style.transform = `translate(${c[0].toFixed(1)}px, ${(c[1] - (ball ? 22 : 0)).toFixed(1)}px) translate(-50%, -50%)`;
  });
}

/* the picture: both sides by one camera, cut at the line */
const came = arrived(), settle = settling(came, stage, stacks[1], COUNT - 1);
leaving(() => (V('open') === 0 ? stackAt(stage, stacks[1], COUNT - 1, W, H) : null));
/* where somebody stands beside the Mind (places/plates/caller.js) there is more to see */
const ABOVE = [0.12, 0.2, 0.12, 0, 0.1, 0.2, 0, 0.06];   // on a phone there is more room below than beside: so much further from above is each plate seen
const sightOf = i => { const v0 = viewOf(i), v = small() ? { ...v0, tilt: v0.tilt + ABOVE[i] } : v0; return i === BOX ? { ...v, high: v.high + 7, center: [v.center[0], v.center[1] + 3, v.center[2]] } : i === 0 && comes() ? { ...v, wide: 132, center: [9, v.center[1], 0] } : v; };
const fitted = (f, r) => ({ ...f, span: wideOf() / Math.min((r[2] - r[0]) / f.wide, (r[3] - r[1]) / f.high) }), lift = (f, i) => ({ ...f, center: [f.center[0], f.center[1] + stacks[1].yOf(i), f.center[2]] });
function lookAt(f, r) { stage.setCamera({ span: f.span, center: f.center, tilt: clamp(f.tilt + V('tilt'), 0.12, 1.45), turn: f.turn + V('turn'), shade: 0.8, aside: [(r[0] + r[2]) / 2 / W - 0.5, (r[1] + r[3]) / 2 / H - 0.5] }); }
const only = one => stacks.forEach(st => { if (st) st.group.visible = st === one; });
function forward(s) {
  const near = V('near'), spot = close && close.side === s && near > 0 ? spotOf(close) : null;
  stage.forward(spot?.boxes ?? [], spot?.balls ?? [], close ? near : 0, 1);
}
/* a part in the hand: it is cut out of the picture as it stands there, without what lies behind it, and carried with the pointer */
function pickUp(e) {
  if (e.whole) { pickLayer(e); return; }
  const p = partAt(V('deep')), k = PARTS[p].layer, low = stacks[0].yOf(k), spots = stacks[0].spots(k).filter(s => PARTS[p].grips.includes(s.id));
  let boxes;
  if (p === 'fold') boxes = [[-47, 47, low + 1.8, low + 16, -20, 21]];
  else if (p === 'web') boxes = [[-47, 47, low + 1.4, low + 15, -20, 6]];
  else if (p === 'veins') { const [x0, x1, , y1, z0, z1] = spots[0].boxes[0]; boxes = [[x0 - 2, x1, low + 3, y1 + 1, z0 - 1, z1 + 1]]; }
  else if (p === 'cell') boxes = [[-48, 12, low + 1.4, low + 13, -20, 20], [12, 47, low + 1.4, low + 11, -6, 8]];
  else if (p === 'gate') boxes = spots.flatMap(s => s.boxes).map(([x0, x1, y0, y1, , z1]) => [x0, x1, y0, Math.min(y1, low + 12.8), z1 - 5, z1]);
  else { const far = q => { const c = stage.project(q[0], q[1], q[2]); return c ? Math.hypot(c[0] - e.x, c[1] - e.y) : 1e9; }, n = spots[0].balls.map((q, i) => [Math.min(far(q), far(spots[1].balls[i])), i]).sort((a, b) => a[0] - b[0])[0][1]; boxes = [[spots[0].balls[n], 1.9], [spots[1].balls[n], 1.6]].map(([[x, y, z, r], by]) => { const w = r / by * 1.04; return [x - w, x + w, y - w, y + w, z - w, z + w]; }); }   // the one contact under the pointer, both halves of it, at their true size
  const place = placeOf(boxes, stage.project, W, H);
  const plate = stacks[0].sets[0][k]; plate.alone?.(true);   // what is not part of it stays where it is
  only(stacks[0]); stage.forward([], [], 0); stage.render(); const c = place && stage.cut(boxes, [], place, () => 1); stage.forward([], [], 0); plate.alone?.(false);
  if (!c) return;
  c.classList.add('held'); if (p !== 'gate') c.style.scale = p === 'contact' ? '2.1' : '0.62'; world.append(c); held = { e: c, x: e.x, y: e.y, place, part: p, from: 0 };
}
/* the same at the whole: a layer is taken out of the pile as it lies there, from either side */
function pickLayer({ whole: p, from, x, y }) {
  const st = at(from), low = st.yOf(PARTS[p].layer), boxes = [[-54, 54, low - 2.6, Math.min(low + 15, st.yOf(PARTS[p].layer - 1) - 3), -26, 26]], place = placeOf(boxes, stage.project, W, H);
  only(st); stage.forward([], [], 0); stage.render(); const c = place && stage.cut(boxes, [], place, () => 1); stage.forward([], [], 0);
  if (!c) return;
  c.classList.add('held'); c.style.scale = '0.86'; world.append(c); held = { e: c, x, y, place, part: p, from, whole: true }; document.body.classList.add('lifts');
}
function letGo(over_) {
  const { e, place, part: p, from, whole } = held; held = null; document.body.classList.remove('carries', 'lifts');
  /* over the machine it goes to where it will lie; else back */
  const goal = whole ? null : over_ ? placeOf(at(1).spots(PARTS[p].layer).find(s => (PARTS[p].goal ? s.id === PARTS[p].goal : s.door))?.boxes ?? [], stage.project, W, H) : null;
  e.style.transition = still() ? 'none' : 'translate 0.45s ease-out, scale 0.45s ease-out, opacity 0.45s ease-in'; if (!whole || !over_) e.style.translate = goal ? `${goal.x - place.x}px ${goal.y - place.y}px` : '0 0'; e.style.scale = goal ? '0.6' : whole && over_ ? '0.8' : '1'; e.style.opacity = 0; setTimeout(() => e.remove(), 500);
  if (over_) { if (from) take(parts.filter(q => q !== p)); else add(p); }
}
function draw(dt) {
  const open = V('open'), deep = V('deep'), low = Math.floor(deep), f = deep - low, e = smooth(0, 1, open), x = seamAt(), cut = x / W, base = caption.getBoundingClientRect().top;
  floor = floor ? floor + (base - floor) * (still() ? 1 : 1 - Math.exp(-dt / 0.14)) : base;
  const top = small() ? (need.taken && comes() ? 224 : 118) : need.taken && comes() ? 186 : 96, pile = small() ? [94, taken ? 148 : 132, W - (comes() ? 42 : 8), floor - 8] : [midOf(0) - W * 0.24, 104, midOf(0) + W * 0.24, floor - 10], plate = small() ? [40, top + 20, W - 6, floor - 10] : [205, top, W - 205, floor - 14], r = pile.map((v, k) => mix(v, plate[k], e));
  kit.applyStyle(paper, 0); stage.setStyle(paper); kit.heat.value = 0; kit.bevel.value = 0.22;
  /* at the whole one layer moves at a time, and the column tells of it */
  const cur = open < 0.5 ? over ?? Math.floor(t / 4.2) % COUNT : null, state = { still: still(), pace: LAYERS.map((_, k) => (open > 0.5 ? (k === low || k === low + Math.ceil(f) ? 1 : 0) : k === cur ? 0.7 : 0)), linked: null, of: [NONE], far: V('far'), fit: V('gate'), veins: V('veins'), open: e }, fit = V('turned'), old = stacks[was_] ?? stacks[1], other = stacks[is_] ?? stacks[1], is = result();
  if (learner) { if (byItself && open === 1 && deep === MIND && V('web') === 1 && !hold) { days = Math.min(DAYS, days + dt * 2.2); if (days >= DAYS) byItself = false; } learner.set(V('ease'), V('rest'), days); if (V('web') > 0) learner.tick(dt, still()); }
  Object.assign(state, { web: { fit: V('web'), mind: learner?.state ?? null, still: still(), dt }, room: V('room'), lets: V('lets'), stream: V('stream'), pinch: V('pinch'), set: { pinch: wakes().none ? 0 : V('pinch') } });
  stacks.forEach((st, n) => { if (!st || (n > 0 && st !== other && !(st === old && fit < 1))) return; st.point(open === 0 ? over : null); st.tick(dt, { ...state, busy: n > 1 ? is.busy : BUSY, made: n > 1 ? is.busy : BUSY, clock: has('gate') ? is.pace : 1, quick: is.quick, folded: has('fold'), piled: has('fold') ? piled : FLAT, hottest: is.warm, ...(n === 4 && { set: { ...state.set, high: piled } }), troubles: [n && taken ? is.problem : PROBLEM], need: n && comes() ? { id: whoIs(), met: has('web') && !need.taken ? learner.ready && learnt().his > 0.9 && learnt().old >= 0.85 : need.taken && servedNow().met } : null }); });
  const sides = [stacks[0] && cut > 0 ? 0 : null, cut < 1 ? 1 : null].filter(s => s !== null);
  const last = s => (s ? { beside: sides.length > 1 ? cut : 0, seam: true } : { keep: true });
  let ends = null;
  if (f < 1e-4 || open < 1) {
    const i = Math.round(deep), A = fitted(PILE, r), B = lift(fitted(sightOf(i), r), i), eye = { span: Math.exp(mix(Math.log(A.span), Math.log(B.span), e)), tilt: mix(A.tilt, B.tilt, e), turn: mix(A.turn, B.turn, e), center: A.center.map((c, k) => mix(c, B.center[k], e)) };
    const spot = close && V('near') > 0 ? spotOf(close) : null, n = smooth(0, 1, V('near'));
    if (spot) { eye.span *= mix(1, 0.74, n); eye.center = eye.center.map((c, k) => mix(c, mix(spot.at[k], B.center[k], k === 1 ? 0.6 : 0.35), n)); }
    lookAt(eye, r);
    if (open === 0) settle(dt, still(), W, H);
    if (cutting) { const e_ = cutting; cutting = null; at(e_.from ?? 0).show({ open: e, at: i, apart: 1, of: NONE, frame: 0 }); pickUp(e_); }
    const view = { open: e, at: i, apart: 1, of: NONE, frame: 1 - V('near') };
    for (const s of sides) {
      /* the one machine turns into the other where it lies */
      const turns = s && other !== old && fit < 1;
      if (turns) { only(old); old.show(view); stage.forward([], [], 0); stage.render({ hold: true }); }
      const st = s ? other : stacks[0]; only(st); st.show(s ? view : { ...view, frame: view.frame * smooth(0.26, 0.38, cut) * (i === BOX ? 0.4 : 1) }); forward(s);   // a door on the brain's side that is nearly covered leaves no corner of its frame; and the one round the whole brain is only a hint
      stage.render({ ...last(s), under: turns ? 1 - smooth(0, 1, fit) : 0 });
    }
    ends = LAYERS.map((_, k) => stacks[1].cornersOf(k).map(c => stage.project(...c) ?? [0, 0]));
  } else {
    /* between two plates: each side goes through its own door (kit/app.js, "between two plates") */
    const A = fitted(sightOf(low), r), B = fitted(sightOf(low + 1), r), go_ = smooth(0, 1, f) * 0.35 + f * 0.65, show = smooth(0.42, 0.8, f);
    stage.forward([], [], 0);
    for (const s of sides) {
      const st = at(s); only(st); st.show({ only: low, open: 1, at: low, of: NONE });
      const { at: door, scale } = st.doorOf(low), span = Math.exp(mix(Math.log(A.span), Math.log(B.span * scale), go_)), g = (A.span - span) / (A.span - B.span * scale), end = door.map((v, k) => v + scale * B.center[k]), eye = { span, center: A.center.map((c, k) => mix(c, end[k], g)), tilt: mix(A.tilt, B.tilt, go_), turn: mix(A.turn, B.turn, go_) };
      if (show < 1) { lookAt(lift(eye, low), r); stage.render(show > 0 ? { hold: true } : last(s)); }
      if (show > 0) { st.show({ only: low + 1, open: 1, at: low + 1, of: NONE }); lookAt(lift({ ...eye, span: span / scale, center: eye.center.map((c, k) => (c - door[k]) / scale) }, low + 1), r); stage.render({ ...last(s), under: 1 - show }); }
    }
  }
  /* the line and what it parts */
  const said = V('open') === 1 && f > 0 ? smooth(0.12, 0, Math.min(f, 1 - f)) : clamp(Math.abs(2 * open - 1) * 1.7 - 0.7, 0, 1);
  seam.style.transform = `translateX(${x.toFixed(1)}px)`; seam.classList.toggle('low', !small() && x < 330); seam.classList.toggle('aside', small() && x < 58); seam.style.visibility = stacks[0] ? '' : 'hidden'; seam.setAttribute('aria-valuenow', Math.round(cut * 100));
  frame.style.setProperty('--foot', `${Math.max(0, H - floor + 14).toFixed(0)}px`); frame.style.setProperty('--said', said.toFixed(3)); frame.style.setProperty('--mid', `${midOf(0).toFixed(0)}px`);
  const edge = small() ? [138, 152] : [170, 290];   // a name has room beside the line
  heads[0].root.style.right = `${(W - x + 30).toFixed(1)}px`; heads[1].root.style.left = `${(x + 30).toFixed(1)}px`;
  heads[0].root.style.opacity = (smooth(edge[0], edge[1], x) * said * (stacks[0] ? 1 : 0)).toFixed(2); heads[1].root.style.opacity = (smooth(edge[0], edge[1], W - x) * said).toFixed(2);
  put(link, 'textContent', f > 0 && open === 1 ? cut < 0.35 ? word(`${LAYERS[low + 1].id}.rail`) : say(`layers.${LAYERS[low].id}.down`) : ''); link.style.opacity = (smooth(0.1, 0.32, f) * smooth(0.95, 0.78, f)).toFixed(2);
  const column = ends && !small() ? Math.max(...LAYERS.map((_, k) => stage.project(...stacks[1].edgeOf(k))?.[0] ?? 0)) + (comes() ? 92 : 54) : null, whole = open < 0.5;
  if (whole) { columnAt = column; if (ends && !small()) leftAt = Math.max(...ends.map(q => q[0][0])) + 6; }
  if (whole && column) document.body.style.setProperty('--beside', `${Math.round(2 * (column - midOf(0)) - 24)}px`);
  const memory = has('contact'), own_ = i => ['cell', 'fold', 'veins'].find(p => has(p) && SAID.borrow[p].takes[LAYERS[i].id]), rowOf = (q, i) => (own_(i) ? { much: say(`borrow.${own_(i)}.takes.${LAYERS[i].id}.much`), of: say(`borrow.${own_(i)}.takes.${LAYERS[i].id}.of`), new: true } : has('fold') && LAYERS[i].id === 'blocks' ? { ...takesOf('blocks', MACHINES[2].id, NUMBERS), new: true } : has('gate') && i === SWITCH ? { much: say(`borrow.${memory ? 'both' : 'gate'}.much`), of: (n => say(`borrow.${memory ? 'both.of' : n.volts === n.top ? 'gate.still' : 'gate.of'}`, n))(numbersOf(taken, now())), new: true } : memory && has('gate') && i === PARTS.contact.layer && problem() === i ? { much: say('borrow.both.rows.much'), of: say('borrow.both.rows.of'), new: true } : memory && MACHINES[1].changes.includes(LAYERS[i].id) ? { ...takesOf(LAYERS[i].id, MACHINES[1].id, NUMBERS), new: true } : q);
  spine.update({ gathered: smooth(0, 1, open), ends, column: column !== null && W - column > 250 ? column : null, at: deep, problem: problem(), there: !whole && Math.round(deep) === problem(), show: 1, width: '', wires: '', named: open < 0.5 ? over : null, active: cur, takes: taken ? TAKES.map(rowOf) : TAKES });
  const name = taken ? afterOf(taken) : null; ways.at(aim === null ? null : LAYERS[aim].id, null, null, name); put(heads[0].name, 'textContent', say('layers.whole.brain')); put(heads[1].name, 'textContent', name ?? say('layers.whole.machine'));
  nameThem(x, floor); sayThem(x);
}

/* the hand */
const sideOf = px => (stacks[0] && px < seamAt() ? 0 : 1);
function under(e) {
  const st = at(sideOf(e.clientX)), open = V('open'), deep = V('deep');
  if (!Number.isInteger(deep) || (open > 0 && open < 1)) return null;
  const { o, d } = touch.ray(e.clientX, e.clientY, W, H), hit = st.pick(o, d, open, deep);
  return hit && { side: sideOf(e.clientX), ...hit };
}
/* whether a thing of the brain can be taken along; at the whole, a layer of the brain, or one that lies in the machine and can go back */
const grippedAt = hit => (hit?.plate !== undefined && stacks[0] ? (hit.side ? lies(hit.plate) && main(hit.plate) ? partAt(hit.plate) : null : !lies(hit.plate) ? partAt(hit.plate) : null) : null);
const gripped = spot => { const p = !close && V('open') === 1 && partAt(V('deep')); return !!p && !lies(PARTS[p].layer) && PARTS[p].grips.includes(spot?.id); };
function point(e) {
  const hit = e && under(e), spot = hit?.spot, told = spot && !spot.door ? tells(hit.side, V('deep'), spot.id) : null, door = spot?.door;
  over = V('open') === 0 ? hit?.plate ?? null : null; pointed = spot ? { side: hit.side, id: spot.id } : null;
  world.classList.toggle('can', !!(hit && (hit.plate !== undefined || spot)));
  tip.classList.toggle('on', !!(told || door) && !(close && !leaving_));
  if (told) { put(tipName, 'textContent', told.name[0].toUpperCase() + told.name.slice(1)); put(tipLine, 'textContent', told.line); } else if (door) { put(tipName, 'textContent', word(`${LAYERS[V('deep') + 1].id}.rail`)); put(tipLine, 'textContent', hit.side ? say(`layers.${LAYERS[V('deep') + 1].id}.machine`) : say(`layers.${LAYERS[V('deep')].id}.down`)); }
  const whole = grippedAt(hit), grip = whole || (hit?.side === 0 && gripped(spot)); put(tipDo, 'textContent', grip ? say(whole && hit.side ? 'borrow.pullBack' : 'borrow.pull') : '');
  ballAt = hit?.side && ballsOpen() ? ballNear(e.clientX, e.clientY) : -1; if (ballAt > 0) { put(tipName, 'textContent', learner.state.words[ballAt]); put(tipLine, 'textContent', say('borrow.web.asks')); tip.classList.add('on'); world.classList.add('can'); }
  if (whole) { put(tipName, 'textContent', say(`borrow.mix.parts.${whole}`).replace(/^./, c => c.toUpperCase())); put(tipLine, 'textContent', say('borrow.own', { layer: word(`${LAYERS[hit.plate].id}.rail`) })); tip.classList.add('on'); } world.classList.toggle('pulls', !!grip);
  if (e) tip.style.translate = `${Math.min(W - 290, e.clientX + 18)}px ${Math.max(10, e.clientY - 64)}px`;
}
world.addEventListener('pointerdown', e => { trust(false); const hit = under(e); hold = { x: e.clientX, y: e.clientY, went: 0, grips: !!grippedAt(hit) || (hit?.side === 0 && gripped(hit.spot)), whole: grippedAt(hit), from: hit?.side }; world.setPointerCapture(e.pointerId); });
/* the name of what can be taken along is a handle too: its stem ends on the very thing, right where a finger goes. Only pressed, it tells its story as every name does */
names.addEventListener('pointerdown', e => { const id = e.target.closest('.label')?.dataset.side === '0' && e.target.closest('.label').dataset.thing; if (!id || !gripped({ id })) return; trust(false); hold = { x: e.clientX, y: e.clientY, went: 0, grips: true, whole: null, from: 0, name: id }; world.setPointerCapture(e.pointerId); });
world.addEventListener('pointermove', e => {
  if (!hold) { if (e.pointerType === 'mouse') point(e); return; }
  const dx = e.clientX - hold.x, dy = e.clientY - hold.y; hold.went += Math.abs(dx) + Math.abs(dy); hold.x = e.clientX; hold.y = e.clientY;
  if (hold.grips) { if (held) { held.e.style.translate = `${e.clientX - held.x}px ${e.clientY - held.y - (e.pointerType === 'touch' ? 44 : 0)}px`; held.e.style.opacity = 1; document.body.classList.toggle('carries', sideOf(e.clientX) === 1 && !held.from); } else if (hold.went > 5 && !cutting) { cutting = { x: e.clientX, y: e.clientY, whole: hold.whole, from: hold.from }; tip.classList.remove('on'); } return; }
  if (hold.went > 5) { dials.nudge('turn', -dx * 0.0045); dials.nudge('tilt', dy * 0.003); tip.classList.remove('on'); }
});
world.addEventListener('pointerup', e => { const tap = hold && hold.went < 6, name = hold?.name; hold = null; if (held) { letGo(sideOf(e.clientX) !== held.from); return; } if (cutting) { const { whole, from = 0 } = cutting, p = whole || partAt(V('deep')); cutting = null; if (sideOf(e.clientX) !== from) { if (from) take(parts.filter(q => q !== p)); else add(p); } return; } if (!tap) return; if (name) { look({ side: 0, id: name }); return; } const hit = under(e); { const i = hit?.side && ballsOpen() ? ballNear(e.clientX, e.clientY) : -1; if (i > 0) { learner.from(i); return; } } if (hit?.plate !== undefined) go(hit.plate); else if (hit?.spot?.door) go(V('deep') + 1); else if (hit?.spot && tells(hit.side, V('deep'), hit.spot.id)) look({ side: hit.side, id: hit.spot.id }); else if (close && !leaving_) look(null); tip.classList.remove('on'); });
for (const ev of ['pointercancel', 'pointerleave']) world.addEventListener(ev, () => { hold = null; if (held) letGo(false); point(null); });
const drag = px => { dials.jump('seam', clamp((clamp(px, 26, W - 26) - midOf(V('open'))) / (W / 2), -1, 1)); keepSeam = V('seam'); byHand = true; };
seam.addEventListener('pointerdown', e => { seam.setPointerCapture(e.pointerId); hold = { seam: true }; e.preventDefault(); seam.classList.add('by-hand'); seam.focus({ preventScroll: true }); });
seam.addEventListener('blur', () => seam.classList.remove('by-hand')); seam.addEventListener('keydown', () => seam.classList.remove('by-hand'));   // its frame is for the keys
seam.addEventListener('pointermove', e => { if (hold?.seam) drag(e.clientX); });
for (const ev of ['pointerup', 'pointercancel']) seam.addEventListener(ev, () => { hold = null; });
seam.addEventListener('dblclick', () => { byHand = false; dials.set('seam', restOf(aim)); });
let sum = 0, rolled = 0;
addEventListener('wheel', e => {
  e.preventDefault(); const now = performance.now(); if (now - rolled > 260) sum = 0; rolled = now;
  if (!dials.settled() || (aim ?? -1) !== (V('open') ? V('deep') : -1)) { sum = 0; return; }
  sum += e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY; if (Math.abs(sum) > 90) { step(Math.sign(sum), e); sum = 0; }
}, { passive: false });
function step(by, e) { if (aim === null) { if (by > 0) go(e ? under(e)?.plate ?? 0 : 0); } else if (aim + by < 0) go(null); else go(aim + by); }
addEventListener('keydown', e => {
  if (e.target.matches('input') && !['Escape'].includes(e.key)) return;
  const along = { ArrowLeft: -0.08, ArrowRight: 0.08 }[e.key], by = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (along && stacks[0]) drag(seamAt() + along * W / 2); else if (by) step(by); else if (e.key === 'Escape') { if (close && !leaving_) look(null); else go(null); } else return;
  e.preventDefault();
});

/* its address */
function be(hash) {
  const [where, own_] = hash.replace('#', '').split('~'), own = own_ === 'borrowed' ? 'gate' : setOf(partsOf(own_) ?? []), [place, id] = where.split('.'), k = LAYERS.findIndex(l => l.id === place);
  aim = k < 0 ? null : k; dials.jump('open', k < 0 ? 0 : 1); if (k >= 0) dials.jump('deep', k);
  if (close && stacks[0]) dials.set('seam', keepSeam);
  close = null; leaving_ = false; dials.jump('near', 0);
  if (stacks[0] && !byHand) dials.set('seam', restOf(aim));
  if (own !== taken) { take(partsOf(own)); for (const p of ['gate', 'veins', 'web']) dials.jump(p, has(p) ? 1 : 0); dials.jump('turned', 1); if (has('gate')) dials.jump('supply', SHOWN); }
  wanted = k < 0 ? null : id ?? null; here = null; write('replaceState');
}
/* Every step a visitor takes is in the browser's history the moment it is taken, however long the picture is still on its way there: another layer, close to a thing and
   away from it, a part that comes or goes. The address says where one is going, not how far one has come, and all that is done at once is one step. As in the lab
   (kit/near.js); but here an address holds all there is to be there again, so nothing else is kept, and Back works after the page was loaded anew */
let here = null, marked = false;
const address = () => { const where = aim === null ? '' : `${LAYERS[aim].id}${wanted ? `.${wanted}` : close && !leaving_ ? `.${close.id}` : ''}`; return where || taken ? `#${where}${taken ? `~${taken}` : ''}` : ''; };
function write(how) { const to = address(); if (to === here) return; here = to; history[how]({ brain: true }, '', to || location.pathname + location.search); }
function mark() { if (marked) return; marked = true; queueMicrotask(() => { marked = false; write('pushState'); }); }
/* Back, and forward: from wherever the picture is just now it goes to where that step was */
addEventListener('popstate', e => {
  if (!e.state?.brain) return;
  here = location.hash;
  const [where, own] = here.replace('#', '').split('~'), [place, id = null] = where.split('.'), k = LAYERS.findIndex(l => l.id === place), to = k < 0 ? null : k;
  if ((own ?? null) !== taken) take(partsOf(own), true);
  if (to !== aim) go(to); else if (close && !leaving_ && close.id !== id) look(null);
  if (close?.id !== id || leaving_) wanted = id;
});
/* close to the thing that an address names, as soon as one stands before it and it is there */
function arrive() {
  if (!wanted || !stacks[0] || aim === null || V('open') !== 1 || V('deep') !== aim || V('turned') !== 1 || (close && close.id !== wanted)) return;
  const side = wanted === 'small' && aim === MIND && has('web') ? 1 : [0, 1].find(s => at(s).spots(aim).some(q => q.id === wanted && !q.door));
  if (side !== undefined) look({ side, id: wanted }); else if (stacks[is_]) { wanted = null; write('replaceState'); }
}
/* an address that was typed, or a link in the page; those that tell where to look are written as the lab writes them, `#package-stack` (kit/need.js), and mean that layer of this machine */
be(location.hash); addEventListener('hashchange', () => { if (location.hash === here) return; const k = LAYERS.findIndex(l => location.hash.startsWith(`#${l.id}-stack`)); if (k < 0) be(location.hash); else { go(k); here = null; write('replaceState'); } });

let opened = false;
function tick(now) {
  if (opened) requestAnimationFrame(tick);
  const dt = Math.max(0, Math.min(0.05, (now - before) / 1000));   // a frame's own time may lie before the page's first look at the clock
  before = now; if (!still()) t += dt; SHARED.uTime.value = t;
  arrive(); steer(); if (!hold && (dials.target('open') !== V('open') || !Number.isInteger(V('deep')))) { dials.set('turn', 0); dials.set('tilt', 0); }
  dials.tick(dt, { still: still() });
  if (leaving_ && V('near') === 0) { close = null; leaving_ = false; }
  tell(); draw(dt); touch.hide();
  frames++;
}
tick(performance.now()); opened = true; requestAnimationFrame(tick);

(async () => {
  const load = async f => { const r = await fetch(new URL(`../places/brain/data/${f}.json`, import.meta.url)); if (!r.ok) throw new Error(f); return r.json(); };
  const [whole, cut, gate] = await Promise.all(['whole', 'cut', 'gate'].map(load)), data = { whole, cut, gate };
  stacks[0] = createStack(stage, kit, [...upper(data), ...lower(data)]);
  dials.set('seam', restOf(aim));
  document.body.dataset.ready = '';
  await new Promise(r => setTimeout(r, 1500)); const more = createStack(stage, kit, TODAY.map((p, i) => i === MIND ? learned(p) : i === SWITCH ? joined(adds.switch, KEEPS) : i === PROBLEM ? veined(higher(adds.package), 'stacks') : i === BOX ? veined(p, 'box') : adds[LAYERS[i].id] ?? p)); more.group.visible = false; stacks[2] = more;   // while nobody waits for it
  await new Promise(r => setTimeout(r, 700)); const cell = createStack(stage, kit, TODAY.map((p, i) => i === MIND ? learned(p) : i === PROBLEM ? veined(sums.package, 'rim') : i === BOX ? veined(p, 'box') : sums[LAYERS[i].id] ?? p)); cell.group.visible = false; stacks[3] = cell;
  await new Promise(r => setTimeout(r, 700)); const fold = createStack(stage, kit, TODAY.map((p, i) => (i === MIND ? learned(p) : i === PROBLEM ? veined(beneath.package, 'piles') : i === BOX ? veined(p, 'box') : beneath[LAYERS[i].id] ?? p))); fold.group.visible = false; stacks[4] = fold;
})().catch(e => { lead.textContent = say('failed'); console.error(e); });

window.__brain = { get learner() { return learner; }, set days(v) { days = v; byItself = false; }, need, serve, pile(n) { piled = n; }, take, ask(n) { asked = n; }, get ready() { return !!stacks[0]; }, get frames() { return frames; }, be, look, go, dials, stacks, stage, get tags() { return [...tags.values()].filter(e => e.style.opacity === '1').map(e => e.textContent); } };
