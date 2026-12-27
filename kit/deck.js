/* The big questions as cards, beside the machine (#questions). A card has three depths: its front, a thing on a field of its own and the question, whole; its back,
   the document: what it is in a chip, in AI and far from chips, where in the machine it lives, who was stuck on it; and opened wide it is the whole page, the same question
   in four worlds beside each other, which one hand moves together. Nothing here answers one, nothing is counted, and there is no order to follow.
   A layer of the machine that is pressed asks too: its card holds what somebody was once stuck on there (lab/stuck.js), each beside the big question it belongs to.
   All of them can be laid out. The scenes: cards/; who draws them: kit/studio.js; the machine they stand beside, and the things at its foot: kit/app.js, kit/ring.js.

   Of the four scenes some are worked out, by an engine, and give their numbers; the others are drawn to compare with, and say so. */

import { LAYERS, QUESTIONS } from '../lab/atlas.js';
import { CHAIN, besides } from '../lab/seventeen.js';
import { raisedBy } from '../lab/things.js';
import { STUCK } from '../lab/stuck.js';
import { word } from '../words/index.js';
import { times, whole } from './say.js';
import { APART, SCENES, createStudio } from './studio.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
const button = (cls, text, on) => { const b = el('button', cls, text); b.addEventListener('click', on); return b; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mod = (a, n) => ((a % n) + n) % n;
const Q = (id, k) => word(`questions.${id}.${k}`), say = (k, f) => word(`lab.${['chip', 'ai', 'beyond', 'open'].includes(k) ? 'question' : 'all'}.${k}`, f),   // what a world is called stands with the question's own page
  rail = i => word(`${LAYERS[i].id}.rail`);
const long = s => (s.length > 130 ? 'xl' : s.length > 88 ? 'l' : s.length > 50 ? 'm' : '');

/* what was once stuck on, by layer; and the layers a question lives in: where a thing raises it, or where somebody was stuck on a small one of it. What lies between two layers belongs to the one above */
const BETWEEN = { topwires: 'blocks', wiring: 'blocks', lowwires: 'gate' }, layerOf = place => LAYERS.findIndex(l => l.id === (BETWEEN[place] ?? place));
export const stuckOn = i => Object.entries(STUCK).filter(([at]) => layerOf(at.split('.')[0]) === i).map(([, s]) => s);
export const livesIn = id => [...new Set([...raisedBy(id).map(to => layerOf(to.split(/[/~.]/)[0])), ...Object.entries(STUCK).filter(([, s]) => s.q.includes(id)).map(([at]) => layerOf(at.split('.')[0]))])].filter(i => i >= 0).sort((a, b) => a - b);

/* onHold(id): another card is in hand; onMove(id): its picture is asked for, the one whose dare an engine judges; onGo(layer): into it; onMachine(address, answers): to a machine that was seen beside the others, with as many answers asked for; onStep(): the browser's way back leads here from now on; onCards(cards): the scenes are there */
export function createDeck(host, { still, onHold, onMove, onGo, onMachine, onStep, onCards }) {
  const root = el('section', 'deck'), pile = el('div', 'deck-pile'), under = [el('i'), el('i')], card = el('div', 'deck-card'), foot = el('div', 'deck-foot');
  root.setAttribute('aria-label', say('about')); root.inert = true;
  /* the front */
  const front = el('div', 'side front'), face = el('canvas'), name = el('p', 'deck-name'), ask = el('h2'), says = el('p', 'deck-says'), hand = el('label', 'deck-hand'), does = el('span'), pull = el('input');
  Object.assign(pull, { type: 'range', min: 0, max: 1000, value: 0 }); hand.append(does, pull); ask.setAttribute('aria-live', 'polite');
  const ways = back => { const w = el('div', 'deck-ways'); w.append(button('', say(back ? 'turnBack' : 'turn'), () => turn(!back)), button('', say('widen'), () => widen(true))); return w; };
  front.append(face, name, ask, says, hand, ways(false));
  /* the back, and the card of a layer */
  const back = el('div', 'side back'), told = el('div', 'deck-told'), asks = el('div', 'deck-layer');
  told.tabIndex = 0; back.append(told, ways(true)); card.append(front, back, asks);
  pile.append(under[1], under[0], card);
  const all = button('deck-all', say('lay'), () => lay(!laid)), arrow = (cls, d) => { const b = button(cls, null, () => step(d)); b.setAttribute('aria-label', say(d < 0 ? 'before' : 'after')); return b; };
  foot.append(arrow('before', -1), all, arrow('after', 1));
  const wall = el('div', 'deck-wall'); wall.inert = true;
  /* opened wide */
  const wide = el('section', 'deck-wide'), plate = el('canvas'), reach = el('div', 'deck-reach'), over = el('div', 'deck-over'), wAsk = el('h2'), cols = el('div', 'deck-worlds'), open_ = el('p', 'deck-open'), wHand = el('div', 'deck-hand'), wDoes = el('span'), wPull = el('input'), fold = button('deck-fold', say('fold'), () => (closer !== null && !narrow() ? go(null) : widen(false))), part = button('deck-fold', '', () => part_(!sided)), there = button('deck-fold', '', () => onMachine(sidesOf().to[SCENES[closer]], askedNow()));
  Object.assign(wPull, { type: 'range', min: 0, max: 1000, value: 0 }); wide.hidden = true; wide.setAttribute('aria-label', say('four')); wHand.append(wDoes, wPull, part, there, fold); over.append(wAsk, cols, open_, wHand); wide.append(plate, reach, over);
  root.append(pile, foot, wall, wide); host.append(root);

  let cards = null, studio = null, asked = false, held = null, at = null, size = [1, 1], u = 0, want = 0, life = 0, touched = false, t = 0, line = '', shown = false, pointed = null, away = 0, laid = false, wallBy = 0, open = 0, openTo = 0, closer = null, sided = false, mid = 1.5, near = 0, k = 1, soon = 0, parting = 0, reads = '';
  const narrow = () => size[0] / size[1] < 0.9, look = id => cards[id].look;
  /* where the machines of the lab stand on the question: a second page of the opened card, for a question that has one (cards/<id>.js, sides) */
  const sidesOf = () => cards[held].sides, seen = () => (sided ? sidesOf().look : look(held)), side = (k, f) => word(`cards.${held}.sides.${k}`, f), askedNow = () => sidesOf().works.hand(u).answers;
  const field = (e, id) => { const { field: [a, b], split, dark } = look(id); e.style.background = split ? `linear-gradient(90deg, ${split} 50%, ${a} 50%)` : `linear-gradient(${a}, ${b})`; e.classList.toggle('dark', !!dark); };

  /* the scenes come once the questions are asked for */
  async function load() { if (asked) return; asked = true; ({ CARDS: cards } = await import('../cards/index.js')); studio = createStudio({ ...cards, ...Object.fromEntries(Object.entries(cards).filter(([, c]) => c.sides).map(([id, c]) => [`${id}~sides`, c.sides])) }); onCards(cards); if (held) fill(); }

  /* a small card, as it lies on the table or beside what leads to it. Its picture is taken once, when there is time */
  const pics = {}, waits = {}, list = [];
  function mini(id, on) {
    const b = button('mini', null, on), x = el('div', 'full'), img = el('img'); img.alt = ''; field(x, id); x.append(img, el('strong', '', Q(id, 'short')), el('p', long(Q(id, 'ask')), Q(id, 'ask'))); b.append(x); b.setAttribute('aria-label', Q(id, 'ask'));
    const got = src => { img.src = src; img.classList.add('here'); }; if (pics[id]) got(pics[id]); else { (waits[id] ??= []).push(got); if (!list.includes(id)) list.push(id); } return b;
  }
  const small = el('canvas');
  function takeOne() {
    const id = list.shift(); if (!id || pics[id]) return;
    const c = mini(id, null); c.style.cssText = 'position:fixed;left:-900px;--w:500px'; root.append(c); const [n, q] = [c.querySelector('strong'), c.querySelector('p')], top = n.offsetTop + n.offsetHeight + 8, low = q.offsetTop - 4; c.remove();
    for (let i = 0; i < 2; i++) shoot(small, id, look(id).show, 7, 5, 500, 750, 1, top, low);
    pics[id] = small.toDataURL('image/webp', 0.86); (waits[id] ?? []).forEach(f => f(pics[id])); delete waits[id];
  }
  /* the thing between the name and the question, as large as both ways allow */
  function shoot(canvas, id, u, t, dt, w, h, ratio, top, low) { const L = look(id); k = Math.min(w / 53, (low - top) / 38) * L.zoom; studio.draw(canvas, { id, u, t, dt, w, h, ratio, k, x: w / 2, y: (top + low) / 2, up: 19 + (L.up ?? 0), tilt: L.tilt, turn: L.turn }); }

  /* the back is the document: strings that stand with the question itself */
  function write(id) {
    const p = (head, text) => { const e = el('p'); e.append(el('b', '', head), ` ${text}`); return e; }, row = el('div', 'row'), next = el('div', 'next');
    row.append(el('span', '', say('lives')), ...livesIn(id).map(i => { const b = button('to', rail(i), () => layer(i)); b.addEventListener('pointerenter', () => { pointed = i; }); b.addEventListener('pointerleave', () => { pointed = null; }); return b; }));
    const stuck = Object.values(STUCK).filter(s => s.q.includes(id)).slice(0, 3), was = el('div', 'was');
    if (stuck.length) was.append(el('span', '', say('stuck')), ...stuck.map(s => button('', word(`stuck.${s.id}.ask`), () => layer(layerOf(Object.entries(STUCK).find(([, x]) => x === s)[0].split('.')[0])))));
    next.append(...besides(id).map(x => mini(x, () => hold(x))), el('span', '', say('two')), button('to', say('move'), () => onMove(id)));
    told.replaceChildren(el('h3', long(Q(id, 'ask')), Q(id, 'ask')), ...['chip', 'ai', 'beyond', 'open'].map(w => p(say(w), Q(id, w))), row, ...(stuck.length ? [was] : []), next);
    if (cards[id].works) told.append(el('p', 'ours', word('lab.frame.guess', { what: word(`cards.${id}.guess`) })));
    told.scrollTop = 0;
  }
  function fill() {
    if (!cards || !held) return;
    card.classList.toggle('asks', at !== null);
    if (at !== null) {
      const go = button('to', say('into', { layer: rail(at) }), () => onGo(at)), set = el('div', 'small');
      set.append(...stuckOn(at).map(s => { const d = el('div', 'one'), w = el('div'); w.append(button('', word(`stuck.${s.id}.ask`), () => hold(s.q[0])), el('p', '', word(`stuck.${s.id}.who`))); d.append(mini(s.q[0], () => hold(s.q[0])), w); return d; }));
      asks.replaceChildren(el('h3', '', say('asks', { layer: rail(at) })), set, go); return;
    }
    const id = held; field(front, id); name.textContent = Q(id, 'short'); ask.textContent = Q(id, 'ask'); ask.className = long(Q(id, 'ask')); does.textContent = word(`cards.${id}.do`); pull.setAttribute('aria-label', word(`cards.${id}.do`));
    line = ''; u = want = 0; life = 0; touched = false; write(id); under.forEach((e, i) => field(e, CHAIN[mod(CHAIN.indexOf(id) + 1 + i, CHAIN.length)]));
    clearTimeout(soon); soon = setTimeout(() => { if (shown && at === null && !laid) studio.prepare(id); }, 2600);   // so that it opens at once
  }
  const change = () => { clearTimeout(away); turn(false); lay(false); if (openTo) widen(false); if (still) { fill(); return; } pile.classList.add('away'); away = setTimeout(() => { fill(); pile.classList.remove('away'); }, 240); };
  function hold(id) { const same = id === held && at === null; at = null; if (same) lay(false); else { onStep(); onHold(id); if (id === held) change(); } }
  function layer(i) { onStep(); at = i; change(); }
  const step = d => { if (at !== null) { at = mod(at + d, LAYERS.length); change(); } else hold(CHAIN[mod(CHAIN.indexOf(held) + d, CHAIN.length)]); };
  function turn(v) { card.classList.toggle('over', v); front.inert = v; back.inert = !v; pointed = null; }
  function lay(v) { if (laid === v || (v && !cards)) return; laid = v; wall.inert = !v; root.classList.toggle('laid', v); all.textContent = say(v ? 'unlay' : 'lay'); if (v && !wall.children.length) wall.append(...CHAIN.map(id => mini(id, () => hold(id)))); fit(); }
  /* as large as they all fit, in rows; on a phone two beside each other, and one scrolls */
  function fit() { const [W, H] = size, n = CHAIN.length; let best = 0, cols_ = 2; if (narrow()) best = (W - 56) / 2; else for (let c = 3; c <= 9; c++) { const r = Math.ceil(n / c), w = Math.min((W - 48 - (c - 1) * 16) / c, (H - 110 - (r - 1) * 16) / r / 1.5); if (w > best) { best = w; cols_ = c; } } wall.style.setProperty('--w', `${Math.floor(best)}px`); wall.style.setProperty('--c', cols_); }

  /* opened wide: the names and words of the four, and what is known of each */
  function widen(v) {
    if (v && (!cards || at !== null || !held)) return;
    if (v) onStep();
    openTo = v ? 1 : 0; root.classList.toggle('opened', v); wide.inert = !v; pile.inert = foot.inert = v; if (!v) { closer = null; mark(); return; }
    const id = held; sided = false; turn(false); wide.hidden = false; field(wide, id); wAsk.textContent = Q(id, 'ask'); wAsk.className = long(Q(id, 'ask')); open_.replaceChildren(el('b', '', say('open')), ` ${Q(id, 'open')}`);
    columns(); if (!touched) life = 0; closer = narrow() ? 0 : null; mark();
  }
  /* the names and words that stand under the four: worlds, or machines */
  function columns() {
    const id = held, { works, sides } = cards[id]; reads = ''; wide.setAttribute('aria-label', sided ? side('all') : say('four')); wide.classList.toggle('sided', sided);
    cols.replaceChildren(...SCENES.map((s, i) => { const b = button('world', null, () => go(closer === i && !narrow() ? null : i)), known = sided || works?.[s]; b.append(el('small', '', sided ? side(`${s}.name`) : say(s)), el('strong', '', sided ? '' : word(`cards.${id}.${i ? s : 'do'}`)), el('em', known ? 'known' : '', known ? '' : say('drawn')), el('span', '', sided ? '' : i ? Q(id, s) : Q(id, 'stands'))); return b; }));
    wDoes.textContent = sided ? '' : word(`cards.${id}.do`); wPull.setAttribute('aria-label', sided ? side('all') : `${word(`cards.${id}.do`)}, ${say('four')}`); part.hidden = !sides; if (sides) { part.textContent = side(sided ? 'back' : 'way'); there.textContent = side('there'); }
  }
  /* from the worlds to the machines and back: the picture goes, and the other comes to the same place, on the same field */
  function part_(v) { if (!sidesOf()) return; const now = () => { sided = v; closer = narrow() ? 0 : null; u = want = 0; life = 0; touched = false; columns(); mark(); wide.classList.remove('turning'); }; clearTimeout(parting); if (still) return now(); wide.classList.add('turning'); parting = setTimeout(now, 320); }
  const mark = () => { wide.classList.toggle('one', closer !== null); [...cols.children].forEach((b, i) => b.classList.toggle('on', closer === i)); fold.textContent = closer !== null && !narrow() ? (sided ? side('all') : say('four')) : say('fold'); there.hidden = !sided || closer === null; part.classList.toggle('gone', closer !== null && !narrow()); };
  function go(i) { closer = i; mark(); }

  /* the hand: on a slider, or on the picture itself, and there a press without a pull comes closer */
  for (const p of [pull, wPull]) p.addEventListener('input', () => { touched = true; want = p.value / 1000; });
  const pulls = (e, far, press) => { let d = null; e.addEventListener('pointerdown', v => { d = { x: v.clientX, u, moved: 0 }; e.setPointerCapture(v.pointerId); }); e.addEventListener('pointermove', v => { if (!d) return; const dx = v.clientX - d.x; d.moved = Math.max(d.moved, Math.abs(dx)); if (d.moved > 5) { touched = true; want = clamp(d.u + dx / far()); } }); e.addEventListener('pointerup', v => { if (d && d.moved <= 5) press?.(v); d = null; }); e.addEventListener('pointercancel', () => { d = null; }); };
  pulls(face, () => face.clientWidth * 0.8); pulls(reach, () => size[0] * 0.3, v => { if (narrow()) return; go(closer !== null ? null : clamp(Math.floor((v.clientX - pad()) / ((size[0] - 2 * pad()) / 4)), 0, 3)); });
  const pad = () => Math.max(20, size[0] * 0.025), ratio = () => Math.min(2, devicePixelRatio || 1);
  /* by itself it shows once what a hand can do, and then lies still */
  const show = (from, long_) => { const to = seen().show; if (still) return to; const s = life - from; return s < 0 ? 0 : s < long_ ? 0.95 * Math.sin(s / long_ * Math.PI) ** 2 : mix(want, to, 0.05); };
  const follow = (p, dt) => { if (!touched) want = show(p === pull ? 1 : 2, p === pull ? 8 : 11); u += (want - u) * (still ? 1 : 1 - Math.exp(-dt / (touched ? 0.09 : 0.4))); if (document.activeElement !== p || !touched) p.value = Math.round(u * 1000); p.style.setProperty('--at', `${(u * 100).toFixed(1)}%`); };

  function drawFront(dt) {
    follow(pull, dt); const w = face.clientWidth, h = face.clientHeight; if (!w) return;
    shoot(face, held, u, t, dt, w, h, ratio(), name.offsetTop + name.offsetHeight + 8, ask.offsetTop - 4);
    const now = touched ? word(`cards.${held}.${u < 0.3 ? 'low' : u < 0.78 ? 'mid' : 'high'}`) : Q(held, 'stands'); if (now !== line) says.textContent = line = now;
  }
  function drawWide(dt) {
    open = still ? openTo : clamp(open + clamp(openTo - open, -dt / 0.85, dt / 1.05)); if (!open && !openTo) { wide.hidden = true; return; }
    const [W, H] = size, e = smooth(0, 1, open), r = front.getBoundingClientRect(), inset = [mix(r.top, 0, e), mix(W - r.right, 0, e), mix(H - r.bottom, 0, e), mix(r.left, 0, e)], L = seen();
    wide.style.clipPath = e < 1 ? `inset(${inset.map(v => `${v.toFixed(1)}px`).join(' ')} round ${mix(22, 0, e).toFixed(1)}px)` : ''; wide.style.opacity = smooth(0, 0.16, open); over.style.opacity = smooth(0.72, 1, open);
    follow(wPull, dt); const go_ = s => (still ? 1 : 1 - Math.exp(-dt / s)); mid += ((closer ?? 1.5) - mid) * go_(0.32); near += ((closer === null ? 0 : 1) - near) * go_(0.32);
    const low = cols.getBoundingClientRect().top, room = low - wAsk.getBoundingClientRect().bottom, k4 = Math.min((W - 2 * pad()) / (4 * APART), room / (L.tall ?? 41)), k1 = Math.min(W / (narrow() ? 50 : 62), room / Math.max(43, L.tall ?? 0)), to = Math.exp(mix(Math.log(k4), Math.log(k1), near));
    const top = r.top + name.offsetTop + name.offsetHeight + 8, foot_ = r.top + ask.offsetTop - 4;
    studio.draw(plate, { id: sided ? `${held}~sides` : held, u, t, dt, wide: true, open: e, w: W, h: H, ratio: ratio(), k: Math.exp(mix(Math.log(Math.min(r.width / 53, (foot_ - top) / 38) * L.zoom), Math.log(to), e)), x: mix(r.left + r.width / 2, W / 2, e), y: mix((top + foot_) / 2, low - 14 - 20 * to, e), at: mix(0, mid, e), up: mix(19 + (L.up ?? 0), 17, e), tilt: mix(L.tilt, 0.2, e), turn: mix(L.turn, 0, e) });
    /* what is worked out says how much */
    const { works, sides } = cards[held];
    if (sided) {
      const all = SCENES.map(s => { const v = sides.works[s](u); return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, whole(x)])); }), now = JSON.stringify(all);
      if (now !== reads) { reads = now; wDoes.textContent = side('do', all[0]); [...cols.children].forEach((b, i) => { for (const [e, k] of [['strong', 'side'], ['em', 'now'], ['span', 'says']]) b.querySelector(e).textContent = side(`${SCENES[i]}.${k}`, all[i]); }); }
    } else if (works) { const now = SCENES.map(s => (works[s] ? Object.entries(works[s](u)).map(([n, v]) => `${times(v)} ${word(`cards.${held}.reads.${n}`)}`).join(' · ') + `\n${word(`cards.${held}.against.${s}`)}` : '')); if (now.join() !== reads) { reads = now.join(); [...cols.children].forEach((b, i) => { if (now[i]) b.querySelector('em').textContent = now[i]; }); } }
  }
  return {
    root,
    /* on every frame: the question in hand, or null; how clear all of it stands; the time that went by; the page */
    at(id, clear, dt, W, H) {
      if (id) load();
      if (size[0] !== W || size[1] !== H) { size = [W, H]; fit(); if (openTo) { closer = narrow() ? closer ?? 0 : closer; mark(); } }
      const now = !!id && clear > 0.5; if (now !== shown) { shown = now; root.inert = !shown; if (!shown) { lay(false); turn(false); if (openTo) widen(false); at = null; } }
      root.style.opacity = clear.toFixed(3); root.style.visibility = clear > 0.01 ? 'visible' : 'hidden';
      if (id && id !== held) { const first = held === null || clear < 0.02; held = id; at = null; if (first) fill(); else change(); }
      if (!cards || !held || clear < 0.01) return;
      t += dt; wallBy = clamp(wallBy + (laid ? dt : -dt) / 0.45); if (openTo || open > 0) drawWide(dt);
      if (!openTo && !open && !laid && at === null && !card.classList.contains('over')) { life += dt; drawFront(dt); } else if (openTo) life += dt;
      if (list.length && !openTo && (laid || life > 1.4 || at !== null || card.classList.contains('over'))) takeOne();
    },
    layer, hold,
    /* the layers it draws out of the machine, or null where the question itself says which; how far the hand is; and whether it lies over the machine altogether */
    out: () => (pointed !== null ? [pointed] : at !== null ? [at] : null), hand: () => u, covers: () => open === 1 || wallBy === 1, over: () => Math.max(open, wallBy),
    /* the room it leaves the machine: [left, top, right, foot] of the page */
    room() { const r = pile.getBoundingClientRect(); return narrow() ? [8, 46, size[0] - 8, r.top - 4] : [8, 44, r.left - 6, size[1] - 8]; },
    /* keys: the arrows go on, space turns it, Escape goes back by one step. Whether it was for the cards */
    key(e) {
      if (!shown) return false; if ((e.target === pull || e.target === wPull) && e.key !== 'Escape') return true;   // the hand keeps its keys, but a step back always works
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d && openTo) { e.preventDefault(); go(closer === null ? (d > 0 ? 0 : 3) : mod(closer + d, 4)); return true; }
      if (d && !laid && !e.target.closest?.('.deck-told')) { e.preventDefault(); step(d); return true; }
      if (e.key === ' ' && e.target.tagName !== 'BUTTON' && at === null && !openTo && !laid) { e.preventDefault(); turn(!card.classList.contains('over')); return true; }
      if (e.key !== 'Escape') return false;
      if (openTo) { if (closer !== null && !narrow()) go(null); else if (sided) part_(false); else widen(false); } else if (laid) lay(false); else if (card.classList.contains('over')) turn(false); else if (at !== null) { at = null; change(); } else return false;
      return true;
    },
    /* for the browser's way back */
    now: () => ({ at, over: card.classList.contains('over'), wide: !!openTo, laid }),
    again(s) { if (!s || !cards) return; if (at !== s.at) { at = s.at; change(); } if (!s.wide && openTo) widen(false); if (laid !== s.laid) lay(s.laid); turn(s.over); },
    take: () => all.focus({ preventScroll: true }),
    /* for the tests: be(card, how): how: a place of the hand, `back`, `wide`; or be('layer', which), be('wall') */
    test: { be(id, how) { if (openTo) widen(false); if (id === 'wall') { lay(true); return; } if (id === 'layer') { layer(+how); return; } hold(id); const then = () => { if (how === 'back') turn(true); else if (how === 'wide') widen(true); else if (how !== undefined) { touched = true; want = u = +how; } }; setTimeout(then, 500); }, pull(v) { touched = true; want = u = v; }, sides: v => part_(v), near: i => go(i), state: () => ({ held, at, u, open, closer, sided, laid, over: card.classList.contains('over'), cards: !!cards }) }
  };
}
