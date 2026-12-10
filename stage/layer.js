/* The layer above the world (CLAUDE.md, "Designed like a game"): never objects standing in the scene. It holds the
   name, the place you are at (which opens the list of places: the way between places until the island, a system of
   its own, is built), the five levels with their judges (the level strip), and the questions lighting this cell,
   met one at a time. */

import { LEVELS } from '../kernel/levels.js';
import { PLACES } from '../kernel/places.js';
import { CELLS } from '../kernel/cells.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function createLayer(host, { addressOf }) {
  const top = document.createElement('header');
  top.className = 'layer-top';
  const strip = document.createElement('nav');
  strip.className = 'layer-strip';
  strip.setAttribute('aria-label', 'Levels');
  const light = document.createElement('aside');
  light.className = 'layer-light';
  host.append(top, strip, light);
  let lightIndex = 0;

  function show(addr, ctx) {
    const atCell = addr.view === 'cell';
    top.innerHTML = `<a class="brand" href="${addressOf()}">Open Silicon</a>` +
      (atCell ? `<span class="where"><details class="places"><summary class="where-place">${esc(ctx.placeInfo.name)}</summary>` +
        `<nav class="places-list" aria-label="Places">${PLACES.map(p => `<a href="${addressOf(p.id, addr.level)}"` +
        `${p.id === addr.place ? ' aria-current="page"' : ''}>${esc(p.name)}</a>`).join('')}</nav></details>` +
        `<span class="where-level">${esc(ctx.levelInfo.name)}</span></span>` : '');
    strip.hidden = !atCell;
    light.hidden = !atCell || !ctx.lights.length;
    if (!atCell) return;
    strip.innerHTML = LEVELS.map(l => {
      const state = CELLS[addr.place][l.id].state;
      return `<a class="lv lv-${state}${l.id === addr.level ? ' lv-on' : ''}" href="${addressOf(addr.place, l.id)}"` +
        `${l.id === addr.level ? ' aria-current="page"' : ''}>` +
        `<span class="lv-name">${esc(l.name)}</span><span class="lv-judge">${esc(l.judge)}</span></a>`;
    }).join('');
    lightIndex = Math.min(lightIndex, Math.max(0, ctx.lights.length - 1));
    if (ctx.lights.length) {
      const q = ctx.lights[lightIndex];
      light.innerHTML = `<p class="light-q">${esc(q.text)}</p>` + (ctx.lights.length > 1
        ? `<button class="light-next" type="button">${lightIndex + 1} of ${ctx.lights.length}</button>` : '');
      light.querySelector('.light-next')?.addEventListener('click', () => {
        lightIndex = (lightIndex + 1) % ctx.lights.length;
        show(addr, ctx);
      });
    }
  }

  return { show };
}
