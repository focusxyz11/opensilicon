/* The spine: the names of the eight layers, always on the page. At the whole stack each name stands beside its plate, with
   a line on what the layer is. Go into one and the same names gather at the left, each with a small plate, and a mark
   says where you are, between two layers too. So wherever a visitor is, they see the whole, where in it they stand, and
   where the problem is now. In another machine the layers it has changed are named in blue, and say what they are now. On a narrow page the small plates stay and the names step aside for the picture. */

import { LAYERS, MACHINES } from '../lab/atlas.js';
import { lineOf, word } from '../words/index.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const mix = (a, b, t) => a + (b - a) * t;
const ROW = 42, LEFT = 40;

/* onGo(i): to a layer; onHome(): to the whole stack; onOver(i or null): a name is pointed at */
export function createSpine(host, { onGo, onHome, onOver }) {
  const root = el('nav', 'spine'), mark = el('i', 'spine-mark'), across = el('span', 'spine-across'), home = el('button', 'spine-home', word('lab.frame.whole'));
  root.setAttribute('aria-label', word('lab.frame.spine'));
  home.type = 'button';
  home.addEventListener('click', onHome);
  const names = LAYERS.map((p, i) => {
    const b = el('button', 'spine-name'), line = el('span', 'spine-line', word(`${p.id}.line`));
    b.type = 'button';
    b.append(el('i'), el('b', '', word(`${p.id}.rail`)));
    b.addEventListener('click', () => onGo(i));
    for (const [e, on] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) b.addEventListener(e, () => onOver(on ? i : null));
    root.append(b, line);
    return { b, line, wide: 0, high: 0 };
  });
  let shown = '';
  root.append(home, mark, across);
  host.append(root);
  const measure = () => names.forEach(n => { n.wide = n.b.offsetWidth; n.high = n.line.offsetHeight; });
  document.fonts?.ready.then(measure);
  new ResizeObserver(measure).observe(host);
  measure();
  return {
    root,
    /* gathered: 0 beside the plates, 1 at the left; ends: for each plate, where its left and its right corner lie on the
       page; at: which layer, between two of them too; problem: the layer it is at; show: 0 to 1; width: how wide the
       picture is, in words, inside a layer; wires: standing between two layers; named: what is being pointed at; machine: its id; moving: how much its plates are passing by just now, so that the words step back */
    update({ gathered, ends, at, problem, show, width, wires, named, machine, moving = 0 }) {
      if (machine !== shown) {
        shown = machine;
        const changes = MACHINES.find(m => m.id === machine).changes;
        names.forEach((n, i) => { n.line.textContent = lineOf(LAYERS[i].id, machine); for (const e of [n.b, n.line]) e.classList.toggle('new', changes.includes(LAYERS[i].id)); });
        measure();
      }
      const W = host.clientWidth, H = host.clientHeight, small = W <= 900, row = small ? 34 : ROW, left = small ? 12 : LEFT, top = (small ? H * 0.38 : H * 0.47) - 3.5 * row, k = mix(1, small ? 0.62 : 0.8, gathered), here = Math.round(at);
      root.style.opacity = show.toFixed(3);
      root.inert = show < 0.5;
      names.forEach((n, i) => {
        const [l, r] = ends?.[i] ?? [[0, 0], [0, 0]], x = mix(l[0] - (small ? 8 : 22) - n.wide, left, gathered), y = mix(l[1] - 4, top + i * row, gathered);
        n.b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateY(-50%) scale(${k.toFixed(3)})`;
        n.b.style.setProperty('--g', gathered.toFixed(3));
        n.b.style.opacity = (1 - 0.75 * moving).toFixed(3);
        n.b.classList.toggle('hot', i === problem);
        n.b.classList.toggle('over', named === i);
        n.b.setAttribute('aria-current', gathered > 0.5 && here === i && !wires ? 'true' : 'false');
        const room = W - r[0] - 40;
        n.line.style.maxWidth = `${Math.max(60, Math.min(300, room))}px`;
        n.line.style.opacity = room < 110 ? '0' : Math.max(0, (1 - gathered * 2.2) * (1 - moving)).toFixed(3);
        n.line.style.transform = `translate(${(r[0] + 22).toFixed(1)}px, ${(r[1] + 2).toFixed(1)}px) translateY(-50%)`;
        n.line.classList.toggle('hot', i === problem);
      });
      mark.style.opacity = across.style.opacity = Math.max(0, gathered * 2 - 1).toFixed(3);
      mark.style.transform = `translate(${left - 17}px, ${(top + at * row).toFixed(1)}px)`;
      home.style.opacity = Math.max(0, gathered * 2 - 1).toFixed(3);
      home.inert = gathered < 0.5;
      home.style.transform = `translate(${small ? 20 : left}px, ${(small ? 25 : top - row * 1.15).toFixed(1)}px) translateY(-50%)`;
      const said = wires ? `${word('lab.frame.wires')} · ${width}` : width;
      if (across.textContent !== said) across.textContent = said;
      across.style.transform = `translate(${(left + 12 + k * (wires ? Math.max(names[Math.floor(at)].wide, names[Math.ceil(at)].wide) : names[here].wide)).toFixed(0)}px, ${(top + at * row).toFixed(1)}px) translateY(-50%)`;
    }
  };
}
