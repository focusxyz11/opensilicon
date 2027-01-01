/* A thing that is looked at closely, where things are made: the lab's own way of looking (kit/closer.js), for this page. The
   picture brings it forward and lets the rest step back (kit/stage.js), the view leans toward it (kit/near.js), and beside it
   stands its story: what it is, what it does just now, what would be without it; what the hand can do to it; and where else
   it is met. */

import { leanTo, blend, pieceOf } from '../kit/near.js';
import { word } from '../words/index.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const smooth = t => t * t * (3 - 2 * t);
/* a sentence in which things are named: [[words|key]] leads to the thing */
export function tied(text) {
  const out = document.createDocumentFragment();
  for (const bit of text.split(/(\[\[[^\]]+\]\])/)) {
    const m = bit.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/);
    if (!m) { if (bit) out.append(bit); continue; }
    const r = el('span', 'ref', m[1]); r.dataset.ref = (m[2] ?? m[1]).toLowerCase(); r.tabIndex = 0; r.setAttribute('role', 'button'); out.append(r);
  }
  return out;
}
export const plain = text => text.replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, '$1');

/* the story of a thing as nodes, for the panel beside the picture and for the page that is read (fab/page.js). live: what is said again whenever it changes.
   t: { key, id, name, story, now(), there(), acts: [{ says(), on, pressed() }], from: who says so, ways: [{ name, small, on }], asks: { says, on } or null, whole, onWhole } */
export function tellStory(t, say, head) {
  const live = [], nodes = [el(head, '', t.name)], button = (cls, text, on) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', on); return b; };
  const line = (cls, head, text) => { const p = el('p', cls), body = el('span'); if (head) p.append(el('b', '', head), ' '); p.append(body); let was = null; const tell = () => { const s = text(); if (s === was) return; was = s; body.replaceChildren(tied(s)); p.hidden = !s; }; tell(); live.push(tell); return p; };
  nodes.push(line('is', '', () => t.story.is));
  /* the one thing that a hand changes here, and what comes of it */
  if (t.hand) {
    const h = t.hand, row = el('label', 'hand'), input = el('input'), out = el('output');
    Object.assign(input, { type: 'range', min: h.min, max: h.max, step: h.step }); input.value = h.value(); input.addEventListener('input', () => { h.set(Number(input.value)); for (const f of live) f(); });
    row.append(el('b', '', h.name), input, out); nodes.push(row);
    live.push(() => { const s = h.says(); if (out.textContent !== s) out.textContent = s; if (document.activeElement !== input) input.value = h.value(); });
    nodes.push(line('reason', '', () => h.why));
  }
  if (t.acts.length) { const row = el('p', 'does'); for (const a of t.acts) { const b = button(a.pressed ? 'swap-to' : 'do', a.says(), a.on); live.push(() => { const s = a.says(); if (b.textContent !== s) b.textContent = s; if (a.pressed) b.setAttribute('aria-pressed', String(a.pressed())); }); row.append(b); } if (t.acts[0].pressed) row.prepend(el('span', '', say('line.exchange'))); nodes.push(row); }
  nodes.push(line('', word('lab.closer.now'), () => (t.there() ? t.now() : say('closer.absent'))));
  if (t.story.without) nodes.push(line('', word('lab.closer.without'), () => t.story.without));
  if (t.story.guess) nodes.push(el('p', 'guessed', word('lab.frame.guess', { what: t.story.guess })));
  if (t.from) { const p = el('p', 'guessed'), a = el('a', 'source', say('closer.source', { who: t.from.source })); Object.assign(a, { href: t.from.url, target: '_blank', rel: 'noopener', title: t.from.value }); p.append(a); nodes.push(p); }
  const ways = el('div', 'ways-on');
  ways.append(el('p', '', say('closer.ways')));
  for (const w of t.ways) { const b = button('also', w.name, w.on); b.append(el('small', '', w.small)); ways.append(b); }
  if (t.asks) ways.append(button('asks-big', t.asks.says, t.asks.on));
  nodes.push(ways);
  for (const f of live) f();
  return { nodes, live };
}

/* onThing(id): another thing of this room; onRead(): to where the page tells of it */
export function createCloser(host, { say, still, onThing, onRead }) {
  const root = el('section', 'closer'), inside = el('div', 'closer-inside'), button = (cls, text, on) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', on); return b; };
  root.append(inside); root.inert = true; root.setAttribute('aria-live', 'polite'); host.append(root);
  let now = null, swap = 0, live = [], taking = false, leaned = null, arriving = 0, clear = 0, boxesShown = [];
  function build(t) {
    const told = tellStory(t, say, 'h2'), foot = el('div', 'closer-foot');
    live = told.live;
    foot.append(button('', say('page.here'), onRead), button('closer-whole', t.whole, t.onWhole));
    inside.replaceChildren(...told.nodes, foot);
    root.scrollTop = 0;
    for (const f of live) f();
  }
  const ref = e => e.target.closest?.('.ref');
  root.addEventListener('click', e => { const r = ref(e); if (r) onThing(r.dataset.ref); });
  root.addEventListener('keydown', e => { const r = ref(e); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); taking = true; onThing(r.dataset.ref); } });
  return {
    root,
    show(t) {
      if (t?.key === now?.key) return;
      const was = now;
      now = t; root.inert = !t;
      if (!t) return;
      clearTimeout(swap); leaned = was ? leaned : null; clear = was ? 0 : 1;
      if (!was || still()) { inside.classList.remove('away'); build(t); return; }
      inside.classList.add('away');
      swap = setTimeout(() => { if (now) build(now); inside.classList.remove('away'); }, 170);
    },
    /* whoever came by keyboard goes on by keyboard */
    take() { taking = true; },
    /* how far it is open, 0 to 1 */
    at(near) {
      const v = Math.max(0, near * 2.2 - 1.2).toFixed(3);
      if (root.style.opacity !== v) { root.style.opacity = v; root.style.visibility = v > 0 ? 'visible' : 'hidden'; document.body.classList.toggle('near', near > 0.02); document.body.style.setProperty('--near', near.toFixed(3)); }
      if (now && near > 0) for (const f of live) f();
      if (taking && v > 0.5) { taking = false; inside.querySelector('.ref, button')?.focus({ preventScroll: true }); }
    },
    /* what stands forward of a picture, and how far the rest has stepped back; a new thing comes as the last one goes */
    forward(stage, boxes, near, dt) {
      if (boxes.length) boxesShown = boxes;
      clear = still() ? (boxes.length ? 1 : 0) : Math.max(0, Math.min(1, clear + (boxes.length ? dt / 0.4 : -dt / 0.3)));
      stage.forward(boxesShown, [], near * smooth(clear));
    },
    /* the camera that shows it, from the one that shows all: room is what the story leaves of the page; least: how much of what was in view stays, so
       that it is seen among its own kind; tau: how quickly the view goes after a thing that moves; stood: for the first of them, the camera
       that shows it as it stood where the visitor came from, or null */
    lean(eye, boxes, at, near, { dt, room, W, H, entire, least = 0.3, tau = 0.3, stood = null }) {
      if (near <= 0) { leaned = null; return eye; }
      if (boxes.length) { const to = leanTo(eye, pieceOf(boxes, [], at, entire), room, W, H, Math.min(H / 1.12, W / 1.624)); to.span = Math.max(to.span, least * eye.span); leaned = leaned ? blend(leaned, to, still() ? 1 : 1 - Math.exp(-dt / (arriving > 0 ? 0.7 : tau))) : stood && !still() ? (arriving = 2.5, stood(to)) : to; arriving -= dt; }
      return leaned ? { ...blend(eye, { ...leaned, tilt: eye.tilt, turn: eye.turn }, smooth(near)) } : eye;
    }
  };
}
