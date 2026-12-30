/* The words and the world, joined. What each finding says (words/) is shown two ways that are one thing:

     Looking   the picture fills the page; one caption stands under it, as a film's does: the finding's name, its line.
     Reading   a page for each layer, and one for the whole stack that leads to all of them. Every layer's has the same order: how it
               works, picture after picture; how it is made; what is still open; where it comes from (the last three: kit/leaf.js).
               It is one even sheet, and the picture is a plate on it with a clean edge: nothing lies behind the words, nothing
               glows, nothing fades. The list of the layers stays at the left. Scrolling the page is travelling through the layer.

   The page writes itself from the atlas and the words, so whatever is added to the lab is in the document. Going from
   looking to reading never moves the world: the page opens where the visitor is. A number in blue is shared with the
   world and can be pulled.

   Page and picture know each other. A word tied to a thing lights it in the picture, and what is pointed at in the
   picture lights its word. Click either one, and the thing comes forward in the picture while its story opens in the
   text, right under the paragraph that names it; one at a time. What a text does not name stands in a line under it.

   And the picture beside the words is the picture itself: its knob, its ends, its slider are taken hold of there as well. What a pull did, and
   why, is said under the words that are read (kit/did.js), and the numbers that changed with it are lit for a moment. */

import { createNeed } from './need.js';
import { createProbe } from './probe.js';
import { createDid } from './did.js';
import { find, FINDINGS, LAYERS, MACHINES, MADE, PLACES, HOME, STACK } from '../lab/atlas.js';
import { linksOf, splitThing, thingsAt } from '../lab/things.js';
import { SIZES } from './sheet.js';
import { PARTS, leafOf, writeLeaf } from './leaf.js';
import { elsewhereOf, madeLink, tellThing, touches } from './closer.js';
import { lineOf, opening, part, storyOf, takesOf, word, wordsAt } from '../words/index.js';
import { PULL, changes, pulled, sliderAt, steps, valueAt } from '../lab/sliders.js';
import { FACTS, factsBehind } from '../engines/data/facts.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t * t * (3 - 2 * t);
const LINE = 0.36;   // how far down the page the eye is taken to be reading
const asSentence = t => `${t[0].toUpperCase()}${t.slice(1)}.`;
const ramp = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1));

/* a sentence as nodes: words tied to names, numbers to pull, numbers to read */
export function phrase(text) {
  const out = document.createDocumentFragment();
  for (let bit of text.split(/(\[\[[^\]]+\]\]|\{\w+\})/)) {
    const pulls = out.lastChild, mark = pulls?.classList?.contains('n') && bit.match(/^[.,:;?!]+/)?.[0];
    if (mark) { const t = el('span', 'tight'); pulls.replaceWith(t); t.append(pulls, mark); bit = bit.slice(mark.length); }   // a full stop never begins a line
    const ref = bit.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/), num = bit.match(/^\{(\w+)\}$/);
    if (ref) { const r = el('span', 'ref', ref[1]); r.dataset.ref = ref[2] ?? ref[1]; r.tabIndex = 0; r.setAttribute('role', 'link'); out.append(r); }
    else if (num && PULL[num[1]]) {
      const n = el('span', 'n'), p = PULL[num[1]];
      Object.assign(n.dataset, { k: num[1] });
      n.tabIndex = 0;
      n.setAttribute('role', 'slider');
      n.setAttribute('aria-label', word(`lab.sliders.${num[1]}.name`));
      n.setAttribute('aria-valuemin', p.min);
      n.setAttribute('aria-valuemax', p.max);
      out.append(n);
    } else if (num) { const o = el('span', 'o'); o.dataset.v = num[1]; out.append(o); }
    else if (bit) out.append(bit);
  }
  return out;
}

/* the numbers of such a sentence, at the world's state: those that can be read, and those that can be pulled. onNew(e): one of the first kind says something else */
export function fillIn(root, values, state, onNew = null) {
  root.querySelectorAll('.o').forEach(o => { const p = o.previousSibling, t = opening((p?.nodeName === 'BR' ? p.previousSibling : p)?.textContent ?? '', String(values[o.dataset.v] ?? '')); if (o.textContent !== t) { o.textContent = t; onNew?.(o); } });
  root.querySelectorAll('.n').forEach(n => { const v = state[n.dataset.k], t = PULL[n.dataset.k].show(v, state); if (n.textContent !== t) { n.textContent = t; n.setAttribute('aria-valuenow', v); n.setAttribute('aria-valuetext', t); } const shut = shutAt(n.dataset.k, v); if (n.dataset.shut !== shut) n.dataset.shut = shut; });
}
/* the way that is closed to a number that stands at its end: down, up, or none. Its arrow there is faint, the other one stands clear (.n in kit/style.css) */
export const shutAt = (k, v) => (stepped(k, v, -1) === v ? 'down' : stepped(k, v, 1) === v ? 'up' : '');
/* in a sentence a number grows to the right, also where its slider under the picture goes the other way: finer numbers to coarser ones */
const turned = k => Number(valueAt(k, 1)) < Number(valueAt(k, 0));
export const stepped = (k, v, by) => pulled(k, v, turned(k) ? -by : by);

/* the lines of a paragraph stay as they are broken now, whatever its numbers say: so a number in the hand does not run off to another line. Returns what lets them go again */
export function holdLines(p) {
  const marks = [], walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), r = document.createRange(), texts = [];
  while (walk.nextNode()) texts.push(walk.currentNode);
  let low = null;
  for (const n of texts) for (const m of n.data.matchAll(/\S+/g)) {
    r.setStart(n, m.index); r.setEnd(n, m.index + 1);
    const b = r.getBoundingClientRect(); if (!b.height) continue;
    const mid = (b.top + b.bottom) / 2;
    if (low !== null && mid > low + b.height * 0.6) marks.push([n, m.index]);
    low = mid;
  }
  const brs = [];
  for (const [n, at] of marks.reverse()) {   // from the end, so that what lies before keeps its place
    let e = n; while (e.parentNode !== p && e.parentNode.firstChild === e) e = e.parentNode;
    const br = document.createElement('br'); (at ? n.splitText(at) : e).before(br); brs.push(br);
  }
  p.classList.add('lines-held');
  return () => { brs.forEach(b => b.remove()); p.classList.remove('lines-held'); p.normalize(); };
}

/* a finding's standing, in words: Blocks · Real · following the heat */
export const whereabouts = a => [word(`${a.place}.rail`), ...standingOf(a)].join(' · ');
const standingOf = a => [word(`lab.levels.${a.level}.name`), ...(a.follow ? [word(`lab.follow.${a.follow}.now`)] : []), ...(a.machine !== 'today' ? [word(`${a.machine}.rail`)] : [])];

/* onPull(k, value): a number was pulled. onGo(address): go there, while looking. onRead(on). onName(id): light a thing. onThing(to): close to a thing, or, if it is close already, back from it.
   onFollow(): follow, or let go. onTrouble(): to the layer where the problem is; onPart(layer): to the one where a part of the time is spent. onNeed(what): take up what somebody needs, leave it, or the next one (lab/needs.js). onWithout(): a world without it. onPutBack(k): what that slider changed is as it was. onAsItWas(machine, layer): a layer of it as it was before a hand, or with none all of it, and the work too. whither(): the address one is at, or on the way to. onAct(act): what a click on a thing does (kit/things.js). onMachine(i): the same layer in another machine; onEye(i or null): it is pointed at. onStep(i): to a layer; onOver(i or null): its row in the contents is pointed at. onLeave(): the picture is left for the page, by hand. onAsk(id): open a big question. visit: what the browser kept (kit/visit.js); onKeep(): it changed */
export function createWords(host, { onPull, onGo, onRead, onName, onThing, onFollow, onAsk, onTrouble, onFewer, onPart, onNeed, onLook, onMend, onPair, onTry, onWithout, onPutBack, onAsItWas, whither, onAct, onMachine, onEye, onStep, onOver, onLeave, visit, onKeep, linkTo, asItCame }) {
  const button = (cls, text, f) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', f); return b; };
  /* the caption: what may be trusted opens above it */
  const top = el('header', 'caption'), level = el('p', 'level-line'), stands = el('span', 'stands'), levelAt = el('b'), levelName = el('b'), levelQ = el('span'), trust = button('trust', '', () => { const on = keeps.classList.toggle('on'); trust.setAttribute('aria-expanded', on); }), keeps = el('p', 'keeps');
  trust.textContent = word('lab.frame.partly');
  trust.setAttribute('aria-expanded', 'false');   // the note lies over the picture, which stays where it is, and goes with a press beside it
  addEventListener('pointerdown', e => { if (keeps.classList.contains('on') && !keeps.contains(e.target) && !trust.contains(e.target)) trust.click(); }, { capture: true });
  /* on a narrow page: the layer in view, with the one over it and the one under it; else the list of layers says it (kit/spine.js) */
  const [up, down] = ['up', 'down'].map(way => button(`step ${way}`, '', e => onStep(Number(e.currentTarget.dataset.to))));
  stands.append(up, levelAt, down);
  level.append(stands, levelName, levelQ, trust);
  const now = el('div', 'now'), name = el('h1'), lead = el('p', 'lead'), acts = el('div', 'acts');
  const follow = button('follow', '', () => onFollow());
  /* where the machine is held up, and a way there */
  const trouble = el('p', 'trouble'), troubleAt = el('b'), troubleWhy = button('why', '', () => { troubleWhy.classList.add('said'); onWithout(); }), notReal = el('span', 'not-real'), kind = el('span', 'kind'), fewer = button('step fewer', word('lab.frame.oneAgain'), () => onFewer()), there = button('there big-go', word('lab.closer.there'), () => onTrouble());
  /* and beside it another machine: the one that is an answer to it, asked as a question */
  const other = button('other', '', () => { if (performance.now() - turned < 900) return; acted = performance.now(); onMachine(Number(other.dataset.to)); }); let turned = -1e4, acted = -1e4;   // turned: when it came to mean something else right after it was used; the second press of a quick hand was not meant for that
  /* the machine the visitor made, as it is asked for now; and a link that brings it to somebody else */
  const made = el('p', 'made-as'), madeIs = el('span'), send = async (b, e) => { const to = linkTo(e); try { await navigator.clipboard.writeText(to); b.textContent = word('lab.made.copied'); } catch { history.replaceState(history.state, '', to); b.textContent = word('lab.made.above'); } }, share = button('share', word('lab.made.link'), () => send(share, made_));
  const came = button('share', '', asItCame);
  let made_ = null, yoursNow = null, whoseNow = null, saidName = '', byHand = '';
  made.hidden = true; share.setAttribute('aria-live', 'polite'); made.append(madeIs, ' ', came, ' ', share);
  for (const [e, on] of [['pointerenter', true], ['focus', true], ['pointerleave', false], ['blur', false]]) other.addEventListener(e, () => onEye(on ? Number(other.dataset.to) : null));
  troubleWhy.addEventListener('pointerleave', () => troubleWhy.classList.remove('said'));   // once clicked, the question is out of the way of its answer
  trouble.append(troubleAt, ' ', notReal, ' ', troubleWhy, ' ', kind, ' ', fewer);
  acts.append(there, other, follow);
  /* what is told between two layers: what the one is in the other. And what one word takes at the layer in view, on its plate and inside it */
  const link = el('p', 'link'), telling = el('p', 'telling'), tellMuch = el('b'), tellOf = el('span');
  link.setAttribute('aria-hidden', 'true');
  telling.append(tellMuch, ' ', tellOf);
  const did = createDid(onPart);   // what the last move did
  const mineIs = el('p', 'lead mine-is'); mineIs.hidden = true;
  const needs = createNeed((what, b, e) => (what === 'send' ? send(b, e) : onNeed(what))); host.append(needs.layer);   // whoever needs a machine (lab/needs.js)
  const probe = createProbe({ onLook, onMend, onPair, onTry });   // what can be measured here, while something is wrong (lab/cases.js)
  now.append(name, lead, mineIs, did.e, needs.home, probe.e);
  const clock = el('p', 'clock'), clockDot = el('i'), clockWords = el('span');
  clock.append(clockDot, clockWords);
  telling.hidden = true;
  top.append(clock, keeps, level, now, made, telling, trouble, acts);

  /* the page: a head with what is in it, a chapter for each place, and the sources */
  const page = el('article', 'page'), route = [...PLACES.flatMap(p => FINDINGS.filter(f => f.place === p.id && f.machine === 'today')), ...MADE].map(f => f.address), sections = new Map();
  page.setAttribute('aria-label', word('lab.page.title'));
  const start = el('header', 'page-head'), list = el('nav', 'page-list');
  start.append(el('p', 'page-title', word('lab.page.title')), el('p', '', word('lab.page.about')), list);
  const last = el('footer', 'page-end'), cited = el('details'), summary = el('summary', '', word('lab.page.sources'));
  cited.append(summary);
  for (const f of FACTS) { const p = el('p'), a = el('a', '', f.source); a.href = f.url; a.target = '_blank'; a.rel = 'noopener'; a.dataset.cited = ''; p.append(el('span', '', word(`lab.facts.${f.id}`)), ': ', a, ', ', el('span', '', word('lab.page.checked', { date: f.verified })), '.'); cited.append(p); }
  last.append(cited);

  const takes = [];   // what one word takes at a layer, as it is or as a hand changed it, said over its chapter; and the way back
  const ask = q => { const b = button('big', '', () => onAsk(q)); b.append(el('span', '', word(`questions.${q}.ask`))); return b; };
  function build(a) {
    const s = el('section', 'claim'), said = wordsAt(a.address);
    s.dataset.address = a.address; s.tabIndex = -1;
    s.id = `read-${a.address.replace(/[/+~]/g, '-')}`;
    /* a place opens its chapter: its name, and what it is in a line */
    if (route.find(x => find(x).place === a.place && find(x).machine === a.machine) === a.address) {
      const h = el('header', 'chapter'), part = a.machine !== 'today' && a.place === 'whole';
      if (part) h.append(el('p', '', word('lab.page.another')));
      const own = a.machine !== 'today';   // another machine, on a layer's page, comes after today's, under its own name
      if (own && !part) h.classList.add('other-machine');
      const h2 = el('h2');
      if (own && !part) { const b = button('unfold', word(`${a.machine}.rail`), () => unroll(a.machine, folded(a.machine, leaf), a.address)); h2.append(b); } else h2.textContent = word(`${own ? a.machine : a.place}.rail`);
      h.append(h2, el('p', '', part ? word(`${a.machine}.line`) : lineOf(a.place, a.machine)));
      /* and what one word takes here: read from chapter to chapter, the thread that joins them */
      if (a.level === STACK && a.place !== 'whole') { const p = el('p', 'takes'), say = as => { if (p.dataset.as === as) return; p.dataset.as = as; const t = takesOf(a.place, a.machine, {}, as), b = el('b'); b.append(phrase(t.much)); p.replaceChildren(b, ' ', phrase(t.of)); }, plain = a.machine === 'today' ? 'takes' : 'alone'; say(plain); const back = button('back', word('lab.frame.asItWas'), () => { pulledAt = null; onAsItWas(a.machine, a.place); }); back.hidden = true;
        /* and what was changed at other layers, for that is why its sentences may say something else than one expects */
        const else_ = el('p', 'still-yours'), what = el('span'); else_.hidden = true; else_.append(what, button('back', word('lab.frame.allAsItWas'), () => { pulledAt = null; onAsItWas('today'); }));
        takes.push({ machine: a.machine, place: a.place, say, back, else_, what }); h.append(p, back, else_); }
      s.append(h);
    }
    s.append(el('p', 'page-where', standingOf(a).join(' · ')));
    if (!(a.machine !== 'today' && a.place === 'whole')) s.append(el('h3', '', said.name));   // the whole of a machine is called what its part is called
    const l = el('p', 'page-lead');
    l.append(phrase(said.lead));
    s.append(l);
    for (const b of said.body) { const p = el('p'); p.append(phrase(b)); s.append(p); }
    if (said.turn) { const t = el('p', 'turn'); t.append(el('b', '', word('lab.page.turn')), ' ', phrase(said.turn)); s.append(t); }
    /* what the slider under the picture sets can be set here too, where the text has not named it */
    { const k = a.follow ? null : sliderAt(a.address), has = k && s.querySelector(`.n[data-k="${k}"]`); if (k && !has && a.place !== 'whole' && word(`lab.sliders.${k}.do`)) { const p = el('p', 'page-pull', word(`lab.sliders.${k}.do`)); p.append(': ', phrase(`{${k}}`)); s.append(p); } }
    /* what else is in the picture, by name */
    const told_ = new Set([said.lead, ...said.body, said.turn ?? ''].flatMap(t => touches({ t }))), more = a.follow ? [] : thingsAt(a.address).filter(id => !told_.has(id)).map(id => [id, part(a.place, id, {}, a.machine).name]).filter(([, n]) => !n.includes('{'));
    if (more.length) { const p = el('p', 'page-also', word('lab.page.also')); p.append(' '); more.forEach(([id, n], k) => p.append(...(k ? [', '] : []), phrase(`[[${n}|${id}]]`))); p.append('.'); s.append(p); }
    const asks = el('div', 'page-asks');
    asks.append(el('p', '', word('lab.page.asks')));
    said.asks.forEach((text, k) => asks.append(button('', text, () => go(a.leads[k]))));
    s.append(asks);
    /* what is kept true and what is guessed: of today's machine it stands at the end of the page; of another one here */
    const small = el('p', 'page-source'), facts = factsBehind(a.from);
    if (leafOf(a.address) !== 'whole' && a.machine === 'today') small.append(button('trust', word('lab.frame.partly'), () => toPart('from')));
    else { small.append(phrase(said.keeps), ' ', phrase(word('lab.frame.guess', { what: said.guess })), ' ', said.sources.join(' ')); if (facts.length) { small.append(' ', word('lab.page.from'), ' '); facts.forEach((f, k) => { const l = el('a', '', f.source); Object.assign(l, { href: f.url, target: '_blank', rel: 'noopener', title: f.value }); l.dataset.cited = ''; small.append(...(k ? [' · '] : []), l); }); } }
    s.append(small);
    return s;
  }
  /* the pages: of each its pieces in order, and for each piece where the picture stands beside it */
  const leaves = new Map([['whole', []], ...LAYERS.map(l => [l.id, []])]);
  for (const address of route) { const s = build(find(address)); sections.set(address, s); leaves.get(leafOf(address)).push({ e: s, address, part: find(address).machine === 'today' || leafOf(address) === 'whole' ? 'works' : 'else' }); }
  for (const [i, { id }] of LAYERS.entries()) {
    const items = leaves.get(id), head = items[0].e.querySelector('.chapter');
    /* what is on the page, under its name: the same four on every layer's */
    const nav = el('p', 'leaf-parts'); nav.append(...PARTS.map(k => button('', word(`lab.leaf.${k}`), () => toPart(k)))); head.append(nav);
    const others = items.splice(items.findIndex(x => x.part === 'else')), it = el('header', 'leaf-part'); it.append(el('h2', '', word('lab.leaf.else')), el('p', '', word('lab.leaf.elseLine'))); others[0].e.prepend(it);
    const three = writeLeaf(id, { phrase, onAsk, onThing: at => { touched = null; onThing(at); } }).map(e => ({ e, address: e.dataset.address, part: e.dataset.part }));
    items.push(...three.slice(0, 2), ...others, three[2]);
    /* and where it ends, the layer over it and the one under it */
    const ways = el('div', 'leaf-ways'); for (const k of [i - 1, i + 1]) if (LAYERS[k]) { const b = button('', '', () => jump(`${LAYERS[k].id}/${STACK}`)); b.append(el('span', '', word(`lab.leaf.${k < i ? 'over' : 'under'}`)), el('b', '', word(`${LAYERS[k].id}.rail`)), el('span', '', lineOf(LAYERS[k].id))); ways.append(b); }
    items.at(-1).e.append(ways);
  }
  /* what is in it: every chapter by its name, with a line of what it is. The pile beside it is the same list: point at a row and its layer comes forward, point at a layer and
     its row is lit; either one leads there. What a chapter holds stands in the chapter, and is found by the search */
  const rows = new Map(), rowTo = (address, name, line, cls, over) => { const b = button(`row-to ${cls}`, '', () => jump(address)); b.append(el('b', '', name), el('span', '', line)); for (const [ev, on] of [['pointerenter', true], ['focus', true], ['pointerleave', false], ['blur', false]]) b.addEventListener(ev, () => over?.(on)); list.append(b); return b; };
  const either = [LAYERS.findLastIndex(l => l.zoom < PLACES.find(p => p.layer === undefined && p.zoom).zoom), 0]; either[1] = either[0] + 1;   // the wires lie between two layers
  for (const p of PLACES) { const b = rowTo(FINDINGS.find(f => f.place === p.id && f.machine === 'today').address, word(`${p.id}.rail`), lineOf(p.id), p.layer === undefined && p.id !== 'whole' ? 'way' : '', p.id === 'whole' ? null : on => onOver(!on ? null : p.layer ?? either)); if (p.layer !== undefined) rows.set(p.layer, b); }
  list.append(el('p', 'row-others', word('lab.page.another')));
  MACHINES.slice(1).forEach((m, i) => rowTo(MADE.find(f => f.machine === m.id).address, word(`${m.id}.rail`), word(`${m.id}.line`), 'machine', on => onEye(on ? i + 1 : null)));
  let leaf = null, items = [], shown_ = [], cur = null, due = null;   // the page that is open, its pieces, and the one that is read; shown_: the pieces that are not folded away. due: a part that was linked to, found again once its numbers are there and every line has its length
  /* another page: only what stands on it is in the document */
  function turnTo(id) { if (id === leaf) return; leaf = id; items = leaves.get(id); cur = items[0]; page.replaceChildren(...(id === 'whole' ? [start] : []), ...items.map(x => x.e), ...(id === 'whole' ? [last] : [])); refold(); page.scrollTop = 0; page.dataset.leaf = id; if (open) fill(page); }
  /* The other machines stand on a layer's page as one line each, and open when somebody wants one: four of them told in full were nearly half of a page. While one is folded the
     picture stays with today's. Which are open is kept for every page, so whoever follows one machine down finds it open at the next layer.
     by: the piece a hand opened it at, and the picture goes there. */
  const opened = new Set(), folded = (m, id) => id !== 'whole' && m !== 'today' && !opened.has(m), machineOf = x => find(x.address).machine;
  const refold = () => { for (const x of items) if (x.part === 'else') { const shut = folded(machineOf(x), leaf); x.e.classList.toggle('folded', shut); x.e.querySelector('.unfold')?.setAttribute('aria-expanded', !shut); } shown_ = items.filter(x => x.part !== 'else' || !x.e.classList.contains('folded') || x.e.querySelector('.unfold')); };
  function unroll(m, wide, by = null) { if (m === 'today' || opened.has(m) === wide) return; if (by) { onLeave(); at_ = wide ? by : null; } if (wide) opened.add(m); else opened.delete(m); refold(); if (wide) fill(page); }
  /* to a part of the page that is open. came: by an address, which is a step of the browser's own */
  function toPart(k, came = false) { if (!('answers' in state)) due = k; else if (!came) onLeave(); at_ = null; const x = items.find(x => x.part === k); if (!x) return; page.scrollTo({ top: k === 'works' ? 0 : topOf(x.e), behavior: 'auto' }); x.e.focus({ preventScroll: true }); }
  const topOf = e => e.offsetTop - (innerWidth <= 900 ? tools.offsetHeight + 4 : page.clientHeight * 0.13);

  const size = button('text-size', 'Aa', () => { visit.size = (visit.size + 1) % SIZES.length; sized(); onKeep(); }), contents = button('to-contents', word('lab.page.contents'), () => { onLeave(); if (leaf === 'whole') page.scrollTo({ top: 0, behavior: 'auto' }); else jump(HOME); }), tools = el('div', 'page-tools');
  size.setAttribute('aria-label', word('lab.page.size'));
  tools.append(contents, size);
  const sized = () => { const at = cur?.e, off = at ? at.offsetTop - page.scrollTop : 0; page.style.setProperty('--reading', `${SIZES[visit.size] ?? SIZES[0]}px`); if (open && at) page.scrollTop = at.offsetTop - off; };
  host.append(top, link, page, tools);

  const all_ = button('back', word('lab.frame.allAsItWas'), () => { pulledAt = null; onAsItWas('today'); });
  let open = false, left = null, shown = null, values = {}, state = {}, still = false;
  page.inert = tools.inert = true;
  turnTo('whole'); sized();

  function setOpen(v, at = find(whither())) {
    if (open === v) return;
    if (!v) left = shown && { address: shown.address, leaf, top: page.scrollTop };
    open = v; at_ = null;
    page.inert = tools.inert = !v;
    top.inert = v;
    document.body.classList.toggle('reading', v);
    if (v && at) { turnTo(leafOf(at.address)); if (at.address === left?.address && left.leaf === leaf) page.scrollTop = left.top; else if (items[0].address === at.address) page.scrollTop = 0; else to(at.address); }   // whoever has only looked at the picture reads on where they were; a page that is new to them begins at its beginning
    onRead(v);
    if (v) (at && page.scrollTop ? sections.get(at.address) : page).focus({ preventScroll: true });   // the keys go on from the part that is read, not from the contents
  }
  /* near by, the page scrolls there and the world travels along; far off it is there at once, and the world finds its own way */
  function to(address) { at_ = null; const same = leafOf(address) === leaf; turnTo(leafOf(address)); unroll(find(address).machine, true); const top = items[0].address === address ? 0 : topOf(sections.get(address)); page.scrollTo({ top, behavior: still || !same || Math.abs(top - page.scrollTop) > page.clientHeight * 3 ? 'auto' : 'smooth' }); }
  const go = address => (open ? jump(address) : onGo(address));
  /* by a click: Back leads to where one was, and the keys go on from there */
  function jump(address) { onLeave(); to(address); sections.get(address).focus({ preventScroll: true }); }
  page.tabIndex = -1;

  /* pull a number: drag sideways, tap one of its arrows, or the arrow keys */
  let drag = null, freed = null, pulledAt = null;   // pulledAt: the paragraph or the story whose number was taken hold of last; null: it was the thing itself, in the picture
  /* one step by a key or by a tap on its arrow; asked for the way that is closed, the open one shows itself */
  const step = (n, by) => { const { k, shut } = n.dataset; if (shut !== (by < 0 ? 'down' : 'up')) pull(k, state[k], by); else if (!still) n.animate([{ scale: 1 }, { scale: 2 }, { scale: 1 }], { duration: 450, easing: 'ease-out', pseudoElement: shut === 'down' ? '::after' : '::before' }); };
  const pull = (k, from, by) => onPull(k, stepped(k, from, by)), standsIn = n => n.closest('.page-thing') ?? n.closest('p');
  host.addEventListener('pointerdown', e => {
    const n = e.target.closest?.('.n');
    if (!e.target.closest?.('.page-did')) pulledAt = n ? standsIn(n) : e.target.closest?.('.page-thing') ?? null;
    if (!n) return;
    drag = { n, k: n.dataset.k, x: e.clientX, from: state[n.dataset.k], each: Math.max(4, Math.min(30, 230 / steps(n.dataset.k))) };   // each: pixels for a step; where there are few, none is passed by accident
    e.preventDefault();
    const top = n.getBoundingClientRect().top, p = n.closest('p');
    n.focus({ preventScroll: true });
    if (p && page.contains(p)) { if (freed?.p !== p) { letLines(); freed = { p, go: holdLines(p) }; } page.scrollTop += n.getBoundingClientRect().top - top; }
  });
  addEventListener('pointermove', e => { if (drag) pull(drag.k, drag.from, Math.round((e.clientX - drag.x) / drag.each)); });
  addEventListener('pointermove', e => { if (drag && Math.abs(e.clientX - drag.x) > 3) drag.went = true; });
  addEventListener('pointerup', e => { if (!drag || drag.went) return; const { n } = drag, r = n.getBoundingClientRect(), at = e.clientX - r.left, by = at < r.width / 2 ? -1 : 1; step(n, by); });
  for (const up of ['pointerup', 'pointercancel']) addEventListener(up, () => { drag = null; });
  /* the lines of its paragraph stay as they are until the hand turns to something else */
  const letLines = () => { freed?.go(); freed = null; };
  page.addEventListener('focusout', e => { if (freed && !freed.p.contains(e.relatedTarget)) { const { p } = freed, at = [...p.parentElement.children].slice([...p.parentElement.children].indexOf(p) + 1).find(x => x.getClientRects().length), was = at?.getBoundingClientRect().top; letLines(); if (at && p.getBoundingClientRect().top < 0) page.scrollTop += at.getBoundingClientRect().top - was; } });
  addEventListener('resize', letLines);
  host.addEventListener('keydown', e => {
    const n = e.target.closest?.('.n');
    if (!n) return;
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (by) { pulledAt = standsIn(n); e.preventDefault(); e.stopPropagation(); step(n, by * (e.shiftKey ? 5 : 1)); }
  });
  for (const [ev, on] of [['pointerover', true], ['pointerout', false], ['focusin', true], ['focusout', false]]) host.addEventListener(ev, e => { const r = e.target.closest?.('.ref'); if (r) onName(on ? r.dataset.ref : null); });
  let touched = null, at_ = null;   // touched: the word a story was just asked for by: it stays where it is, whatever opens or goes round it; at_: the address it stands in, where that is not the one that is read: the picture goes there, and the page does not move
  const byWord = r => { touched = r; at_ = r.closest('.claim')?.dataset.address ?? null; onThing(`${at_ ?? shown.address}.${r.dataset.ref}`); };
  for (const e of [page, top]) { e.addEventListener('click', v => { const r = v.target.closest?.('.ref'); if (r) byWord(r); }); e.addEventListener('keydown', v => { if ((v.key === 'Enter' || v.key === ' ') && v.target.matches?.('.ref')) { v.preventDefault(); byWord(v.target); } }); }

  /* numbers that changed under the hand are lit for a moment, so that one sees what hangs together */
  const lit_ = new WeakMap(), lights = n => { if (still || !n.getClientRects().length) return; const r = n.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; lit_.get(n)?.cancel(); lit_.set(n, n.animate([{ backgroundColor: 'rgb(59 116 230 / 0.26)' }, { backgroundColor: 'rgb(59 116 230 / 0)' }], { duration: 1500, easing: 'ease-out' })); };
  const fill = (root, hand) => 'answers' in state && fillIn(root, values, state, hand && open ? lights : null);   // before the first numbers there is nothing to fill in
  /* what the hand holds in the text stays under it, whatever changes over it; and while it is in the picture, what is read */
  function steady(change, hand = false) { const n = open && (drag?.n ?? document.activeElement?.closest?.('.page .n') ?? (hand && cur && [...cur.e.querySelectorAll(':scope > p')].find(p => p.getBoundingClientRect().bottom > innerHeight * 0.45))), was = n && n.getBoundingClientRect().top; change(); if (n && was > 0 && was < innerHeight) { const by = n.getBoundingClientRect().top - was; if (Math.abs(by) > 0.5) page.scrollTop += by; } }
  /* what a pull did, on the page. The page grows under what was pulled, and what is read over it stays where it is */
  const steadyAt = (p, change) => { const was = p.getBoundingClientRect().top; change(); page.scrollTop += p.getBoundingClientRect().top - was; };
  let answered = null;   // { e, k, at, seen, tells }
  const inView = e => { const r = e.getBoundingClientRect(), b = page.getBoundingClientRect(); return r.bottom > b.top + 70 && r.top < b.bottom - 20; };
  function answer(d, held) {
    if (answered && d === answered.d && held === answered.held) return;
    if (answered && (!d || d.k !== answered.k || (pulledAt && pulledAt !== answered.at))) { const { e } = answered; answered = null; if (drag) steady(() => e.remove()); else fold(e); }
    if (!d || !open) return;
    if (!answered) {
      const s = cur?.address === shown.address ? cur.e : sections.get(shown.address), all = [...s.querySelectorAll(':scope > p:not(.page-where, .page-source)')], named = all.filter(p => p.querySelector(`.n[data-k="${d.k}"]`)), read = all.filter(p => p.getBoundingClientRect().bottom < page.getBoundingClientRect().top + page.clientHeight * 0.66 && inView(p)), at = pulledAt?.isConnected ? pulledAt : named.find(p => read.includes(p)) ?? read.at(-1) ?? all.find(inView) ?? named[0] ?? all.at(-1);   // who pulled the thing itself reads on where they are
      const e = el('aside', 'page-did'), tells = createDid(layer => go(`${layer}/${STACK}`), true), back = button('back', word('lab.frame.asItWas'), () => { pulledAt = null; onPutBack(d.k); });
      e.append(tells.e, back);
      const by = at.closest('.chapter') ?? at, high = page.getBoundingClientRect().top, box = by.getBoundingClientRect(), under = page.clientHeight - (box.bottom - high), over_ = box.top - high - (innerWidth <= 900 ? 10 : tools.offsetHeight);
      /* the words that were pulled stay exactly where they are: it opens under their paragraph where it is seen there, else over it, on the side that has more room */
      by.after(e); tells.tell(d, held); back.hidden = !d.back;
      const needs = e.offsetHeight, over = by === at && under < needs + 12 && over_ > under;
      if (over) steadyAt(at, () => by.before(e));
      answered = { d, held, e, k: d.k, at, tells, back };
      if (still) return;
      if (over) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); else e.animate([{ height: 0, opacity: 0 }, { height: `${needs}px`, opacity: 1 }], { duration: 320, easing: 'ease-in-out' });
    } else { Object.assign(answered, { d, held }); const { e, at, tells, back } = answered, tell = () => { tells.tell(d, held); back.hidden = !d.back; }; if (e.nextElementSibling === at) steadyAt(at, tell); else tell(); }
  }
  /* the story of one thing, opened in the text of its address: under the paragraph that names it, else under the line of all
     the others. What a reader has before them stays where it is */
  let story = null;
  /* a word is kept at its height, frame by frame, while the text round it opens and closes; until the reader goes on */
  function keepAt(e, was, until = performance.now() + (still ? 0 : 400)) {
    const off = e.getBoundingClientRect().top - was;
    if (Math.abs(off) > 0.5) page.scrollTop += off;
    if (performance.now() < until && !going) requestAnimationFrame(() => keepAt(e, was, until));
  }
  let going = false;   // the reader scrolls
  for (const ev of ['wheel', 'touchmove']) page.addEventListener(ev, () => { going = true; touched = null; }, { passive: true });
  function shut(back = true) {
    if (!story) return;
    const { e, moved } = story;
    story = null;
    page.querySelectorAll('.ref.open').forEach(r => r.classList.remove('open'));
    fold(e);
    /* what the page had moved for it, it goes back, unless the reader has gone on meanwhile */
    if (back && moved && Math.abs(moved.by) > 2 && Math.abs(page.scrollTop - moved.from - moved.by) < 3) page.scrollTo({ top: moved.from, behavior: still ? 'auto' : 'smooth' });
  }
  /* something that was opened in the text goes again: the words that are read stay where they are */
  function fold(e) {
    const high = e.offsetHeight;
    if (e.offsetTop > page.scrollTop + page.clientHeight) { e.remove(); return; }
    if (e.offsetTop + high < page.scrollTop + page.clientHeight * LINE) { e.remove(); page.scrollTop -= high; return; }
    if (still) { e.remove(); return; }
    e.animate([{ height: `${high}px`, opacity: 1 }, { height: 0, opacity: 0 }], { duration: 240, easing: 'ease-in-out' }).onfinish = () => e.remove();
  }
  function tellHere(t) {
    if (story && t && story.address === t.address && story.id === t.id) { const says = story.act?.says?.(); if (says && story.does.textContent !== says) story.does.textContent = says; return; }   // it may have been done by hand meanwhile
    if (!t && !story) return;
    const from = story?.e, was = from && from.parentElement?.dataset.address === t?.address ? from.previousElementSibling : null, own_ = touched?.closest('.claim > p') && (!t || (touched.dataset.ref === t.id && touched.closest('.claim')?.dataset.address === t.address)) ? touched : null, high = own_?.getBoundingClientRect().top;
    if (t || own_?.dataset.ref === story.id) touched = null;
    going = false;
    shut(!t && !own_);
    if (!t) { if (own_ && from) keepAt(own_, high); return; }
    const a = find(t.address), s = own_?.closest('.claim') ?? sections.get(t.address), e = el('aside', 'page-thing'), inside = el('div'), refs = [...s.querySelectorAll(':scope > p .ref')].filter(r => r.dataset.ref === t.id), own = storyOf(a.place, t.key, a.machine), said = part(a.place, t.key, { ...values, ...t.fill }, a.machine), ways = el('p', 'page-ways');
    inside.append(el('h4', '', said.name), tellThing(own, said.line));
    /* what can be done to it, there in the picture beside it, as where it is looked at (kit/closer.js) */
    const says = t.act?.says?.() ?? (t.act && ('flip' in t.act || 'digit' in t.act) ? word('lab.closer.flip') : null), does = says && button('page-does', says, () => { pulledAt = e; onAct(t.act); });
    const { asks, tries } = linksOf(t.address, t.id), here = !!tries && (a.machine === 'today' || tries === 'answers' || tries in changes(a.machine) || sliderAt(t.address) === tries);
    if (own.try && here) { const p = el('p'); p.append(phrase(own.try), ' ', phrase(`{${tries}}`)); inside.append(p); }   // with the number to pull, where beside the picture the slider stands
    if (does) inside.append(does);
    for (const to of elsewhereOf(t.address, t.id, visit)) { const { address, id } = splitThing(to), b = find(address), name = part(b.place, id, {}, b.machine).name; ways.append(button('', name.includes('{') ? whereabouts(b) : `${name}, ${whereabouts(b)}`, () => onThing(to))); }
    const made = madeLink(a.place, t.id, a.machine);
    if (made) ways.append(made);
    if (asks) ways.append(ask(asks));
    if (ways.children.length) inside.append(ways);
    e.append(inside);
    fillIn(e, { ...values, ...t.fill }, state);
    refs.forEach(r => r.classList.add('open'));
    const at = (own_ ?? refs[0])?.closest('p') ?? (was?.isConnected ? was : null) ?? s.querySelector('.page-also') ?? s.querySelector('.page-asks')?.previousElementSibling ?? s.lastElementChild;
    at.after(e);
    story = { address: t.address, id: t.id, e, fill: t.fill, act: t.act, does };
    if (!own_) { opens(e, refs.find(r => r.getBoundingClientRect().top > 0) ?? refs[0] ?? e); return; }
    /* where the page ends right under the paragraph it opens over it, as what a pull did does, if all of it can be read there, from its name on (over it, it has 12 px less at its foot); else under it, and the page moves up as far as its beginning needs */
    const box = at.getBoundingClientRect(), top_ = page.getBoundingClientRect().top, under = page.clientHeight + top_ - box.bottom, over = box.top - top_ - (innerWidth <= 900 ? 0 : tools.offsetHeight), spare = [e.querySelector('.page-ways'), e.querySelector('.guessed')].filter(Boolean), least = spare.reduce((h, x) => h - x.offsetHeight, e.offsetHeight);
    if (under < Math.min(e.offsetHeight, 96)) { if (least > over + 12) { opens(e, own_); return; } e.classList.add('over'); at.before(e); for (const x of spare) if (e.offsetHeight > over) x.remove(); }
    if (!still) e.animate([{ height: 0, opacity: 0 }, { height: `${e.offsetHeight}px`, opacity: 1 }], { duration: 320, easing: 'ease-in-out' });
    keepAt(own_, high);
  }
  /* and comes, under the words it belongs to: the page moves only as far as it has to, for its beginning to be read, and those stay in sight */
  function opens(e, under) {
    const high = e.offsetHeight, top = e.offsetTop - page.scrollTop, H = page.clientHeight, line = under.getBoundingClientRect().top - page.getBoundingClientRect().top;
    if (!still) e.animate([{ height: 0, opacity: 0 }, { height: `${high}px`, opacity: 1 }], { duration: 320, easing: 'ease-in-out' });
    const clear = H * 0.14, by = line < clear || line > H * 0.94 ? line - clear * 1.6 : clamp(top + Math.min(high, H * 0.28) - H * 0.95, 0, line - clear);
    if (story?.e === e) story.moved = { from: page.scrollTop, by };
    if (Math.abs(by) > 2) page.scrollTo({ top: Math.max(0, page.scrollTop + by), behavior: still || Math.abs(by) > H * 3 ? 'auto' : 'smooth' });
  }
  const gone = x => { if (!x) return false; const there = inView(x.e); if (there) x.seen = true; return !!x.seen && !there; };
  let swap = 0, litNow = null, rowLit = null;
  return {
    isOpen: () => open,
    /* whether the picture goes to that address by itself, for one of its words was touched */
    leads: address => open && at_ === address,
    setOpen,
    go,
    page,
    set still(v) { still = v; },
    /* what this view keeps true, and what in it is our guess */
    shutNote() { const on = keeps.classList.contains('on'); if (on) trust.click(); return on; },   // true if there was one to shut
    keeps(text) { if (keeps.textContent !== text) keeps.textContent = text; },
    /* on to the next finding, or back, while reading */
    scroll(by) { page.scrollBy({ top: by * page.clientHeight * 0.22, behavior: still ? 'auto' : 'smooth' }); },
    step(by) { const x = shown_[shown_.indexOf(cur) + by]; if (x) page.scrollTo({ top: topOf(x.e), behavior: still ? 'auto' : 'smooth' }); else { const all = [...leaves.keys()], id = all[all.indexOf(leaf) + by]; if (id) jump(leaves.get(id)[0].address); } },
    turnTo: address => turnTo(leafOf(address)), toPart,
    /* what is open, for the address and the bar: { leaf, part } */
    reads: () => ({ leaf, part: cur.part }),
    /* while reading: where the text stands is where the world should be, on every dial (lab/atlas.js), what is followed */
    place() {
      const y = page.scrollTop + page.clientHeight * LINE;
      let i = shown_.findIndex(x => y < x.e.offsetTop + x.e.offsetHeight);
      if (i < 0) i = shown_.length - 1;
      cur = shown_[i]; const list = shown_.map(x => x.e), of_ = x => find(x.part === 'else' && x.e.classList.contains('folded') ? `${leaf}/${STACK}` : x.address);
      if (at_) { const s = sections.get(at_), { at, follow } = find(at_); if (s.isConnected && list[i] !== s && s.offsetTop < page.scrollTop + page.clientHeight && s.offsetTop + s.offsetHeight > page.scrollTop) return { ...at, follow }; at_ = null; }   // a word of it was touched before the eye was there
      const B = of_(shown_[i]); if (!i) return { ...B.at, follow: B.follow };
      const A = of_(shown_[i - 1]), a = A.at, b = B.at, from = list[i - 1].offsetTop + list[i - 1].offsetHeight, till = list[i].offsetTop, t = till - from < 1 ? 1 : ramp(from, till, y), follow = t < 0.5 ? A.follow : B.follow;
      if (A.place === B.place) { const near = t < 0.5 ? a : b; return { ...near, level: a.up || b.up ? near.level : a.level + (b.level - a.level) * t, follow }; }
      /* to another place, back to Real first and then on; the wires of a layer lie on its page */
      const u = a.level > 0 ? 0.45 : 0;
      return { follow, ...(a.up || b.up ? (t < 0.5 ? a : b) : t >= 1 ? b : { ...b, deep: t < 0.5 ? a.deep : b.deep, ...(t < u ? { zoom: a.zoom, level: a.level * (1 - t / u) } : { zoom: a.zoom + (b.zoom - a.zoom) * ((t - u) / (1 - u)), level: 0 }) }) };
    },
    /* the finding in view. The dial names the level; here stands what else this is: another machine, or the heat followed. The words change with a short fade */
    show(c, at) {
      const id = `${at}${c.machine}${c.follow ? word(`lab.follow.${c.follow}.now`) : ''}`;
      if (levelName.dataset.is !== id) {
        levelName.dataset.is = id;
        levelName.textContent = word(`lab.levels.${at}.name`);
        levelQ.textContent = c.follow ? word(`lab.follow.${c.follow}.now`) : c.machine !== 'today' ? word(`${c.machine}.rail`) : '';
        level.classList.toggle('new', c.machine !== 'today');
        level.classList.toggle('followed', !!c.follow);
        follow.textContent = word(`lab.follow.heat.${c.follow ? 'stop' : 'start'}`);
        follow.setAttribute('aria-pressed', !!c.follow);
      }
      if (c === shown) return;
      shown = c;
      follow.hidden = c.level === STACK || c.machine !== 'today' || !PLACES.find(p => p.id === c.place).follow || (!!PLACES.find(p => p.id === c.place).levels[c.level]?.cold && !c.follow);
      now.classList.add('away');
      clearTimeout(swap);
      swap = setTimeout(() => {
        const said = wordsAt(c.address);
        saidName = said.name; name.textContent = yoursNow ? word('lab.frame.yours') : whoseNow ?? saidName;
        lead.replaceChildren(phrase(byHand || said.lead));
        fill(lead);
        now.classList.remove('away');
      }, still ? 0 : 170);
    },
    /* the numbers, at the world's state */
    /* hand: whether a hand has just changed them. yours: what a hand changed, { at: { machine: at which layers }, says: what, in today's }: it is said over those chapters, and at the whole stack */
    values(v, s, yours, hand) {
      values = v; state = s; fill(lead);
      steady(() => {
      for (const { machine, place, say, back, else_, what } of takes) {
        const did = !!yours?.at[machine].includes(place), others = machine === 'today' && yours?.at.today.some(l => l !== place), says = others ? word('lab.page.yours', { what: yours.says }) : '';
        if (machine === 'today') say(did ? 'changed' : 'takes'); back.hidden = !did || others; else_.hidden = !others; if (what.textContent !== says) what.textContent = says;
      }
      { const [h, l] = ['h3', '.page-lead'].map(q => sections.get(HOME).querySelector(q)), says = yours?.says ?? ''; if (l.dataset.says !== says) { l.dataset.says = says; h.textContent = says ? word('lab.frame.yours') : wordsAt(HOME).name; l.replaceChildren(phrase(says ? asSentence(says) : wordsAt(HOME).lead)); } if (says || s.answers > 1) { if (!all_.isConnected) l.after(all_); } else all_.remove(); }
      fill(page, hand);
      }, hand);
      if (due) { const k = due; due = null; page.scrollTop = k === 'works' ? 0 : topOf(items.find(x => x.part === k).e); }
      if (story) fillIn(story.e, { ...v, ...story.fill }, s);
    },
    /* the thing that stands forward, or null: while reading, its story opens in the text */
    tellThing: tellHere,
    /* whether the reader has gone on past a story that was in sight */
    passed: () => gone(story),
    /* and past what the last pull did */
    leftBehind: () => gone(answered),
    /* the problem: { here: whether it is at the layer in view, layer: its name, why, whole: the whole stack is in view; other: the number of the machine that is an answer to it, or null, and asks: how it is offered; changed: whether the layer in view was changed by hand; still: whether it lay there before a hand changed anything; home: whether this is another machine, which can be left at every layer; rule: where what holds it up is a rule of the world, that can be thought away, the question that does it; wanted: { text, missing }, the part that would do, or null; gone: the rule that is gone { is, kind }, or null }, or null */
    trouble(t) {
      const key = t ? `${t.here}${t.layer}${t.why}${t.whole}${t.changed}${t.home}${t.asks}${t.gone?.is}${t.rule}${t.wanted?.text}${t.wanted?.missing}${t.many}${t.still}${t.went}` : '';
      if (trouble.dataset.is === key) return;
      trouble.dataset.is = key;
      trouble.hidden = !t || !(t.whole || t.here || t.changed || t.went || t.gone);
      there.hidden = !t || !t.whole;
      other.hidden = !t || t.other === null || !(t.whole || t.here || t.changed || t.home || t.gone);
      if (!t) return;
      if (!other.hidden) { if (other.dataset.to !== String(t.other)) onEye(null);   /* another machine is offered under a hand that has not moved: that one has not been pointed at */ other.dataset.to = t.other; if (other.textContent !== t.asks) { if (performance.now() - acted < 1500) turned = performance.now(); other.textContent = t.asks; } }
      const part = t.here && !t.gone ? t.wanted : null;
      troubleAt.textContent = t.gone ? word('lab.without.not') : part ? word(`lab.wanted.${part.missing ? 'missing' : t.changed ? 'still' : 'here'}`) : t.here ? (t.many ? word('lab.frame.troubleMany', { n: t.many }) : word('lab.frame.troubleHere')) : word(`lab.frame.trouble${t.went ? 'Now' : t.still ? 'Still' : ''}`, { layer: t.layer });
      fewer.hidden = !(t.many && t.here && !t.gone); notReal.textContent = t.gone?.is ?? ''; kind.textContent = t.gone?.kind ?? '';
      troubleWhy.textContent = t.gone ? word('lab.without.then', { why: t.why }) : part?.text ?? t.why;
      troubleWhy.disabled = !t.rule; if (t.rule) troubleWhy.dataset.asks = t.rule;
    },
    /* today's machine, changed by a hand, is the visitor's: it is called so at the whole stack, and what was changed stands under it: text, or null. whose: while something is wrong, whose machine it is, or null */
    yours(text, building, whose = null) {
      now.classList.toggle('for-one', !!building);
      if (text === yoursNow && whose === whoseNow) return;
      yoursNow = text; whoseNow = whose; name.textContent = text ? word('lab.frame.yours') : whose ?? saidName; mineIs.hidden = !text; now.classList.toggle('yours', !!text); if (text) mineIs.textContent = asSentence(text);
    },
    /* who needs a machine, { who } and, once it is taken up, how this one serves them, { met, asks }: at the whole stack, and at a layer; or null */
    need(home, layer) { needs.tell(home, layer); now.classList.toggle('comes', !!home); },
    /* in the place of the line of this layer: what a hand can do here, or '' */
    hand(text) { if (text === byHand) return; byHand = text; if (shown) { lead.replaceChildren(phrase(text || wordsAt(shown.address).lead)); fill(lead); } },
    probe(d) { probe.tell(d); now.classList.toggle('probing', !!d); },
    /* what is said to whoever does not see it: the name of what is in view, and how the machine serves somebody (kit/keys.js) */
    heard: () => ({ where: [levelAt.textContent, name.textContent].filter((t, i, all) => t && all.indexOf(t) === i).join(': '), need: needs.said() }),
    /* what the last move did (lab/why.js), or null. While it stands under the picture, it takes the place of what is always said here; on the page it stands under the
       paragraph whose number was pulled, with the way back. d.k: the slider; d.back: whether it can be put back; held: under a hand */
    moved(d, held) {
      const here = did.tell(open ? null : d, held && !open); now.classList.toggle('moved', here); top.classList.toggle('told-why', here);
      if (open || !d) answer(d, held);
    },
    /* the question over the picture says what this machine does (lab/bets.js), so the line under its name steps back; held: under a hand, where its room stays */
    betting(on, held) { lead.classList.toggle('back', on); lead.classList.toggle('held', on && held); },
    /* whether a line about the problem may come here, under the hand */
    rests(on) { trouble.classList.toggle('rests', on); },
    /* the experiment (kit/visit.js), where it is in view, instead of the line under the name: { own, ways, answers, high, lent: as it came by a link }, or null. The way back says what was changed since */
    experiment(e) {
      const say = { own: v => word(`lab.made.${v ? 'finest' : 'old'}`), ways: v => word('lab.made.ways', { n: v.toLocaleString('en-US') }) };
      const other = e?.lent ? ['own', 'ways', 'answers', 'high'].filter(k => e[k] !== e.lent[k]) : [], is = e ? word(`lab.made.${!e.lent ? 'yours' : other.length ? 'other' : 'lent'}`, { line: say.own(e.own), ways: say.ways(e.ways) }) : '', back = other.join(' ');
      made_ = e;
      if (made.dataset.is === is + back) return;
      made.dataset.is = is + back; lead.hidden = !!e; made.hidden = !e; madeIs.textContent = is; share.textContent = word('lab.made.link'); came.hidden = !back; came.textContent = back && word('lab.made.back');
    },
    /* at: the layer in view, by name; over, under: the ones beside it, { i, name }, or null */
    steps(over, at, under) { if (levelAt.textContent !== at) levelAt.textContent = at; for (const [b, t] of [[up, over], [down, under]]) { b.hidden = !t; if (t && b.textContent !== t.name) { b.textContent = t.name; b.dataset.to = t.i; } } },
    /* on the way between two layers: what the lower one is in the upper one, and how much it shows */
    linked(text, w) { if (text && link.textContent !== text) link.textContent = text; link.style.opacity = w.toFixed(3); link.style.visibility = w > 0.01 ? 'visible' : 'hidden'; },
    /* what one word takes at a layer: { layer, much, of } or null */
    tell(t) { telling.hidden = !t; const key = t ? `${t.layer}${t.much}${t.of}` : ''; if (!t || telling.dataset.is === key) return; telling.dataset.is = key; tellMuch.textContent = t.much; tellOf.textContent = t.of; },
    /* where the caption's middle stands, from the page's left */
    stand(x) { const v = `${x.toFixed(1)}px`; if (top.style.left !== v) top.style.left = v; },
    /* a thing in the picture is pointed at, by its key: so are the words tied to it */
    layerLit(i) { if (i === rowLit) return; rows.get(rowLit)?.classList.remove('lit'); rowLit = i; rows.get(i)?.classList.add('lit'); },   // a layer of the pile, whose row in the contents is lit with it
    lit(id) { if (id === litNow) return; litNow = id; page.querySelectorAll('.ref').forEach(r => r.classList.toggle('lit', !!id && r.dataset.ref === id)); },
    clock(show, on, words) { clock.style.opacity = String(show); clockDot.className = on ? 'on' : ''; if (clockWords.textContent !== words) clockWords.textContent = words; }
  };
}
