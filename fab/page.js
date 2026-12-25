/* Reading how it is made: the lab's own sheet (kit/style.css, "reading"), for this page. The words stand at the left, the picture is
   a plate beside them, and it is alive: at the head of a chapter the stack has grown as far as this layer, and in each part the
   picture goes inside, and scrolling moves the making along. What a sentence names leads to the thing in the picture, and its story
   opens under the sentence. The words are in words/en/made.js; here only what stands beside what. */

import { SIZES } from '../kit/sheet.js';
import { load, save } from '../kit/visit.js';
import { sourceOf } from '../engines/data/making.js';
import { word } from '../words/index.js';
import { tied, tellStory } from './closer.js';
import { THINGS } from './things.js';

/* each chapter, from the ground up, with its parts: from which step to which (`room`: in another room than the layer's own), or the thing of the factory that is looked at; and who says so */
export const CHAPTERS = [
  { id: 'atom', parts: { melt: { steps: ['melt', 'melt'], cite: ['melted-silicon', 'pot-dissolves'] }, pull: { steps: ['dip', 'pull'], cite: ['crystal-pulled'] }, saw: { steps: ['saw', 'wafer'], cite: ['crystal-pulled'] } } },
  { id: 'switch', parts: { films: { steps: ['bare', 'films'], cite: ['sheets-in-order'] }, rows: { steps: ['rowsPrint', 'rowsCarve'], cite: ['straight-down', 'mask-drawn'] }, standin: { steps: ['standCover', 'sides'], cite: ['sheets-in-order'] }, ends: { steps: ['endsCarve', 'flash'], cite: ['sheets-in-order', 'hot-switches'] }, gate: { steps: ['glass', 'wrap'], cite: ['sheets-in-order'] }, plugs: { steps: ['holes', 'plugs'], cite: ['switches-stand', 'one-chip-many-floors'] } } },
  { id: 'gate', parts: { trench: { steps: ['wire-cover-1', 'wire-carve-1'], cite: ['copper-not-carved'] }, fill: { steps: ['wire-fill-1', 'wire-polish-1'], cite: ['copper-bath', 'sharp-at-one-height'] } } },
  { id: 'blocks', parts: { layers: { steps: ['wire-cover-2', 'done'], cite: ['layers-in-all'] } } },
  { id: 'chip', parts: { print: { steps: ['blank', 'print'], cite: ['many-lenses'] }, again: { steps: ['again', 'again'], cite: ['layers-in-all', 'steps-in-all'] }, tried: { steps: ['try', 'try'], cite: ['faults-switched-off'] }, picked: { steps: ['cut', 'pick'], cite: [] } } },
  { id: 'package', parts: { sheet: { steps: ['sheet', 'sheet'], cite: ['sheet-between'] }, join: { steps: ['chip', 'memory'], cite: ['stacked-memory'] }, board: { steps: ['board', 'joined'], cite: ['seven-pieces'] }, apart: { room: 'adds', steps: ['lines', 'cut'], cite: ['adders-in-memory', 'whole-or-tried'] }, count: { room: 'adds', steps: ['works', 'works'], cite: ['doors-or-adders', 'adders-in-memory'] } } },
  { id: 'machine', parts: { heat: { steps: ['board', 'coolers'], cite: ['one-box'] }, joined: { steps: ['between', 'power'], cite: ['one-box'] }, on: { steps: ['on', 'on'], cite: ['one-box'] } } },
  { id: 'mind', parts: { guess: { steps: ['chance', 'read'], cite: [] }, speaks: { steps: ['again', 'says'], cite: [] }, large: { steps: ['many', 'many'], cite: ['one-mind-taught'] } } },
  { id: 'line', parts: { five: { cite: ['four-levels'] }, waiting: { thing: 'waits', cite: ['small-boxes'] }, lap: { thing: 'masks', cite: ['laps-to-learn', 'half-the-time', 'one-roof'] },
    /* picks: what the reader may ask for, and the things of the factory that stand forward then */
    world: { picks: { netherlands: ['print'], austria: ['masks'], japan: ['crystal', 'cover', 'carve'], korea: ['pack'], taiwan: ['cover', 'print', 'carve', 'fill', 'polish'], states: ['cover', 'carve'] }, cite: ['one-printer', 'one-mirror', 'mask-machines', 'two-wafer-makers', 'who-makes-what'] },
    pace: { picks: { computing: ['masks'], idea: ['print'], years: ['cover', 'print', 'carve', 'fill', 'polish', 'fans'], people: ['people'] }, cite: ['one-night', 'twenty-years', 'who-makes-what'] } } }
];
/* the things a chapter tells of, by their room: one of the questions they raise stands at its end, each once on the page */
const ROOMS = { atom: ['crystal'], chip: ['wafer'], package: ['join', 'adds'], machine: ['box'], mind: ['mind'], line: ['line'] };
const LINE = 0.42;   // how far down the page the eye is taken to be reading
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* say(path): a word of this page. onOpen(on). onThing(id): a thing named in the text. onAsk(id): a big question. still(): whether nothing may move by itself */
export function createPage(host, { say, still, onOpen, onThing, onAsk }) {
  const page = el('article', 'page'), tools = el('div', 'page-tools'), button = (cls, text, on) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', on); return b; }, visit = load(), sections = [], asked = new Set();
  const nameOf = (c, k) => (c.id === 'line' ? say(`page.chapters.line.${k}`) : say(`layers.${c.id}.${k}`)), rail = c => (c.id === 'line' ? say('page.chapters.line.name') : word(`${c.id}.rail`));
  page.setAttribute('aria-label', say('page.title')); page.tabIndex = -1;
  const head = el('header', 'page-head'), list = el('nav', 'page-list');
  head.dataset.side = 'left';
  head.append(el('p', 'page-title', say('page.title')), el('p', '', say('page.about')), list);
  page.append(head);
  const add = (c, part, s) => { s.dataset.side = 'left'; sections.push({ chapter: c.id, part, e: s, ...(part ? c.parts[part] : {}) }); page.append(s); return s; }, para = (s, text) => { const p = el('p'); p.append(tied(text)); s.append(p); };
  /* a row of names under a paragraph: one of them asked for, what belongs to it stands forward in the picture, and its line is said; again, and all is as it was */
  let pick = null;
  function picksOf(picks, at, s) {
    const row = el('p', 'picks'), line = el('p', 'picked'), all = Object.keys(picks).map(id => { const b = button('swap-to', say(`${at}.${id}.name`), () => { pick = pick?.b === b ? null : { b, e: s, things: picks[id] }; all.forEach(x => x.setAttribute('aria-pressed', String(pick?.b === x))); line.replaceChildren(...(pick ? [tied(say(`${at}.${id}.line`))] : [])); if (pick) line.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' }); }); b.setAttribute('aria-pressed', 'false'); return b; });
    line.setAttribute('aria-live', 'polite'); row.append(...all);
    return [row, line];
  }
  for (const c of CHAPTERS) {
    const at = `page.chapters.${c.id}`, open = add(c, null, el('section', 'claim opens')), h = el('header', 'chapter'), row = el('div', 'page-row'), of = el('p'), parts = Object.keys(c.parts);
    h.append(el('h2', '', rail(c)), el('p', '', nameOf(c, 'lead')));
    open.append(h);
    for (let n = 0; say(`${at}.open`)[n]; n++) para(open, say(`${at}.open.${n}`));
    parts.forEach(k => {
      const s = add(c, k, el('section', 'claim'));
      s.append(el('h3', '', say(`${at}.parts.${k}.name`)));
      for (let n = 0; say(`${at}.parts.${k}.body`)[n]; n++) para(s, say(`${at}.parts.${k}.body.${n}`));
      if (c.parts[k].picks) s.append(...picksOf(c.parts[k].picks, `${at}.parts.${k}.picks`, s));
      if (k === parts.at(-1)) { const t = el('p', 'turn'); t.append(el('b', '', say('page.turn')), ' ', say(`${at}.turn`)); s.append(t); const go = button('page-look', word('lab.page.look'), () => setOpen(false)); s.append(go); }
      const cite = c.parts[k].cite.map(sourceOf);
      if (cite.length) { const p = el('p', 'page-source', `${say('page.sources')} `); cite.forEach((f, n) => { const a = el('a', '', f.source); Object.assign(a, { href: f.url, target: '_blank', rel: 'noopener', title: f.value }); p.append(...(n ? [', '] : []), a); }); p.append('.'); s.append(p); }
    });
    const q = (ROOMS[c.id] ?? []).flatMap(r => Object.values(THINGS[r]).map(t => t.asks)).find(q => q && !asked.has(q));
    if (q) { asked.add(q); const b = button('wonder', word(`questions.${q}.ask`), () => onAsk(q)); b.classList.toggle('long', word(`questions.${q}.ask`).length > 90); b.dataset.side = 'left'; page.append(b); }
    for (const s of sections.filter(s => s.chapter === c.id && s.part)) of.append(button('', say(`${at}.parts.${s.part}.name`), () => to(s)));
    row.append(button('row-name', rail(c), () => to(sections.find(s => s.chapter === c.id))), of); list.append(row);
  }
  page.append(el('footer', 'page-end'));
  const size = button('text-size', 'Aa', () => { const s = shown(), off = s.e.offsetTop - page.scrollTop; visit.size = (visit.size + 1) % SIZES.length; sized(); page.scrollTop = s.e.offsetTop - off; save({ ...load(), size: visit.size }); });
  size.setAttribute('aria-label', word('lab.page.size'));
  tools.append(button('look', word('lab.page.look'), () => setOpen(false)), button('to-contents', word('lab.page.contents'), () => page.scrollTo({ top: 0, behavior: 'auto' })), size);
  const sized = () => page.style.setProperty('--reading', `${SIZES[visit.size] ?? SIZES[0]}px`);
  sized();
  host.append(page, tools);
  page.inert = tools.inert = true;
  let open = false, story = null;

  function to(s, soft = !still()) { const top = s.e.offsetTop - page.clientHeight * 0.16; page.scrollTo({ top, behavior: soft && Math.abs(top - page.scrollTop) < page.clientHeight * 3 ? 'smooth' : 'auto' }); }
  function setOpen(v, at = null) {
    if (open === v) { if (v && at) to(at); return; }
    open = v;
    page.inert = tools.inert = !v;
    document.body.classList.toggle('reading', v);
    if (v) { if (at) to(at, false); else page.scrollTop = 0; page.focus({ preventScroll: true }); }
    onOpen(v);
  }
  const eye = () => page.scrollTop + page.clientHeight * LINE;
  function shown() { const y = eye(); return sections.findLast(s => s.e.offsetTop <= y) ?? sections[0]; }
  const ref = e => e.target.closest?.('.ref');
  page.addEventListener('click', e => { const r = ref(e); if (r) onThing(r.dataset.ref, r); });
  page.addEventListener('keydown', e => { const r = ref(e); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onThing(r.dataset.ref, r); } });
  function shut() { if (!story) return; const { e } = story, high = e.offsetHeight, above = e.offsetTop + high < page.scrollTop + page.clientHeight * 0.3; page.querySelectorAll('.ref.open').forEach(r => r.classList.remove('open')); e.remove(); if (above) page.scrollTop -= high; story = null; }

  return {
    page, setOpen, shown, sections, isOpen: () => open,
    /* the section of a chapter in which a step is made; of a chapter alone its head */
    at: (chapter, step = null, order = []) => { const mine = sections.filter(s => s.chapter === chapter); return mine.find(s => step && s.steps && order.indexOf(s.steps[0]) <= order.indexOf(step) && order.indexOf(step) <= order.indexOf(s.steps[1])) ?? mine[0] ?? null; },
    named: (chapter, part) => sections.find(s => s.chapter === chapter && s.part === (part ?? null)) ?? null,
    /* where the reader is: the head, or a section and how far through it, 0 to 1 */
    place() {
      const y = eye();
      if (y < sections[0].e.offsetTop) return null;
      const s = shown(), long = Math.max(page.clientHeight * 0.22, s.e.offsetHeight * 0.62);
      return { ...s, far: clamp((y - s.e.offsetTop) / long, 0, 1) };
    },
    /* the story of a thing, under the sentence that names it; null: none. t: as in fab/closer.js */
    tell(t) {
      if (story && t && story.key === t.key) { story.live.forEach(f => f()); return; }
      const from = story?.near, near = t && (page.querySelector('.ref.asked')?.closest('p') ?? (from?.isConnected && from.closest('.claim') === shown().e ? from : null) ?? [...shown().e.querySelectorAll('.ref')].find(r => r.dataset.ref === t.id)?.closest('p') ?? shown().e.querySelector('p:last-of-type'));
      shut();
      if (!t || !near) return;
      const e = el('aside', 'page-thing'), inside = el('div'), { nodes, live } = tellStory(t, say, 'h4');
      inside.append(...nodes, button('page-shut', t.whole, t.onWhole)); e.append(inside);
      const after = near.closest('.page-thing') ?? near;
      after.after(e);
      page.querySelectorAll('.ref.asked').forEach(r => { r.classList.remove('asked'); r.classList.add('open'); });
      story = { key: t.key, e, near, live, seen: false };
      const low = e.getBoundingClientRect().bottom - page.getBoundingClientRect().bottom + 40; if (low > 0) page.scrollBy({ top: Math.min(low, near.getBoundingClientRect().top - 90), behavior: still() ? 'auto' : 'smooth' });
    },
    /* the things that belong to what was asked for in the section in view */
    picked: () => (open && pick && !story && pick.e === shown().e ? pick.things : []),
    /* whether the reader has gone on past the story that was open */
    passed() { if (!story) return false; const r = story.e.getBoundingClientRect(), there = r.bottom > 70 && r.top < innerHeight - 20; if (there) story.seen = true; return story.seen && !there; }
  };
}
