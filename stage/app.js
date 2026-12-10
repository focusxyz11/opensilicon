/* The one stage. Everything the lab shows is drawn in the one world (stage/world.js): one place at a time, standing
   on the floor, drawn by its level's column. The address is the only way to move. Moving between levels keeps the
   place and the camera, and only the column's drawing changes; moving to another place flies the camera to it as it
   arrives. Nothing is ever a cut. Home opens the first place until the island, a system of its own, is built. */

import { parseAddress, addressOf, stepLevel } from './address.js';
import { createLayer } from './layer.js';
import { createWorld } from './world.js';
import { createCaption } from './caption.js';
import { SPOT, poseOf } from './camera.js';
import { cell, level as levelInfo, place as placeInfo, lightsOn, systemOf } from '../kernel/grid.js';
import { loadEngines, enginesAt, runEngine } from '../kernel/engines.js';

const columns = Object.fromEntries(await Promise.all(
  ['sketch', 'dive', 'stack', 'real', 'together'].map(async s => [s, (await import(`../columns/${s}/index.js`)).default])));
const engines = await loadEngines();

const worldHost = document.getElementById('world');
const go = a => { location.hash = a; };
const world = createWorld(worldHost, document.getElementById('labels'));
const caption = createCaption(document.getElementById('layer'), world.labels);
const layer = createLayer(document.getElementById('layer'), { addressOf });
const aspect = () => worldHost.clientWidth / Math.max(1, worldHost.clientHeight);
let current = null;   // { key, view, addr }

function contextFor(addr) {
  return {
    addressOf, go, world, caption,
    place: addr.place, level: addr.level,
    placeInfo: placeInfo(addr.place), levelInfo: levelInfo(addr.level),
    cell: cell(addr.place, addr.level),
    spot: SPOT,
    engines: enginesAt(engines, addr.place, addr.level),
    run: (e, input) => runEngine(e, input, addr.level),
    lights: lightsOn(addr.place, addr.level)
  };
}

function render() {
  const addr = parseAddress(location.hash);
  if (addr.view !== 'cell') { location.replace(addressOf()); return; }
  const ctx = contextFor(addr);
  const key = `${addr.place}/${addr.level}`;
  layer.show(addr, ctx);
  document.title = `${ctx.placeInfo.name} · ${ctx.levelInfo.name} · Open Silicon`;
  if (current?.key === key) { current.view.update(ctx); return; }

  const samePlace = current?.addr.place === addr.place;
  current?.view.unmount();
  caption.clear();
  if (!samePlace) {
    world.clearPlace();
    world.flyTo(poseOf(aspect()), current ? 1100 : 0);
  }
  current = { key, addr, view: columns[systemOf(addr.level)].mount(worldHost, ctx) };
}

addEventListener('hashchange', render);
addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea, select')) return;
  const addr = parseAddress(location.hash);
  if (addr.view !== 'cell') return;
  if (e.key === 'ArrowRight') go(addressOf(addr.place, stepLevel(addr.level, 1)));
  if (e.key === 'ArrowLeft') go(addressOf(addr.place, stepLevel(addr.level, -1)));
});
render();
