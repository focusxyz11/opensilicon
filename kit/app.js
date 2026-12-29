/* The lab's one page: the stage, the stack and the places standing on it, the frame of words, the dials and the engines,
   joined. Every number the frame shows comes from an engine; the picture reads the dials' values, never their targets,
   so it changes continuously.

   There are three choices, the same everywhere. Where: which of the eight layers; the wheel, the arrow keys and the
   spine go from one to the next. How it is drawn: on the stack, or at one of the four levels; the dial at the foot.
   Which machine: today's, or another carried through the same layers; their names at the foot's right, where they race.
   And one thing to pull: how much the machines are given to do.

   Nothing on the stack hurries. One layer moves at a time; going down opens one door after another; to a layer further off
   the way is over the whole; and when the machine is changed, its layers change one by one, each for a reason. Two ways of looking stand in the same world, on the stack and inside a layer, and
   going from one to the other both are drawn for a moment, one over the other (stage.render). */

import { createStage } from './stage.js';
import { createDials, DIALS } from './dials.js';
import { createFrame } from './frame.js';
import { createSpine } from './spine.js';
import { createWords } from './words.js';
import { plateAt } from './sheet.js';
import { createFind } from './find.js';
import { createOpen } from './open.js';
import { HOME as HOME_OF, LIT, livesIn } from '../lab/seventeen.js';
import { lastAt, openAt, stuckAt } from '../lab/stuck.js';
import { ASKS, READ, createWays, hashOf } from './ways.js';
import { leaving, arrived, placeOf, asItStood, stackAt, settling } from './flight.js';
import { createQuestion } from './question.js';
import { createTouch, first as nearest, along } from './touch.js';
import { createCloser, touches } from './closer.js';
import { pieceOf, leanTo, blend, createTrail } from './near.js';
import { createCarry } from './carry.js';
import { createFocus, createVoice } from './keys.js';
import { byKey, byName as spotNamed } from './things.js';
import { betAt } from '../lab/bets.js';
import { whyAt } from '../lab/why.js';
import { needOf, serves, whoComes } from '../lab/needs.js';
import { CASES, caseOf, complaint, drawnAt, handAt, isKnown, pairAt, repairAt, seenAt } from '../lab/cases.js';
import { ADDRESSES, PLACES, LAYERS, DIVE, INSIDE, FINDINGS, MACHINES, QUESTIONS, HOME, STACK, alike, askAt, asksOf, isLong, find, has, of, onStack, placeAt, placesOf, standing } from '../lab/atlas.js';
import { PULL, asItIs, changeOf, changedIn, changes, settable, sliderAt, withWhat } from '../lab/sliders.js';
import { createGrip } from './grip.js';
import { alsoAt, linksOf, splitThing, thingsAt, whereIs } from '../lab/things.js';
import { again, batchOf, beginsAt, elsewhere, experiment, freshAt, keepChanges, changesKept, keepUse, keepNeed, needKept, keepCase, caseKept, lendAgain, load, save, takeUp, written } from './visit.js';
import { valuesAt, jobAt, waitAt } from '../lab/numbers.js';
import { inWorld, layerOf as troubleAt, offered, ruleOf, wantedAt } from '../lab/limits.js';
import { goneAt } from '../places/fold/index.js';
import { dareAt, pricePaid, wonAs } from '../lab/dare.js';
import { downOf, labelsOf, part, speak, speaking, storyOf, takesOf, word, wordsAt } from '../words/index.js';
import { LEVEL_IDS, weightsAt } from './levels.js';
import { stackStyle, styleAt, quieted } from './styles.js';
import { createBoxes } from './boxes.js';
import { createStack, between, COUNT, PILE, viewOf } from '../places/stack/index.js';
import { createLanding } from '../places/lands/index.js';
import { createSwitch, view } from '../places/switch/index.js';
import { createChip, focusAt, poseAt } from '../places/chip/index.js';
import { spanAt, VIEW, PACE, TRAY, STOPS as WAY, trayAt } from '../places/chip/size.js';
import { createMarks } from './marks.js';
import { SIZE } from '../places/switch/size.js';
import { createGate, view as gateView } from '../places/gate/index.js';
import { createAdder, view as adderView } from '../places/blocks/adder.js';
import { hillAt, pushAt } from '../places/switch/electrons.js';
import { createAtom, view as atomView, BARE } from '../places/atom/index.js';
import { OWN } from '../places/own.js';
import { runEngine } from '../engines/contract.js';
import flip from '../engines/flip.js';
import copies, { asOld } from '../engines/copies.js';
import { ROAD } from '../engines/today.js';
import sky130 from '../engines/sky130.js';

/* the language first: every word after this line is in it */
await speak(new URLSearchParams(location.search).get('lang') ?? 'en');
document.documentElement.lang = speaking();

const world = document.getElementById('world');
world.setAttribute('aria-label', word('lab.frame.world'));
{ const v = document.createElement('i'); v.className = 'veil'; world.append(v); }   // under the story of a thing the sky is even (kit/style.css)
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

let stage;
try { stage = createStage(world); } catch (error) {
  /* no WebGL: say so in the frame's own type, and stop */
  document.getElementById('frame').innerHTML = `<header class="caption"><h1>Open Silicon</h1><p>${word('lab.frame.noWebgl')}</p></header>`;
  throw error;
}
const dials = createDials(), kit = createBoxes(stage);
/* all that lies inside the computer stands in one room, so that it can be left whole */
const room = new stage.THREE.Group(), inside = { ...stage, scene: room };
stage.scene.add(room);
const stack = createStack(stage, kit), paper = stackStyle();
const landing = createLanding(stage, kit, stack);
const place = createSwitch(inside, kit), chip = createChip(inside, kit), adder = createAdder(inside, kit), gate = createGate(inside, kit, createMarks(inside)), atom = createAtom(inside, kit);
const others = [...room.children], own = OWN.map(create => create(inside, kit));   // the places that stand by themselves (places/own.js), and all that steps aside for one of them
let aside_ = [];
const ZG = PACE.gate;   // where the gate stands on the zoom dial; the switch is at 1
const WAYS = DIVE.map(p => p.zoom), TOP = WAYS[0], END = WAYS.at(-1), DEEPER = INSIDE.filter(p => LEVEL_IDS.some(l => l !== 'real' && l in p.levels)).map(p => p.zoom);   // the places to stop on the way down, and those that are drawn in more ways than one

/* what the visitor sets, in the picture or in the words: how many answers the machine writes at once; the supply, how
   many switches a chip holds, how long it is used. The engines answer from it: how much of the machine waits and where
   that comes from, the heat of a flip, and which chips still work */
takeUp();
const used = experiment();   // what was asked for and built in the fab, or came by a link, goes on here
const set = { ...asItIs(), ...settable(changesKept()), ...('answers' in used && { answers: used.answers }), ...('high' in used && { high: used.high }) };
/* what a hand changes stays changed, layer beside layer, and makes one machine of it (lab/sliders.js); another machine keeps what was made of it too. moved: what
   of a machine, by its ids; changed: the layers those lie at. setIn: how all is set in a machine: what was changed in today's is not in another */
const moved = (m = 0) => changedIn(MACHINES[m].id, set), changeIn = m => changeOf(MACHINES[m].id, set), changed = (m = 0) => [...new Set(moved(m).map(k => changes(MACHINES[m].id)[k]))];
const setIn = m => (m && moved().length ? { ...set, ...Object.fromEntries(moved().map(k => [k, PULL[k].start])) } : set);
let move = null;   // what the hand did last, where it stands: { made, k, before: { answers, change }, at, on: when } (lab/why.js)
const waitsAt = answers => MACHINES.map((_, m) => waitAt(answers, m, changeIn(m)));
const BENEATH = MACHINES.findIndex(m => m.id === 'beneath');   // the one a visitor makes in the fab, and that a link can bring (kit/visit.js)
let lawless = null;   // the rule of the world that is thought away (lab/limits.js)
let waits = waitsAt(set.answers), untouched = waits[0], inReal = waits;   // how each machine does at that, and today's with nothing changed in it
/* what this browser remembers, and what this visit draws: another batch of chips, unless a link names one (?batch=7) */
const asked = Number(new URLSearchParams(location.search).get('batch')), visit = load(asked > 0), batch = visit.batch = batchOf(asked, visit.batch);
save(visit);
/* who needs a machine on this visit (lab/needs.js), and whether it is being built for them. On a first visit nobody comes before a layer has been seen; whoever has been helped does not come again */
const kept_ = needKept(), need = kept_ && needOf(kept_.who) && (kept_.sent || visit.helped.at(-1) !== kept_.who) ? kept_ : { who: whoComes(visit.helped, batch), taken: false };
const comes_ = () => !lawless && (need.taken || ill?.taken || visit.met.some(a => !a.startsWith('whole/')));
const asksIn = m => comes_() && (need.taken || !m);   // they ask at today's machine; in another one no word is said of them until it is being built for them
/* something is wrong with somebody's machine (lab/cases.js): whoever has helped once may be asked to look. It is today's as it is, whatever a hand has changed. looking: where a light passes over the plate, and how far */
let ill = caseOf(caseKept()?.id) ? caseKept() : null, looking = null;
if (ill?.taken && complaint(ill.id, ill.tried).met) { ill = null; keepCase(null); }   // it was put right on an earlier visit, and that is over
if (ill?.taken) need.taken = false;   // one at a time, also when a link brings them
const ills = () => (sick() ? drawnAt(ill.id, ill.tried) : {});   // what the page and the plates show of it before anything is measured
const sick = () => !!ill?.taken && !lawless && !aim.made, seeks = () => sick() && !complaint(ill.id, ill.tried).met, wonders = () => sick() && !seeks() && !isKnown(ill.id, ill.seen), caller = () => (ill && !ill.left && (sick() || !ill.taken) ? caseOf(ill.id).who : need.who), nextCase = () => CASES.find(c => !visit.solved.includes(c.id));
const bring = (id, taken = false) => { ill = { id, taken, seen: [], tried: [], pairs: [] }; looking = null; if (taken) { need.taken = false; keepNeed(need); move = null; } keepCase(ill); };
function lookHere() { if (!looking) looking = { place: here().place, u: 0 }; }
/* once another adder has its work, the old one can still be looked into: at the Gate it stands as it was, and there one sees why it failed */
const oldThere = p => p === 'gate' && !!caseOf(ill.id).pairs && ill.by === 'blocks', partsAt = p => (oldThere(p) ? [] : ill.tried);
/* two numbers were given to it here: what was tried is known at every layer, and a layer has been looked at once something odd came out there */
function tryHere(i) { const p = here().place; ill.pairs = [...ill.pairs.filter(x => x !== i), i]; if (!ill.seen.includes(p) && pairAt(ill.id, p, i, partsAt(p))?.odd) { ill.seen.push(p); ill.lit = performance.now(); } keepCase(ill); }
function pairsHere(p) { const id = ill.id, now = ill.pairs.at(-1) ?? null, r = pairAt(id, p, now ?? undefined, partsAt(p)); return r && { marks: [...new Set([...caseOf(id).passed, ...ill.pairs])].map(i => [i, pairAt(id, p, i, partsAt(p)).odd]), now, ...(now === null ? { odd: false, big: '', wires: null, says: word(`lab.cases.${id}.${p}.do`) } : r) }; }
function mendHere() { const part = repairAt(ill.id, here().place); if (part && !ill.tried.includes(part)) { ill.tried.push(part); if (complaint(ill.id, ill.tried).met) ill.by = here().place; keepCase(ill); if (ill.by) { visit.solved = again(visit.solved, ill.id); save(visit); } } }
/* what the caption and the names say of it */
/* it is right again, but what caused it has not been seen: the layers can still be looked at (wonders); once it has been, what is behind that comes up, with a way on */
const readingAt = p => { const part = repairAt(ill.id, p), c = complaint(ill.id, ill.tried), old = oldThere(p), seen = ill.seen.includes(p) ? seenAt(ill.id, p, partsAt(p)) : null, tried = part && ill.tried.includes(part) && (!c.met || p === ill.by || old), { pairs, made, go: to, shows } = caseOf(ill.id), known = isKnown(ill.id, ill.seen), shown = c.met && seen && shows.includes(p) && p !== ill.by && !old, way = c.met && known && (made ? { href: `${new URL('../fab/', import.meta.url).href}#${made}` } : to && { to }); return { id: ill.id, pairs: pairsHere(p), place: p, busy: looking?.place === p, seen, repair: c.met ? null : part, did: seen && (tried || shown) ? { met: c.met, n: Math.round(c.off), id: ill.id, old, shown, why: c.met && (known ? 'then' : 'why'), none: !!pairs, way: way || null } : null }; };
const serves_ = x => serves(x.id, waitAt(x.n, aim.made, changeIn(aim.made))).met;   // whether the machine as it is serves them already
function serve(taken, who = need.who) { Object.assign(need, { who, taken, sent: need.sent && who === need.who }); keepNeed(need); if (taken) { pull('answers', needOf(who).n); move = null; } }
const threshold = runEngine(sky130).values.threshold, pushOf = supply => pushAt(asOld(supply), threshold);
const fatesAt = (supply, of = setIn(aim.made)) => runEngine(copies, { supply, copies: set.copies, years: set.years, batch, guests: of.guests });
let answer, lowest = [], lowKey = '';
function ask() {
  const now = setIn(aim.made), heat = runEngine(flip, { supply: now.supply }).values.heat, c = fatesAt(now.supply), own = now === set ? c : fatesAt(set.supply, set);
  answer = { ...now, heat, fates: c.fates, alive: c.fates.filter(f => f === 0).length, passes: c.passes };
  waits = waitsAt(set.answers); untouched = waitAt(set.answers);
  /* a machine whose chips die is held up by that, however fast the ones that are left */
  if (moved().length && !own.passes) waits[0] = { ...waits[0], limit: 'dies', none: !own.fates.includes(0) };
  inReal = [untouched, ...waits.slice(1)];
  if (lawless) { waits = waits.map((w, m) => inWorld(lawless, w, changeIn(m))); untouched = inWorld(lawless, untouched, {}); }
  tell();
}
/* the lowest voltage each chip works at, for a chip that is pointed at */
function lowestOf() {
  const key = `${set.copies}|${set.years}|${setIn(aim.made).guests}`;
  if (key !== lowKey) {
    lowKey = key;
    lowest = Array(TRAY.across * TRAY.deep).fill(0);
    for (let v = Math.round(DIALS.supply.max * 100); v >= Math.round(DIALS.supply.min * 100); v--) fatesAt(v / 100).fates.forEach((f, i) => { if (f === 0) lowest[i] = v / 100; });
  }
  return lowest;
}
let told = '', numbers = {}, job = jobAt(set.far), follow = null;   // follow: what is taken along through every place, or null
function tell() {
  const reads = gate.output().reads, mine = V('up') > 0 ? null : own.find(p => p.holds(V('zoom'), V('level'), V('made')))?.values?.(), now = { ...setIn(aim.made), ...ills() }, key = `${JSON.stringify([mine ?? 0, now])}|${reads}|${follow}`;
  if (key === told) return;
  told = key;
  const needs = lowestOf().filter(v => v > 0);
  numbers = { ...valuesAt({ ...answer, answers: set.answers, change: aim.made ? {} : { ...changeIn(0), ...ills() }, reads, batch, least: Math.min(...needs), most: Math.max(...needs) }), ...Object.fromEntries(Object.values(PULL).map(s => [s.id, s.show(now[s.id])])), followed: follow, ...mine };
  job = jobAt(set.far);
  words.values(numbers, now, { at: Object.fromEntries(MACHINES.map((m, i) => [m.id, changed(i)])), says: moved().length ? yoursAs() : '' }, !!move && performance.now() - move.on < 100);
  closer.values(numbers, now);
}
function pull(k, v) {
  if (set[k] === v) return;
  const m = [aim.made, ...MACHINES.keys()].find(m => k in changes(MACHINES[m].id)) ?? (k === 'answers' ? aim.made : null), at = here().address;
  if (m === null) move = null;
  else if (!move || move.k !== k || move.made !== m || move.at !== at) move = { made: m, k, at, from: set[k], before: { answers: set.answers, change: changeIn(m) } };
  set[k] = v;
  if (move) move = v === move.from && !pressing ? null : { ...move, on: performance.now(), fresh: true };   // a hand that only passes where it began goes on with the same move
  if (k === 'answers' || k === 'high') keepUse({ [k]: v });
  if (m !== null && k !== 'answers') keepChanges(Object.fromEntries(MACHINES.flatMap((_, i) => Object.entries(changeIn(i)))));
  dials.set('supply', setIn(aim.made).supply);
  ask();
}
/* what one word takes at a layer: another machine says it in its own way, and so does a layer that was changed by hand */
const takesNow = (id, m, as) => (!m && changed().includes(id) ? takesOf(id, 'today', numbers, 'changed') : takesOf(id, MACHINES[m].id, numbers, as));   // as `alone`, at the layer itself
/* the address that brings the visitor's machine, as it is asked for now, to somebody else; and what came that way, as it came */
const linkTo = e => { const to = new URL(location.href); to.search = `?made=${written(e)}${need.taken ? `&for=${need.who}` : ''}`; to.hash = hashOf(`whole/stack~${MACHINES[BENEATH].id}`); return to.href; };
const asItCame = () => { const { lent, ways, own } = experiment(); lendAgain(lent); if (need.taken) keepNeed(need); if (lent.ways !== ways || lent.own !== own) return location.reload(); pull('ways', lent.ways); pull('answers', lent.answers); pull('high', lent.high); };
/* what the visitor's machine is: two of its changes by name, and how many more */
function yoursAs() {
  const all = moved().map(k => word(`lab.why.your.${k}`, { [k]: PULL[k].show(set[k]) }));
  return all.length > 3 ? word('lab.why.andMore', { some: all.slice(0, 2).join(', '), n: all.length - 2 }) : all.join(', ');
}
/* one rule less, or the next one in its place, or none */
const without_ = rule => { if (lawless !== rule) { lawless = rule; ask(); } };
const putBack = (m, layer) => { for (const k of moved(m)) if (!layer || changes(MACHINES[m].id)[k] === layer) pull(k, PULL[k].start); move = null; };   // a machine, or one layer of it, as it was before a hand changed it

/* all of it as it was is the work it is asked for too, unless somebody asks for just so much (lab/needs.js) */
const asItWas = (m, layer) => { putBack(m, layer); if (!layer && !need.taken) pull('answers', PULL.answers.start); move = null; };

/* where the visitor wants to be, on every dial (lab/atlas.js, where); the dials get there in order (steer) */
const aim = { up: 1, open: 0, deep: 0, zoom: TOP, level: 0, made: 0 };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const toward = (at, how) => { const was = aim.made; Object.assign(aim, { up: at.up, open: at.open, deep: at.deep, made: at.made ?? 0 }); if (!at.up) without_(null); if (!at.up) Object.assign(aim, { zoom: at.zoom, level: at.level }); follow = how; if (aim.made !== was) { dials.set('supply', setIn(aim.made).supply); ask(); } };
const travel = address => { const a = find(address); toward(a.at, a.follow); };
/* to an address, or to a thing at one: first there, then close to it. left: that one leaves has been kept already */
/* what somebody was once stuck on is taken up: its thing comes forward, and tells of that instead of itself. stuckTo: the thing that is on its way */
let stuckTo = '', tookAt = '';   // tookAt: the layer where one was taken up on this stay: now the big one behind it has its turn, and the next small one waits for the next visit
function takeUp_(place, id) { const to = `${place}/stack.${id}`; go(to); stuckTo = to; }
/* and the one thing to try there (lab/stuck.js) */
function doIt(d) {
  if (d.to) go(d.to); else if (d.ask) { trail.step(); question.show(d.ask); } else if (d.page) location.href = new URL(`../${d.page}/`, import.meta.url).href;
  else if (d.wrong) { bring(d.wrong, true); go(HOME); }
}
const go = (to, left = false) => { frame.hush(); const { address, id } = splitThing(to); if (!left) trail.step(); if (all) all = find(address).at.up ? true : null; if (id) along_(to); wanted = id ? { address, id } : null; if (address !== here().address) letGo(); if (words.isOpen()) words.go(address); else travel(address); if (!id) letGo(); };
/* the layer aimed at, and the one in view: between two of them, where the wires are, it is the upper one */
const layerOf = zoom => LAYERS.findLastIndex(p => p.zoom !== undefined && p.zoom <= zoom + 1e-6);
const aimed = () => (aim.up ? (aim.open ? Math.round(aim.deep) : -1) : layerOf(aim.zoom));
const drawn = () => (aim.up ? STACK : LEVEL_IDS[Math.round(aim.level)]);
/* a layer on the stack, or the whole of it, in the machine the visitor is at */
const onIt = (i, made = aim.made) => of(i < 0 ? HOME : `${LAYERS[i].id}/${STACK}`, made);
/* to another layer, in the same machine, looked at in the same way if it can be, with what is followed */
function layer(i) {
  if (i < 0 || aim.made) { go(onIt(Math.min(i, LAYERS.length - 1))); return; }
  const a = alike(Math.min(i, LAYERS.length - 1), drawn()).address;
  go(follow && has(`${a}+${follow}`) ? `${a}+${follow}` : a);
}
/* the layer that holds a machine up, as its engine says */
const trouble = made => PLACES.find(p => p.id === troubleAt(made, waits[made].limit)).layer;

const host = document.getElementById('frame');
const frame = createFrame(host, {
  onLevel: l => { const at = aim.up ? LAYERS[Math.max(0, aimed())].id : placeAt(aim.zoom).id, to = l === STACK ? onIt(aimed()) : of(`${at}/${l}`, aim.made); if (has(to)) go(to); },   // while the view is still on its way the dial may show the ways of the place before
  onMachine: made => { if (made || aim.made) go(onIt(aimed(), made)); },
  onEye: made => { eyed = made; },
  onPull: pull,
  onAsk: (id, e) => { if (id.startsWith('stuck:')) { if (little) takeUp_(here().place, little[0]); return; } trail.step(); question.show(id, e); }
});
let named = null, eyed = null, pair = null;   // the layer whose name is pointed at; the machine whose name is, in the race; the two layers with wires between them, whose row in the contents of the page is
/* at the whole stack, where that one is other than this: those plates come forward, and beside them stands what one word takes there */
const differs = () => (eyed !== null && V('up') === 1 && V('open') === 0 && !V('swap') && comes === null ? between(V('made'), eyed) : []);
const spine = createSpine(host, { onGo: i => (question.now() ? onward_(onIt(i)) : layer(i)), onHome: () => (question.now() ? onward_(onIt(-1)) : go(onIt(-1))), onOver: i => { named = i; } });
const words = createWords(host, {
  linkTo, asItCame,
  onPull: pull,
  onTrouble: () => go(onIt(trouble(aim.made))),
  onFewer: () => { pull('answers', PULL.answers.start); move = null; if (focus.keyed()) frame.slider.focus({ preventScroll: true }); },
  onLook: lookHere, onMend: mendHere, onPair: tryHere, onTry: to => { const { who } = caseOf(ill.id), { address, id } = splitThing(to); ill = null; keepCase(null); if (id) takeUp_(find(address).place, id); else { putBack(0); serve(true, who); go(to); } },   // the machine that was just put right is in hand, and not the one a hand had changed before they came; and it is built for whoever came with it
  onNeed: what => (ill && !ill.left && what === 'take' ? bring(ill.id, true) : ill && !ill.left && what === 'leave' ? (ill = seeks() ? { ...ill, taken: false, left: true } : null, keepCase(ill)) : ill?.taken && what === 'next' ? (serve(true, whoComes(visit.helped, batch, x => x.id === caseOf(ill.id).who)), ill = null, keepCase(null)) : what === 'next' && nextCase() ? (serve(false), bring(nextCase().id), aim.made && go(HOME)) : what === 'next' ? serve(true, whoComes(visit.helped, batch, serves_)) : serve(what === 'take')),
  onPart: layer_ => go(onIt(LAYERS.findIndex(p => p.id === layer_))),
  onAct: a => act(a),
  onPutBack: k => { pull(k, PULL[k].start); move = null; },
  onAsItWas: (id, layer) => asItWas(MACHINES.findIndex(m => m.id === id), layer),
  whither: () => here().address,
  onWithout: () => without_(ruleOf(waits[aim.made].limit)),
  onMachine: made => { if (lawless) { without_(null); return; } if (made === aim.made) { asItWas(made, here().place === 'whole' ? null : here().place); if (focus.keyed()) frame.slider.focus({ preventScroll: true }); return; } go(onIt(aimed(), made)); },
  onEye: made => { eyed = lawless ? null : made; },
  visit,
  onKeep: () => save(visit),
  onStep: layer,
  onOver: i => { pair = Array.isArray(i) ? i : null; named = pair ? null : i; },
  onLeave: () => trail.step(),
  onGo: go,
  onAsk: id => { trail.step(); if (!question.now()) question.read(words.isOpen()); question.show(id); },
  onFollow: () => { trail.step(); follow = follow ? null : 'heat'; },
  onRead: on => { without_(null); move = null; dials.set('read', on ? 1 : 0); if (!on && !aim.up) { const a = standing(aim.zoom, aim.level, null, aim.made).at; aim.zoom = a.zoom; aim.level = a.level; } else if (!on) aim.deep = Math.round(aim.deep); },
  onThing: to => {
    const { address, id } = splitThing(to);
    if (close?.id === id && close.address === address) { trail.step(); letGo(); } else { const at = whereIs(id, find(address)); if (at) seek(at); }
  },
  onName: id => { if (id && resting()) return; overName = id ? { id, px: null } : null; frame.light(id); look(); }
});
words.still = still;
let all = null;   // all: whether what is still open is looked at (kit/open.js): null, true, or the question that is pointed at
const held_ = () => (typeof all === 'string' ? all : null);
let down = null;   // how far down the page of a question had been read, until it is written again
let after = null;   // where to go once a question has closed: first back to the picture, then on from there
const question = createQuestion(host, { visit, onKeep: () => save(visit), still, onPlace: (address, answers) => { trail.step(); if (answers) pull('answers', answers); after = address; }, onStuck: at => { trail.step(); after = `stuck:${at}`; }, onBack: () => leaveAsk(), layer: () => here().place });
question.root.addEventListener('click', e => { if (e.target.closest('.worlds-meets button')) trail.step(); }, true);   // from the page of one question to another: a step, so that Back is the page that was read
const onward_ = address => { trail.step(); after = address; question.show(null); };   // out of a question to a place
const open_ = createOpen(host, { onHold: id => { if (all) all = id ?? true; }, onAsk: (id, e) => { trail.step(); question.show(id, e); }, onStuck: at => takeUp_(...at.split('.')),
  onThing: at => { if (resting()) return; const id = at?.split('.')[1] ?? null; overName = id ? { id, px: null } : null; frame.light(id); look(); } });
/* out of a question: a step back, if it was met right here; else a step on, so that Back is the question again */
let goes = false;
const leaveAsk = () => { const l = trail.last(); if (goes) return; if (l && !l.ask && l.address === here().address) { goes = true; trail.back(); } else { trail.step(); question.show(null); } };
const caption = host.querySelector('.caption');
host.querySelector('.foot').after(caption);   // with the keys one comes from the slider right to what is said of it, and to the way back
frame.keepOff([caption, caption.querySelector('.keeps'), document.querySelector('.calls')]);
const here = () => (aim.up ? onStack(aim.open, aim.deep, aim.made) : standing(aim.zoom, aim.level, follow, aim.made));
/* the ways of drawing a place that are built in a machine, by its number: the stack, and what is inside it there */
const builtAt = (p, made) => [STACK, ...LEVEL_IDS.filter(l => has(of(`${p.id}/${l}`, made)))];
createFind(host, { onGo: go, onAsk: id => { trail.step(); question.show(id); }, onElsewhere: () => go(elsewhere(visit.met, [here().address])[0]) });
const ways = createWays(host, 'works', {
  onMachine: made => { if (question.now()) onward_(onIt(aimed(), made)); else go(onIt(aimed(), made)); },
  /* out of a question, and from one that is pointed at, back to all of them */
  onAgain: w => { if (w !== 'asks') return; if (question.now()) { trail.step(); toOpen(-1); } else if (all) all = true; },
  onForm: read => { trail.step(); if (question.now()) question.read(read); else { if (read) all = null; words.setOpen(read); } }
});

/* one thing, looked at closely. close: the one that stands forward, { address, id, key, boxes, rounds, piece, act, fill,
   live: whether it moves and has to be asked for again }, or null; wanted: one to be found at the end of the way there */
let close = null, wanted = null, forward = null;   // forward: the last one, until the view has let go of it
const closer = createCloser(host, {
  onDo: doIt,
  still,
  onThing: to => { const at = to.includes('.') ? to : whereIs(to, here()); if (at) seek(at); },
  onAct: a => act(a),
  onAsk: id => { trail.step(); question.show(id); },
  onRead: () => { trail.step(); words.setOpen(true); },
  onWhole: () => { trail.step(); letGo(); },
  onBack: () => trail.back()
});
const letGo = () => { close = null; };
/* where the keys go on when what they were at is gone: into the story that has opened; back to the name of the one that was left; to a name on the picture; at
   the whole stack to what is asked there */
const shown_ = e => e && !e.closest('[inert], [hidden]') && e.getClientRects().length && getComputedStyle(e).visibility === 'visible' && e, nameOn = id => [...host.querySelectorAll('.label')].find(l => l.tabIndex === 0 && l.style.opacity > 0.5 && (!id || l.dataset.thing === id));
const focus = createFocus((last, late) => {
  if (question.now() || words.isOpen()) return null;
  if (close) return closer.first();
  if (last.in === 'closer' && closed) { const n = nameOn(closed); if (n || !late) return n; }
  if (last.in === 'needs') { const n = shown_([...host.querySelectorAll('.needs [data-does]')].find(b => !b.hidden)); if (n) return n; }
  return nameOn() ?? shown_(host.querySelector('.there')) ?? null;
}), voice = createVoice(host);
let closed = null;   // the thing that stood forward last
/* the same thing elsewhere: it is held in sight all the way there, and back (kit/carry.js) */
const carry = createCarry(world, stage, () => { wanted = null; const made = madeNow(); toward((V('up') > 0.5 ? onStack(V('open'), V('deep'), made) : standing(V('zoom'), V('level'), null, made)).at, null); });
function along_(to) {
  const from = close && `${close.address}.${close.id}`;
  if (!close || still || words.isOpen() || question.now() || V('near') < 0.98 || !(alsoAt(close.address, close.id).includes(to) || alsoAt(...to.split('.')).includes(from))) return;
  const [W, H] = size, box = besideStory();
  carry.take(close, placeOf([close.piece.box], stage.project, W, H), size, small() ? [W, box[3]] : [box[2], H]);
}
/* to a thing: in this picture at once, in another by going there */
function seek(to) { const { address, id } = splitThing(to); if (address !== here().address && !words.leads(address)) { go(to); return; } trail.step(); if (address !== here().address || !closeTo(id)) wanted = { address, id }; }
/* whether a name stands at this very piece, and not at another of its kind */
const beside = (at, b) => [0, 1, 2].every(k => { const room = Math.max(b[1] - b[0], b[3] - b[2], b[5] - b[4]) * 0.6; return at[k] > b[k * 2] - room && at[k] < b[k * 2 + 1] + room; });
/* what lies in the picture, while it stands still (kit/things.js) */
function spotsNow() {
  const up = V('up'), open = V('open'), deep = V('deep'), zoom = V('zoom'), level = V('level');
  if (up === 1) return open === 1 && Number.isInteger(deep) && !V('swap') ? stack.spots(deep).map(s => ({ ...s, act: s.door ? { layer: deep + 1 } : null })) : [];
  if (up > 0 || !Number.isInteger(level)) return [];
  const mine = own.find(p => p.holds(zoom, level, V('made')));
  if (mine) return mine.spots?.(numbers) ?? [];
  if (level === 2 && adding(zoom)) return adder.spots();
  if (zoom < ZG - 0.03) return chip.spots(spanAt(zoom), { ...numbers, lowest: zoom < WAY.blocks ? lowestOf() : [] });
  if (zoom < (ZG + 1) / 2) return gate.spots(level);
  return zoom < 1.03 ? place.spots(level) : zoom > END - 0.03 ? atom.spots() : [];
}
/* which thing a name on the picture belongs to, at an address */
const named_ = new Map();
function thingNamed(name) {
  const at = here().address;
  if (!named_.has(at)) { const list = spotsNow(), there = thingsAt(at); if (!list.length || list.some(s => s.name && !there.includes(s.id))) return null;   // while a machine changes, the plate that lies here may still be another's
     named_.set(at, new Map(list.flatMap(s => [s.name ?? []].flat().map(n => [n, s.id])))); }
  return named_.get(at).get(name) ?? null;
}
const matter = s => ({ boxes: s.boxes ?? [], rounds: s.balls?.map(([x, y, z, r]) => [x, y, z, r * 1.9]) ?? (s.r ? [[...s.at, s.r]] : []) });   // a round patch fades to its edge, so a ball lies well inside it
/* a part that was pointed at of a thing made of a few, all lying together: that thing comes forward whole. Another one of its kind, elsewhere, comes by itself */
const ofIts = (b, all) => { const mid = k => (b[k] + b[k + 1]) / 2; return all.length > 1 && all.length <= 6 && all.some(a => mid(0) > a[0] && mid(0) < a[1] && mid(4) > a[4] && mid(4) < a[5]); };
/* go close to a thing by its key, or to the very piece of it that was pointed at. True if it is there */
function closeTo(id, hit = null) {
  const at = here(), spot = byKey(spotsNow(), id) ?? spotNamed(spotsNow(), id);
  if (!spot || !thingsAt(at.address).includes(spot.id)) return false;   // on the way from one place to the next, what is in view may be the other's
  let m = matter(spot), aimAt = hit?.at ?? spot.at;
  /* a piece that was pointed at, as large as it is lit; what is lit may be only its lid, so it keeps the height of the thing */
  if (hit?.whole) m = { boxes: hit.whole, rounds: [] };   // one wire was pointed at, and what stands forward is its layer
  else if (hit?.boxes?.length && !at.at.up && at.place !== 'gate' && !ofIts(hit.boxes[0], m.boxes)) { const b = hit.boxes[0], own = m.boxes.length === 1 && ['chip', 'blocks'].includes(at.place) ? m.boxes[0] : null; m = { boxes: [own ? [b[0], b[1], Math.min(b[2], own[2]), Math.max(b[3], own[3]), b[4], b[5]] : b], rounds: [] }; }
  else if (hit?.at && spot.r) m = { boxes: [], rounds: [[...hit.at, spot.r]] };
  const key = hit?.key ?? spot.id;
  close = forward = { address: at.address, id: spot.id, key: Object.keys(storyOf(at.place, key, at.machine)).length || key === spot.id ? key : spot.id, act: hit?.act ?? spot.act ?? null, fill: Object.fromEntries(Object.entries({ ...spot.fill, ...hit?.fill }).filter(([k, v]) => numbers[k] !== v)), asks: askedAt.startsWith(`${at.place} `) ? asksNow : asksOf(at.place)[0], visit, ...m, piece: pieceOf(m.boxes, m.rounds, aimAt, spot.entire), live: !hit?.boxes?.length && (at.level === 'idea' || (at.place === 'blocks' && at.level === 'larger')), now: hit?.now ?? spot.now, touches: touches(storyOf(at.place, spot.id, at.machine)) };
  visit.seen = again(visit.seen, `${at.address}.${spot.id}`); if (stuckTo === `${at.address}.${spot.id}`) { close.stuck = stuckAt(at.place, spot.id); visit.stuck = again(visit.stuck, close.stuck.id); tookAt = at.place; } stuckTo = ''; save(visit);
  if (fresh === spot.id) fresh = null;
  closer.show(close); closed = close.id;
  return true;
}
/* and by a hand, on its name or on itself: the same one once more is no step of its own, or Back would have to be pressed twice */
function pick_(id, hit) { if (!close || (spotOf(id) ?? id) !== close.id) trail.step(); return closeTo(id, hit); }
/* the room beside its story, on the page; while reading, the picture's plate */
function besideStory(cut) {
  const [W, H] = size;
  if (words.isOpen() && cut) return cut;
  return lying() ? [10, 40, W * 0.5 - 6, H - 20] : small() ? [10, 60, W - 10, H * (H < 760 ? 0.38 : 0.43)] : [92, 96, W - storyWide(W) - 104, H - 70];   // the layers' names have stepped back (kit/style.css)
}
const storyWide = W => (W > 1240 ? 430 : 340);
const came = arrived();
let firstAt = came.near || used.lent ? undefined : null;   // where one arrives from the fab, or by a link: it is said there whose machine this is, until one goes on
const settle = settling(came, stage, stack, LAYERS.length - 1);
leaving(() => (words.isOpen() || question.now() ? null : V('up') === 1 && V('open') === 0 ? stackAt(stage, stack, LAYERS.length - 1, ...size) : close && V('near') > 0.5 ? placeOf(close.piece.box ? [close.piece.box] : close.boxes, stage.project, ...size) : null));
let arriving = 0, leaned = null, shownThing = null, clearNow = 0;   // where the view leans to; the thing that is kept clear, and how much
/* lean toward it, from wherever the place put the camera; the rest steps back. From one thing to another the view goes over
   while everything stands clear for a moment */
/* on the way from the Gate to one of its switches that switch stands clear of its many neighbours, and at true size it stays so: what `stage.forward` takes */
function followed() {
  /* a light passes over the plate that is measured; and what is odd there stays lit, until it has no work any more */
  if (sick() && V('up') === 1 && V('open') === 1 && Number.isInteger(V('deep'))) {
    const i = V('deep'), p = LAYERS[i].id, what = caseOf(ill.id).at[p];
    if (looking?.place === p) { const x = looking.u * 118 - 59; return [stack.lie(i, [[x - 7, x + 7, -1, 22, -26, 26]]), [], 0.62 * smooth(0, 0.1, looking.u) * (1 - smooth(0.9, 1, looking.u))]; }
    if (what && ill.seen.includes(p) && (seeks() || caseOf(ill.id).shows.includes(p))) { const since = Math.min(1, (performance.now() - (ill.lit ?? 0)) / 500); return [what === 'one' ? stack.lie(i) : stack.spots(i).find(s => s.id === what).boxes, [], 0.62 * smooth(0, 1, since) * smooth(0.2, 0.8, stay)]; }
  }
  if (lit && V('open') === 0) return [LIT[lit].flatMap(pieceOn), [], 0.45 * smooth(0, 1, litBy) * V('all')];   // what raises the question that is in hand
  if (little && V('up') === 1 && V('open') === 1 && Number.isInteger(V('deep'))) { const i = V('deep'), s = stack.spots(i).find(s => s.id === little[0]); litLittle = Math.min(1, litLittle + 0.03); if (s) return [s.now?.() ?? (s.boxes?.length ? s.boxes : []), s.boxes?.length ? [] : s.balls ?? [], 0.5 * smooth(0, 1, litLittle)]; }
  const zoom = V('zoom'), w = V('up') < 1 ? 0.6 * (1 - V('up')) * smooth(ZG + 0.2 * (1 - ZG), ZG + 0.6 * (1 - ZG), zoom) * (1 - smooth(1 + 0.05 * (END - 1), 1 + 0.3 * (END - 1), zoom)) * weightsAt(V('level')).real : 0;
  return w > 0.001 ? [place.whole(), [], w] : [[], [], 0];
}
function lean(dt, cut) {
  const near = V('near');
  if (!forward || near === 0) { if (!close) forward = null; leaned = null; shownThing = null; clearNow = 0; stage.forward(...followed()); return; }
  if (forward.live && close) { const s = byKey(spotsNow(), forward.id); if (s) { Object.assign(forward, matter(s)); forward.piece = pieceOf(forward.boxes, forward.rounds, s.at, s.entire); } }
  if (forward.now && close) { forward.boxes = forward.now(); forward.piece = pieceOf(forward.boxes, [], forward.piece.at); }
  const eye = stage.seen(), to = leanTo(eye, forward.piece, besideStory(cut), ...size, wideOf()), k = still ? 1 : 1 - Math.exp(-dt / 0.3);
  if (leaned?.address !== forward.address) { leaned = null; shownThing = null; clearNow = 0; }
  /* the first one, for whoever comes from where it is made, as it stood there */
  if (!leaned && came.seen) { const at = cam => { stage.setCamera(cam); return placeOf(forward.boxes.length ? forward.boxes : forward.rounds.map(([x, y, z, r]) => [x - r, x + r, y - r, y + r, z - r, z + r]), stage.project, ...size); }; leaned = still ? to : asItStood(to, at, came.seen, ...size); came.seen = null; arriving = 2.5; }
  /* or the one that is carried along, under which it comes to lie first */
  if (carry.seen()) { if (!leaned) { leaned = asItStood(to, cam => { stage.setCamera(cam); return placeOf([forward.piece.box], stage.project, ...size); }, carry.seen(), ...size); carry.land(); } arriving = 2.5; }
  leaned = leaned ? { ...to, ...blend(leaned, to, carry.seen() ? 0 : arriving > 0 ? 1 - Math.exp(-dt / 0.7) : k) } : to;
  arriving -= dt;
  leaned.address = forward.address;
  stage.setCamera({ ...eye, ...(({ span, center, aside }) => ({ span, center, aside }))(blend(eye, leaned, near)) });
  if (shownThing !== forward) { clearNow = shownThing && !still ? clearNow - dt / 0.18 : 0; if (clearNow <= 0) { shownThing = forward; clearNow = 0; } } else clearNow = still ? 1 : Math.min(1, clearNow + dt / 0.4);
  stage.forward(shownThing.boxes, shownThing.rounds, Math.max(near * smooth(0, 1, clearNow), (1 - near) * followed()[2]), carry.out());
}

let overName = null;   // the thing whose name is pointed at
/* after a click the hand rests: what comes to lie under it by itself has not been pointed at */
let clicked = null;
const resting = () => clicked !== null;
addEventListener('pointerup', e => { clicked = [e.clientX, e.clientY]; pressing = false; }, { capture: true });
let pressing = false;   // a hand is on something
addEventListener('pointerdown', () => { pressing = true; }, { capture: true }); addEventListener('pointercancel', () => { pressing = false; }, { capture: true });
addEventListener('pointermove', e => { if (clicked && Math.hypot(e.clientX - clicked[0], e.clientY - clicked[1]) > 3) clicked = null; }, { capture: true });
/* and a button that has just come to lie where one was pressed is not meant by the second press of a quick hand: that does nothing. By keyboard nothing is held back */
let pressed = null, newAt = -1e4, till = 0, hasty = false;   // the button at the place of the last press, when it came there by itself, and how long that is looked at
const buttonAt = p => document.elementFromPoint(...p)?.closest('button, a') ?? null;
const looks = () => { const now = performance.now(), b = clicked && now < till ? buttonAt(clicked) : pressed; if (b !== pressed) { pressed = b; newAt = now; } };
const watch = p => { if (clicked !== p || performance.now() > till) return; looks(); requestAnimationFrame(() => watch(p)); };
addEventListener('pointerdown', () => { looks(); hasty = performance.now() - newAt < 700; }, { capture: true });
addEventListener('pointerup', () => { const b = buttonAt(clicked); if (b !== pressed) { pressed = b; newAt = -1e4; hasty = false; } till = performance.now() + 2000; watch(clicked); }, { capture: true });
addEventListener('click', e => { if (e.detail && hasty && pressed?.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); } }, { capture: true });
const nameUnder = e => e.target.closest?.('.label');
host.addEventListener('pointerover', e => { const l = nameUnder(e); if (l && e.pointerType !== 'touch' && (e.clientX || e.clientY) && !resting()) { frame.light(l.dataset.id); overName = l.dataset.thing ? { id: l.dataset.thing, px: [e.clientX, e.clientY] } : null; look(); } });
host.addEventListener('pointerout', e => { if (nameUnder(e)) { frame.light(null); overName = null; look(); } });
let doing_ = [];   // the names on the picture that do something themselves
host.addEventListener('click', e => { const l = nameUnder(e); if (l?.matches('.door')) layer(aimed() + 1); else if (l?.matches('.does')) doing_.find(d => d.id === l.dataset.id)?.do(); else if (l?.dataset.thing && l.dataset.thing !== close?.id) pick_(l.dataset.thing); });   // a finger has done it when it let go, and its click comes after
host.addEventListener('keydown', e => { const l = nameUnder(e); if (!l || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); if (l.press) l.press(e.key); else if (l.matches('.does')) doing_.find(d => d.id === l.dataset.id)?.do(); else if (l.dataset.thing) { if (pick_(l.dataset.thing)) closer.take(); } });   // whoever came by keyboard goes on by keyboard

/* the web address: #stack is the whole stack; #gate-idea the place `gate` at the level `idea`; #blocks-real-heat has the heat followed; #chip-stack-adds is another machine's chip; #ask-geometry opens that question */
const nameOf = a => hashOf(a.address);
/* an address may also be written as the atlas writes it, chip/stack~flows */
const byName = () => { const [at, id] = location.hash.split('.'), a = FINDINGS.find(a => nameOf(a) === hashOf(at.slice(1))); return a && { ...a, address: id && thingsAt(a.address).includes(id) ? `${a.address}.${id}` : a.address }; };
/* what is still open, at the whole stack or at a layer of it: #questions, #questions-package; and what the stack lights for the question that is pointed at, and how clearly */
const openAtHash = () => (location.hash === ASKS ? -1 : location.hash.startsWith(`${ASKS}-`) ? LAYERS.findIndex(p => p.id === location.hash.slice(ASKS.length + 1)) : null);
/* a page that is read: #read is the whole stack's, #read-package a layer's, #read-package-made one of its parts */
const readAtHash = () => { const [, , id = 'whole', , part = null] = location.hash.match(/^#read(-(\w+?))?(-(made|open|else|from))?$/) ?? []; return location.hash.startsWith(READ) && has(`${id}/${STACK}`) ? { address: `${id}/${STACK}`, part } : null; };
const toRead = ({ address, part }) => { all = null; letGo(); if (question.now()) question.show(null); if (words.isOpen()) words.turnTo(address); else { travel(address); words.setOpen(true, find(address)); } words.toPart(part ?? 'works', true); };
const askedFor = () => QUESTIONS.find(q => location.hash.replace(/-read$/, '') === `#ask-${q.id}`)?.id;
const firstAsk = askedFor(), first = byName()?.address ?? readAtHash()?.address ?? ((openAtHash() ?? -1) >= 0 ? `${LAYERS[openAtHash()].id}/${STACK}` : null) ?? (firstAsk ? ADDRESSES.find(a => a.place === placesOf(firstAsk)[0]).address : HOME);   // a question that is linked to stands over a layer where it is felt
let lit = null, litBy = 0, little = null, litLittle = 0;   // little: what somebody was once stuck on, at this layer: [its thing, it]
function toOpen(i) { letGo(); if (words.isOpen()) words.setOpen(false); travel(onIt(i)); all = true; if (question.now()) question.show(null); }
const pieceOn = ([layer, piece]) => { const i = LAYERS.findIndex(p => p.id === layer), s = stack.spots(i).find(s => s.id === piece); if (!s) return [];   // a machine that is on its way in has no such piece
  const z_ = stack.cornersOf(i)[0][2] - stack.edgeOf(i)[2] * -1; return (s.now?.() ?? (s.boxes?.length ? s.boxes : s.balls.map(([x, y, z, r]) => [x - r, x + r, y - r, y + r, z - r, z + r]))).map(b => [...b.slice(0, 4), b[4] + z_, b[5] + z_]); };
function lighting(dt) {
  const h = aim.open ? null : held_(); litBy = still ? Number(!!h) : clamp(litBy + (lit === h && h ? dt / 0.45 : -dt / 0.22), 0, 1); if (litBy === 0) lit = h;   // the old light goes, then the new one comes
  return lit ? LIT[lit].map(pieceOn) : [];
}
const trail = createTrail({
  address: () => location.hash,
  now: () => ({ address: here().address, thing: close?.id ?? null, stuck: !!close?.stuck, ask: question.now(), reads: question.reads(), down: question.reads() ? Math.round(question.root.scrollTop) : 0, all, turn: dials.target('turn'), tilt: dials.target('tilt'), read: words.isOpen() ? Math.round(words.page.scrollTop) : null, leaf: words.isOpen() ? here().address : null }),
  again(s) {
    after = null; goes = false;
    if (!s.ask) question.show(null);
    if ((s.read === null) === words.isOpen()) words.setOpen(s.read !== null);
    if (s.read !== null) { words.turnTo(s.leaf); words.page.scrollTop = s.read; }
    if (s.thing) along_(`${s.address}.${s.thing}`);
    letGo();
    travel(s.address); all = s.all ? true : null; question.read(!!s.reads);
    down = s.ask && s.down ? [s.ask, s.down] : null; if (s.ask) question.show(s.ask);   // once it is over its own layer again: that is what its way back is called by
    wanted = s.thing ? { address: s.address, id: s.thing } : null; if (s.stuck) stuckTo = `${s.address}.${s.thing}`;   // what somebody was once stuck on comes back with its thing
    dials.set('turn', s.turn); dials.set('tilt', s.tilt);
  }
});
aim.made = find(splitThing(first).address).at.made ?? 0;   // nothing is asked yet: the first question is at the end of this file
travel(splitThing(first).address);
wanted = splitThing(first).id ? splitThing(first) : null;
for (const k of ['up', 'open', 'deep', 'made', 'zoom', 'level']) dials.jump(k, aim[k]);
dials.jump('heat', follow ? 1 : 0);
/* it is pulled apart before your eyes, once */
if (!aim.open && aim.up && !still && !firstAsk) { dials.jump('apart', 0); setTimeout(() => dials.set('apart', 1), 450); }
if (firstAsk) { question.read(location.hash.endsWith('-read')); question.show(firstAsk); dials.jump('ask', 1); }
if (readAtHash()) { toRead(readAtHash()); dials.jump('read', 1); }
if ((openAtHash() ?? -2) >= -1) { all = true; dials.jump('all', 1); }
addEventListener('hashchange', () => { if (trail.mine()) return; trail.came(); const asks = askedFor(), i = openAtHash(); if (i !== null) toOpen(i); else if (readAtHash()) toRead(readAtHash()); else if (asks) { question.read(location.hash.endsWith('-read')); question.show(asks); } else if (byName()) { all = null; after = byName().address; question.show(null); } });

/* input: the wheel, the arrow keys, and on a narrow page a finger that swipes over the words, go from layer to layer, as the thing is drawn now; a drag turns the picture */
let idle = 0, onward = 1, rest = 0, spare = 0, quiet = 0;   // when the wheel last moved, and which way; the layer it last settled on; what it has turned with nowhere to go; until when it is not heard
const AHEAD = 0.13;   // how far down or up the hand may be ahead of the picture, on the zoom dial: under two seconds of the way
/* the wheel is heard anywhere on the page, so a name or a line of words under the pointer does not swallow it */
addEventListener('wheel', e => {
  if (question.now()) { if (!question.root.contains(e.target) || e.target.closest('.ask-foot')) question.root.scrollTop += e.deltaY; return; }   // the strip at its foot does not scroll by itself
  if (e.target === frame.slider || (all && small() && e.target.closest?.('.opens'))) return;
  /* while reading there is one thing to scroll, wherever the pointer is: the page, and the world goes with it */
  if (words.isOpen()) { did = pointer && [...pointer]; if (!words.page.contains(e.target)) { e.preventDefault(); words.page.scrollTop += e.deltaY; } return; }
  if (close && closer.root.scrollHeight > closer.root.clientHeight + 2) {   // a long story is scrolled, from anywhere in its column: beside its slider too
    if (closer.root.contains(e.target)) return;
    const c = closer.root.getBoundingClientRect(); if (e.clientX > c.left && e.clientY > c.top) { e.preventDefault(); closer.root.scrollTop += e.deltaY; return; }
  }
  e.preventDefault();
  const now = performance.now(), by = Math.sign(e.deltaY), step = limit => { spare = Math.sign(spare) === by ? spare + e.deltaY : e.deltaY; if (Math.abs(spare) < limit) return false; spare = 0; quiet = now + 420; return true; };
  if (now < quiet) return;
  if (close || V('near') > 0.1) { if (step(60)) letGo(); return; }   // close to a thing, it steps back first
  if (aim.up && !aim.open) { if (by > 0 && step(60)) layer(0); }
  else if (aim.up) {
    if (by < 0 && aim.deep < 0.02) { if (step(90)) go(onIt(-1)); return; }
    const near = dials.value('deep');
    aim.deep = clamp(clamp(aim.deep + e.deltaY * 0.0019, near - 1, near + 1), 0, LAYERS.length - 1);   // however hard it is turned, one plate at a time
    idle = now;
  } else if (aim.level > 0) { if (step(140)) layer(aimed() + by); }
  else if ((by > 0 && Math.min(aim.zoom, V('zoom')) > END - 0.01) || (by < 0 && Math.max(aim.zoom, V('zoom')) < TOP + 0.01)) { if (step(200)) layer(aimed() + by); }   // out at an end only once the picture is there too
  else { const from = V('zoom'); aim.zoom = clamp(clamp(aim.zoom + e.deltaY * 0.0005, from - AHEAD, from + AHEAD), by < 0 && from > 1.005 ? 1 : TOP, by > 0 && from < 0.995 ? 1 : END); idle = now; onward = by; }   // however hard it is turned, it never runs far ahead of the picture, and stops at the switch
}, { passive: false });
addEventListener('keydown', e => {
  if (question.now()) { if (e.key === 'Escape') leaveAsk(); return; }
  /* a slider keeps the keys that move it, left and right; all others go on working */
  if (e.target.matches?.('input') && !(e.target === frame.slider && !/^Arrow(Left|Right)$/.test(e.key))) return;
  if (e.key === 'Escape' && held_() && !aim.open) { all = true; return; }
  if (e.key === 'Escape' && !words.isOpen() && words.shutNote()) return;   // the note over the caption goes first, and nothing else
  if (e.key === 'Escape' && close) { letGo(); return; }
  if (e.key === 'Escape' && lawless && !words.isOpen()) { without_(null); return; }
  if (e.key === 'Escape') { const l = trail.last(); if (words.isOpen()) words.setOpen(false); else if (!aim.up && l && !l.ask && l.read === null && l.address !== here().address && find(l.address).place === here().place) trail.back(); else go(onIt(aim.up ? -1 : aimed())); return; }   // one step: to the way of drawing it one came from, then onto its plate, then to the whole
  const down = { ArrowDown: 1, ArrowUp: -1 }[e.key], side = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!down && !side) return;
  e.preventDefault();
  if (words.isOpen()) { if (down) words.scroll(down); else if (!e.target.closest?.('.ref, button, a')) words.step(side); return; }   // up and down is reading; sideways is the next part, or the one before
  if (nudge(side ?? 0, down ?? 0)) return;
  if (down) { if (down > 0 || aimed() >= 0) layer(aimed() + down); return; }
  /* sideways: another way of drawing the same layer */
  if (aimed() < 0) return;
  const p = aim.up ? LAYERS[aimed()] : placeAt(aim.zoom), ways_ = builtAt(p, aim.made), to = ways_[ways_.indexOf(drawn()) + side];
  if (to) go(to === STACK ? onIt(aimed()) : of(`${p.id}/${to}`, aim.made));
});
/* what stands forward and can be dragged in the picture is moved by the arrow keys too, as a hand would move it: a step for every press */
let grip = null;   // { of: the thing, at: where on the page the hand would be, held: what its place does with it }
function nudge(right, down) {
  if (!close || V('up') !== 0 || V('near') < 0.5) return false;
  if (grip?.of !== close) {
    grip = null;
    const mine = own.find(p => p.holds(V('zoom'), V('level'), V('made'))), box = byKey(spotsNow(), close.id)?.boxes?.[0];
    if (!mine?.grab || !box) return false;
    const ends = [0, 1, 2, 3, 4, 5, 6, 7].map(k => stage.project(box[k & 1], box[2 + (k >> 1 & 1)], box[4 + (k >> 2)])).filter(Boolean), span = i => [Math.min(...ends.map(q => q[i])), Math.max(...ends.map(q => q[i]))], [x, y] = [span(0), span(1)];
    /* somewhere on it: under its name first, for that stands where it is taken hold of, then the middle; its box may be larger than it is */
    const name = mine.labels().filter(l => l.w > 0 && thingNamed(l.id) === close.id).map(l => stage.project(...l.at)).find(Boolean), under = name ? [clamp((name[0] - x[0]) / (x[1] - x[0] || 1), 0, 1)] : [];
    for (const [u, v] of [...under, 0.5, 0.35, 0.65, 0.2, 0.8, 0.06, 0.94].flatMap(a => [0.5, 0.3, 0.7, 0.1, 0.9].map(b => [a, b]))) {
      const at = [mix(...x, u), mix(...y, v)], ray = touch.ray(at[0], at[1], ...size), key = mine.pick(ray.o, ray.d, numbers)?.key, held = spotOf(key) === close.id && mine.grab(ray);
      if (held) { grip = { of: close, at, x, y, held }; break; }
    }
    if (!grip) return false;
  }
  const by = 14, to = (v, [a, b]) => clamp(v, a - by, b + by);
  grip.at = [to(grip.at[0] + right * by, grip.x), to(grip.at[1] + down * by, grip.y)];
  grip.held({ ...touch.ray(grip.at[0], grip.at[1], ...size), dx: right * by, dy: down * by });
  return true;
}
/* a drag turns the picture; a click, which is a press that did not move, does what the thing under it does */
let drag = null, swipe = null, pointer = null, under = null, hand = null;
const touch = createTouch(inside, kit), feel = createTouch({ ...stage, scene: stack.group }, kit, 90);   // inside a layer, and on a plate
/* and on a plate the thing itself can be held, by its knob (kit/grip.js) */
const grips = createGrip(host, { project: (...p) => stage.project(...p), onPull: (k, v) => pull(k, v) });
const at = e => { const b = world.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, rayAt = () => touch.ray(pointer[0], pointer[1], size[0], size[1]);
const takes = (e, name = null) => { grip = null; drag = { x: e.clientX, y: e.clientY, far: 0, name }; pointer = at(e); if (name) overName = null; look(); drag.held = V('up') === 0 ? own.find(p => p.holds(V('zoom'), V('level'), V('made')))?.grab?.(rayAt()) : null; world.setPointerCapture(e.pointerId); };
world.addEventListener('pointerdown', e => { takes(e); swipe = swipes(e); });
const swipes = e => (e.pointerType === 'touch' && small() && !close && !words.isOpen() && !all && onWords(e) ? { x: e.clientX, y: e.clientY, on: false, from: aim.up && aim.open ? Math.round(aim.deep) : null } : null);
/* On a narrow page a finger that goes up or down over the words goes to the next layer, or the one before, and one layer at a time: on the stack the way goes along with the finger, and
   lets go to the nearer one; elsewhere it is gone once the finger has come so far. Sideways it turns the picture, as anywhere */
const SWIPE = { layer: 190, goes: 44 };   // px: for the whole way from one plate to the next; and where there is no way between to be seen
const onWords = e => (lying() ? e.clientX > size[0] * 0.52 : e.clientY > caption.getBoundingClientRect().top - 6);
function swiped(e) {
  const by = swipe.y - e.clientY;
  if (!swipe.on) { const side = Math.abs(e.clientX - swipe.x); if (Math.max(side, Math.abs(by)) < 9) return true; if (Math.abs(by) < side) { swipe = null; return false; } swipe.on = true; drag = null; }
  if (swipe.done) return true;
  const { from } = swipe;
  if (from !== null && from + by / SWIPE.layer >= -0.02) { aim.deep = clamp(from + clamp(by / SWIPE.layer, -1, 1), 0, LAYERS.length - 1); idle = performance.now(); }
  else if (Math.abs(by) > SWIPE.goes) { swipe.done = true; const to = nextTo?.[by > 0 ? 1 : 0]; if (from !== null) go(onIt(-1)); else if (aim.up) { if (by > 0) layer(0); } else if (LAYERS[to]) layer(to); }
  return true;
}
/* a finger may also begin on a word that can be tapped, for those stand where the thumb does: once it moves it is a swipe, and no tap */
host.addEventListener('pointerdown', e => { if (e.target.closest?.('.caption :is(button, a)')) swipe = swipes(e); });
host.addEventListener('pointermove', e => { if (swipe && swiped(e) && swipe.on) world.setPointerCapture(e.pointerId); });
for (const over of ['pointerup', 'pointercancel']) host.addEventListener(over, e => { if (swipe?.on) drop(e); else swipe = null; });
/* a name lies on its thing and is not in its way: a hand that pulls there takes hold of what is under it, or turns the picture; one that only clicks means the name */
host.addEventListener('pointerdown', e => { const l = nameUnder(e); if (l?.dataset.thing && !e.button && !l.matches('.door, .does, .token')) takes(e, l.dataset.thing); });
world.addEventListener('pointermove', e => {
  if (!e.clientX && !e.clientY) return;   // a page that has just opened says so before any hand has moved
  pointer = at(e);
  if (swipe && swiped(e)) return;
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.far += Math.abs(dx) + Math.abs(dy);
  if (drag.far > 5 && drag.held) drag.held({ ...rayAt(), dx, dy });   // a place's own thing is taken hold of; anywhere else the picture is turned
  else if (drag.far > 5) { dials.nudge('turn', -dx * 0.004); dials.nudge('tilt', dy * 0.003); }
  drag.x = e.clientX; drag.y = e.clientY;
});
const drop = e => { if (swipe?.on) { swipe = null; if (idle) idle = performance.now() - 261; pointer = null; return; } swipe = null; const click = drag && drag.far <= 5 && e.type === 'pointerup'; if (drag?.held && drag.far > 5 && pointer) did = [...pointer]; const name = drag?.name; drag = null; if (click && name) pick_(name); else if (click) { look(); touchIt(); } if (e.pointerType === 'touch' && !click) pointer = null; };
world.addEventListener('pointerup', drop);
world.addEventListener('pointercancel', drop);
world.addEventListener('pointerleave', () => { if (!drag) pointer = null; });

/* what the pointer is on, asked of what is in view: a plate of the pile, a part of an open plate, or a part of the place */
/* a click: a thing that answers the hand answers it; every other comes forward, and once it stands there a click goes on
   into it; beside all of them, the one that stands forward steps back */
const answers = a => !!a && ('flip' in a || 'digit' in a || ('do' in a && !a.says));   // what the hand does to it at once; where a place gives it words of its own (says), it is looked at first
function touchIt() {
  const a = under?.act, hands = answers(a);
  if (!under?.key) { if (a) act(a); else if (close) letGo(); return; }
  if (hands) { act(a); did = pointer && [...pointer]; look(); return; }
  if (close && a && spotOf(under.key) === close.id) { act(a); return; }
  pick_(under.key, under);
  pointer = null;   // until it moves again
}
const hasName = key => { const id = spotOf(key); thingNamed(''); return [...named_.get(here().address)?.values() ?? []].includes(id); };
const spotOf = key => byKey(spotsNow(), key)?.id;
let did = null;   // where a click has just done something: its answer is in the picture, so nothing lies over it until the hand moves on
let nextTo = null;   // the layers over and under the one in view, by their numbers
let ours = 0, overPlate = null;   // ours: which of the 240 chips is gone into, first one that lives longest
function look() {
  under = null; overPlate = null;
  const up = dials.value('up'), open = dials.value('open'), deep = dials.value('deep');
  if (overName) { const s = byKey(spotsNow(), overName.id), c = here(); if (s && thingsAt(c.address).includes(s.id)) under = { ...part(c.place, s.id, { ...numbers, ...s.fill }, c.machine), boxes: s.boxes ?? [], proud: up === 1 ? 0.12 : 0, plate: up === 1, act: s.act }; }
  else if (pointer && !(drag && drag.far > 5) && !['up', 'zoom', 'level'].some(k => dials.value(k) !== dials.target(k))) {   // on the way nothing has been pointed at
    const { o, d } = touch.ray(pointer[0], pointer[1], size[0], size[1]), zoom = dials.value('zoom'), level = dials.value('level'), v = numbers;
    const made = V('made');
    if (up === 1 && (open === 0 || open === 1) && Number.isInteger(deep) && !V('swap')) {
      const hit = stack.pick(o, d, open, deep);
      if (hit?.plate !== undefined) { overPlate = hit.plate; under = { act: { layer: hit.plate } }; }
      else if (hit) { const s = hit.spot, y = stack.yOf(deep), at = along(o, d, hit.t); under = { ...part(LAYERS[deep].id, s.id, v, MACHINES[made].id), id: s.name, plate: true, boxes: (s.boxes ?? []).map(b => [b[0], b[1], b[2] + y, b[3] + y, b[4], b[5]]), proud: 0.12, at, act: s.door ? { layer: deep + 1 } : null }; }
    } else if (up === 0) {
      const mine = own.find(p => p.holds(zoom, level, made));
      if (mine) under = mine.pick(o, d, v);
      else if (level > 1.95 && adding(zoom)) under = adder.pick(o, d, v);
      else if (zoom < ZG - 0.03) under = chip.pick(o, d, spanAt(zoom), { ...v, lowest: zoom < WAY.blocks ? lowestOf() : [] });
      else if (zoom < (ZG + 1) / 2) under = gate.pick(o, d, v);
      else if (zoom < 1.03) under = place.pick(o, d, level, v);
      else under = zoom > END - 0.03 ? atom.pick(o, d, v) : null;
    }
  }
  if (under?.boxes?.length && !under.at && pointer && !overName) { const { o, d } = touch.ray(pointer[0], pointer[1], size[0], size[1]), h = nearest(o, d, under.boxes); if (h) under.at = along(o, d, h.t); }
  if (close && under && spotOf(under.key) === close.id) under.boxes = [];   // what stands forward already is not lit as well
  const on = under?.plate;
  touch.light(on ? null : under?.boxes, under?.proud ?? 0);
  feel.light(on ? under.boxes : null, under?.proud ?? 0);
  chip.heat(under?.layer ?? null);
  words.lit(under?.key ? spotOf(under.key) ?? null : null);   // and the words that are tied to it
  if (under) under.thing = spotOf(under.key);
  if (did && !(pointer && Math.hypot(pointer[0] - did[0], pointer[1] - did[1]) < 4)) did = null;
  frame.setTip(under?.name && !drag?.held && !(did && matchMedia('(hover: hover)').matches) && (overName ? overName.px : pointer) && !(close && spotOf(under.key) === close.id) ? { ...under, px: overName?.px ?? pointer, hint: !under.key || close ? '' : !answers(under.act) ? word('lab.closer.hint') : under.thing === under.key && hasName(under.key) ? word('lab.closer.hintName') : '' } : null);
  world.classList.toggle('can', !!(under?.act || under?.key));
}
function act(a) {
  if (!a) return;
  if ('layer' in a) go(onIt(a.layer));
  else if ('digit' in a) adder.flip(...a.digit);
  else if ('go' in a) go(a.go);
  else if ('do' in a) a.do();
  else if ('into' in a) { ours = a.into; go('blocks/real'); }
  else if (a.to) { if (words.isOpen()) words.go('lowwires/real'); else aim.zoom = zoomFor(a.to); }
  else if ('flip' in a) {
    /* flipping shows at the level where things move: from a still one, go there first */
    const moving = dials.value('level') > 1.3;
    const now = hand ?? wantNow;
    hand = moving ? now.map((v, i) => (i === a.flip ? 1 - v : v)) : now.map((_, i) => (i === a.flip ? 1 : 0));
    if (!moving) { const to = `${placeAt(aim.zoom).id}/larger`; go(close && thingsAt(to).includes(close.id) ? `${to}.${close.id}` : to); }   // and what was looked at closely stays so
  }
}
const zoomFor = nm => { let a = 0, b = ZG; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (spanAt(m) > nm) a = m; else b = m; } return (a + b) / 2; };

let size = stage.resize();
addEventListener('resize', () => { size = stage.resize(); rested = 0; });

/* where the camera stands at a mix of levels: spans blend on a log scale, the rest straight */
function frameAt(frames, weights) {
  let log = 0, tilt = 0, turn = 0;
  const center = [0, 0, 0];
  for (const [id, w] of Object.entries(weights)) {
    if (!(w > 0)) continue;
    const f = frames[id];
    log += w * Math.log(f.span);
    tilt += w * f.tilt;
    turn += w * f.turn;
    f.center.forEach((c, i) => { center[i] += w * c; });
  }
  return { span: Math.exp(log), center, tilt, turn };
}

/* the width of the picture, in words; nothing where a thing is drawn far larger than it is */
const wide = nm => { if (!nm) return ''; const [v, u] = nm >= 9.95e8 ? [nm / 1e9, 'm'] : nm >= 1e6 ? [nm / 1e6, 'mm'] : nm >= 1e3 ? [nm / 1e3, 'µm'] : [nm, 'nm']; return word('lab.frame.across', { size: `${v >= 100 ? Math.round(v / 10) * 10 : v >= 10 ? Math.round(v) : v.toFixed(1)} ${u}` }); };
const wideOf = () => Math.min(size[1] / 1.12, size[0] / 1.624);   // how many pixels a span is (kit/stage.js, setCamera)

/* the dials go where the visitor wants to be, each thing in its order: up onto the stack before going along it; to the
   right plate before going in; to a place before its level changes, and back to Real before the zoom moves on */
let stood = 1;
const V = k => dials.value(k), jump = (k, v) => { if (V(k) !== v) dials.jump(k, v); };
/* another machine: its plates come in where the picture stands still, on the pile, in one wave from the top down, or on the one
   plate that is open. It goes straight from the one to the other, and back if the visitor turns round. True while it does */
const WAVE = 4.8, HOME_AGAIN = 2.4;   // seconds for the wave, and on the way back to today's
let comes = null, hasten = false;   // comes: the machine that comes in; hasten: the visitor has seen enough and touches something: it is over at once
function exchange() {
  if (comes === null) { if (V('made') === aim.made) { hasten = false; return false; } comes = aim.made; }
  for (const k of ['open', 'deep']) dials.set(k, Math.round(V(k)));
  if (Number.isInteger(V('open')) && Number.isInteger(V('deep'))) {
    const back = aim.made === V('made');
    if (V('swap') === (back ? 0 : 1)) { if (!back) jump('made', comes); jump('swap', 0); comes = null; return V('made') !== aim.made; }
    dials.pace('swap', hasten || V('read') > 0 || (!back && aim.made !== comes) ? 1.4 : V('open') ? 0.5 : 1 / (comes && !back ? WAVE : HOME_AGAIN));
    dials.set('swap', back ? 0 : 1);
  }
  return true;
}
/* the machine that is seen just now, by its number */
const madeNow = () => (comes !== null && V('swap') > 0.5 ? comes : V('made'));
/* to the plate that is aimed at: the next one through its door, any other over the whole pile. True once it is open */
function alongTo() {
  if (V('open') === 0) jump('deep', aim.deep);
  if (Math.abs(V('deep') - aim.deep) > 1.01) { const n = Math.round(V('deep')); dials.set('deep', n); dials.set('open', V('deep') === n ? 0 : 1); return false; }
  if (V('open') === 1) dials.set('deep', aim.deep);
  dials.set('open', 1);
  return V('open') === 1 && V('deep') === aim.deep;
}
/* a hand that brings the dial from the stack toward another way of drawing goes in with it, and out again: where it lets go is decided then. True while it does */
function goesIn() {
  const r = frame.raised(), p = LAYERS[aim.deep];
  if (r === null || r > 0 && V('up') === 1 || !aim.open || V('open') < 1 || V('deep') !== aim.deep || V('made') !== aim.made || V('swap')) return false;
  if (V('up') === 1) { jump('zoom', p.zoom); jump('level', Math.round(frame.dialled())); }
  dials.set('up', r || 0.03);
  dials.set('level', r || !DEEPER.includes(p.zoom) ? V('level') : frame.dialled());
  return true;
}
function steer() {
  if (!close && V('near') > 0.3) return;   // first it steps back, then the way goes on
  if (aim.up) {
    if (goesIn()) return;
    if (V('up') === 0) { jump('deep', Math.max(0, layerOf(V('zoom')))); jump('open', 1); }
    dials.set('up', 1);
    for (const k of ['zoom', 'level']) dials.set(k, V(k));
    if (V('up') < 1 || exchange()) return;
    if (!aim.open) { const n = Math.round(V('deep')); dials.set('deep', n); dials.set('open', V('deep') === n ? 0 : 1); return; }
    alongTo();
    return;
  }
  if (V('up') === 1) {
    if (exchange()) return;
    jump('zoom', aim.zoom); jump('level', aim.level);
    dials.set('up', alongTo() ? 0 : 1);
    return;
  }
  if ((V('zoom') < TOP) !== (aim.zoom < TOP)) { jump('deep', Math.max(0, layerOf(V('zoom')))); jump('open', 1); dials.set('up', 1); return; }   // the Mind does not lie on the way down: into it and out of it goes over its plate
  if (V('made') !== aim.made) { jump('deep', Math.max(0, layerOf(V('zoom')))); jump('open', 1); dials.set('up', 1); return; }   // from inside one machine into another: up onto the plate, where the change is seen, and in again
  const lifts = V('zoom') === aim.zoom && aim.zoom === placeAt(aim.zoom).zoom && placeAt(aim.zoom).layer !== undefined ? frame.raised() ?? 0 : 0;   // a hand that brings the dial toward the stack has the plate come under it, before it lets go
  if (lifts) { jump('deep', Math.max(0, layerOf(V('zoom')))); jump('open', 1); }
  dials.set('up', lifts);
  const zoomNow = V('zoom'), real = V('level') < 0.02, at = DEEPER.find(z => aim.zoom === z && Math.abs(zoomNow - z) < 0.004);
  if (at === undefined) hand = null;   // a hand on the input is let go of when its place is left
  const level = frame.dialled() ?? aim.level;   // the picture goes along with a hand on the dial; where one is, and the way back, change once it lets go
  if (at !== undefined && level > 0) stood = at;
  dials.set('zoom', real ? aim.zoom : stood);
  dials.set('level', lifts ? V('level') : at !== undefined ? level : 0);   // onto the plate from the way it is drawn just now, as by a click
}
for (const e of ['pointerdown', 'wheel', 'keydown']) addEventListener(e, () => { if (V('swap')) hasten = true; }, { passive: true, capture: true });

/* the story of one word, told by the pile while nobody touches it: it stays with one layer at a time, then the frame round
   its door grows into the next. At the atoms it ends, everything stands out for a moment, and it begins again. Pointing at
   a layer keeps it there, and shows the piece of the layer above that it is */
const STAY = 3, GO = 1.7, ALL = 3;   // seconds at a layer, on the way to the next, and with all of them at the end
let story = { at: 0, t: 0, begun: false }, begins = true;   // begun: it is being told; after a while at a layer it begins at another one (kit/visit.js); begins: it has not been told yet on this visit
function tellStory(dt, { telling, held }) {
  const pace = Array(COUNT).fill(0), last = COUNT - 1;
  if (!telling) { if (V('open') === 1) story.begun = false; return { active: null, linked: null, pace }; }
  if (!story.begun) { story = { at: beginsAt(visit, begins ? null : Math.round(V('deep'))), t: 0, begun: true }; begins = false; named = null; held = null; visit.began = again(visit.began, story.at); save(visit); }   // the name that was clicked to go there is not pointed at any more
  if (held !== null) Object.assign(story, { at: held, t: 0 }); else story.t += dt;
  if (story.at < last ? story.t > STAY + GO : story.at === last ? story.t > STAY : story.t > ALL) Object.assign(story, { at: story.at > last ? 0 : story.at + 1, t: 0 });
  const active = story.at <= last ? story.at : null, going = story.t - STAY;
  if (active !== null) pace[active] = 1;
  /* on its way down; or, just arrived or pointed at, what this layer is a piece of */
  const linked = active === null ? null : active < last && going > 0 ? { i: active, show: 1, grow: smooth(0, 1, going / (GO - 0.2)) } : active > 0 && (held !== null || story.t < 0.7) ? { i: active - 1, show: 1, grow: 1 } : null;
  return { active, linked, pace };
}

/* the page's room for the picture: under the question and over the caption, clear of the names; while reading, its plate.
   At the whole stack the pile stands left of the middle, for the story has its column beside it */
let floor = 0, listed_ = 0, lowest_ = 0, foundAt = '', words_ = 0;   // floor: where the picture ends. At one address it only ever gives way: were it to follow every line that comes and goes, the picture would move under the hand that changed them
let gives = null;   // on the way between a plate and what is inside it, where other words of another height come: how far the floor goes to them in this frame, once; else null
const small = () => size[0] <= 900, flat = () => !small() && size[1] <= 760, lying = () => small() && size[1] <= 480 && size[0] > size[1] * 1.3, midOf = open => (small() ? size[0] / 2 : mix(size[0] * 0.385, size[0] / 2, open));
/* the words at a layer hang from one line, with room under them for what is said once a hand has changed something (kit/did.js): that comes there, and nothing over it moves */
function hang(H, stands) {
  const high = q => { const e = caption.querySelector(q); return e.hidden ? 0 : e.offsetHeight; }, waits_ = frame.races() && !high('.did'), at = small()
    ? H - frame.controls() - (high('.did') ? 1 : 10) - (waits_ ? Math.max(0, sick() ? 112 - high('.probe') : (H < 760 ? 77 : 88) - high('.lead')) : 0)   // while something is wrong what comes there is what was read, and what a repair did
    : H - (flat() ? 82 : 92) - (waits_ ? Math.max(12, (flat() ? 78 : 88) - high('.lead') - high('.telling')) : 0), top = Math.round(at - caption.offsetHeight);
  const was = words_;
  words_ = lying() ? 40 : stands ? Math.min(words_, top) : top;
  document.body.style.setProperty('--words', `${words_}px`); document.body.classList.add('hangs');
  if (flat() && words_ !== was) frame.measure();   // no name lies on them where they stand now, nor keeps off where they stood
}
function roomFor(open, { read, ask, plate: cut }) {
  const [W, H] = size, place = foundAt && V('made') !== aim.made ? foundAt : `${here().address}|${W}|${H}`;
  const stands = place === foundAt && stay > 0.5 && read < 0.02;   // on a phone the page takes the room of the slider: what gave way to it comes back with the picture
  if (open > 0.5) hang(H, stands);
  const foot = lying() ? H - 58 : caption.getBoundingClientRect().top;   // a phone that lies on its side has the picture at the left and all words at the right (kit/style.css)
  if (!(open === 0 && place === foundAt && !caption.querySelector('.did').hidden)) lowest_ = stands ? Math.min(lowest_, foot) : foot;   // at the whole stack what a move did is said in the place of other words, and the pile stays; in the first moments the words of the place before may still stand there
  foundAt = place;
  floor = floor ? floor + (lowest_ - floor) * (gives ?? 0.12) : lowest_;
  if (gives) gives = 0;
  listed_ += ((seeks() || wonders() ? 64 : 0) - listed_) * 0.12;   // on a narrow page the names of the layers stand beside the plate while something is wrong; else three of them do, for which 26 px are enough (kit/spine.js)
  const pile = small() ? [84 + listed_ * 0.5, 72, W - (comes_() ? 30 : 8), floor - 8] : [midOf(0) - W * 0.24, 46, midOf(0) + W * 0.24, floor - 10], plate = small() ? [40 + Math.max(26, listed_), 126, W - 12, floor - 8] : [205, flat() ? 100 : 128, W - 205, floor - (flat() ? 6 : 14)];
  if (!small()) plate[3] = Math.min(plate[3], H - (flat() ? 266 : 346));   // room for what is said once a hand has changed something, so that the picture stays where it is under it
  if (lying()) { pile.splice(0, 4, 92, 40, W * 0.5 - (comes_() ? 24 : 6), H - 8); plate.splice(0, 4, 46 + Math.max(26, listed_), 84, W * 0.5 - 8, floor); }
  if (small() && !lying() && V('all')) pile[3] = mix(pile[3], H * 0.44, V('all'));   // what is still open is a list under it there
  const look = pile.map((v, i) => mix(v, plate[i], open));
  const into = (from, c, by) => { if (!c) return from; const pad = Math.min(c[2] - c[0], c[3] - c[1]) * 0.05; return from.map((v, i) => mix(v, c[i] + (i < 2 ? pad : -pad), by)); };
  return into(look, cut, read);
}
/* a view of the stack ({ wide, high, tilt, turn, center }) as a camera that fits it there */
const fitted = (f, r) => { return { ...f, span: wideOf() / Math.min((r[2] - r[0]) / f.wide, (r[3] - r[1]) / f.high) }; };
const ask_ = () => smooth(0, 1, V('ask'));
function lookAt(f, r, by = 1) {
  const [W, H] = size;
  stage.setCamera({ span: f.span * by, center: f.center, tilt: clamp(f.tilt + dials.value('tilt'), 0.12, 1.45), turn: f.turn + dials.value('turn'), shade: 0.8, aside: [(r[0] + r[2]) / 2 / W - 0.5, (r[1] + r[3]) / 2 / H - 0.5] });
}
/* where somebody stands beside the Mind (places/plates/caller.js) there is more to see */
const sightOf = i => { const v = viewOf(i); return i === 0 && comes_() ? { ...v, wide: 132, center: [9, v.center[1], 0] } : v; };
const over = (f, i) => ({ ...f, center: [f.center[0], f.center[1] + stack.yOf(i), f.center[2]] });

/* while machines change: { before, after: whose plates lie in the pile, all the old and all the new; of: whose each layer is by now;
   mix: how far an open plate has changed; front: at which layer the wave is, counted from the top; now: the layer it changes }.
   A layer that is the same in both is the other's as soon as the wave has gone by, and those over the first when it is over */
function changing(open, deep) {
  const a = V('made'), f = V('swap'), all = m => Array(COUNT).fill(m);
  if (comes === null || !f) return { before: all(a), after: null, of: all(a), mix: 0, now: null };
  if (open > 0.5) return { before: all(a), after: all(comes), of: all(f > 0.5 ? comes : a), mix: smooth(0.12, 0.88, f), now: Math.round(deep) };
  const list = between(a, comes), first = list[0], front = mix(first - 1, list.at(-1) + 1, f);
  return { before: all(a), after: all(comes), of: LAYERS.map((_, i) => (i < first ? f > 0.96 : front > i) ? comes : a), mix: f, front, now: list.findLast(i => i < front + 0.6) ?? first, first, last: list.at(-1), down: comes > 0 };
}

/* on the stack: the pile, or one plate; between two plates the lower one lies at the upper one's door, small, and the
   view goes down into it. Returns the names on it, where each plate's own name stands, and what is told beside it */
let t = 0, stoodIn = null;   // stoodIn: the room its plate had last, for what turns into it (places/fold/index.js)
function drawStack(dt, { up, aside, under: u = 0, hold = false, bent = false }) {
  const open = V('open'), deep = V('deep'), e = smooth(0, 1, open), r = stoodIn = roomFor(e, aside), clear = v => smooth(0.5, 1, v), c = changing(open, deep), low = Math.floor(deep), f = deep - low;
  stack.group.visible = true; room.visible = false;
  stage.setStyle(paper);
  kit.applyStyle(paper, 0);
  kit.heat.value = 0; kit.bevel.value = 0.22;
  /* which layer moves: at the whole pile the one the story is at, or the one that changes; else the one that is open */
  const other = differs(), held = named ?? (resting() ? null : overPlate), told = tellStory(dt, { telling: !all && open === 0 && up === 1 && c.now === null && !other.length && !words.isOpen() && V('apart') > 0.98 && !still, held });
  if (open > 0) { told.active = aim.open ? Math.round(aim.deep) : Math.round(deep); told.pace = told.pace.map((_, i) => (i === low || i === Math.ceil(deep) || i === told.active ? 0.8 : 0)); }
  else if (c.now !== null) { told.active = c.now; told.pace[c.now] = 0.7; /* what changed above is why this one has to */
if (c.down && c.front > c.first && c.front < c.last) { const i = Math.floor(c.front); told.linked = { i, show: 1, grow: smooth(0, 0.8, c.front - i) }; } }
  if (all && open === 0) told.pace.fill(0);   // what is still open is looked at while everything stands still
  else if (question.now()) told.pace.fill(0);   // while a question is open its layer waits
  if (!drag) stack.point(open === 0 ? c.now ?? (other.length ? other : pair ?? held) : open < 0.6 && aim.open ? Math.round(aim.deep) : null, words.isOpen() ? 17 : 5);
  stack.tick(dt, { still, pace: told.pace, linked: told.linked, busy: waits[0].busy / 100, road: setIn(aim.made).road / ROAD, push: pushOf(dials.value('supply')) / pushOf(DIALS.supply.max), clock: waits[0].pace, made: waits.at(aim.made || 1).busy / 100, set: sick() ? { ...asItIs(), answers: needOf(caller()).n, serves: 8, idle: !seeks() && caseOf(ill.id).off.includes('blocks'), ...ills() } : setIn(aim.made), strange: seeks() && !caseOf(ill.id).pairs, hottest: waits[BENEATH].hottest, of: c.after ? [c.before, c.after] : [c.before], troubles: MACHINES.map((_, m) => (sick() || all ? -1 : trouble(m))), need: comes_() ? { id: caller(), met: sick() ? complaint(ill.id, ill.tried).met : need.taken && servedAt(madeNow()).met } : null });
  feel.tick(dt);
  const labels = [], push = bent ? 1 : 1 - 0.4 * smooth(0, 1, 1 - up);   // going in, the view presses on toward the plate; one that turns into its Idea stays as large as it is
  if (f < 1e-4 || open < 1) {
    const i = Math.round(deep), a = fitted(size[0] <= 900 ? { ...PILE, wide: PILE.wide * 1.05, high: PILE.high * 1.05, center: [1.5, ...PILE.center.slice(1)] } : PILE, r),   // on a phone there is little beside it, and whoever needs a machine stands there
      b = over(fitted(sightOf(i), r), i), span = Math.exp(mix(Math.log(a.span), Math.log(b.span), e)), view = { open: e, at: i, apart: V('apart'), frame: forward ? 1 - V('near') : 1, leave: Math.max(136, 1.38 * size[1] / wideOf() * b.span / Math.cos(b.tilt)) };   // leave: how far the others go, out of the page before the words come, however high it is
   
    lookAt(open === 0 ? a : { span, tilt: mix(a.tilt, b.tilt, e), turn: mix(a.turn, b.turn, e), center: a.center.map((c, k) => mix(c, b.center[k], e)) }, r, push);
    lean(dt, aside.plate);
    if (open === 0 && up === 1) settle(dt, still, ...size);
    const w = clear(open) * clear(up) * clear(Math.abs(2 * V('swap') - 1)), id = LAYERS[i].id, m = madeNow();
    stack.show({ ...view, of: c.of });
    if (w > 0.02) {
      const names = labelsOf(id, MACHINES[m].id);
      /* while one looks for what is wrong, on a small page, no name lies on the words: they are what there is to read */
      for (const n of stack.names(i)) if ((n.name !== 'caller' || asksIn(m)) && !(sick() && small() && ['layers', 'looks'].includes(n.name))) labels.push(n.name === 'caller' ? { id: 'caller', text: whoIs(), is: 'does', do: () => (ill && !ill.left ? (ill.taken ? (ill = { ...ill, taken: false, left: true }, keepCase(ill)) : bring(ill.id, true)) : serve(!need.taken)), at: n.at, w } : n.door ? { id: n.id, text: word(`${LAYERS[i + 1].id}.rail`), is: 'door', at: n.at, w } : { id: n.name, text: names[n.name].replace(/\{(\w+)\}/g, (_, k) => numbers[k]), at: n.at, down: n.down, w });
    }
    const pins = labels.map(l => ({ ...l, px: stage.project(...l.at) })), ends = LAYERS.map((_, k) => stack.cornersOf(k).map(c => stage.project(...c) ?? [0, 0]));
    /* the plates change where they lie: the pile with the old ones, and over it the pile with the new, down to where the wave is */
    if (c.after && c.mix > 0 && c.mix < 1 && !hold && !u) {
      const high = k => 1 - (ends[k][0][1] + ends[k][1][1]) / 2 / size[1], step = (high(0) - high(COUNT - 1)) / (COUNT - 1);
      stack.show({ ...view, of: c.before }); stage.render({ hold: true }); stack.show({ ...view, of: c.after });
      stage.render(c.front === undefined ? { under: 1 - c.mix } : { under: 1, edge: high(0) - step * c.front, soft: step * 0.75 });
    }
    else stage.render({ hold, under: u });
    return { labels: pins, ends, active: told.active, of: c.of, old: c.front === undefined ? [] : between(V('made'), comes).filter(i => c.of[i] !== comes), to: comes, link: null };   // old: the layers that are still to change: what was said of them goes before the new is said
  }
  /* between two plates */
  const A = fitted(sightOf(low), r), B = fitted(viewOf(low + 1), r), of_ = c.before;
  stack.show({ only: low, open: 1, at: low, of: of_ });
  const { at: door, scale } = stack.doorOf(low), s = smooth(0, 1, f) * 0.35 + f * 0.65;
  const span = Math.exp(mix(Math.log(A.span), Math.log(B.span * scale), s)), g = (A.span - span) / (A.span - B.span * scale), end = door.map((v, k) => v + scale * B.center[k]);
  const eye = { span, center: A.center.map((c, k) => mix(c, end[k], g)), tilt: mix(A.tilt, B.tilt, s), turn: mix(A.turn, B.turn, s) }, show = smooth(0.42, 0.8, f);
  const land = where => landing.draw(low ? null : where, f, span / A.span, { at: door, scale });   // the mind's work goes along, onto the machine
  if (show < 1) { land(0); lookAt(over(eye, low), r); stage.render({ hold: show > 0 }); }
  if (show > 0) { stack.show({ only: low + 1, open: 1, at: low + 1, of: of_ }); lookAt(over({ ...eye, span: span / scale, center: eye.center.map((c, k) => (c - door[k]) / scale) }, low + 1), r); land(1); stage.render({ under: 1 - show }); }
  landing.draw(null);
  return { labels, ends: null, active: null, of: of_, link: { text: downOf(LAYERS[low].id, MACHINES[of_[low]].id), w: smooth(0.22, 0.4, f) * smooth(0.9, 0.72, f) } };   // once the words of the one have gone, and before those of the other come
}

/* inside: the chip, its wires, the gate and the switch, at the mix of levels the dial is at. into: 0 at the stack, 1 inside */
const adding = zoom => Math.abs(zoom - WAY.blocks) < 0.004;   // at the Block, where one adder comes out of the city
let wantNow = [0, 0], flared = 0, flare = 0, ons = [0, 0], held = false;
function drawInside(dt, now, { into, aside, under: u = 0 }) {
  stack.group.visible = false; room.visible = true;
  const zoom = dials.value('zoom'), level = dials.value('level'), weights = weightsAt(level), heat = dials.value('heat'), style = quieted(styleAt(weights), heat);
  if (aside.fades) for (const k of ['sky', 'edge']) style[k] = style[k].map((v, i) => mix(v, paper[k][i], aside.fades));   // it goes into the paper its plate lies on
  kit.heat.value = heat;
  kit.beat.value = still ? 0 : now / 1000;
  /* which place is in view: the gate down to halfway toward the switch, then the switch */
  const toSwitch = smooth(ZG, 1, zoom), atGate = zoom < (ZG + 1) / 2, near = smooth(ZG - 0.08, ZG, zoom);
  /* at the gate the camera moves first and the picture changes under it: up above before the cut comes down, and
     down to the side before the hills rise */
  const camAt = level < 1 ? smooth(0, 0.65, level) : level < 2 ? level : 2 + smooth(0, 0.55, level - 2);
  const fG = frameAt(gateView.frames, weightsAt(camAt)), fS = frameAt(view.frames, weights);
  const f = { span: Math.exp(mix(Math.log(fG.span), Math.log(fS.span), toSwitch)), tilt: mix(fG.tilt, fS.tilt, toSwitch), turn: mix(fG.turn, fS.turn, toSwitch), center: fG.center.map((c, i) => mix(c, fS.center[i], toSwitch)) };
  /* from the switch on to the atoms: its front is cut away first, and the view goes in at the edge of its middle sheet */
  const toAtom = clamp((zoom - 1) / (END - 1), 0, 1), opened = smooth(0.02, 0.4, toAtom), bared = smooth(0.42, 0.68, toAtom);
  if (toAtom > 0) {
    const narrow = Math.exp(mix(Math.log(f.span), Math.log(atomView.span), smooth(0, 1, toAtom) * 0.4 + toAtom * 0.6)), g = (f.span - narrow) / (f.span - atomView.span), turned = smooth(0, 0.8, toAtom);
    Object.assign(f, { span: narrow, center: f.center.map((c, i) => mix(c, atomView.center[i] - (i === 1 ? 0.62 * smooth(1, 1.7, size[1] / size[0]) : 0), g)), tilt: mix(f.tilt, atomView.tilt, turned), turn: mix(f.turn, atomView.turn, turned) });
  }
  /* the zoom sets the width of the picture down to the gate; from there the places' own frames do */
  const span = zoom < ZG ? spanAt(zoom) * (f.span / VIEW.gate) ** near : f.span;
  /* from far off the lens is stopped down, and grain too fine to see is left out */
  style.dof *= mix(0.35, 1, smooth(ZG - 0.06, ZG, zoom));
  style.fog *= mix(1, 2.4, smooth(2.02, 2.35, level) * smooth(2.98, 2.7, level) * near);   // on the way to the idea the neighbours step back, and what stays the same stands clear
  style.fog *= mix(0.6, 1.15, smooth(0.1, 0.2, zoom)) * mix(1, 0.7, smooth(0.52, 0.57, zoom) * smooth(0.68, 0.6, zoom));   // the piece of wiring stands clear, so it needs no haze to calm it
  const pose = poseAt(zoom), one = adding(zoom) ? level : 0, came = smooth(0.2, 1.7, one);
  style.fog *= mix(1, 0.25, came);
  stage.setStyle(style);
  kit.applyStyle(style, smooth(2500, 500, span) * smooth(8, 90, span));
  const center = [f.center[0] * near, mix(focusAt(span), f.center[1], near), f.center[2] * near];
  /* the question stands above the picture, so the picture leaves it room, most of all where it is tall */
  const { read, ask, cut } = aside, away = 1 - (1 - read) * (1 - ask), above = (1 - away) * mix(0.05, 0.17, smooth(0.5, 0.56, zoom) * smooth(0.68, 0.62, zoom));
  const [W, H] = size, c = cut ?? [0, 0, lying() ? W * 0.52 : W, H], fitted_ = b => Math.max(0.5, wideOf() / Math.min(b[2] - b[0], (b[3] - b[1]) / 0.7));
  let fit = mix(1, read ? fitted_(c) : 1, read);
  /* seen from above, moving the aim down moves nothing on the page; where the page is tall and its foot full of words the picture is moved itself */
  const lifted = 0.42 * (1 - Math.cos(f.tilt * near)) * smooth(1, 1.7, H / W) * (1 - away) * wideOf() / H;
  /* coming in from the stack, the view settles from a little further off. The caption takes the foot of the page, so the picture sits a little above the middle */
  stage.setCamera({ span: span * (1 + above) * fit * (1 + 0.5 * (1 - smooth(0, 1, into))), aside: [(c[0] + c[2]) / 2 / W - 0.5, (c[1] + c[3]) / 2 / H - 0.5 + 0.3 * above - lifted], center: [center[0], center[1] - span * 0.085 * Math.max(1, 1.6 * H / W) * (1 - away), center[2]], tilt: clamp(mix(pose.tilt, f.tilt, near) + dials.value('tilt'), 0.12, 1.45), shade: mix(1.5, 0.9, near), turn: mix(pose.turn, f.turn, near) + dials.value('turn') });

  /* the inputs wait for a hand, where the level shows time slowed */
  const wants = level > 1.3 ? hand ?? (atGate ? [1, 0] : [0, 0]) : [0, 0];
  wantNow = wants;
  ons = ons.map((v, i) => v + (wants[i] - v) * (still ? 1 : 1 - Math.exp(-dt / 0.09)));
  /* one adder takes the room the words leave it, with its names at its right */
  const inset = [8, 8, -8, -8];
  const roomOf = (beside = 168) => {   // beside: the pixels its names take at its right, on the plate of the page
    const foot = roomFor(1, { read: 0, ask: 0 })[3], page = lying() ? [46, 84, W * 0.5 - 8, H - 58] : small() ? [36, 142, W - 18, foot] : [255, 172, W - 170, foot], p = aside.plate, edge = p && (p[2] - p[0]) * 0.03, names = p && (small() ? edge * 1.5 : Math.max(beside === 168 ? edge * 8 : 0, beside));
    const held = p ? page.map((v, i) => mix(v, p[i] + [edge, edge, -names, -edge][i], read)) : page;
    return held;
  };
  const made = madeNow(), sum = one ? adderView(roomOf(), { made, most: W * (small() ? 1 : 0.635), least: W * 0.45 * (1 - away), middle: W / 2, unit: wideOf() }) : null;
  if (sum) { const eye = stage.seen(), to = (v, w) => v.map((x, i) => mix(x, w[i], came)); stage.setCamera({ ...eye, span: Math.exp(mix(Math.log(eye.span), Math.log(sum.span), came)), aside: to(eye.aside, [sum.at[0] / W - 0.5, sum.at[1] / H - 0.5]), center: to(eye.center, sum.center), tilt: mix(eye.tilt, clamp(sum.tilt + dials.value('tilt'), 0.12, 1.45), came), turn: mix(eye.turn, sum.turn + dials.value('turn'), came) }); }
  /* a place that stands by itself brings its own camera */
  for (const g of aside_) g.visible = true;
  aside_ = [];
  let across = span, alone = 0, bent = false, edge = null;
  for (const p of own) {
    const v = p.update({ zoom, level, made, weights, style, heat, dt, still, held: held || !!question.now(), into, away, small: small(), size, unit: wideOf(), room: roomOf(p.beside), wider: (1 + above) * fit, close: close?.id ?? null, set: setIn(aim.made), pull, values: numbers, wait: waits[0], plate: { group: stack.plate(Math.round(V('deep'))).g, room: stoodIn } });
    if (!v) continue;
    const eye = stage.seen(), to = (a, b) => (b === undefined ? a : mix(a, b, v.by)), all = (a, b) => (b ? a.map((x, i) => mix(x, b[i], v.by)) : a), log = (a, b) => Math.exp(mix(Math.log(a), Math.log(b), v.by));
    across = log(across, v.span);
    stage.setCamera({ ...eye, span: log(eye.span, v.span * (1 + above) * fit * (1 + 0.5 * (1 - smooth(0, 1, into)))), aside: all(eye.aside, v.aside), center: all(eye.center, v.center && [v.center[0], v.center[1] - (v.aside ? 0 : v.span * 0.085 * Math.max(1, 1.6 * H / W) * (1 - away)), v.center[2]]), tilt: to(eye.tilt, v.tilt === undefined ? undefined : clamp(v.tilt + dials.value('tilt') * (v.turns ?? 1), 0.12, 1.45)), turn: to(eye.turn, v.turn === undefined ? undefined : v.turn + dials.value('turn') * (v.turns ?? 1)), shade: v.shade ?? eye.shade });
    alone = Math.max(alone, Number(v.alone ?? 0)); bent ||= !!v.bent; edge = v.edge ?? edge;
  }
  const on = ons[0], want = atGate ? wants[0] * wants[1] : wants[0];   // what changes with it: at the gate, whether the output wire is filled
  const supply = dials.value('supply'), push = pushOf(supply), hill = hillAt(on, push), height = stage.camera.position.y - center[1];
  lean(dt, aside.plate);
  const top = smooth(0.4, 0.95, level), bend = smooth(1.05, 1.95, level);
  const power = clamp((supply - DIALS.supply.min) / (DIALS.supply.max - DIALS.supply.min), 0, 1);
  chip.update({ span, height, style, pixels: H, power, fates: answer.fates, ours, heat, job, need: heat > 0 ? lowestOf() : null, dt, still, leave: Math.max(smooth(0.3, 0.8, smooth(ZG, 1, zoom)), smooth(0.1, 0.5, one ? 0 : level)), rest: smooth(0.2, 1.3, one) });
  adder.update({ level: one, made, pace: waits[0].pace, dt, still, held: held || !!question.now(), wide: sum?.wide ?? 0, deep: sum?.deep ?? 1, heat, each: (dials.value('supply') / DIALS.supply.max) ** 2 });
  /* the heat of a flip, where it is made: it flares at the switch that carries the current, and fades */
  if (want !== flared) { flared = want; flare = 1; }
  flare *= Math.exp(-dt / 0.55);
  const each = (supply / DIALS.supply.max) ** 2, step = v => Math.round(v * 20) / 20, moves = level > 1.3, X = SIZE.gatePitch / 2;
  const spots = heat > 0 ? { others: moves ? 0 : step(0.8 * each), at: [[-X, 0, 0], ...(atGate ? [[-X, SIZE.rowPitch, 0], [X * 3, SIZE.rowPitch, 0], [X, 0, step(each * (moves ? (want ? flare : 0) : 0.6))], [X * 3, 0, step(each * (moves ? (want ? flare : 0) : 1))], [X, SIZE.rowPitch, step(each * (moves ? (want ? 0 : flare) : 1))]] : [[X, 0, step(each * (moves ? 0.25 + 0.75 * flare : 1))]])] } : null;
  /* the gate stands on the switch's ground: while it is in view the ground takes the gate's cut and keeps the switch's own marks off */
  const fed = { fed: smooth(0.3, 0.5, toSwitch) * (1 - smooth(0.6, 0.95, toSwitch)), power };
  place.update(atGate
    ? { ...fed, level: 0, top, bend, melt: Math.max(0, level - 2), own: 0, weights, style, hill, on: 1, flow: 0, heat: 0, dt, camera: stage.camera, near: chip.near(), spots, rests: gate.rests(ons) }
    : { ...fed, spots, level, weights, style, hill, on, flow: on * push, heat: each, dt, camera: stage.camera, near: chip.near(), open: opened, bare: BARE * bared });
  atom.update({ show: bared, near: smooth(11, 3.6, span), style, heat, dt, still });
  gate.update({ level: atGate ? level : 0, style, on: ons, want: wants, push, supply, dt, camera: stage.camera, keep: v => { hand = v; }, shown: chip.near() * (1 - smooth(0.3, 0.8, toSwitch) > 0 ? 1 : 0), lift: toSwitch, height });
  /* a real edge is a little round; a plain section is drawn crisp */
  kit.bevel.value = edge ?? Math.max(Math.min(mix(0.45, 0.1, smooth(0.1, 0.9, level)), across * 0.012), across * 0.0012);
  const out = gate.output();
  words.clock(into < 1 ? 0 : clamp((level - 1.4) / 0.5, 0, 1), atGate ? out.reads === '1' : want === 1, atGate ? word('lab.frame.input', { a: wants[0], b: wants[1], reads: out.reads === 'neither' ? word('lab.numbers.neither') : out.reads }) : word(want ? 'lab.frame.gateOn' : 'lab.frame.gateOff'));
  if (one > 1) { const t = adder.telling(); words.clock(into < 1 ? 0 : clamp((level - 1.6) / 0.4, 0, 1), t.on, t.text); }
  { const t = own.find(p => p.holds(zoom, level, made))?.telling?.(); if (t) words.clock(into < 1 ? 0 : clamp(1 - Math.abs(level - Math.round(level)) * 2.5, 0, 1), t.on, t.text); }
  touch.tick(dt);

  /* a name belongs to its level: between two levels neither level's names are in the way */
  const clear = v => smooth(0.5, 1, v) * smooth(0.6, 1, into), pin = l => ({ ...l, w: clear(l.w), px: stage.project(...l.at) }), rule = b => ({ ...b, w: clear(b.w), a: stage.project(...b.from), b: stage.project(...b.to) });
  const sw = smooth(0.97, 1, zoom) * smooth(1.03, 1.005, zoom), aw = smooth(END - 0.02, END, zoom), gw = smooth(ZG - 0.02, ZG, zoom) * (1 - smooth(ZG + 0.005, ZG + 0.03, zoom));
  const labels = [...place.labels(weights).map(l => ({ ...l, w: l.w * sw })), ...gate.labels(weights).map(l => ({ ...l, w: l.w * gw })), ...atom.labels().map(l => ({ ...l, w: aw })), ...chip.labels(span).map(l => ({ ...l, w: l.w * (1 - came) })), ...(one ? adder.labels().map(l => ({ ...l, w: smooth(1.7, 2, one) })) : [])].map(l => ({ ...l, w: l.w * (1 - alone) })).concat(own.flatMap(p => p.labels())).map(pin).map(l => (l.beside && l.px ? { ...l, px: [l.px[0] + l.text.length * 3.5 + 14, l.px[1]] } : l)), bars = [...place.bars(weights).map(b => ({ ...b, w: b.w * sw })), ...gate.bars(weights).map(b => ({ ...b, w: b.w * gw })), ...atom.bars().map(b => ({ ...b, w: aw })), ...chip.bars(span)].map(b => ({ ...b, w: b.w * (1 - alone) })).concat(own.flatMap(p => p.bars())).map(rule);
  /* on the way from one of them to the next the two are laid over each other, seen from the same place: what is in both stays where it is */
  const seen = others.filter(g => g.visible), show = (list, v) => { for (const g of list) g.visible = v; };
  if (alone) { show(aside_ = seen, false); if (alone < 1) { stage.render({ hold: true }); show(seen, true); aside_ = []; for (const p of own) p.group.visible = false; } }
  stage.render({ under: alone > 0 && alone < 1 ? alone : u });
  return { labels, bars, span: one > 1 || bent ? null : across };
}

/* the dare over the race, by a measure, at a machine; one that is met is kept, so that the next time it asks for another layer */
function dared(id, which, tells, here) {
  const by = changed(which), now = waits[which], was = which ? waitAt(set.answers, which) : untouched, d = dareAt({ id, made: which, now, was, moved: changeIn(which), by, won: visit.won, tells, here, before: move && move.made === which && move.k !== 'answers' && by.length ? waitAt(move.before.answers, which, move.before.change) : null });
  if (d?.won) { const w = wonAs(id, which, by); if (!visit.won.includes(w)) { visit.won = again(visit.won, w); save(visit); } }
  return d;
}
/* what the last pull did, as the page says it: where there is no time to tell of, what holds the machine up now */
function onPage() {
  if (!move || move.fresh) return move?.page ?? null;
  const { made, k, why } = move, dead = waits[made].limit === 'dies' || !why;
  return move.page ??= { k, back: set[k] !== PULL[k].start, ...(dead ? { says: [word('lab.frame.trouble', { layer: word(`${LAYERS[trouble(made)].id}.rail`) }), word(`${made ? MACHINES[made].id : 'lab.frame'}.${waits[made].limit}`)] } : why) };
}
/* how the machine in view does for whoever needs one, and what they are called */
const servedAt = which => serves(need.who, waits[which]), whoIs = () => word(`lab.needs.who.${caller()}.is`);
/* what stands beside the problem: the machine that is an answer to it, if one is built after this one; else, at another than today's, the way back.
   Such a machine is met where the problem is that it answers (there), and at the whole stack */
function answerTo(which, limit, there, alone) {
  if (lawless) return { other: 0, asks: word('lab.without.back') };
  const did = changed(which), at = here().place;
  if (at === 'whole' ? did.length : did.includes(at)) return { other: which, asks: word(`lab.frame.${at === 'whole' && did.length > 1 ? 'allAsItWas' : 'asItWas'}`) };
  const next = alone || (which && !there) ? -1 : offered(which, limit, visit.met), to = next < 0 && which ? 0 : next;
  return to < 0 ? { other: null } : { other: to, asks: to ? word(`${MACHINES[to].id}.whatIf`) : word('lab.frame.back') };
}
let fresh = null;   // whoever comes back to a picture: the one thing in it whose name stands out, for they have not looked at it yet (kit/visit.js)
let askedAt = '', asksNow = null, fetched = null;   // the question over the picture, and where and why it came
let bet = null, heldBy = '', brought = new Set();   // the bet of a machine that brought it, what held the machine up when the visitor came to stand here, and the bets they brought about by hand on this visit
let beat = 0, stay = 0, standingAt = '', stoodAt = '', plate = null, plateTo = null;   // plate: where the picture stands while reading (plateAt)
let last = performance.now(), hash = '', drawnAs = [null, null], rested = 0;   // the two pictures as they were drawn last, and for how many frames nothing in them has moved
function tick(now) {
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));   // a frame's own time may lie before the page's first look at the clock
  last = now;
  if (!still && !held) t += dt;
  if (words.isOpen()) { const p = words.place(); toward(p, p.follow); plateTo = plateAt(...size); idle = 0; }
  /* a wheel that has come to rest lets the view settle: on the stack one small turn is enough to go on to the next plate */
  if (!idle && Number.isInteger(aim.deep)) rest = aim.deep;
  if (idle && now - idle > 260 && !drag && !swipe) {
    if (aim.up) { const moved = aim.deep - rest; aim.deep = Math.abs(moved) > 0.12 ? (moved > 0 ? Math.max(rest + 1, Math.round(aim.deep)) : Math.min(rest - 1, Math.round(aim.deep))) : rest; idle = 0; }
    else if (now - idle > 500) { for (const z of WAYS) if (Math.abs(aim.zoom - z) < 0.03) aim.zoom = z; if (aim.zoom < WAY.chip && !WAYS.includes(aim.zoom)) aim.zoom = onward > 0 ? WAYS.find(z => z > aim.zoom) : WAYS.findLast(z => z < aim.zoom); if (aim.zoom > 1) aim.zoom = onward > 0 ? END : 1; idle = 0;   /* between a switch and its atoms, and over the chip, there is nowhere to stand: it goes on the way the hand went, and never slips back */ }
  }
  /* the thing that is wanted, once the place it is in stands still; and one that is left behind steps back */
  if (close && (here().address !== close.address || (words.isOpen() && words.passed()))) letGo();
  if (wanted && !question.now() && here().address === wanted.address && stoodAt === wanted.address) { if (closeTo(wanted.id) || spotsNow().length) wanted = null; }
  if (!close) closer.show(null);
  words.tellThing(words.isOpen() ? close : null);
  dials.set('near', close && !question.now() && !after ? 1 : 0);   // whoever goes on from a question does not see the last story again
  carry.tick(dt, V('near'), !!wanted || !!close);
  steer();
  dials.set('heat', follow && !aim.up ? 1 : 0);
  dials.set('ask', question.open() ? 1 : 0); dials.set('all', all ? 1 : 0); lighting(dt);
  dials.tick(dt, { still, hurry: 1 + 1.4 * dials.value('read') });   // a page can be scrolled faster than a journey is worth watching
  if (swipe?.on && swipe.from !== null && aim.open && V('open') === 1) { const v = V('deep'), by = (aim.deep - v) * (1 - Math.exp(-dt / 0.06)); jump('deep', v + clamp(by, -2.5 * dt, 2.5 * dt)); }   // under a finger the way goes as the finger does, and not at a pace of its own
  const up = V('up'), open = V('open'), deep = V('deep'), zoom = V('zoom'), level = V('level'), read = V('read'), ask = V('ask'), gone = 1 - (1 - ask) ** 2, [W, H] = size;   // gone: how far the picture has drawn back for a question; it goes ahead, and the page's words come where it was
  if (down && question.worlds.now().id === down[0]) { question.root.scrollTop = down[1]; down = null; }
  if (after && !question.now() && ask < 0.05) { const to = after; after = null; if (to.startsWith('stuck:')) { trail.step(); takeUp_(...to.slice(6).split('.')); } else go(to, true); }

  /* the picture's own piece of the page: all of it while looking, a plate with a clean edge while reading */
  if (read < 0.01) plate = null;
  if (read > 0 && plateTo) plate = (plate ?? plateTo).map((v, i) => v + (plateTo[i] - v) * (still ? 1 : 1 - Math.exp(-dt / 0.14)));
  const page = plate ? [0, 0, W, H].map((v, i) => mix(v, plate[i], read)) : null, cut = page;   // a question has the page to itself: the picture goes, and only the list of layers stays
  world.style.clipPath = cut ? `inset(${cut[1].toFixed(1)}px ${(W - cut[2]).toFixed(1)}px ${(H - cut[3]).toFixed(1)}px ${cut[0].toFixed(1)}px round ${(6 * (W > 900 ? read : 0)).toFixed(1)}px)` : '';
  world.style.opacity = gone ? (1 - gone).toFixed(3) : '';
  const near = V('near'), led = (close && (close.stuck ? close.stuck.do.pull : linksOf(close.address, close.id).tries)) ?? null, tries = !aim.made || led === 'answers' || (led && led === sliderAt(close.address)) || led in changes(MACHINES[aim.made].id) ? led : null;
  document.body.style.setProperty('--near', near.toFixed(3));
  document.body.classList.toggle('near', near > 0.45);
  document.body.classList.toggle('tries', !!tries);
  closer.at(read > 0.02 ? 0 : near * (1 - Math.min(1, ask * 4)) * carry.out(), close && trail.last()?.ask ? word('lab.closer.asked') : close && trail.last() && find(trail.last().address).place !== here().place ? find(trail.last().address).place === 'whole' ? word('lab.closer.backWhole') : word('lab.closer.back', { layer: word(`${find(trail.last().address).place}.rail`) }) : '');
  document.body.style.setProperty('--ask', ask.toFixed(3));
  document.body.classList.toggle('asking', ask > 0.4 || (ask > 0 && question.mine()));   // the words over the picture are the page's title now
  document.body.classList.toggle('asked', ask > 0.4); document.body.classList.toggle('all', !!all || V('all') > 0.5);
  question.at(ask);

  /* the stack, or what is inside; for a moment both, one laid over the other. Under an open question it comes to rest, and
     is not drawn again until something moves: the hand on the question's picture has the machine to itself */
  const both = up > 0 && up < 1; gives = both && !still ? 1 - Math.exp(-dt / 0.3) : null;
  const aside = { read, ask: gone, cut, plate, fades: 0 };
  /* a true thing melts into its plate, and an Idea of the Block, the Gate or the Switch turns into it (places/fold/). Any other drawing is not the same picture seen again, and two of them
     over each other are none: the one goes, and only then the other comes, with its words */
  const turns = read < 0.01 && gone < 0.01 ? goneAt(zoom, level, madeNow()) : 0, bare = both && level > 0.3 && !turns, there_ = bare ? (up > 0.5 ? smooth(0.52, 0.9, up) : 1 - smooth(0.1, 0.48, up)) : 1;
  aside.fades = 1 - there_;
  if (stage.canvas.style.opacity !== String(+there_.toFixed(3))) stage.canvas.style.opacity = +there_.toFixed(3);
  rested = ask === 1 && dials.settled() ? rested + 1 : 0;
  if (rested < 24) drawnAs = [up > (bare ? 0.5 : 0) ? drawStack(dt, { up, aside, hold: both && !bare, bent: !!turns }) : null, up < 1 && !(bare && up > 0.5) ? drawInside(dt, now, { into: 1 - up, aside, under: both && !bare ? 1 - smooth(0.2, turns || 0.75, 1 - up) : 0 }) : null];
  const [A, B] = drawnAs;
  if (!B) words.clock(0, false, '');
  tell();

  /* where this is, and what may be trusted here: always on screen */
  const which = up === 1 && open < 1 ? aim.made : madeNow(), c = up > 0.5 ? onStack(open, deep, which) : standing(zoom, level, follow, which), here_ = PLACES.find(p => p.id === c.place), said = wordsAt(c.address), fill = s => s.replace(/\{(\w+)\}/g, (all, k) => numbers[k] ?? all);
  words.show(c, up > 0.5 ? STACK : LEVEL_IDS[Math.round(level)] in placeAt(zoom).levels ? LEVEL_IDS[Math.round(level)] : c.level);   // passing one that is not built here, it is still the one before
  const settled_ = up === 1 && (open === 0 || open === 1) && Number.isInteger(deep) && V('made') === aim.made && !V('swap');
  const whole = c.place === 'whole', problem = trouble(which), limit = waits[which].limit;
  document.body.classList.toggle('whole', whole);
  ways.at(LAYERS[aimed()]?.id ?? null, aim.made ? MACHINES[aim.made].id : null, words.isOpen() && !question.now() && words.reads().leaf !== 'whole' ? words.reads().leaf : null); ways.shows(all || question.now() ? 'asks' : words.isOpen() ? { works: 'works', made: 'made', open: 'asks' }[words.reads().part] ?? null : 'works'); ways.reading(question.now() ? question.reads() : words.isOpen());
  document.body.classList.toggle('stack', up > 0.5);
  document.body.classList.toggle('unreal', !!lawless);
  document.body.classList.toggle('changing', up > 0.5 && V('made') !== aim.made);
  /* where the machine is held up is said at that layer, on its plate and inside it */
  if (move && ((words.isOpen() ? words.leftBehind() : c.address !== move.at) || (!pressing && set[move.k] === move.from))) move = null;
  /* it is said once the hand lets go; from then on it goes with the hand, for it may not speak of another road than the picture shows. Where the hand began there is nothing to say */
  if (move?.fresh && ('why' in move || (!pressing && now - move.on > 350))) { const why = whyAt({ ...move, now: { answers: set.answers, change: changeIn(move.made) } }); move = { ...move, fresh: false, page: null, why: why && set[move.k] === move.from ? { ...why, says: [] } : why }; }
  if (sick() && !seeks() && !wonders() && up > 0.5) { if (!aim.open) ill.told ||= open < 0.05; else if (ill.told && settled_) { ill = null; keepCase(null); } }   // it is right again, and they have said so: whoever goes on from there has today's machine back
  if (!ill && !need.taken && whole && settled_ && visit.helped.length && nextCase()) ill = { id: nextCase().id, taken: false, seen: [], tried: [], pairs: [] };
  if (whole && !need.taken && !need.sent && (!ill || ill.left) && visit.helped.at(-1) === need.who) serve(false, whoComes(visit.helped, batch, serves_));   // whoever has just been helped does not ask again: somebody else does, also where a case was brought and left
  const wrong_ = sick() && up > 0.5 && !which && !all;
  if (looking && (!wrong_ || !settled_ || looking.place !== c.place)) looking = looking.place === c.place && wrong_ ? looking : null;
  if (looking) { looking.u += still ? 1 : dt / 2.2; if (looking.u >= 1) { ill.seen = [...ill.seen.filter(p => p !== looking.place), looking.place]; ill.lit = performance.now(); looking = null; keepCase(ill); } }
  if (wrong_ && !whole && settled_ && ill.pairs.length && !ill.seen.includes(c.place) && pairAt(ill.id, c.place, ill.pairs.at(-1), partsAt(c.place))?.odd) tryHere(ill.pairs.at(-1));   // the two numbers in hand go along, and what they show here is seen
  document.body.classList.toggle('ill', wrong_); document.body.classList.toggle('seeks', wrong_ && (seeks() || wonders()));   // once it is right, and known why, the list of layers is as ever
  const comes = asksIn(which) && up > 0.5, building = wrong_ || (comes && need.taken), served = building && !wrong_ ? servedAt(which) : null, didTell = move?.why && !lawless && waits[move.made].limit !== 'dies' && !(whole && building) ? move.why : null;
  const calling = whole && comes && !building;   // somebody has come and asks: nothing else is offered or dared beside it
  if (served?.met && settled_ && visit.helped.at(-1) !== need.who) { visit.helped = again(visit.helped, need.who); save(visit); }
  const yours_ = which === BENEATH ? { own: 1, ...experiment(), ways: set.ways, answers: set.answers, high: set.high } : null;
  const begins = building && !wrong_ && !whole && !served.met && !moved(which).length;   // whoever builds for somebody and has set nothing yet: where they come to, it is said and shown what a hand can take hold of. Said until what the hand did stands in its place
  words.hand(begins || (building && !wrong_ && !served.met && move?.at === c.address) ? handAt(need.who, c.address) : '');
  const brings = ill && !ill.left && !need.taken && (wrong_ || (whole && comes && !didTell)) ? { who: caller(), wrong: ill.id, fresh: wrong_ && !ill.seen.length, open: wrong_ && wonders(), ...(wrong_ && complaint(ill.id, ill.tried)) } : null;
  words.probe(wrong_ && !whole ? readingAt(c.place) : null);
  words.need(brings ? (whole ? brings : null) : whole && comes && (building || !didTell) ? { who: need.who, ...served, ...(building && { sent: !!need.sent, link: yours_ }) } : null, brings ? (!whole && settled_ ? brings : null) : !whole && building && settled_ ? { who: need.who, ...served } : null);
  words.moved(words.isOpen() ? onPage() : didTell, pressing);
  document.body.classList.toggle('told', !bet && !whole && (!!didTell || (up > 0.5 && !which && changed().includes(c.place))));
  words.yours(whole && !which && !wrong_ && moved().length ? yoursAs() : null, whole && building, whole && wrong_ ? word(`lab.cases.${ill.id}.whose`) : null);
  words.betting(!!bet && c.address === bet.at, !!bet?.moved);
  const has_ = !!served?.quick;   // it is quick enough for them, so that it is held up somewhere is no complaint of theirs, and only the way back stands there
  words.rests(has_ || ((up > 0.5 || which) && Object.values(changes(MACHINES[which].id)).includes(c.place)));   // where a hand can bring a line about the problem, its room is there before
  const mine_ = !!which || moved().includes(sliderAt(c.address));   // here stands the slider that changed it, so here it can be put back, inside too
  /* inside a layer the slider may be another layer's, and a pull may bring the problem to a third: then that is said here too, where the hand is */
  const went = !which && !whole && up <= 0.5 && moved().length > 0 && here_.layer !== problem && !changed().includes(c.place) && troubleAt(0, untouched.limit) !== LAYERS[problem].id;
  words.trouble(wrong_ ? null : went || mine_ || up > 0.5 || here_.layer === problem || changed().includes(c.place) ? { changed: !has_ && !which && changed().includes(c.place), still: !which && !whole && changed().includes(c.place) && troubleAt(0, untouched.limit) === LAYERS[problem].id, went: !has_ && went, here: !has_ && !whole && here_.layer === problem, many: !whole && !need.taken && sliderAt(c.address) !== 'answers' && set.answers > 1 && limit !== 'dies' ? set.answers : null, layer: word(`${LAYERS[problem].id}.rail`), why: word(`${which ? MACHINES[which].id : 'lab.frame'}.${limit}`), rule: up > 0.5 && !building && ruleOf(limit) && word(`lab.without.ask.${ruleOf(limit)}`), wanted: lawless || building ? null : wantedAt(which, set.answers, limit, changeIn(which)), gone: lawless && { is: word(`lab.without.${lawless}`), kind: word(`lab.without.kind.${lawless}`) }, whole: whole && !has_, home: mine_ || (has_ && changed(which).length > 0), ...(up > 0.5 || which || changed().includes(c.place) ? answerTo(which, limit, whole || here_.layer === problem, calling) : { other: null }) } : null);
  { if (settled_ && firstAt !== null) firstAt = firstAt === undefined || firstAt === c.address ? c.address : null;
    const { ways, own = 1, lent } = (whole ? !building : up > 0.5 && firstAt !== null) && which === BENEATH ? experiment() : {}; words.experiment(ways ? { own, ways: set.ways, answers: set.answers, high: set.high, lent } : null); }

  /* stay at a place a little, and the browser keeps that you have been there */
  const settled = up > 0.5 ? up === 1 && (open === 0 || open === 1) && Number.isInteger(deep) && V('made') === aim.made && !V('swap') : up === 0 && zoom === aim.zoom && Number.isInteger(level) && level === aim.level && V('made') === aim.made && !V('swap');
  stoodAt = settled ? c.address : '';   // it has been drawn here, and stands still
  if (c.address !== standingAt || !settled) { standingAt = c.address; stay = 0; fresh = null; } else if (!words.isOpen() && !question.now()) {
    const was = stay; stay += dt;
    if (was <= 0.6 && stay > 0.6 && !close) fresh = freshAt(visit, c.address, frame.named());
    if (was <= 1.6 && stay > 1.6) { visit.met = again(visit.met, c.address); save(visit); }
  }
  focus.tick(dt, settled && !wanted);
  if (settled && !question.now() && !words.isOpen()) voice(words.heard());
  frame.setFollow(V('heat') * (1 - Math.min(1, ask * 4.5)));
  words.keeps(wrong_ ? `${word('lab.cases.keeps')} ${word('lab.frame.guess', { what: word(`lab.cases.${ill.id}.guess`) })}` : `${fill(said.keeps)} ${word('lab.frame.guess', { what: fill(said.guess) })}`);
  frame.setLevel(up, level, builtAt(up > 0.5 ? here_ : placeAt(zoom), which), (up < 1 ? 1 : smooth(0.4, 1, open)) * (1 - Math.min(1, read * 2)) * (1 - Math.min(1, near * 2)));
  /* the spine: which layer, between two of them too; inside, the wires lie between Block and Gate */
  const k = Math.max(0, layerOf(zoom)), next = LAYERS[k + 1]?.zoom, wires = up <= 0.5 && here_.layer === undefined ? word(`${here_.id}.rail`) : '';
  const beside_ = nextTo = whole ? null : [here_.layer === undefined ? k : here_.layer - 1, (here_.layer ?? k) + 1], step_ = i => (LAYERS[i] ? { i, name: word(`${LAYERS[i].id}.rail`) } : null);   // the layers over and under this one; from the wires between two of them, those two
  words.steps(step_(beside_?.[0]), whole ? '' : word(`${c.place}.rail`), step_(beside_?.[1]));
  const did = changed().length > 0, mineAt = changed(), old_ = A?.old ?? [], eye = differs(), gathered = up < 1 ? 1 : Math.max(smooth(0, 1, open), smooth(0, 0.8, Math.max(ask, small() ? 0 : read))), of_ = A?.of ?? Array(COUNT).fill(which), ends = A?.ends ?? null, column = ends && !small() ? Math.max(...LAYERS.map((_, i) => stage.project(...stack.edgeOf(i))?.[0] ?? 0)) + (comes_() ? 92 : 54) : null, stuck = of_.findIndex((m, i) => trouble(m) === i && (V('made') === aim.made ? m === which : true));
  const home_ = question.now() ? LAYERS.findIndex(p => p.id === HOME_OF[question.now()]) : null;   // a big question stands at a layer of its own, whatever lies behind it
  spine.update({ gathered, ends, foot: floor, column: column !== null && W - column > 250 ? column : null, at: home_ !== null ? home_ : up > 0.5 ? deep : next === undefined ? k : k + clamp((zoom - LAYERS[k].zoom) / (next - LAYERS[k].zoom), 0, 1), problem: wrong_ || all || question.now() ? -1 : stuck, there: !whole && here_.layer === stuck, ...(wrong_ && { seen: LAYERS.flatMap((p, i) => (ill.seen.includes(p.id) ? [i] : [])), odd: seeks() ? LAYERS.flatMap((p, i) => (ill.seen.includes(p.id) && seenAt(ill.id, p.id, partsAt(p.id)).odd ? [i] : [])) : wonders() ? [] : null }), show: (1 - Math.min(1, Math.max(small() || (whole && !question.now()) ? read : 0, small() ? ask * 1.5 : 0) * 3)) * smooth(0.55, 1, V('apart')) , width: up > 0.5 || level > 2.5 ? '' : wide(B.span), wires, named: question.now() ? livesIn(question.now()) : all && !aim.open && held_() ? livesIn(held_()) : open < 0.5 ? (eye.length ? eye : named ?? overPlate) : null, active: A?.active ?? null, within: up < 0.5, ways: home_ === null ? beside_ : [home_ - 1, home_ + 1], takes: LAYERS.map((p, i) => (wrong_ ? { much: ill.seen.includes(p.id) ? seenAt(ill.id, p.id, partsAt(p.id)).note : '', of: '', new: false } : eye.includes(i) ? { ...takesNow(p.id, eyed), new: true } : { ...takesNow(p.id, of_[i]), old: old_.includes(i), new: MACHINES[of_[i]].changes.includes(p.id) || (!of_[i] && mineAt.includes(p.id)), mine: changed(of_[i]).includes(p.id) })) });
  open_.at({ w: smooth(0.45, 1, V('all')) * (1 - Math.min(1, ask * 2.4)) * (1 - Math.min(1, read * 3)) * (1 - Math.min(1, near * 3)) * (up === 1 ? 1 - Math.sin(Math.PI * open) : 0), layer: aim.open ? Math.round(deep) : null, held: held_(), ends, column, top: caption.getBoundingClientRect().top, small: small() });
  const stands_ = sliderAt(c.address), what = tries ?? stands_ ?? 'supply';
  frame.setControl({ rests: whole && !lawless && set.answers === 1 && !changed(which).length, none: !tries && !stands_, stopped: up < 0.5 && own.some(p => p.stops?.()), races: what === 'answers' || MACHINES.some(m => what in changes(m.id)), moved: changed(which).length > 0, several: moved(which).includes('share') || waits[which].share > 1 || (whole && waits.some(w => w.share > 1)), what, v: set[what], all: set, beside: inReal, changed: did && withWhat(moved(), set), note: (whole ? moved(which).length > 1 : moved(which).length > 0 && !moved(which).includes(what)) ? null : PULL[moved(which).includes(what) ? what : move && move.made === which && moved(which).includes(move.k) ? move.k : moved(which).at(-1) ?? what].tells?.(waits[which], { ...answer, lined: stack.plate(0).lined?.() }) ?? null, unreal: !!lawless, work: what !== 'answers' && set.answers > 1 ? set.answers : 0, dare: id => (lawless || building || calling || (whole && !changed(which).length) ? null : dared(id, which, what !== 'answers', whole || moved(which).includes(what) || !changed(which).length)), runs: { today: did && which && !whole ? null : untouched, changed: did ? waits[0] : null, ...Object.fromEntries(MACHINES.slice(1).map((m, i) => [m.id, !whole && !which && (did || up <= 0.5) ? null : { ...waits[i + 1], altered: moved(i + 1).length && (moved(i + 1).every(k => PULL[k].ages) ? 'older' : 'altered') }])) }, which: which ? MACHINES[which].id : did ? 'changed' : 'today', left: column, gathered });
  /* what one word takes here: at the whole stack the column says it, and where there is no room for one, for the layer that
     moves; go to a layer or into it, and its line comes along */
  const teller = !whole ? here_.layer ?? null : small() ? A?.active ?? null : null;
  const told_ = (!whole && which && here_.layer === problem) || (!which && up <= 0.5 && (follow || went || here_.layer === problem || mineAt.includes(c.place)));   // inside, where the problem or the heat is told, that is enough to read
  words.tell(!wrong_ && !told_ && !(up < 0.5 && what === 'carries') && (teller || (whole && teller === 0)) ? { layer: LAYERS[teller].id, ...takesNow(LAYERS[teller].id, old_.includes(teller) ? A.to : of_[teller], whole ? 'takes' : 'alone') } : null);
  words.linked(A?.link?.text ?? '', (A?.link?.w ?? 0) * (1 - Math.min(1, read * 3)));
  words.stand(midOf(gathered));
  document.body.style.setProperty('--beside', column === null ? '600px' : `${Math.round(2 * (column - midOf(0)) - 24)}px`);   // at the whole stack the words end before the column begins
  /* one big question stands over the picture where the visitor stands still; what they are doing may bring up another */
  const doing = up > 0.5 ? 'looking' : follow ?? (answer.passes ? 'looking' : 'broken'), stands = !whole && (up > 0.5 ? settled : Math.abs(zoom - here_.zoom) < 0.012);
  if (whole && settled) askedAt = '';   // whoever comes back to a layer from the whole meets another one there
  const short = up <= 0.5 || (c.place === 'mind' && asksIn(which));   // inside the picture has the most to say, between two layers too, and where somebody stands and asks for a machine: a long question waits there in the story of a thing (lab/things.js)
  /* on the plate where the machine is held up, the question behind that */
  const lies = up > 0.5 && stands && !lawless && here_.layer === problem, now_ = `${c.address} ${limit}`;
  if (!stands) heldBy = '';
  if (bet && c.address !== bet.at) { bet = null; askedAt = ''; }
  /* what somebody was once stuck on is met first, with its thing lit; the big question behind it stands there once that was taken up */
  little = up > 0.5 && settled && !whole && !all && !which && !lawless && !wrong_ && !read && tookAt !== c.place ? openAt(c.place, visit.stuck) : null; if (settled && tookAt && tookAt !== c.place) tookAt = ''; if (!little) litLittle = 0;
  if (stands && !bet && heldBy !== now_ && !little) {
    const moved = heldBy.startsWith(`${c.address} `), b = lies && !building ? betAt(MACHINES[which].id, limit, visit.bets, moved && !brought.has(`${which}.${limit}`)) : null;
    if (b) { if (moved) brought.add(`${which}.${limit}`); bet = { ...b, at: c.address, moved }; asksNow = b.q; visit.bets = again(visit.bets, b.key); visit.heard = again(visit.heard, b.q); save(visit); }
    heldBy = now_;
  }
  if (stands && !bet && (askedAt !== `${c.place} ${doing}` || (short && isLong(asksNow)))) { askedAt = `${c.place} ${doing}`; asksNow = askAt(c.place, doing, visit.heard, short); if (asksNow) { visit.heard = again(visit.heard, asksNow); save(visit); } }
  const came_ = up > 0.5 && !which && !bet ? lastAt(c.place, visit.stuck) : null;
  if (came_ && !little) asksNow = came_.q[0];
  if (asksNow !== fetched) { fetched = asksNow; question.ready(asksNow); }
  frame.setQuestion(whole || building || all ? null : little ? `stuck:${little[1].id}` : asksNow, whole || building || little || all ? null : bet, !lawless && !!bet?.key.endsWith(`.${limit}`), stands && !after && c.address === here().address ? (1 - Math.min(1, read * 2)) * (1 - Math.min(1, near * 2.5)) * (question.mine() ? 1 : 1 - Math.min(1, ask * 4.5)) : 0);
  document.body.style.setProperty('--read', read.toFixed(3));
  /* while the picture is on its way between plates the words step aside, and stand again where it stops */
  const way = up > 0 && !still ? Math.max(Math.sin(Math.PI * open), Math.abs(Math.sin(Math.PI * deep)) * (open === 1 ? 1 : 0)) : 0;
  document.body.style.setProperty('--said', ((1 - smooth(0.12, 0.6, way) * (1 - Math.min(1, read * 2)))).toFixed(3));
  document.body.style.setProperty('--told', (both && !still && read < 0.01 ? (up > 0.5 ? smooth(0.52, 0.85, up) : 1 - smooth(0.08, 0.42, up)) : 1).toFixed(3));   // and between a plate and what is inside it, the words go with the picture they belong to
  caption.classList.toggle('goes', way > 0.35 || (both && !still && read < 0.01 && up > 0.25 && up < 0.65));   // words that go are not pressed any more
  const labels = [...(A?.labels ?? []), ...(B?.labels ?? [])];
  if (lit && A && open === 0) for (const [layer, piece, to] of LIT[lit]) { const { address, id } = splitThing(to), a = find(address), bs = pieceOn([layer, piece]); if (!bs.length) continue; const mid = k => (Math.min(...bs.map(b => b[k])) + Math.max(...bs.map(b => b[k + 1]))) / 2, at = [mid(0), Math.min(Math.max(...bs.map(b => b[3])), Math.min(...bs.map(b => b[2])) + 22), mid(4)]; labels.push({ id: `lit-${layer}`, text: part(layer, piece, numbers).name, is: 'does', do: () => go(to), at, px: stage.project(...at), w: smooth(0.4, 1, litBy) * smooth(0.6, 1, V('all')) * (1 - ask_()) }); }
  /* a name leads to its thing; close to one, only the names of what it touches are left */
  for (const l of labels) {
    if (l.is === 'door' || l.is === 'token' || l.is?.startsWith('does')) {
      /* words that lie on a thing step back with it, and stay as long as it is meant */
      const meant = l.is === 'token' && forward && [forward.id, ...forward.touches].includes(thingNamed(l.id) ?? l.id) && l.px && l.px[0] < besideStory(plate)[2];
      if (!meant) l.w *= 1 - near;
      continue;
    }
    l.thing = thingNamed(l.id);
    if (near > 0 && forward && !((l.thing === forward.id ? !(l.on && forward.rounds.length) && beside(l.at, forward.piece.box) : forward.touches.includes(l.thing)) && l.px && l.px[0] < besideStory(plate)[2])) l.w *= 1 - near;
  }
  { const l = fresh && labels.find(l => l.thing === fresh); if (l) l.fresh = true; }
  doing_ = labels.filter(l => l.is?.startsWith('does'));
  frame.setLabels(labels, plate && cut, small() ? [...spine.taken(), ...grips.taken()] : spine.taken());
  frame.setBars((B?.bars ?? []).map(b => ({ ...b, w: b.w * (1 - near) })), plate && cut);
  { const g = settled && up > 0.5 && !whole && !all && !close && (read < 0.02 || read > 0.98) && ask < 0.02 && !lawless && !wrong_ ? stack.grip(deep) : null; grips.tick(g?.k === stands_ ? g : null, g ? stack.yOf(deep) : 0, g ? set[g.k] : null, dt); }
  grips.light(frame.slider.matches(':focus-visible'), begins);
  if (ask) frame.hush(); else if (++beat % 3 === 0) look();
  words.layerLit(words.isOpen() && open === 0 ? overPlate : null);

  const readName = () => { const { leaf, part } = words.reads(); return `${READ}${leaf === 'whole' ? '' : `-${leaf}${part === 'works' ? '' : `-${part}`}`}`; };
  const name = question.now() ? `#ask-${question.now()}${question.reads() ? '-read' : ''}` : words.isOpen() ? readName() : all ? (settled ? `${ASKS}${whole ? '' : `-${c.place}`}${close?.address === c.address ? `.${close.id}` : ''}` : hash) : settled ? nameOf(c) + (close?.address === c.address ? `.${close.id}` : '') : up === 0 && !aim.up && level === 0 && V('made') === aim.made && !words.isOpen() ? nameOf(c) : hash.startsWith('#ask-') || hash.startsWith(READ) ? nameOf(here()) : hash;
  if (name !== hash && trail.named(name)) hash = name;
  window.__lab.frames++;
}
const loop = now => { tick(now); requestAnimationFrame(loop); };

{ const f = fatesAt; for (let v = Math.round(DIALS.supply.min * 100); v <= Math.round(DIALS.supply.max * 100); v++) { const i = f(v / 100).fates.indexOf(0); if (i >= 0) { ours = i; break; } } }
ask();
window.__lab = { ready: true, gateAt: ZG, followed, all: () => ({ all, lit, by: litBy }), wrong: () => ill && { ...ill, looking: !!looking }, words, question, batch, adder, close: () => close, look: (x, y) => { pointer = x === null ? null : [x, y]; look(); return under && { name: under.name, line: under.line, act: under.act ?? null }; }, click: () => act(under?.act), frames: 0, dials, stage, place, chip, gate, stack, set, go, aim, project: (...p) => stage.project(...p), pull,
  /* for the look check: be at an address at once, or at a zoom and a level inside */
  be(to) { const { address, id } = splitThing(to); letGo(); travel(address); wanted = id ? { address, id } : null; dials.jump('near', 0); dials.jump('apart', 1); for (const k of ['up', 'open', 'deep', 'made', 'zoom', 'level']) dials.jump(k, aim[k]); dials.jump('swap', 0); comes = null; dials.jump('heat', follow ? 1 : 0); },
  at(zoom, level = 0, what = null) { follow = what; dials.jump('heat', what ? 1 : 0); Object.assign(aim, { up: 0, open: 1, deep: Math.max(0, layerOf(zoom)), zoom, level, made: 0 }); for (const k of ['up', 'open', 'deep', 'made', 'zoom', 'level']) dials.jump(k, aim[k]); dials.jump('swap', 0); comes = null; },
  /* set the clock, and hold it there */
  clockAt(v, hold = false) { t = v; held = hold; } };
/* whoever comes from where things are made sees the first picture at once, with the thing standing forward: the page that is left turns into this one */
if (came.near) { dials.jump('apart', 1); for (let n = 0; n < 4; n++) { tick(performance.now()); if (close) dials.jump('near', 1); } }
requestAnimationFrame(loop);
