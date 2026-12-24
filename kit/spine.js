/* The spine: the eight layers by name, always on the page. At the whole stack each name stands at the left of its plate,
   and at the right, in one column, what one word takes there: read from the top, that column is one story, and it is what
   joins the layers. The layer that is moving just now is the one that stands out. Go into a layer and the names gather
   at the left, each with a small plate, and a mark says where you are, between two layers too. Beside the name where the
   machine is held up that is said, wherever you are. In another machine what has changed is blue. On a narrow page the
   small plates stay and the names and the column step aside for the picture; the caption tells the story there. */

import { LAYERS } from '../lab/atlas.js';
import { word } from '../words/index.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const mix = (a, b, t) => a + (b - a) * t;
const ROW = 42, LEFT = 40;

/* onGo(i): to a layer; onHome(): to the whole stack; onOver(i or null): a name is pointed at */
export function createSpine(host, { onGo, onHome, onOver }) {
  const root = el('nav', 'spine'), mark = el('i', 'spine-mark'), across = el('span', 'spine-across'), held = el('button', 'spine-held', word('lab.frame.held')), home = el('button', 'spine-home', word('lab.frame.whole'));
  root.setAttribute('aria-label', word('lab.frame.spine'));
  for (const b of [home, held]) b.type = 'button';
  home.addEventListener('click', onHome);
  let heldAt = 0;
  held.addEventListener('click', () => onGo(heldAt));
  const names = LAYERS.map((p, i) => {
    const b = el('button', 'spine-name'), take = el('button', 'spine-take'), much = el('b'), of = el('span');
    b.type = take.type = 'button';
    take.tabIndex = -1;
    take.append(much, of);
    b.append(el('i'), el('b', '', word(`${p.id}.rail`)));
    for (const x of [b, take]) { x.addEventListener('click', () => onGo(i)); for (const [e, on] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) x.addEventListener(e, () => onOver(on ? i : null)); }
    /* from the lab to where things are made, and back, each name goes to its own place (kit/style.css, "flight") */
    b.style.viewTransitionName = `layer-${i}`; take.style.viewTransitionName = `take-${i}`; take.style.viewTransitionClass = 'words';
    root.append(b, take);
    return { b, take, much, of, wide: 0, said: '', swap: 0 };
  });
  root.append(home, mark, across, held);
  host.append(root);
  const measure = () => names.forEach(n => { n.wide = n.b.offsetWidth; });
  document.fonts?.ready.then(measure);
  new ResizeObserver(measure).observe(host);
  measure();
  /* what stands in the column changes with a short fade, one line at a time; a number that a hand is moving changes at once */
  const tell = (n, t, isNew) => {
    const key = `${t.much}|${t.of}|${isNew}`;
    if (n.said === key) return;
    const at = n.said, put = () => { n.much.textContent = t.much; n.of.textContent = t.of; for (const e of [n.b, n.take]) e.classList.toggle('new', isNew); n.take.classList.remove('away'); };
    n.said = key;
    clearTimeout(n.swap);
    if (!at || at.slice(at.indexOf('|')) === n.said.slice(n.said.indexOf('|'))) { put(); return; }
    n.take.classList.add('away');
    n.swap = setTimeout(put, 320);
  };
  return {
    root,
    /* gathered: 0 beside the plates, 1 at the left; ends: for each plate, where its left and its right corner lie on the
       page; column: where the column begins, from the left, or null where there is no room for it; at: which layer, between
       two of them too; problem: the layer it is at, or -1; show: 0 to 1; width: how wide the picture is, in words, inside a
       layer; there: the layer in view is the one it is at, and its caption says so; wires: standing between two layers; named: what is being pointed at; active: the layer that moves just now,
       or null when none is singled out; takes: for each layer { much, of, new } */
    update({ gathered, ends, column, at, problem, there, show, width, wires, named, active, takes }) {
      const W = host.clientWidth, H = host.clientHeight, small = W <= 900, row = small ? 34 : ROW, left = small ? 12 : LEFT, top = (small ? H * 0.38 : H * 0.47) - 3.5 * row, k = mix(1, small ? 0.62 : 0.8, gathered), here = Math.round(at), out = Math.max(0, gathered * 8 - 7);   // what stands beside the names comes once they have arrived
      root.style.opacity = show.toFixed(3);
      root.inert = show < 0.5;
      names.forEach((n, i) => {
        const [l, r] = ends?.[i] ?? [[0, 0], [0, 0]], x = mix(l[0] - (small ? 8 : 22) - n.wide, left, gathered), y = mix(l[1] - 4, top + i * row, gathered), seen = column === null ? 0 : Math.max(0, 1 - gathered * 2.4);
        tell(n, takes[i], takes[i].new);
        n.b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateY(-50%) scale(${k.toFixed(3)})`;
        n.b.style.setProperty('--g', gathered.toFixed(3));
        n.b.setAttribute('aria-current', gathered > 0.5 && here === i && !wires ? 'true' : 'false');
        for (const e of [n.b, n.take]) { e.classList.toggle('hot', i === problem); e.classList.toggle('over', named === i); e.classList.toggle('rests', gathered < 0.5 && active !== null && active !== i); }
        n.take.style.opacity = seen.toFixed(3);
        n.take.style.visibility = seen > 0.02 ? 'visible' : 'hidden';
        n.take.style.transform = `translate(${(column ?? 0).toFixed(1)}px, ${((l[1] + r[1]) / 2).toFixed(1)}px) translateY(-50%)`;
      });
      for (const e of [mark, across, home, held]) e.style.opacity = out.toFixed(3);
      mark.style.transform = `translate(${left - 17}px, ${(top + at * row).toFixed(1)}px)`;
      home.inert = gathered < 0.5;
      home.style.transform = `translate(${small ? 20 : left}px, ${(small ? 25 : top - row * 1.15).toFixed(1)}px) translateY(-50%)`;
      const beside = i => left + 12 + k * names[i].wide;
      if (problem >= 0) heldAt = problem;
      held.style.visibility = problem >= 0 && !there && out > 0.02 && !small ? 'visible' : 'hidden';
      held.style.transform = `translate(${beside(heldAt).toFixed(0)}px, ${(top + heldAt * row).toFixed(1)}px) translateY(-50%)`;
      const said = wires ? `${word('lab.frame.wires')} · ${width}` : width;
      if (across.textContent !== said) across.textContent = said;
      across.style.transform = `translate(${(wires ? Math.max(beside(Math.floor(at)), beside(Math.ceil(at))) : beside(here) + (problem === here && !there && !small ? held.offsetWidth + 14 : 0)).toFixed(0)}px, ${(top + at * row).toFixed(1)}px) translateY(-50%)`;
    }
  };
}
