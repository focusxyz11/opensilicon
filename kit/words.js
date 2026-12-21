/* The words and the world, joined. What each address says (words/) is shown two
   ways that are one thing:

     Looking   the picture fills the page; under the question stand the address's name and its lead line.
     Reading   the same words, for a whole route of addresses, as one page of text on the same sky, the picture eased to the side.
               Scrolling the page is travelling: where the text stands, the world stands, at the same zoom and level.

   Going from one to the other never moves the world, so a reader can stop anywhere to look, and go on from there.
   A number in blue is shared with the world and can be pulled; a word tied to a name lights that name. */

import { ROUTES, find } from '../lab/atlas.js';
import { word, wordsAt } from '../words/index.js';
import { PULL, pulled } from '../lab/numbers.js';
import { FACTS } from '../engines/data/facts.js';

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

/* onPull(k, value): a number was pulled. onGo(address): go there, while looking. onRead(on). onName(name): light a name */
export function createWords(host, { onPull, onGo, onRead, onName }) {
  const top = el('header', 'top'), q = el('h1', 'question'), level = el('p', 'level-line'), levelName = el('b'), levelQ = el('span');
  level.append(levelName, levelQ);
  const now = el('div', 'now'), name = el('h2'), lead = el('p', 'lead'), read = el('button', 'read-on', word('lab.page.read'));
  read.type = 'button';
  now.append(name, lead, read);
  const clock = el('p', 'clock'), clockDot = el('i'), clockWords = el('span');
  clock.append(clockDot, clockWords);
  top.append(q, level, now, clock);

  /* the page: a route, in the order it is travelled */
  const route = ROUTES.dive.map(find);
  const page = el('article', 'page');
  page.setAttribute('aria-label', word('lab.page.title'));
  const sections = route.map((a, i) => {
    const s = el('section', 'claim'), said = wordsAt(a.address);
    s.id = `read-${a.place}-${a.level}`;
    if (i === 0 || route[i - 1].q !== a.q) s.append(el('p', 'page-question', word(`lab.questions.${a.q}`)));
    s.append(el('h2', '', said.name));
    const l = el('p', 'page-lead');
    l.append(phrase(said.lead));
    s.append(l);
    for (const b of said.body) { const p = el('p'); p.append(phrase(b)); s.append(p); }
    if (said.turn) { const t = el('p', 'turn'); t.append(el('b', '', word('lab.page.turn')), ' ', phrase(said.turn)); s.append(t); }
    const asks = el('div', 'asks');
    asks.append(el('p', '', word('lab.page.asks')));
    said.asks.forEach((text, k) => { const b = el('button', '', text); b.type = 'button'; b.addEventListener('click', () => go(a.leads[k])); asks.append(b); });
    s.append(asks);
    const small = el('p', 'page-source'), guess = el('span');
    guess.append(phrase(word('lab.frame.guess', { what: said.guess })));
    small.append(phrase(said.keeps), ' ', guess, ' ', said.sources.join(' '));
    s.append(small);
    page.append(s);
    return s;
  });
  const last = el('footer', 'page-end');
  last.append(el('p', '', word('lab.page.sources')));
  for (const f of FACTS) { const p = el('p'), a = el('a', '', f.source); a.href = f.url; a.target = '_blank'; a.rel = 'noopener'; a.dataset.cited = ''; p.append(el('span', '', word(`lab.facts.${f.id}`)), ': ', a, ', ', el('span', '', word('lab.page.checked', { date: f.verified })), '.'); last.append(p); }
  page.append(last);
  const close = el('button', 'look', word('lab.page.look'));
  close.type = 'button';
  const haze = el('div', 'haze');
  host.prepend(haze);
  host.append(top, page, close);

  let open = false, shown = null, values = {}, state = {}, still = false;
  page.inert = true;

  function setOpen(v, at = shown) {
    if (open === v) return;
    open = v;
    page.inert = !v;
    top.inert = v;
    document.body.classList.toggle('reading', v);
    if (v && at) to(at.address, false);
    onRead(v);
    (v ? page : read).focus?.({ preventScroll: true });
  }
  const to = (address, smooth = true) => page.scrollTo({ top: sections[route.findIndex(a => a.address === address)].offsetTop - page.clientHeight * 0.16, behavior: smooth && !still ? 'smooth' : 'auto' });
  function go(address) { if (open) to(address); else onGo(address); }
  read.addEventListener('click', () => setOpen(true));
  close.addEventListener('click', () => setOpen(false));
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
    /* on to the next claim, or back, while reading */
    step(by) { const i = route.indexOf(shown); to(route[clamp(i + by, 0, route.length - 1)].address); },
    /* while reading: where the text stands is where the world should be, { zoom, level } */
    place() {
      const y = page.scrollTop + page.clientHeight * LINE;
      let i = sections.findIndex(s => y < s.offsetTop + s.offsetHeight);
      if (i < 0) i = sections.length - 1;
      const a = route[Math.max(0, i - 1)].at, b = route[i].at;
      if (i === 0 || y >= sections[i].offsetTop) return { zoom: b[0], level: b[1] };
      const from = sections[i - 1].offsetTop + sections[i - 1].offsetHeight, t = ease(clamp((y - from) / (sections[i].offsetTop - from), 0, 1));
      if (a[0] === b[0]) return { zoom: a[0], level: a[1] + (b[1] - a[1]) * t };
      /* to another place: back to Real first, then on */
      const u = a[1] > 0 ? 0.45 : 0;
      return t < u ? { zoom: a[0], level: a[1] * (1 - t / u) } : { zoom: a[0] + (b[0] - a[0]) * ((t - u) / (1 - u)), level: 0 };
    },
    /* the address in view, with its level always named; the words change with a short fade, the question only when it
       is another one */
    show(c) {
      if (c === shown) return;
      levelName.textContent = word(`lab.levels.${c.level}.name`);
      levelQ.textContent = word(`lab.levels.${c.level}.question`);
      const same = shown && shown.q === c.q;
      shown = c;
      now.classList.add('away');
      if (!same) q.classList.add('away');
      clearTimeout(swap);
      swap = setTimeout(() => {
        const said = wordsAt(c.address), asked = word(`lab.questions.${c.q}`);
        name.textContent = said.name;
        lead.replaceChildren(phrase(said.lead));
        q.textContent = asked;
        q.classList.toggle('long', asked.length > 80);
        fill(lead);
        now.classList.remove('away');
        q.classList.remove('away');
      }, still ? 0 : 170);
    },
    /* the numbers, at the world's state */
    values(v, s) { values = v; state = s; fill(lead); fill(page); },
    /* a name on the picture is lit: so are the words tied to it */
    lit(n) { page.querySelectorAll('.ref').forEach(r => r.classList.toggle('lit', !!n && r.dataset.ref === n)); },
    clock(show, on, words) { clock.style.opacity = String(show); clockDot.className = on ? 'on' : ''; if (clockWords.textContent !== words) clockWords.textContent = words; }
  };
}
