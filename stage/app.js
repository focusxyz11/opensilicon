/* The one stage. Everything the lab shows is drawn here: the island, or one cell by its level's column. The address
   is the only way to move. Moving between levels of one place keeps the place and swaps only the drawing, crossfaded,
   never cut; going in from the island and back out is a zoom. */

import { parseAddress, addressOf, stepLevel } from './address.js';
import { createLayer } from './layer.js';
import { cell, level as levelInfo, place as placeInfo, lightsOn, systemOf } from '../kernel/grid.js';
import { loadEngines, enginesAt, runEngine } from '../kernel/engines.js';
import island from '../island/index.js';

const columns = Object.fromEntries(await Promise.all(
  ['sketch', 'dive', 'stack', 'real', 'together'].map(async s => [s, (await import(`../columns/${s}/index.js`)).default])));
const engines = await loadEngines();

const world = document.getElementById('world');
const layer = createLayer(document.getElementById('layer'), { addressOf });
let current = null;   // { key, frame, view, addr }

function contextFor(addr) {
  const base = { addressOf, go: a => { location.hash = a; } };
  if (addr.view !== 'cell') return base;
  const here = enginesAt(engines, addr.place, addr.level);
  return {
    ...base,
    place: addr.place, level: addr.level,
    placeInfo: placeInfo(addr.place), levelInfo: levelInfo(addr.level),
    cell: cell(addr.place, addr.level),
    engines: here,
    run: (e, input) => runEngine(e, input, addr.level),
    lights: lightsOn(addr.place, addr.level)
  };
}

function render() {
  const addr = parseAddress(location.hash);
  const ctx = contextFor(addr);
  const renderer = addr.view === 'cell' ? columns[systemOf(addr.level)] : island;
  const key = addr.view === 'cell' ? `${addr.place}/${addr.level}` : 'island';
  layer.show(addr, ctx);
  document.title = addr.view === 'cell' ? `${ctx.placeInfo.name} · ${ctx.levelInfo.name} · Open Silicon` : 'Open Silicon';
  if (current?.key === key) { current.view.update(ctx); return; }

  const move = !current ? 'arrive'
    : addr.view === 'cell' && current.addr.view === 'cell' && current.addr.place === addr.place ? 'level'
    : addr.view === 'cell' ? 'in' : 'out';
  const frame = document.createElement('div');
  frame.className = `frame enter-${move}`;
  world.append(frame);
  const view = renderer.mount(frame, ctx);
  const old = current;
  current = { key, frame, view, addr };
  requestAnimationFrame(() => requestAnimationFrame(() => frame.classList.remove(`enter-${move}`)));
  if (old) {
    old.frame.classList.add(`leave-${move}`);
    setTimeout(() => { old.view.unmount(); old.frame.remove(); }, 420);
  }
}

addEventListener('hashchange', render);
addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea, select')) return;
  const addr = parseAddress(location.hash);
  if (e.key === 'Escape' && addr.view === 'cell') location.hash = addressOf();
  if (addr.view !== 'cell') return;
  if (e.key === 'ArrowRight') location.hash = addressOf(addr.place, stepLevel(addr.level, 1));
  if (e.key === 'ArrowLeft') location.hash = addressOf(addr.place, stepLevel(addr.level, -1));
});
render();
