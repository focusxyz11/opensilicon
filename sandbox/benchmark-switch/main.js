/* The design benchmark (#23): the switch at five levels, as one continuous piece. Aiming for: the standard every
   column follows, and the switch's five cells. (The island it was first entered from was taken out on 9 December
   2026: the island is a system of its own, built last.)

   This is stage/app.js with one change: a place can have a piece, an object that stands on its plinth for good and
   is redrawn by each level where it stands, instead of a drawing that is taken down and put up again between
   levels. Everything else is the lab's own: the one world, its floor, the labels, the caption, the level strip, the
   address, the engines through their contract. Places without a piece are drawn by the lab's columns as they are. */

import { parseAddress, addressOf, stepLevel } from '../../stage/address.js';
import { createLayer } from '../../stage/layer.js';
import { createWorld } from '../../stage/world.js';
import { createCaption } from '../../stage/caption.js';
import { cell, level as levelInfo, place as placeInfo, question, systemOf } from '../../kernel/grid.js';
import { LEVEL_IDS } from '../../kernel/levels.js';
import { loadEngines, enginesAt, runEngine } from '../../kernel/engines.js';
import { SPOT, poseOf as placePose } from '../../stage/camera.js';
import { createFlights, poseOf } from './piece/camera.js';
import { createControl } from './piece/control.js';
import { createSwitchPiece, LIGHTS } from './switch/piece.js';

const columns = Object.fromEntries(await Promise.all(
  ['sketch', 'dive', 'stack', 'real', 'together'].map(async s => [s, (await import(`../../columns/${s}/index.js`)).default])));
const engines = await loadEngines();

/* the one length of a move, from the tokens: words and dials move in it, the object and its camera in two of them,
   the flight in and out of a place in four */
const MOVE = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--move')) || 420;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const moves = () => (still.matches ? { word: 0, redraw: 0, flight: 0 } : { word: MOVE, redraw: MOVE * 2, flight: MOVE * 4 });

const worldHost = document.getElementById('world');
const layerHost = document.getElementById('layer');
const go = a => { location.hash = a; };
const world = createWorld(worldHost, document.getElementById('labels'));
const caption = createCaption(layerHost, world.labels);
const layer = createLayer(layerHost, { addressOf });
const control = createControl(layerHost.querySelector('.layer-strip'));
const flights = createFlights(world);
/* the switch stands at the centre of the floor from the start */
world.place.position.set(SPOT.x, SPOT.y, SPOT.z);
const pieces = { switch: createSwitchPiece({ world, caption, move: () => moves().word }) };
let current = null;   // { key, addr, view? }

const aspect = () => worldHost.clientWidth / Math.max(1, worldHost.clientHeight);
/* where a flight starts when the camera has not been told a pose yet: the stage's view of a place */
const overview = () => placePose(aspect());
/* the sun's shadows around a point: the stage's, with the shadow's offset kept in proportion to the span, so a
   thing a hand wide is shadowed as crisply as a large one */
function lightAround(point, span) {
  world.lightAround(new world.THREE.Vector3(...point), span);
  const sun = world.scene.children.find(o => o.isDirectionalLight);
  if (sun) sun.shadow.normalBias = 0.0004 * span;
}

function contextFor(addr) {
  const base = { addressOf, go, world, caption };
  if (addr.view !== 'cell') return base;
  const piece = pieces[addr.place];
  return {
    ...base,
    place: addr.place, level: addr.level,
    placeInfo: placeInfo(addr.place), levelInfo: levelInfo(addr.level),
    cell: cell(addr.place, addr.level),
    spot: SPOT,
    engines: enginesAt(engines, addr.place, addr.level),
    run: (e, input) => runEngine(e, input, addr.level),
    /* one question at a time: the one that lives at this cell */
    lights: piece ? [question(LIGHTS[addr.level])] : []
  };
}

/* every judge on the strip answers for what is set now, through its level's engine */
function judge(addr) {
  const piece = pieces[addr.place], marks = {};
  for (const l of LEVEL_IDS) {
    const e = enginesAt(engines, addr.place, l)[0];
    marks[l] = e && piece.judged(l) ? runEngine(e, piece.input(l), l).passes ?? null : null;
  }
  control.verdicts(marks);
}

function render() {
  const addr = parseAddress(location.hash);
  if (addr.view !== 'cell') { location.replace(addressOf()); return; }
  const ctx = contextFor(addr), piece = pieces[addr.place] || null;
  const key = `${addr.place}/${addr.level}`;
  layer.show(addr, ctx);
  document.title = addr.view === 'cell' ? `${ctx.placeInfo.name} · ${ctx.levelInfo.name} · Open Silicon` : 'Open Silicon';
  document.body.dataset.view = addr.view;
  document.body.dataset.piece = piece ? addr.level : '';
  if (piece) control.attach();
  if (current?.key === key) return;

  const was = current, inside = was?.addr.view === 'cell' && was.addr.place === addr.place;
  was?.view?.unmount();
  if (!piece) caption.clear();
  /* the first picture is set, not flown to; after that every change is a move */
  const { redraw, flight } = moves(), flown = was ? (inside ? redraw : flight) : 0;

  /* one place at a time on the floor: the switch shows only at the switch */
  world.place.visible = !!piece;
  if (piece) {
    piece.show(ctx, was ? redraw : 0, was && !inside ? flight * 0.75 : 0);
    control.dials(piece.dials(), (id, value) => { piece.set(id, value); control.dials(piece.dials()); judge(addr); });
    judge(addr);
    const view = piece.view(addr.level, aspect());
    flights.fly(poseOf(piece.group, view), flown, overview());
    lightAround(poseOf(piece.group, view).target, Math.max(1.2, view.r * piece.group.scale.x * 1.6));
    current = { key, addr };
    return;
  }
  /* away from the piece: it rests as built, hidden, and the lab's own columns draw the other place */
  Object.values(pieces).forEach(p => p.rest(was ? redraw : 0));
  const s = ctx.spot;
  flights.fly(placePose(aspect()), flown, overview());
  lightAround([s.x, 0, s.z], 40);
  current = { key, addr, view: columns[systemOf(addr.level)].mount(worldHost, { ...ctx, world: { ...world, place: other(s) } }) };
}
/* another place's drawing gets a layer of its own at its spot (the piece keeps the place layer) */
let otherLayer = null;
function other(s) {
  otherLayer?.removeFromParent();
  otherLayer = new world.THREE.Group(); otherLayer.position.set(s.x, s.y, s.z); world.scene.add(otherLayer);
  return otherLayer;
}

addEventListener('hashchange', render);
addEventListener('resize', () => { const c = current; if (c?.addr.view === 'cell' && pieces[c.addr.place]) flights.fly(poseOf(pieces[c.addr.place].group, pieces[c.addr.place].view(c.addr.level, aspect())), 0); });
addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea, select')) return;
  const addr = parseAddress(location.hash);
  if (addr.view !== 'cell') return;
  if (e.key === 'ArrowRight') go(addressOf(addr.place, stepLevel(addr.level, 1)));
  if (e.key === 'ArrowLeft') go(addressOf(addr.place, stepLevel(addr.level, -1)));
});
render();
