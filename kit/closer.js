/* A thing, looked at closely. The picture brings it forward and lets all the rest step back (kit/stage.js, forward; the
   view leans toward it in kit/app.js), and beside it stands its story: what it is, how large, what it does just now, what
   would be without it; one thing to try on it, with the slider that stands under it; and the ways on, always several and
   never a next one: into it, to where it is made, to the same thing met elsewhere, to a question it raises, to its page. What it touches is
   named in the story itself, and those words lead there. The words of a thing have one home (words/<language>/stories). */

import { find, LAYERS } from '../lab/atlas.js';
import { alsoAt, linksOf, splitThing } from '../lab/things.js';
import { part, storyOf, word } from '../words/index.js';
import { phrase, fillIn } from './words.js';
import { madeAt } from '../fab/things.js';
import { toMade } from './ways.js';
import { warm } from './flight.js';
import { seenAt } from './visit.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const TIE = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;

/* the things a story names, by their keys: what it touches */
export const touches = story => [...new Set(Object.values(story).flatMap(t => [...t.matchAll(TIE)].map(([, w, id]) => id ?? w)))];
/* where else to meet it, the furthest from here first: another layer before another way of drawing this one, not met before met,
   not looked at before looked at; and where the visitor has just come from last. visit: what the browser kept (kit/visit.js) */
export function elsewhereOf(address, id, { met = [], seen = [] } = {}, most = 2) {
  const a = find(address), just = seen.findLast(t => t !== `${address}.${id}`), far = to => { const b = find(splitThing(to).address); return (to === just ? -9 : 0) + (seenAt(seen, to) < 0 ? 0.5 : 0) + (b.place !== a.place ? 2 : b.machine !== a.machine ? 1.5 : 0) + (met.includes(b.address) ? 0 : 1); };
  const list = alsoAt(address, id).map((to, i) => ({ to, k: far(to) - i * 0.01, place: find(splitThing(to).address).place })).sort((x, y) => y.k - x.k), out = [];
  for (const x of list) if (out.length < most && !out.some(o => o.place === x.place)) out.push(x);
  return out.map(x => x.to);
}
/* its story as it stands on a page or beside the picture: what it is, then the short lines, each with its own first words */
export function tellThing(story, line) {
  const out = document.createDocumentFragment(), say = (cls, text, head) => { const p = el('p', cls); if (head) p.append(el('b', '', head), ' '); p.append(phrase(text)); out.append(p); };
  say('is', story.is ?? line);
  for (const k of ['size', 'now', 'without']) if (story[k]) say('', story[k], word(`lab.closer.${k}`));
  if (story.guess) say('guessed', word('lab.frame.guess', { what: story.guess }));
  return out;
}

/* and what somebody was once stuck on there, in its place (lab/stuck.js): the question, who asked it, what came of it, how it is just now, and what is open still */
function tellStuck(s, now) {
  const out = document.createDocumentFragment(), w = k => word(`stuck.${s.id}.${k}`), line = (cls, head, text) => { const p = el('p', cls); if (head) p.append(el('b', '', head), ' '); p.append(phrase(text)); out.append(p); };
  out.append(el('h2', 'stuck', w('ask')));
  { const p = el('p', 'who', w('who')), a = el('a', '', word('stuck.source')); a.href = s.src; a.target = '_blank'; a.rel = 'noopener'; p.append(a); out.append(p); }
  line('is', word('stuck.came'), w('came')); if (now) line('', word('lab.closer.now'), now); line('', word('stuck.still'), w('open'));
  if (s.do.pull) line('try', '', w('do'));
  return out;
}

/* the way from a thing at work to the same thing being made, or null: a link, for that is the other page (kit/ways.js) */
export function madeLink(place, key, machine) { const at = madeAt(place, key, machine); if (!at) return null; const a = el('a', 'made', word('lab.closer.made')); a.href = toMade(at); warm(); return a; }

/* onThing(to): to another thing, by its address, or by its key alone when it is in this picture; onAct(act): what a click on
   it does; onAsk(id): a big question; onRead(): its page; onWhole(): the place it is in, whole again; onBack(): where the visitor was, if that was
   somewhere else */
export function createCloser(host, { onThing, onDo, onAct, onAsk, onRead, onWhole, onBack, still }) {
  const root = el('section', 'closer'), inside = el('div', 'closer-inside'), button = (cls, text, f) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', f); return b; };
  root.append(inside);
  root.inert = true;
  root.setAttribute('aria-live', 'polite');
  host.append(root);
  root.addEventListener('click', e => { const r = e.target.closest?.('.ref'); if (r) onThing(r.dataset.ref); });
  root.addEventListener('keydown', e => { const r = e.target.closest?.('.ref'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onThing(r.dataset.ref); } });
  let now = null, swap = 0, fresh = 0, values = {}, state = {}, back = null, doing = null, tries = null, first = '', taking = false, fits = null, built = 0;   // fits: the story that has been made to fit its column
  function build(t) {
    const a = find(t.address), story = storyOf(a.place, t.key, a.machine), links = linksOf(t.address, t.id), said = part(a.place, t.key, { ...values, ...t.fill }, a.machine);
    const stuck = t.stuck ?? null, w = k => word(`stuck.${stuck.id}.${k}`);
    if (stuck) inside.replaceChildren(tellStuck(stuck, story.now), ...(stuck.do.pull ? [] : [button('do', w('do'), () => onDo(stuck.do))]));
    else inside.replaceChildren(el('h2', '', said.name), tellThing(story, said.line));
    tries = stuck ? null : story.try && links.tries ? el('p', 'try') : null;   // only where the picture answers it
    if (tries) { tries.append(phrase(story.try)); inside.append(tries); }
    /* what the hand can do to it comes right after what it is: a flip, or what its place says can be done, and then undone */
    doing = null;
    if (!stuck && t.act && ('flip' in t.act || 'digit' in t.act)) inside.querySelector('.is').after(button('do', word('lab.closer.flip'), () => onAct(t.act)));
    if (!stuck && t.act?.says) { first = t.act.says(); doing = button('do', first, () => onAct(t.act)); inside.querySelector('.is').after(doing); tries?.addEventListener('click', e => { if (tries.classList.contains('can') && !e.target.closest('.ref')) onAct(t.act); }); }
    tries?.classList.toggle('can', !!doing);   // what is asked for is as blue as a link only where a click on it does it, and until that is done
    const ways = el('div', 'ways-on'), into = t.act?.layer !== undefined ? LAYERS[t.act.layer].id : t.act?.go ? find(t.act.go).place : t.act && 'into' in t.act ? 'blocks' : null;
    if (!stuck) ways.append(el('p', '', word('lab.page.asks')));
    if (stuck) { /* one thing to try, and one way on */ }
    else if (into) ways.append(button('into', word('lab.closer.into', { layer: word(`${into}.rail`) }), () => onAct(t.act)));
    else if (t.act && 'to' in t.act) ways.append(button('into', word('lab.closer.there'), () => onAct(t.act)));
    const made = stuck ? null : madeLink(a.place, t.id, a.machine);
    if (made) ways.append(made);
    if (!stuck) for (const to of elsewhereOf(t.address, t.id, t.visit, tries || made ? 1 : 2)) { const { address, id } = splitThing(to), b = find(address), other = part(b.place, id, values, b.machine), plain = !other.name.includes('{'), k = button('also', plain ? other.name : word(`${b.place}.rail`), () => onThing(to)); k.append(el('small', '', b.machine !== 'today' ? word(`${b.machine}.rail`) : [...(a.machine === 'today' ? [] : [word('whole.machine')]), ...(b.place === a.place || !plain ? [] : [word(`${b.place}.rail`)]), word(`lab.levels.${b.level}.name`)].join(' · '))); ways.append(k); }
    const q = stuck?.q[0] ?? links.asks ?? t.asks;
    if (q && stuck) ways.append(el('p', '', word('stuck.behind')));
    if (q) ways.append(button('asks-big', word(`questions.${q}.ask`), () => onAsk(q)));
    const foot = el('div', 'closer-foot');
    back = button('closer-back', '', onBack); back.hidden = true;
    foot.append(button('', word('lab.closer.read'), onRead), button('', word('lab.closer.whole', { layer: word(`${a.place}.rail`) }), onWhole), back);
    inside.append(ways, foot);
    fillIn(inside, { ...values, ...t.fill }, state);
    root.scrollTop = 0;
    root.classList.remove('tight'); fresh = 2; built = performance.now();
  }
  const spare = () => { return [...[...inside.querySelectorAll('.also')].reverse(), ...(linksOf(now.address, now.id).asks ? [] : inside.querySelectorAll('.asks-big')), ...inside.querySelectorAll('.guessed')]; };
  /* where there is more of it than the column shows, the column ends in the middle of a line: so it is plain that it goes on, and nothing has to say it. What the hand can do is never cut where all of it can be seen */
  function ends() {
    if (!now || root.scrollTop > 1) return;
    root.style.marginBottom = '';
    if (root.scrollHeight <= root.clientHeight + 2) return;
    const foot = inside.querySelector('.closer-foot'), at = foot.getBoundingClientRect().top - 5, words = document.createTreeWalker(inside, NodeFilter.SHOW_TEXT), r = document.createRange();
    let mid = -Infinity, whose = null;
    while (words.nextNode()) if (!foot.contains(words.currentNode)) { r.selectNodeContents(words.currentNode); for (const b of r.getClientRects()) { const y = (b.top + b.bottom) / 2; if (y <= at && y > mid) { mid = y; whose = words.currentNode.parentElement; } } }
    if (at - mid < 60 && !(whose.closest('.try, .do, h2')?.getBoundingClientRect().bottom <= at + 5)) root.style.marginBottom = `${Math.round(at - mid)}px`;
  }
  /* what stands under it may come a little later than the story, as after a way back, and takes some of its room: then it is fitted once more. Not later, for then somebody is reading */
  new ResizeObserver(() => { if (now && !fresh && host.clientWidth > 900 && performance.now() - built < 2500 && root.scrollHeight > root.clientHeight + 2) { root.classList.add('tight'); fits = null; } ends(); }).observe(root);
  return {
    root,
    /* the thing that stands forward: { address, id, key, fill, act, asks, visit }, or null. Its words change with a short fade */
    show(t) {
      if (t === now) return;
      const was = now;
      now = t;
      root.inert = !t;
      if (!t) return;
      clearTimeout(swap);
      if (!was || still) { inside.classList.remove('away'); build(t); return; }
      inside.classList.add('away');
      swap = setTimeout(() => { if (now) build(now); inside.classList.remove('away'); }, 170);
    },
    /* whoever came by keyboard goes on by keyboard, as soon as it can be seen */
    take() { taking = true; }, first: () => (inside.classList.contains('away') || !(root.style.opacity > 0.5) ? null : inside.querySelector('.ref, button')),
    values(v, s) { values = v; state = s; if (now) fillIn(inside, { ...v, ...now.fill }, s); },
    /* how far it is open, 0 to 1, and what the way back is called */
    at(near, to) {
      /* where the column is too short for all of it, what can be done without is left out, one after the other: where else to meet it, the question that stands over the picture anyway, and the
         guess, which the picture's own words mark too. A question that this thing raises itself never goes */
      if (now && fresh && near > 0.5 && !--fresh && host.clientWidth > 900) root.classList.toggle('tight', root.scrollHeight > root.clientHeight + 2);
      if (now && !fresh && fits !== inside.firstChild && near > 0.5) { fits = inside.firstChild; root.style.marginBottom = ''; if (host.clientWidth > 900) for (const e of spare()) { if (root.scrollHeight <= root.clientHeight + 2) break; e.remove(); } ends(); }
      if (doing && now?.act?.says) { const t = now.act.says(); if (doing.textContent !== t) { doing.textContent = t; tries?.classList.toggle('can', t === first); } }   // it may have been done by hand meanwhile
      const v = Math.max(0, near * 2.2 - 1.2).toFixed(3); if (root.style.opacity !== v) { root.style.opacity = v; root.style.visibility = v > 0 ? 'visible' : 'hidden'; }
      if (taking && v > 0.5) { taking = false; inside.querySelector('.ref, button')?.focus({ preventScroll: true }); }
      if (back && now && back.textContent !== to) { back.textContent = to; back.hidden = !to; } }
  };
}
