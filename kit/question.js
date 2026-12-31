/* What is still open: one page for all the big questions, and there is no other. At the left stand all of them, always, each a sentence, under the choice it is about
   (lab/choices.js); beside them either the card of each, its whole words on its own colour, or one question that is open (kit/worlds.js). So the words are never lost, and every question is one press away
   from every other. The page lies over the lab, which waits as it was. Nothing here moves by itself, and nothing here answers a question.
   On a narrow page the list is the page with all the pictures, and one line over a question leads back to it. How far it is open is a dial, like every way (kit/dials.js). */

import { again as last } from './visit.js';
import { MACHINES } from '../lab/atlas.js';
import { CHOICES } from '../lab/choices.js';
import { leaveAsItIs, wasLeft } from './hands.js';
import { word } from '../words/index.js';
import { createTry } from './try.js';
import { createWorlds, sizeOf } from './worlds.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
const ramp = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const ALL = 'all';   // no question, but all of them

/* onAsk(id): another question, or ALL. onPlace(address, answers): to a place of the lab. onStuck(at): to what somebody was once stuck on, by its thing. onMachine(id): to a machine. onBack(): to where one was.
   from(): what that is called. visit: what the browser keeps; onKeep(): it changed */
export function createQuestion(host, { onAsk, onPlace, onStuck, onMachine, onBack, from, visit, onKeep, still }) {
  const root = el('section', 'ask-page'), list = el('nav', 'ask-list'), page = el('div', 'ask-pane'), up = el('button', 'ask-up', word('lab.asks.up')), wall = el('div', 'ask-wall'), names = new Map(), cards = [], read = {};
  root.setAttribute('aria-label', word('lab.asks.all')); root.inert = true; page.tabIndex = -1;
  const leave = () => { if (now && now !== ALL) leaveAsItIs(now); }, tries = createTry({ visit, onKeep }), worlds = createWorlds({ still, onAsk, onPlace: (to, answers) => { leave(); onPlace(to, answers); show(null); }, onStuck: at => { leave(); onStuck(at); show(null); }, tries });
  let now = null, ready = false, was = 0, drawing = 0, wide = '';

  const link = (cls, text, on) => { const b = el('button', cls, text); b.addEventListener('click', on); return b; }, name = (id, b) => { b.dataset.ask = id; b.setAttribute('aria-label', word(`questions.${id}.ask`)); b.addEventListener('click', () => onAsk(id)); return b; };
  const back = link('ask-back', '', onBack), all = link('ask-all', word('lab.asks.all'), () => onAsk(ALL)); up.addEventListener('click', () => onAsk(ALL));
  list.setAttribute('aria-label', word('lab.asks.up')); { const top = el('div', 'ask-top'); top.append(back, all); list.append(top); } names.set(ALL, all);
  wall.append(el('h1', '', word('lab.asks.name')), el('p', 'ask-lead', word('lab.asks.lead')));
  for (const c of CHOICES) {
    const W = k => word(`lab.choices.${c.id}.${k}`), s = el('section'), u = el('ul'), part = el('section'), row = el('div', 'ask-row'), tried = el('p', 'ask-tried', W('tried'));
    s.append(el('h2', '', W('name')), u); list.append(s);
    for (const id of c.asks) { const li = el('li'), b = name(id, el('button', '', word(`questions.${id}.short`))); names.set(id, b); li.append(b); u.append(li); const k = name(id, el('button', 'ask-card')), pic = el('canvas'); pic.setAttribute('aria-hidden', 'true'); k.append(pic, el('span', sizeOf(word(`questions.${id}.ask`)), word(`questions.${id}.ask`))); row.append(k); cards.push({ id, pic }); }
    for (const m of c.tries) if (MACHINES.some(x => x.id === m)) tried.append(' ', link('', word(`${m}.rail`), () => onMachine(m)));
    part.append(el('h2', '', W('name')), el('p', '', W('line')), row, tried); wall.append(part);
  }
  wall.append(el('p', 'ask-guess', word('lab.frame.guess', { what: word('lab.asks.guess') })));
  page.append(up, wall, worlds.root); root.append(list, page); host.append(root);
  page.addEventListener('scroll', () => { if (now) read[now] = page.scrollTop; }, { passive: true });

  /* the pictures of all of them: one after the other, the first that are seen first, each only once for a size of the page */
  async function draw() {
    const mine = ++drawing, size = `${page.clientWidth}|${devicePixelRatio}`; if (wide !== size) { wide = size; cards.forEach(c => { c.done = false; }); }
    for (const c of cards) { if (c.done) continue; await new Promise(requestAnimationFrame); if (mine !== drawing || now !== ALL) return; await worlds.card(c.pic, c.id); c.done = c.pic.width > 0 && !!c.pic.clientWidth; }
  }
  /* open a question, or all of them, or close the page. down: how far down it is read, where one comes back to it */
  function show(id, down = null) {
    if (id === now) return; const before = now; now = id; drawing++;
    root.inert = !id; if (!id) return;
    ready = id === ALL; root.dataset.now = id; root.classList.toggle('one', id !== ALL); wall.hidden = id !== ALL; worlds.root.hidden = up.hidden = id === ALL; back.textContent = from();
    names.forEach((b, k) => { if (k === id) { b.setAttribute('aria-current', 'true'); if (list.clientHeight) { const r = b.getBoundingClientRect(), l = list.getBoundingClientRect(); if (r.top < l.top + 110 || r.bottom > l.bottom - 20) list.scrollTop += r.top - l.top - l.height / 2; } } else b.removeAttribute('aria-current'); });
    if (id === ALL) { page.scrollTop = down ?? (before ? read[ALL] ?? 0 : 0); draw(); return; }
    visit.heard = last(visit.heard, id); onKeep();   // so that it does not stand over the next picture as well
    const line = down ?? (wasLeft(id) ? read[id] ?? 0 : 0);
    Promise.all([worlds.show(id), tries.show(id)]).then(() => { if (now !== id) return; ready = true; page.scrollTop = line; });
  }
  /* how far it is open, 0 to 1, on every frame */
  function at(p) {
    if (p && now && now !== ALL && ready) worlds.tick(page);
    if (p === was) return;
    if (!p !== !was) { root.classList.toggle('on', !!p); if (p) page.focus({ preventScroll: true }); else if (!now) tries.show(null); }
    was = p; root.style.opacity = ramp(0.35, 1, p).toFixed(3);
  }
  addEventListener('resize', () => { if (now === ALL) draw(); });
  /* whole(): all of it is there. A question that stands over the picture is fetched while it stands there, so that it opens at once */
  const fetched = id => { if (id) import(`../questions/${id}.js`); };
  return { show, ready: fetched, at, worlds, tries, page, root, now: () => now, open: () => !!now, whole: () => !!now && ready, set: tries.set };
}
