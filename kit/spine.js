/* The spine: the eight layers by name, always on the page. At the whole stack each name stands at the left of its plate,
   and at the right, in one column, what one word takes there: read from the top, that column is one story, and it is what
   joins the layers. The layer that is moving just now is the one that stands out. Go into a layer and the names gather
   at the left, each with a small plate, and a mark says where you are, between two layers too. Beside the name where the
   machine is held up that is said, wherever you are. In another machine what has changed is blue. On a narrow page the
   column steps aside for the picture, and of the names all but the one of the layer in view and the two
   beside it; a finger laid on the list brings out all the names: slide along it, let go, and you are there. While something
   is wrong they stay out there, each with what was found at it, for then one goes from any layer to any other. */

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
  let heldAt = 0, stood = [];   // stood: where the names were in the last moments, [when, their heights]. While they move, a press is meant for the one that was seen under it, not for the next that has come there
  const meant = (e, i) => { const now = performance.now(), then = stood.findLast(([at]) => now - at > 220) ?? stood[0], y = e.clientY - host.getBoundingClientRect().top; return e.detail && then && Math.abs(then[1][i] - names[i].y) > 2 ? then[1].reduce((a, v, k) => (Math.abs(v - y) < Math.abs(then[1][a] - y) - 1 ? k : a), i) : i; };
  held.addEventListener('click', () => onGo(heldAt));
  const names = LAYERS.map((p, i) => {
    const b = el('button', 'spine-name'), take = el('button', 'spine-take'), much = el('b'), of = el('span'), called = el('b', '', word(`${p.id}.rail`)), note = el('em');
    b.type = take.type = 'button';
    take.tabIndex = -1;
    take.append(much, of);
    called.append(note); b.append(el('i'), called);
    for (const x of [b, take]) { x.addEventListener('click', e => { if (e.detail) x.blur(); onGo(meant(e, i)); }); for (const [e, on] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) x.addEventListener(e, () => onOver(on ? i : null)); }
    /* from the lab to where things are made, and back, each name goes to its own place (kit/style.css, "flight") */
    b.style.viewTransitionName = `layer-${i}`; take.style.viewTransitionName = `take-${i}`; take.style.viewTransitionClass = 'words';
    root.append(b, take);
    return { b, take, much, of, note, name: called, wide: 0, said: '', swap: 0 };
  });
  root.append(home, mark, across, held);
  host.append(root);
  /* a finger on the list of a narrow page: the layer it lies at, or null */
  let held_ = null, listed = 0, homeWide = 0, rows = { top: 0, row: 1, on: false };
  const under = e => Math.max(0, Math.min(names.length - 1, Math.round((e.clientY - rows.top) / rows.row)));
  root.addEventListener('pointerdown', e => { if (!rows.on || !e.target.closest('.spine-name')) return; held_ = under(e); root.setPointerCapture(e.pointerId); });
  root.addEventListener('pointermove', e => { if (held_ !== null) held_ = e.clientX > 220 ? -1 : under(e); });
  for (const ev of ['pointerup', 'pointercancel']) root.addEventListener(ev, e => { if (held_ === null) return; const to = held_; held_ = null; if (ev === 'pointerup' && to >= 0) { listed = performance.now(); onGo(to); } });
  root.addEventListener('click', e => { if (performance.now() - listed < 500) e.stopPropagation(); }, { capture: true });   // the click that comes after it has been answered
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
  const wordOf = (i, problem, isNew, found) => { const v = [word(`${LAYERS[i].id}.rail`), found, i === problem && word('lab.frame.held'), isNew && word('lab.keys.changed')].filter(Boolean).join(', '); if (names[i].called !== v) { names[i].called = v; names[i].b.setAttribute('aria-label', v); } };   // not by its colour alone
  let beside_ = '', shown = { k: 1, left: 0, out: false, plate: null };
  return {
    root,
    /* where the list at the left stands, for the names in the picture to keep off it: its names, each with what was found there, and where a name is not seen its mark. And on a narrow page the plate of that layer, by its corners */
    taken: () => (shown.out ? names.map((n, i) => { const y = rows.top + i * rows.row, note = n.note.offsetWidth, wide = !n.aloft && getComputedStyle(n.b.lastChild).opacity > 0.1 ? Math.max(n.wide, note && n.wide - n.note.parentNode.offsetWidth + note) : 40; return { x0: 0, x1: shown.left + 4 + wide * shown.k, y0: y - 11, y1: y + (note ? 22 : 11) }; }).concat(shown.plate ?? []) : []),
    /* gathered: 0 beside the plates, 1 at the left; ends: for each plate, where its left and its right corner lie on the
       page; column: where the column begins, from the left, or null where there is no room for it; at: which layer, between
       two of them too; problem: the layer it is at, or -1; show: 0 to 1; width: how wide the picture is, in words, inside a
       layer; foot: where the words begin, on a narrow page, or null where they are not in the way; there: the layer in view is the one it is at, and its caption says so; wires: the name of the wires it stands at, between two layers, or ''; named: what is being pointed at, or all that is other in the machine that is; active: the layer that moves just now,
       or null when none is singled out; odd, seen: while something is wrong, the layers where that shows, or null once it is right, and those looked at; takes: for each layer { much, of, new, old: it is said of the machine that goes, and is not read any more }; ways: the layers over and under this one, by their numbers, or null; within: inside a layer the picture fills the page, so on a narrow one only the layer in view keeps its name, and that goes up beside the way back to the stack, or it lies on the picture; the wires have no name there, and the layers over and under them keep theirs */
    update({ gathered, ends, foot = null, column, at, problem, there, show, width, wires, named, active, takes, ways = null, within = false, odd = null, seen: seen_ = null }) {
      const W = host.clientWidth, H = host.clientHeight, small = W <= 900, lying = small && H <= 480 && W > H * 1.3, high = !small ? 0 : Math.max(seen_ ? (lying ? 102 : 128) : 0, lying ? 70 : foot === null ? H * 0.345 - 119 : Math.min(H * 0.345 - 119, foot - 20 - 7 * 17)), row = lying ? Math.min(34, (H - (seen_ ? 70 : 80) - high) / 7) : small ? (foot === null ? 34 : Math.max(17, Math.min(34, (foot - 20 - high) / 7))) : ROW, left = small ? 12 : LEFT, top = small ? high : H * 0.47 - 3.5 * row, list = small && held_ !== null, k = mix(1, list ? 0.95 : small ? 0.78 : 0.8, gathered), here = Math.round(at), out = Math.max(0, gathered * 8 - 7);   // what stands beside the names comes once they have arrived
      if (`${ways}` !== beside_) { beside_ = `${ways}`; names.forEach((n, i) => { n.b.classList.toggle('up', ways?.[0] === i); n.b.classList.toggle('down', ways?.[1] === i); }); measure(); }   // their arrows take room
      const eyes = Array.isArray(named), told = (eyes ? named[0] : named) ?? active ?? problem;   // in the column one line is told in full, the others say how much
      rows = { top, row, on: small && gathered > 0.99 }; shown = { k, left, out: show > 0.5 && gathered > 0.99, plate: small && ends?.[here]?.length > 3 ? [{ corners: ends[here] }] : null };
      root.classList.toggle('listing', list);
      root.style.opacity = show.toFixed(3);
      root.inert = show < 0.5;
      const apart = ends && gathered < 1 ? Math.min(...ends.slice(1).map((e, i) => e[0][1] - ends[i][0][1])) : row, tall = Math.round(Math.max(16, Math.min(40, apart)));   // a finger's room ends halfway to the next name
      names.forEach((n, i) => {
        if (n.tall !== tall) { n.tall = tall; n.b.style.height = `${tall}px`; }
        const [l, r] = ends?.[i] ?? [[0, 0], [0, 0]], x = mix(l[0] - (small ? 8 : 22) - n.wide, left, gathered), y = mix(l[1] - 4, top + i * row, gathered), seen = column === null ? 0 : Math.max(0, 1 - gathered * 2.4);
        tell(n, takes[i], takes[i].new); n.take.classList.toggle('old', !!takes[i].old); wordOf(i, problem, takes[i].new, seen_ && takes[i].much); { const found = odd && seen_.includes(i) ? takes[i].much : ''; if (n.note.textContent !== found) n.note.textContent = found; } n.b.classList.toggle('mine', !!takes[i].mine); for (const e of [n.b, n.take]) { e.classList.toggle('odd', !!odd?.includes(i)); e.classList.toggle('open', !!seen_ && !seen_.includes(i)); }
        n.y = y;
        n.b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateY(-50%) scale(${k.toFixed(3)})`;
        n.b.style.setProperty('--g', gathered.toFixed(3));
        const aloft = small && within && !wires && !seen_ && !list;
        if (n.aloft !== aloft) { n.aloft = aloft; n.b.classList.toggle('aloft', aloft); if (aloft) homeWide = home.offsetWidth; }
        if (aloft) n.name.style.translate = `${((24 + homeWide - x) / k - 26 - 9).toFixed(1)}px ${((25 - y) / k).toFixed(1)}px`; else if (n.name.style.translate) n.name.style.translate = '';
        if (small) { const by = Math.max(0, Math.min(1, aloft ? 1 - 2.5 * Math.abs(at - i) : within ? 1.6 * (1 - Math.abs(at - i)) : 2 - Math.abs(at - i))); n.b.style.setProperty('--by', by.toFixed(3)); n.b.classList.toggle('beside', by > 0.5); }   // on a narrow page there is room for these names
        n.b.setAttribute('aria-current', gathered > 0.5 && here === i && !wires ? 'true' : 'false');
        for (const e of [n.b, n.take]) { e.classList.toggle('hot', i === problem && !(eyes && named.includes(i)));   /* what another machine does about it is no problem */ e.classList.toggle('over', eyes ? named.includes(i) : (list ? held_ : named) === i); e.classList.toggle('rests', gathered < 0.5 && active !== null && active !== i); }
        n.take.classList.toggle('tells', eyes ? named.includes(i) : told === i);
        n.take.style.opacity = seen.toFixed(3);
        n.take.style.visibility = seen > 0.02 ? 'visible' : 'hidden';
        n.take.style.transform = `translate(${(column ?? 0).toFixed(1)}px, ${((l[1] + r[1]) / 2).toFixed(1)}px) translateY(-50%)`;
      });
      { const now = performance.now(); stood = [...stood.filter(([at], k) => now - at < 500 || k === stood.length - 1), [now, names.map(n => n.y)]]; }
      for (const e of [mark, across, home, held]) e.style.opacity = out.toFixed(3);
      mark.style.transform = `translate(${left - 17}px, ${(top + at * row).toFixed(1)}px)`;
      home.inert = gathered < 0.5;
      home.style.transform = `translate(${small ? 20 : left}px, ${(small ? 25 : top - row * 1.15).toFixed(1)}px) translateY(-50%)`;
      const beside = i => left + 12 + k * names[i].wide;
      if (problem >= 0) heldAt = problem;
      held.style.visibility = problem >= 0 && !there && out > 0.02 && !small ? 'visible' : 'hidden';
      held.style.transform = `translate(${beside(heldAt).toFixed(0)}px, ${(top + heldAt * row).toFixed(1)}px) translateY(-50%)`;
      const said = wires ? `${wires} · ${width}` : width;
      if (across.textContent !== said) across.textContent = said;
      across.style.transform = `translate(${(wires ? Math.max(beside(Math.floor(at)), beside(Math.ceil(at))) : beside(here) + (problem === here && !there && !small ? held.offsetWidth + 14 : 0)).toFixed(0)}px, ${(top + at * row).toFixed(1)}px) translateY(-50%)`;
    }
  };
}
