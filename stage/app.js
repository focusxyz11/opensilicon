/* The one stage. Everything the lab shows is drawn in the one world (stage/world.js): the island, and each cell by
   its level's column. The address is the only way to move. Going into a place, the camera flies from the island to
   it; moving between levels keeps the place and the camera, and only the column's drawing changes; going home flies
   back out. Nothing is ever a cut. */

import { parseAddress, addressOf, stepLevel } from './address.js';
import { createLayer } from './layer.js';
import { createWorld } from './world.js';
import { createCaption } from './caption.js';
import { cell, level as levelInfo, place as placeInfo, lightsOn, systemOf } from '../kernel/grid.js';
import { loadEngines, enginesAt, runEngine } from '../kernel/engines.js';
import island, { build as buildIsland, spotOf, poseOf } from '../island/index.js';

const columns = Object.fromEntries(await Promise.all(
  ['sketch', 'dive', 'stack', 'real', 'together'].map(async s => [s, (await import(`../columns/${s}/index.js`)).default])));
const engines = await loadEngines();

const worldHost = document.getElementById('world');
const labelHost = document.getElementById('labels');
const go = a => { location.hash = a; };
const world = createWorld(worldHost, labelHost);
const caption = createCaption(document.getElementById('layer'), world.labels);
const layer = createLayer(document.getElementById('layer'), { addressOf });
buildIsland(world, go, addressOf);
let current = null;   // { key, view, addr }

function contextFor(addr) {
  const base = { addressOf, go, world, caption };
  if (addr.view !== 'cell') return base;
  return {
    ...base,
    place: addr.place, level: addr.level,
    placeInfo: placeInfo(addr.place), levelInfo: levelInfo(addr.level),
    cell: cell(addr.place, addr.level),
    spot: spotOf(addr.place),
    engines: enginesAt(engines, addr.place, addr.level),
    run: (e, input) => runEngine(e, input, addr.level),
    lights: lightsOn(addr.place, addr.level)
  };
}

function render() {
  const addr = parseAddress(location.hash);
  const ctx = contextFor(addr);
  const key = addr.view === 'cell' ? `${addr.place}/${addr.level}` : 'island';
  layer.show(addr, ctx);
  document.title = addr.view === 'cell' ? `${ctx.placeInfo.name} · ${ctx.levelInfo.name} · Open Silicon` : 'Open Silicon';
  document.body.dataset.view = addr.view;
  if (current?.key === key) { current.view.update(ctx); return; }

  const samePlace = addr.view === 'cell' && current?.addr.view === 'cell' && current.addr.place === addr.place;
  current?.view.unmount();
  caption.clear();
  if (!samePlace) world.clearPlace();
  if (addr.view === 'cell') {
    const s = ctx.spot;
    world.place.position.set(s.x, s.y, s.z);
    if (!samePlace) { world.flyTo(poseOf(addr.place, worldHost.clientWidth / Math.max(1, worldHost.clientHeight)), current ? 1100 : 0); world.lightAround(new world.THREE.Vector3(s.x, 0, s.z), 40); }
  } else {
    world.lightAround(new world.THREE.Vector3(), 160);
  }
  const renderer = addr.view === 'cell' ? columns[systemOf(addr.level)] : island;
  current = { key, addr, view: renderer.mount(worldHost, ctx) };
}

addEventListener('hashchange', render);
addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea, select')) return;
  const addr = parseAddress(location.hash);
  if (e.key === 'Escape' && addr.view === 'cell') go(addressOf());
  if (addr.view !== 'cell') return;
  if (e.key === 'ArrowRight') go(addressOf(addr.place, stepLevel(addr.level, 1)));
  if (e.key === 'ArrowLeft') go(addressOf(addr.place, stepLevel(addr.level, -1)));
});
render();
