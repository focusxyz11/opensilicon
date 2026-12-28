/* The page of a big question, to read. The words stand at the left, in the same order for every question: why it is hard, where it is met in a chip, in AI and far from
   chips, what the machines of the lab do about it where that is worked out, who was once stuck on it, what is open, and where all this comes from. Beside them stands the
   thing that is being told of, on the question's own colour, and one hand moves it (cards/<id>.js, drawn by kit/studio.js). It stands still until that hand comes.
   A scene that is worked out by an engine gives its numbers; the others are drawn to compare with, and say so. */

import { askedAt } from '../fab/things.js';
import { QUESTIONS, find } from '../lab/atlas.js';
import { stuckIn } from '../lab/seventeen.js';
import { raisedBy, splitThing } from '../lab/things.js';
import { TOLD } from '../lab/told.js';
import { moreOf, part as partOf, word } from '../words/index.js';
import { times, whole } from './say.js';
import { toMade } from './ways.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), say = (k, f) => word(`lab.read.${k}`, f);
const SCENES = ['hand', 'chip', 'ai', 'beyond'], APART = 52;

/* onPlace(address): to a place of the lab; onAsk(id): to another question; onStuck(at): to what somebody was stuck on; lab: whether this is the lab's own page */
export function createWorlds({ still, onPlace, onAsk, onStuck, lab }) {
  const root = el('div', 'worlds'), text = el('article', 'worlds-text'), fig = el('figure', 'worlds-fig'), field = el('div', 'worlds-field'), canvas = el('canvas'), name = el('figcaption'), known = el('p', 'worlds-known'), hand = el('label', 'worlds-hand'), does = el('span'), pull = el('input'), says = el('p', 'worlds-says');
  Object.assign(pull, { type: 'range', min: 0, max: 1000 }); hand.append(does, pull); field.append(canvas); fig.append(field, name, known, hand, says); root.append(text, fig);
  let last = 0, id = null, cards = null, studio = null, u = 0, want = 0, t = 0, mid = 0, wakes = 0, touched = false, scene = 'hand', stood = '', wide = 0, sides = [];
  const wake = (s = 1.4) => { wakes = Math.max(wakes, s); };
  pull.addEventListener('input', () => { touched = true; want = pull.value / 1000; wake(); });
  async function load() { ({ CARDS: cards } = await import('../cards/index.js')); const { createStudio } = await import('./studio.js'); studio = createStudio({ ...cards, ...Object.fromEntries(Object.entries(cards).filter(([, c]) => c.sides).map(([k, c]) => [`${k}~sides`, c.sides])) }); }

  const link = (label, on, cls = '') => { const b = el('button', cls, label); b.addEventListener('click', on); return b; };
  function write() {
    const Q = (k, f) => word(`questions.${id}.${k}`, f), { from = [], fill = () => ({}) } = TOLD[id] ?? {}, more = moreOf(id), f = fill(), sides_ = cards[id].sides;
    const part = (at, head, ...rest) => { const s = el('section'); s.dataset.scene = at; s.append(el('h2', '', head), ...rest.flat().filter(Boolean)); return s; };
    const p = s => el('p', '', s), told = k => (more[k] ?? []).map(s => p(s.replace(/\{(\w+)\}/g, (a, n) => f[n] ?? a)));
    const lives = el('p', 'worlds-ways'); lives.append(el('span', '', say('lives')), ...raisedBy(id).slice(0, 5).map(to => { const { address, id: thing } = splitThing(to), a = find(address), { name } = partOf(a.place, thing, {}, a.machine), at = word(`${a.place}.rail`); return link(name.includes('{') ? at : `${name}, ${at}`, () => onPlace(to)); }), ...(lab ? askedAt(id).slice(0, 1).map(to => link(word('lab.question.made'), () => { location.href = toMade(to); })) : []));
    const was = stuckIn(id).map(s => { const d = el('div', 'worlds-stuck'), W = k => word(`stuck.${s.id}.${k}`), src = el('a', '', word('stuck.source')); Object.assign(src, { href: s.src, target: '_blank', rel: 'noopener' }); const l = el('p'); l.append(`${W('who')} ${word('stuck.came')} ${W('came')} ${word('stuck.still')} ${W('open')} `, src); d.append(link(W('ask'), () => onStuck(s.at)), l); return d; });
    const meets = el('div', 'worlds-meets'); meets.append(el('span', '', word('lab.question.meets')), ...QUESTIONS.find(q => q.id === id).meets.map(q => link(word(`questions.${q}.ask`), () => onAsk(q))));
    const refs = el('p', 'worlds-from'); for (const { source, url } of from) { const a = el('a', '', source); Object.assign(a, { href: url, target: '_blank', rel: 'noopener' }); refs.append(a, ' '); }
    sides = sides_ ? SCENES.map(() => { const d = el('div', 'worlds-side'); d.append(el('h3'), el('p', 'now'), el('p')); return d; }) : [];
    sides.forEach((d, i) => d.append(link(word(`cards.${id}.sides.there`), () => onPlace(sides_.to[SCENES[i]], sides_.works.hand(u).answers))));
    text.replaceChildren(el('h1', Q('ask').length > 90 ? 'long' : '', Q('ask')),
      part('hand', say('hard'), p(Q('stands')), told('hard')), part('chip', word('lab.question.chip'), p(Q('chip')), told('chip'), lives), part('ai', word('lab.question.ai'), p(Q('ai')), told('ai')),
      part('beyond', word('lab.question.beyond'), p(Q('beyond')), told('beyond')), ...(sides_ ? [part('sides', say('machines'), told('machines'), sides)] : []),
      ...(was.length ? [part('hand', say('stuck'), was)] : []), part('hand', word('lab.question.open'), el('p', 'worlds-open', Q('open')), meets),
      part('hand', say('from'), refs, el('p', 'worlds-from', word('lab.frame.guess', { what: [Q('guess'), cards[id].works && word(`cards.${id}.guess`)].filter(Boolean).join(' ') }))));
  }
  const fillOf = u => SCENES.map(k => Object.fromEntries(Object.entries(cards[id].sides.works[k](u)).map(([a, x]) => [a, whole(x)])));
  /* what is told of the scene in view: its name, whether it is worked out, and by how much */
  function tell() {
    const card = cards[id], s = scene === 'sides', works = !s && card.works?.[scene], now = works ? `${Object.entries(works(u)).map(([n, v]) => `${times(v)} ${word(`cards.${id}.reads.${n}`)}`).join(' · ')}, ${word(`cards.${id}.against.${scene}`)}` : s ? '' : word('lab.all.drawn');
    const filled = s ? fillOf(u) : null, key = `${id}|${scene}|${now}|${filled && JSON.stringify(filled)}|${touched && Math.floor(u * 50)}`;
    if (key === stood) return; stood = key; const side = (k, f) => word(`cards.${id}.sides.${k}`, f);
    name.textContent = s ? side('all') : word(`cards.${id}.${scene === 'hand' ? 'do' : scene}`); name.hidden = scene === 'hand'; known.textContent = now; known.classList.toggle('worked', !!works);
    does.textContent = s ? side('do', filled[0]) : word(`cards.${id}.do`); pull.setAttribute('aria-label', does.textContent); says.textContent = touched && scene === 'hand' ? word(`cards.${id}.${u < 0.3 ? 'low' : u < 0.78 ? 'mid' : 'high'}`) : '';
    if (s) tellSides(filled);
  }
  function tellSides(filled) {
    const side = (k, f) => word(`cards.${id}.sides.${k}`, f); sides.forEach((d, i) => { const [h, n, w] = d.children; h.textContent = `${side(`${SCENES[i]}.name`, filled[i])}: ${side(`${SCENES[i]}.side`, filled[i]).toLowerCase()}`; n.textContent = side(`${SCENES[i]}.now`, filled[i]); w.textContent = side(`${SCENES[i]}.says`, filled[i]); });
  }
  return {
    root,
    async show(to) { if (!cards) await load(); if (id === to) return; id = to; u = want = cards[id].look.show; touched = false; scene = 'hand'; mid = 0; wide = 0; stood = ''; write(); if (sides.length) tellSides(fillOf(cards[id].sides.look.show)); const { field: [a, b], split, dark } = cards[id].look; field.style.background = split ? `linear-gradient(90deg, ${split} 50%, ${a} 50%)` : `linear-gradient(${a}, ${b})`; field.classList.toggle('dark', !!dark); wake(0.5); },
    /* on every frame while it is read. page: what scrolls. Drawn only while something moves */
    tick(page) {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!id || !studio) return; const line = page.getBoundingClientRect().top + page.clientHeight * (innerWidth <= 900 ? 0.7 : 0.42), at = page.scrollTop < 30 ? 'hand' : [...text.querySelectorAll('section')].findLast(s => s.getBoundingClientRect().top < line)?.dataset.scene ?? 'hand';
      if (at !== scene) { scene = at; fig.classList.toggle('all', at === 'sides'); if (at === 'sides' || cards[id].sides) { if (!touched) u = want = at === 'sides' ? cards[id].sides.look.show : cards[id].look.show; } wake(); }
      const w = field.clientWidth, h = field.clientHeight, size = `${w}|${h}`; if (canvas.dataset.size !== size) { canvas.dataset.size = size; wake(0.3); }
      tell(); const s = scene === 'sides', to = s ? 1.5 : SCENES.indexOf(scene); if (!w || (wakes <= 0 && Math.abs(to - mid) < 0.002 && Math.abs(want - u) < 0.001)) return; wakes -= dt; t += still ? 0 : dt;
      const ease = s => (still ? 1 : 1 - Math.exp(-dt / s)); u += (want - u) * ease(0.09); if (s !== !!wide) { wide = Number(s); mid = to; } mid += (to - mid) * ease(0.16);
      if (document.activeElement !== pull || !touched) pull.value = Math.round(u * 1000); pull.style.setProperty('--at', `${(u * 100).toFixed(1)}%`);
      const L = s ? cards[id].sides.look : cards[id].look, k = s ? w / (4 * APART) : Math.max(w / 60, Math.min(w / 46, h / Math.max(44, L.tall ?? 0)));
      studio.draw(canvas, { id: s ? `${id}~sides` : id, u, t, dt, wide: true, open: 1, w, h, ratio: Math.min(2, devicePixelRatio || 1), k, x: w / 2, y: h * 0.52, at: mid, up: s ? 17 : 17 + (L.up ?? 0) * 0.5, tilt: 0.2, turn: 0 });
    },
    set: v => { touched = true; want = v; wake(); }, now: () => ({ id, scene, u, ready: !!studio })
  };
}
