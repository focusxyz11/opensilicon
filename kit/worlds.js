/* The page of one big question. The words stand at the left, in the same order for every question: who was once stuck on it, where in the machine it is met, why it is hard,
   what it is in a chip, something to try, what it is in AI and far from chips, what the machines of the lab do about it where that is worked out, what is open, what stands beside
   it, and where all this comes from. The question itself is a card (the owner, 27 and 29 December): its whole words and the thing that is being told of, on the question's own colour, and one hand moves it. It stays in sight for as long as one reads (cards/<id>.js, drawn by
   kit/studio.js); where there is something to try, that takes its place (kit/try.js). It stands still until a hand comes.
   A scene that is worked out by an engine gives its numbers; the others are drawn to compare with, and say so. */

import { askedAt } from '../fab/things.js';
import { LAYERS, QUESTIONS, find } from '../lab/atlas.js';
import { choiceOf } from '../lab/choices.js';
import { metAt, stuckIn } from '../lab/seventeen.js';
import { splitThing } from '../lab/things.js';
import { TOLD } from '../lab/told.js';
import { moreOf, part as partOf, word } from '../words/index.js';
import { against, whole } from './say.js';
import { toMade } from './ways.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), say = (k, f) => word(`lab.read.${k}`, f);
const SCENES = ['hand', 'chip', 'ai', 'beyond'], APART = 52;

/* how large a question can stand on its card, by how much it says */
export const sizeOf = s => (s.length > 130 ? 'xl' : s.length > 88 ? 'l' : s.length > 50 ? 'm' : '');

/* onPlace(address): to a place of the lab; onAsk(id): to another question; onStuck(at): to what somebody was stuck on; tries: the picture that one tries (kit/try.js) */
export function createWorlds({ still, onPlace, onAsk, onStuck, tries }) {
  const root = el('div', 'worlds'), head = el('header', 'worlds-head'), text = el('article', 'worlds-text'), fig = el('figure', 'worlds-fig'), field = el('div', 'worlds-field'), canvas = el('canvas'), name = el('figcaption'), known = el('p', 'worlds-known'), hand = el('label', 'worlds-hand'), does = el('span'), pull = el('input'), says = el('p', 'worlds-says');
  Object.assign(pull, { type: 'range', min: 0, max: 1000 }); hand.append(does, pull); field.append(canvas); fig.append(field, name, known, hand, says, tries.root); root.append(head, fig, text); fig.classList.add('card'); const desk = () => innerWidth > 900, seat = () => { if (desk()) field.after(head); else root.prepend(head); };   // on a narrow page the words stand over the picture, and are read once
  let last = 0, id = null, cards = null, studio = null, u = 0, want = 0, t = 0, mid = 0, wakes = 0, touched = false, scene = 'hand', stood = '', wide = 0, sides = [];
  const wake = (s = 1.4) => { wakes = Math.max(wakes, s); };
  pull.addEventListener('input', () => { touched = true; want = pull.value / 1000; wake(); });
  hand.after(known);   // what it did stands under the hand, so that a second line of it never moves what is held
  async function load() { ({ CARDS: cards } = await import('../cards/index.js')); const { createStudio } = await import('./studio.js'); studio = createStudio({ ...cards, ...Object.fromEntries(Object.entries(cards).filter(([, c]) => c.sides).map(([k, c]) => [`${k}~sides`, c.sides])) }); }

  const link = (label, on, cls = '') => { const b = el('button', cls, label); b.addEventListener('click', on); return b; };
  function write() {
    kept = {};
    const Q = (k, f) => word(`questions.${id}.${k}`, f), { from = [], fill = () => ({}) } = TOLD[id] ?? {}, more = moreOf(id), f = fill(), sides_ = cards[id].sides;
    const part = (at, head, ...rest) => { const s = el('section'); s.dataset.scene = at; s.append(el('h2', '', head), ...rest.flat().filter(Boolean)); return s; };
    const p = s => el('p', '', s), told = k => (more[k] ?? []).map(s => p(s.replace(/\{(\w+)\}/g, (a, n) => f[n] ?? a)));
    /* the stack in small: every layer, and where the question is met there, the thing itself */
    const where = el('ul', 'worlds-stack'), met = metAt(id);
    LAYERS.forEach((l, i) => { const li = el('li', met[i] ? 'on' : ''), rail = word(`${l.id}.rail`); li.append(el('i')); if (!met[i]) li.append(el('span', '', rail)); else { const { to, stuck } = met[i], { address, id: thing } = splitThing(to), a = find(address), { name } = partOf(a.place, thing, {}, a.machine); li.append(link(rail, () => (stuck ? onStuck(stuck) : onPlace(to))), el('span', '', name.includes('{') ? '' : name)); } where.append(li); });
    const made = askedAt(id).slice(0, 1).map(to => { const q = el('p'); q.append(link(word('lab.question.made'), () => { location.href = toMade(to); })); return q; });
    const was = stuckIn(id).slice(0, 3).map(s => { const d = el('div', 'worlds-stuck'), W = k => word(`stuck.${s.id}.${k}`), src = el('a', '', word('stuck.source')); Object.assign(src, { href: s.src, target: '_blank', rel: 'noopener' }); const l = el('p'); l.append(`${W('who')} ${word('stuck.came')} ${W('came')} ${word('stuck.still')} ${W('open')} `, src); d.append(link(W('ask'), () => onStuck(s.at)), l); return d; });
    const choice = choiceOf(id), names = ids => ids.map(q => { const b = link(word(`questions.${q}.short`), () => onAsk(q)); b.setAttribute('aria-label', word(`questions.${q}.ask`)); return b; }), more_ = QUESTIONS.find(q => q.id === id).meets.filter(q => !choice.asks.includes(q)), meets = el('div', 'worlds-meets'); meets.append(...names(choice.asks.filter(q => q !== id)), ...(more_.length ? [el('span', '', word('lab.question.meets')), ...names(more_)] : []));
    const refs = el('p', 'worlds-from'); for (const { source, url } of from) { const a = el('a', '', source); Object.assign(a, { href: url, target: '_blank', rel: 'noopener' }); refs.append(a, ' '); }
    sides = sides_ ? SCENES.map(() => { const d = el('div', 'worlds-side'); d.append(el('h3'), el('p', 'now'), el('p')); return d; }) : [];
    sides.forEach((d, i) => d.append(link(word(`cards.${id}.sides.there`), () => onPlace(sides_.to[SCENES[i]], sides_.works.hand(u).answers))));
    const dare = el('p', 'worlds-dare', Q('dare'));
    head.replaceChildren(el('h1', sizeOf(Q('ask')), Q('ask'))); seat();
    text.replaceChildren(el('p', 'worlds-stands', Q('stands')), ...(was.length ? [part('hand', say('stuck'), was)] : []), part('hand', say('where'), where, made), ...(more.hard ? [part('hand', say('hard'), told('hard'))] : []),
      part('chip', word('lab.question.chip'), p(Q('chip')), told('chip')), part('try', word('lab.question.dare'), dare, el('p', 'worlds-drag ask-drag', Q('drag'))), part('ai', word('lab.question.ai'), p(Q('ai')), told('ai')),
      part('beyond', word('lab.question.beyond'), p(Q('beyond')), told('beyond')), ...(sides_ ? [part('sides', say('machines'), told('machines'), sides)] : []),
      part('hand', word('lab.question.open'), el('p', 'worlds-open', Q('open'))), part('hand', word(`lab.choices.${choice.id}.name`), p(word(`lab.choices.${choice.id}.line`)), meets),
      part('hand', say('from'), refs, el('p', 'worlds-from', word('lab.frame.guess', { what: [Q('guess'), cards[id].works && word(`cards.${id}.guess`)].filter(Boolean).join(' ') }))));
  }
  const fillOf = u => SCENES.map(k => Object.fromEntries(Object.entries(cards[id].sides.works[k](u)).map(([a, x]) => [a, whole(x)])));
  /* every picture is where the hand left it, and one that no hand has moved yet stands as it was drawn to be met: never at the end of a pull that was meant for another */
  let kept = {};
  function keep(at) { const own = k => k === 'sides' || k === 'try'; kept[scene] = touched ? want : null; touched = kept[at] != null; want = kept[at] ?? (at === 'sides' ? cards[id].sides : cards[id]).look.show; if (own(at) || own(scene)) u = want; pull.value = Math.round(want * 1000); }
  /* what is told of the scene in view: its name, whether it is worked out, and by how much */
  function tell() {
    const card = cards[id], s = scene === 'sides', works = !s && card.works?.[scene], now = works ? against(id, works(u), word(`cards.${id}.against.${scene}`)) : s ? '' : word('lab.all.drawn');
    const filled = s ? fillOf(u) : null, key = `${id}|${scene}|${now}|${filled && JSON.stringify(filled)}|${touched && Math.floor(u * 50)}`;
    if (key === stood) return; stood = key; const side = (k, f) => word(`cards.${id}.sides.${k}`, f);
    name.textContent = s ? side('all') : word(`cards.${id}.${scene === 'hand' ? 'do' : scene}`); name.hidden = scene === 'hand'; known.textContent = now; known.classList.toggle('worked', !!works);
    does.textContent = s ? side('do', filled[0]) : word(`cards.${id}.${scene === 'hand' ? 'do' : `does.${scene}`}`); pull.setAttribute('aria-label', does.textContent); says.textContent = touched && scene === 'hand' ? word(`cards.${id}.${u < 0.3 ? 'low' : u < 0.78 ? 'mid' : 'high'}`) : '';
    if (s) tellSides(filled);
  }
  function tellSides(filled) {
    const side = (k, f) => word(`cards.${id}.sides.${k}`, f); sides.forEach((d, i) => { const [h, n, w] = d.children; h.textContent = `${side(`${SCENES[i]}.name`, filled[i])}: ${side(`${SCENES[i]}.side`, filled[i]).toLowerCase()}`; n.textContent = side(`${SCENES[i]}.now`, filled[i]); w.textContent = side(`${SCENES[i]}.says`, filled[i]); });
  }
  return {
    root,
    async show(to) { if (!cards) await load(); if (id === to) return; id = to; u = want = cards[id].look.show; touched = false; scene = 'hand'; fig.classList.remove('tries', 'all'); mid = 0; wide = 0; stood = ''; write(); if (sides.length) tellSides(fillOf(cards[id].sides.look.show)); const { field: [a, b], split, dark } = cards[id].look; field.style.background = split ? `linear-gradient(90deg, ${split} 50%, ${a} 50%)` : `linear-gradient(${a}, ${b})`; fig.classList.toggle('dark', !!dark); wake(0.5); },
    /* on every frame while it is read. page: what scrolls. Drawn only while something moves */
    tick(page) {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!id || !studio) return; const large = innerWidth > 900, top = page.getBoundingClientRect().top, line = s => { const was = s.previousElementSibling; return large && was?.dataset.scene === 'try' && was.getBoundingClientRect().top > top - 40 ? top : top + page.clientHeight * ((s.dataset.scene === 'try' ? (large ? 0.6 : 0.82) : large ? 0.42 : 0.7) - (was?.dataset.scene === 'sides' ? 0.2 : 0)); }, at = page.scrollTop < 30 ? 'hand' : [...text.querySelectorAll('section')].findLast(s => s.getBoundingClientRect().top < line(s))?.dataset.scene ?? 'hand'; if (at !== scene) keep(at);   // the machines beside each other stay until the last of them is read; what one tries comes as soon as its words can be read, and stays as long as its heading stands on the page, which lies a little under the line over it, for that part is short
      if (at !== scene) { scene = at; fig.classList.toggle('all', at === 'sides'); fig.classList.toggle('tries', at === 'try'); if (at === 'try') tries.draw(); if (at === 'sides' || cards[id].sides) { if (!touched) u = want = at === 'sides' ? cards[id].sides.look.show : cards[id].look.show; } wake(); }
      const w = field.clientWidth, h = field.clientHeight, size = `${w}|${h}`, tall = h > w * 1.15; if (desk() !== (head.parentNode === fig)) seat(); if (canvas.dataset.size !== size) { canvas.dataset.size = size; wake(0.3); }
      if (scene === 'try') return; tell(); const s = scene === 'sides', to = s ? 1.5 : SCENES.indexOf(scene); if (!w || (wakes <= 0 && Math.abs(to - mid) < 0.002 && Math.abs(want - u) < 0.001)) return; wakes -= dt; t += still ? 0 : dt;
      const ease = s => (still ? 1 : 1 - Math.exp(-dt / s)); u += (want - u) * ease(0.09); if (s !== !!wide) { wide = Number(s); mid = to; } mid += (to - mid) * ease(0.16);
      if (document.activeElement !== pull || !touched) pull.value = Math.round(u * 1000); pull.style.setProperty('--at', `${(u * 100).toFixed(1)}%`);
      const L = s ? cards[id].sides.look : cards[id].look, k = s ? w / (4 * APART) : tall ? Math.min(w / (47 + 7 * Math.min(1, mid)), h * 0.62 / Math.max(44, L.tall ?? 0)) : Math.max(Math.min(w / 60, h / 38), Math.min(w / 46, h / Math.max(44, L.tall ?? 0)));
      studio.draw(canvas, { id: s ? `${id}~sides` : id, u, t, dt, wide: true, open: 1, w, h, ratio: Math.min(2, devicePixelRatio || 1), k, x: w / 2, y: h * (tall ? 0.36 : 0.52), at: mid, up: s ? 17 : 17 + (L.up ?? 0) * 0.5, tilt: 0.2, turn: 0 });
    },
    /* a question's thing by itself, once, on its own colour: for the page with all of them */
    async card(canvas, id) {
      if (!cards) await load(); const w = canvas.clientWidth, h = canvas.clientHeight, { look } = cards[id]; if (!w) return;
      const [a, b] = look.field; canvas.parentNode.classList.toggle('dark', !!look.dark); canvas.style.background = look.split ? `linear-gradient(90deg, ${look.split} 50%, ${a} 50%)` : `linear-gradient(${a}, ${b})`;
      studio.draw(canvas, { id, u: look.show, t: 0, dt: 1, w, h, ratio: Math.min(2, devicePixelRatio || 1), k: Math.min(w / 47, h * 0.62 / Math.max(44, look.tall ?? 0)), x: w / 2, y: h * 0.36, up: 17 + (look.up ?? 0) * 0.5, tilt: 0.2, turn: 0 });
    },
    set: v => { touched = true; want = v; wake(); }, now: () => ({ id, scene, u, ready: !!studio })
  };
}
