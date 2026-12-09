/* The island: the home, where every place stands. A placeholder until #10 ports the old island (src/v2/map3d.js,
   claude/island-game-2026-12) as a 3D world of real looks only, every way in a camera move. It keeps the column
   contract (stage/contract.js) with system 'island'. */

import { PLACES } from '../kernel/places.js';

const GROUPS = [
  ['scale', 'From the atom up'],
  ['making', 'Where it is made'],
  ['machine', 'The machines, one task']
];

export default {
  system: 'island',
  mount(el, ctx) {
    const root = document.createElement('section');
    root.className = 'island';
    root.innerHTML = GROUPS.map(([kind, title]) => `
      <div class="isle">
        <p class="isle-title">${title}</p>
        <div class="isle-places">${PLACES.filter(p => p.kind === kind).map(p => `
          <a class="place${p.bar ? ' place-bar' : ''}" href="${ctx.addressOf(p.id)}" data-place="${p.id}">
            <span class="place-name">${p.name}</span>${p.bar ? '<span class="place-tag">today\'s bar</span>' : ''}
          </a>`).join('')}
        </div>
      </div>`).join('');
    el.append(root);
    return { update() {}, unmount: () => root.remove() };
  }
};
