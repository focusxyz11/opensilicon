/* The words and the world, joined. What each finding says (words/) is shown two ways that are one thing:

     Looking   the picture fills the page; one caption stands under it, as a film's does: the finding's name, its line.
     Reading   the visitor's own page: every finding they have met, in the order they met it. The words change sides from
               one to the next and the picture gives way; between two places a big question stands alone in the middle.
               Scrolling the page is travelling: where the text stands, the world stands.

   Nobody lays the page out beforehand. It begins with one finding and grows by going on: stay at a place, follow a
   question, or take a door at its end, and what is met there is written next. Going from looking to reading never
   moves the world. A number in blue is shared with the world and can be pulled; a word tied to a name lights it. */

import { find, PLACES } from '../lab/atlas.js';
import { markOf } from './question.js';
import { word, wordsAt } from '../words/index.js';
import { PULL, pulled } from '../lab/numbers.js';
import { FACTS } from '../engines/data/facts.js';
import { elsewhere } from './visit.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t * t * (3 - 2 * t);
const LINE = 0.36;   // how far down the page the eye is taken to be reading

/* a sentence as nodes: words tied to names, numbers to pull, numbers to read */
function phrase(text) {
  const out = document.createDocumentFragment();
  for (const bit of text.split(/(\[\[[^\]]+\]\]|\{\w+\})/)) {
    const ref = bit.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/), num = bit.match(/^\{(\w+)\}$/);
    if (ref) { const r = el('span', 'ref', ref[1]); r.dataset.ref = ref[2] ?? ref[1]; r.tabIndex = 0; out.append(r); }
    else if (num && PULL[num[1]]) {
      const n = el('span', 'n'), p = PULL[num[1]];
      Object.assign(n.dataset, { k: num[1] });
      n.tabIndex = 0;
      n.setAttribute('role', 'slider');
      n.setAttribute('aria-label', word(`lab.numbers.${p.name}`));
      n.setAttribute('aria-valuemin', p.min);
      n.setAttribute('aria-valuemax', p.max);
      out.append(n);
    } else if (num) { const o = el('span', 'o'); o.dataset.v = num[1]; out.append(o); }
    else if (bit) out.append(bit);
  }
  return out;
}

const SIZES = [17, 19.5, 22.5];   // px: how large the page can be read
/* a finding's standing, in words: Blocks · Real · following the heat */
export const whereabouts = a => [word(`${a.place}.rail`), word(`lab.levels.${a.level}.name`), ...(a.follow ? [word(`lab.follow.${a.follow}.now`)] : [])].join(' · ');

/* onPull(k, value): a number was pulled. onGo(address): go there, while looking. onRead(on). onName(name): light a name.
   onFollow(): follow, or let go. onAsk(id, at): open a big question. visit: what the browser kept (kit/visit.js); onKeep(): it changed */
export function createWords(host, { onPull, onGo, onRead, onName, onFollow, onAsk, visit, onKeep }) {
  const button = (cls, text, f) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', f); return b; };
  /* the caption: what may be trusted opens above it */
  const top = el('header', 'caption'), level = el('p', 'level-line'), levelName = el('b'), levelQ = el('span'), trust = button('trust', '', () => { const on = keeps.classList.toggle('on'); trust.setAttribute('aria-expanded', on); }), keeps = el('p', 'keeps');
  trust.textContent = word('lab.frame.partly');
  trust.setAttribute('aria-expanded', 'false');
  level.append(levelName, levelQ, trust);
  const now = el('div', 'now'), name = el('h1'), lead = el('p', 'lead'), acts = el('div', 'acts');
  const read = button('read-on', word('lab.page.read'), () => setOpen(true)), follow = button('follow', '', () => onFollow());
  acts.append(read, follow);
  now.append(name, lead);
  const clock = el('p', 'clock'), clockDot = el('i'), clockWords = el('span');
  clock.append(clockDot, clockWords);
  top.append(clock, keeps, level, now, acts);

  /* the page: a head with what is on it so far, the findings, the doors out of it, and the sources */
  const page = el('article', 'page'), route = [], sections = new Map(), before = visit.met.slice();
  page.setAttribute('aria-label', word('lab.page.title'));
  const start = el('header', 'page-head'), list = el('nav', 'page-list');
  start.append(el('h1', '', word('lab.page.title')), el('p', '', word('lab.page.grows')), list);
  const last = el('footer', 'page-end'), doors = el('nav', 'doors'), earlier = el('nav', 'earlier'), cited = el('details'), summary = el('summary', '', word('lab.page.sources'));
  cited.append(summary);
  for (const f of FACTS) { const p = el('p'), a = el('a', '', f.source); a.href = f.url; a.target = '_blank'; a.rel = 'noopener'; a.dataset.cited = ''; p.append(el('span', '', word(`lab.facts.${f.id}`)), ': ', a, ', ', el('span', '', word('lab.page.checked', { date: f.verified })), '.'); cited.append(p); }
  last.append(doors, earlier, cited);
  page.append(start, last);

  const middle = e => { const r = e.getBoundingClientRect(); return [(r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight]; };
  const ask = q => { const b = button('big', '', () => onAsk(q, middle(b))); b.append(markOf(q), el('span', '', word(`questions.${q}.ask`))); return b; };
  function build(a) {
    const s = el('section', 'claim'), said = wordsAt(a.address);
    s.id = `read-${a.address.replace(/[/+]/g, '-')}`;
    s.append(el('p', 'page-where', whereabouts(a)), el('h2', '', said.name));
    const l = el('p', 'page-lead');
    l.append(phrase(said.lead));
    s.append(l);
    for (const b of said.body) { const p = el('p'); p.append(phrase(b)); s.append(p); }
    if (said.turn) { const t = el('p', 'turn'); t.append(el('b', '', word('lab.page.turn')), ' ', phrase(said.turn)); s.append(t); }
    const asks = el('div', 'asks');
    asks.append(el('p', '', word('lab.page.asks')));
    said.asks.forEach((text, k) => asks.append(button('', text, () => go(a.leads[k]))));
    s.append(asks);
    /* the big questions that wait here */
    const bigs = el('div', 'bigs');
    bigs.append(el('p', '', word('lab.page.big')), ...Object.keys(PLACES.find(p => p.id === a.place).asks).map(q => ask(q)));
    if (!a.follow && a.level === 'real') s.append(bigs);
    const small = el('p', 'page-source'), guess = el('span');
    guess.append(phrase(word('lab.frame.guess', { what: said.guess })));
    small.append(phrase(said.keeps), ' ', guess, ' ', said.sources.join(' '));
    s.append(small);
    fill(s);
    return s;
  }
  /* put a finding on the page, after the one at `at` or at the end; one that is there already stays where it is */
  function meet(address, at = route.length - 1) {
    if (sections.has(address)) return;
    const s = build(find(address));
    sections.set(address, s);
    route.splice(at + 1, 0, address);
    page.insertBefore(s, sections.get(route[at + 2]) ?? last);
    if (!visit.met.includes(address)) visit.met.push(address);
    onKeep();
    refresh();
  }
  /* what follows from the order: which side the words stand on, the question between two places, the list at the head,
     and the doors at the end, each to something not met yet while there is any */
  const between = [];
  function refresh() {
    const all = route.map(find), told = new Set();
    between.splice(0).forEach(e => e.remove());
    all.forEach((a, i) => {
      const s = sections.get(a.address), p = all[i - 1];
      s.classList.toggle('same-place', p?.place === a.place);
      s.dataset.side = i % 2 ? 'right' : 'left';
      const asks = place => Object.keys(PLACES.find(x => x.id === place).asks), q = p && p.place !== a.place && [...asks(a.place), ...asks(p.place)].find(q => !told.has(q) && word(`questions.${q}.ask`).length < 110);
      if (q) { told.add(q); const e = ask(q); e.className = 'between'; page.insertBefore(e, s); between.push(e); }
    });
    list.replaceChildren(...(all.length > 1 ? all.map(a => button('', wordsAt(a.address).name, () => to(a.address))) : []));
    const end = all.at(-1), other = end && (end.follow ? `${end.place}/${end.level}` : `${end.place}/${end.level}+heat`), here = other && sections.has(other) === false && known(other) ? [other] : [];
    const door = a => { const b = button('', '', () => go(a)); b.append(el('b', '', wordsAt(a).name), el('span', '', whereabouts(find(a)))); return b; };
    doors.replaceChildren(el('p', '', word('lab.page.next')), ...[...here, ...elsewhere(visit.met, [...route, ...here], 3 - here.length)].map(door));
    const was = before.filter(a => !sections.has(a)).slice(-8);
    earlier.replaceChildren(...(was.length ? [el('p', '', word('lab.page.before')), ...was.map(a => button('', wordsAt(a).name, () => go(a)))] : []));
  }
  const known = a => { try { return !!find(a); } catch { return false; } };

  const close = button('look', word('lab.page.look'), () => setOpen(false)), size = button('text-size', 'Aa', () => { visit.size = (visit.size + 1) % SIZES.length; sized(); onKeep(); }), tools = el('div', 'page-tools');
  size.setAttribute('aria-label', word('lab.page.size'));
  tools.append(close, size);
  const sized = () => { const at = shown && sections.get(shown.address), off = at ? at.offsetTop - page.scrollTop : 0; page.style.setProperty('--reading', `${SIZES[visit.size] ?? SIZES[0]}px`); if (open && at) page.scrollTop = at.offsetTop - off; };
  host.append(top, page, tools);

  let open = false, shown = null, values = {}, state = {}, still = false;
  page.inert = tools.inert = true;
  sized();

  function setOpen(v, at = shown) {
    if (open === v) return;
    open = v;
    page.inert = tools.inert = !v;
    top.inert = v;
    document.body.classList.toggle('reading', v);
    if (v && at) { meet(at.address); to(at.address, false); }
    onRead(v);
    (v ? page : read).focus?.({ preventScroll: true });
  }
  const to = (address, smooth = true) => page.scrollTo({ top: sections.get(address).offsetTop - page.clientHeight * 0.16, behavior: smooth && !still ? 'smooth' : 'auto' });
  /* on the page, a place not met yet is written after the one being read, so the reader goes on and never back */
  function go(address) { if (!open) { onGo(address); return; } meet(address, route.indexOf(shown?.address)); to(address); }
  page.tabIndex = -1;

  /* pull a number: drag sideways, or the arrow keys */
  let drag = null;
  const pull = (k, from, by) => onPull(k, pulled(k, from, by));
  host.addEventListener('pointerdown', e => {
    const n = e.target.closest?.('.n');
    if (!n) return;
    drag = { k: n.dataset.k, x: e.clientX, from: state[n.dataset.k] };
    e.preventDefault();
    n.focus({ preventScroll: true });
  });
  addEventListener('pointermove', e => { if (drag) pull(drag.k, drag.from, Math.round((e.clientX - drag.x) / 4)); });
  addEventListener('pointerup', () => { drag = null; });
  host.addEventListener('keydown', e => {
    const n = e.target.closest?.('.n');
    if (!n) return;
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (by) { e.preventDefault(); e.stopPropagation(); pull(n.dataset.k, state[n.dataset.k], by * (e.shiftKey ? 5 : 1)); }
  });
  for (const [ev, on] of [['pointerover', true], ['pointerout', false], ['focusin', true], ['focusout', false]]) host.addEventListener(ev, e => { const r = e.target.closest?.('.ref'); if (r) onName(on ? r.dataset.ref : null); });

  function fill(root) {
    root.querySelectorAll('.o').forEach(o => { const t = String(values[o.dataset.v] ?? ''); if (o.textContent !== t) o.textContent = t; });
    root.querySelectorAll('.n').forEach(n => { const v = state[n.dataset.k], t = PULL[n.dataset.k].show(v); if (n.textContent !== t) { n.textContent = t; n.setAttribute('aria-valuenow', v); n.setAttribute('aria-valuetext', t); } });
  }
  let swap = 0;
  return {
    isOpen: () => open,
    setOpen,
    go,
    page,
    set still(v) { still = v; },
    meet,
    /* what this view keeps true, and what in it is our guess */
    keeps(text) { if (keeps.textContent !== text) keeps.textContent = text; },
    route: () => route.slice(),
    /* on to the next finding, or back, while reading */
    step(by) { const i = route.indexOf(shown.address); to(route[clamp(i + by, 0, route.length - 1)]); },
    /* while reading: where the text stands is where the world should be, { zoom, level, follow } */
    place() {
      const y = page.scrollTop + page.clientHeight * LINE, list = route.map(a => sections.get(a));
      let i = list.findIndex(s => y < s.offsetTop + s.offsetHeight);
      if (i < 0) i = list.length - 1;
      const A = find(route[Math.max(0, i - 1)]), B = find(route[i]), a = A.at, b = B.at;
      const side = k => (k % 2 ? -1 : 1);   // where the picture gives way to: left words, the picture right
      if (i === 0 || y >= list[i].offsetTop) return { zoom: b[0], level: b[1], follow: B.follow, side: side(i) };
      const from = list[i - 1].offsetTop + list[i - 1].offsetHeight, t = ease(clamp((y - from) / (list[i].offsetTop - from), 0, 1)), follow = t < 0.5 ? A.follow : B.follow, at = side(i - 1) + (side(i) - side(i - 1)) * t;
      if (a[0] === b[0]) return { zoom: a[0], level: a[1] + (b[1] - a[1]) * t, follow, side: at };
      /* to another place: back to Real first, then on */
      const u = a[1] > 0 ? 0.45 : 0;
      return t < u ? { zoom: a[0], level: a[1] * (1 - t / u), follow, side: at } : { zoom: a[0] + (b[0] - a[0]) * ((t - u) / (1 - u)), level: 0, follow, side: at };
    },
    /* the finding in view, with the level always named, and what is followed; the words change with a short fade */
    show(c, at) {
      const id = `${at}${c.follow ? word(`lab.follow.${c.follow}.now`) : ''}`;
      if (levelName.dataset.is !== id) {
        levelName.dataset.is = id;
        levelName.textContent = word(`lab.levels.${at}.name`);
        levelQ.textContent = c.follow ? word(`lab.follow.${c.follow}.now`) : word(`lab.levels.${at}.question`);
        level.classList.toggle('followed', !!c.follow);
        follow.textContent = word(`lab.follow.heat.${c.follow ? 'stop' : 'start'}`);
        follow.setAttribute('aria-pressed', !!c.follow);
      }
      if (c === shown) return;
      shown = c;
      now.classList.add('away');
      clearTimeout(swap);
      swap = setTimeout(() => {
        const said = wordsAt(c.address);
        name.textContent = said.name;
        lead.replaceChildren(phrase(said.lead));
        fill(lead);
        now.classList.remove('away');
      }, still ? 0 : 170);
    },
    /* the numbers, at the world's state */
    values(v, s) { values = v; state = s; fill(lead); fill(page); },
    /* a name on the picture is lit: so are the words tied to it */
    lit(n) { page.querySelectorAll('.ref').forEach(r => r.classList.toggle('lit', !!n && r.dataset.ref === n)); },
    clock(show, on, words) { clock.style.opacity = String(show); clockDot.className = on ? 'on' : ''; if (clockWords.textContent !== words) clockWords.textContent = words; }
  };
}
