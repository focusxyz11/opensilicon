/* The bench: raw matter to make a machine of, and what the machine you have made comes to. Over the picture stands
   somebody's need; under it, what your machine gives, what holds it back, and the matter. The making itself is done by
   hand on the ground (places/invent). Everything it says comes from lab/made.js; it never says what to do. */

import { KIND_IDS, KINDS, NEED_IDS, NEEDS, SIDE, count, codeOf, readCode, gives, says, kinOf } from '../lab/made.js';
import { MATTER } from './styles.js';
import { word } from '../words/index.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const say = (k, fill) => word(`blocks.made.${k}`, fill);

/* a kept machine, small and from above */
function glyph(columns) {
  const c = el('canvas'), g = c.getContext('2d'), q = 6;
  c.width = c.height = SIDE * q; c.setAttribute('aria-hidden', 'true');
  columns.forEach((k, i) => { const on = KIND_IDS.filter(id => k.length && k.at(-1) & KINDS[id]); on.forEach((id, n) => { g.fillStyle = MATTER[id]; g.fillRect((i % SIDE) * q + (n * (q - 1)) / on.length, Math.floor(i / SIDE) * q, (q - 1) / on.length, q - 1); }); });
  return c;
}

/* on: { tool(kind), how(id), need(id), undo(), clear(), today(), load(made) }. visit, onKeep: as in kit/words.js */
export function createBench({ on, visit, onKeep }) {
  const button = (cls, text, f) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', f); return b; };
  visit.made = (visit.made ?? []).filter(m => readCode(m?.code));
  visit.found ??= [];
  let now = null, fresh = null, freshTill = 0;

  /* the need, over the picture */
  const top = el('header', 'need'), want = el('h2'), other = button('', say('otherNeed'), () => on.need(NEED_IDS[(NEED_IDS.indexOf(now.need) + 1) % NEED_IDS.length]));
  top.append(want, other);

  /* what it gives, and what holds it back */
  const root = el('section', 'bench'), result = el('p', 'bench-gives'), state = el('p', 'bench-state'), kin = el('p', 'bench-kin');
  root.setAttribute('aria-label', say('bench'));
  state.setAttribute('aria-live', 'polite');
  /* the matter: a block of each kind, its colour, what it does */
  const matter = el('div', 'bench-matter'), tools = Object.fromEntries([...KIND_IDS, 'away'].map(k => { const b = button(`tool ${k}`, '', () => on.tool(k)), i = el('i'); if (MATTER[k]) i.style.background = MATTER[k]; b.append(i, el('span', '', say(`matter.${k}`))); b.title = say(`matter.${k}Is`); matter.append(b); return [k, b]; }));
  const how = el('div', 'bench-how'), hows = Object.fromEntries(['in', 'on'].map(k => { const b = button('', say(`how.${k}`), () => on.how(k)); how.append(b); return [k, b]; })), left = el('span', 'bench-left');
  how.append(left);
  root.append(result, state, matter, how, kin);

  /* the other things to do from here */
  const shelf = el('div', 'bench-shelf'), kept = el('div', 'bench-kept'), undo = button('', say('undo'), () => on.undo()), clear = button('', say('clear'), () => on.clear()), today = button('', say('today'), () => on.today());
  const name = el('form', 'bench-name'), input = el('input');
  Object.assign(input, { type: 'text', maxLength: 32, placeholder: say('name'), autocomplete: 'off' });
  input.setAttribute('aria-label', say('name'));
  name.append(input);
  name.addEventListener('submit', e => { e.preventDefault(); const called = input.value.trim(), code = codeOf(now.columns, now.need); if (!called) return; visit.made = [...visit.made.filter(m => m.code !== code), { code, name: called }].slice(-8); input.value = ''; input.blur(); onKeep(); shelve(); call(); });
  name.addEventListener('keydown', e => e.stopPropagation());
  shelf.append(name, undo, clear, today);
  shelf.prepend(kept);
  /* what it gives, under its own name once it has one */
  function call() { const j = now.judged, mine = visit.made.find(m => m.code === codeOf(now.columns, now.need)); result.textContent = j.energy === null ? say('nothing') : gives(now.need, j.times, mine?.name); name.hidden = j.energy === null || !!mine; }
  function shelve() {
    const here = codeOf(now.columns, now.need);
    kept.replaceChildren(...visit.made.map(m => { const b = button('kept', '', () => on.load(readCode(m.code))); b.append(glyph(readCode(m.code).columns)); b.title = m.name; b.setAttribute('aria-label', m.name); b.setAttribute('aria-pressed', m.code === here); return b; }));
  }
  return {
    root, shelf, top,
    update({ need, columns, judged, tool, how: mode, before }) {
      now = { need, columns, judged };
      want.textContent = say(`needs.${need}.wants`);
      const n = count(columns);
      call();
      result.classList.toggle('stopped', !judged.runs);
      result.classList.toggle('met', judged.met);
      state.textContent = says(judged, need);
      state.classList.toggle('bad', ['slow', 'hot', 'wrong'].includes(judged.stops));
      for (const [k, b] of Object.entries(tools)) b.setAttribute('aria-pressed', k === tool);
      for (const [k, b] of Object.entries(hows)) b.setAttribute('aria-pressed', k === mode);
      how.classList.toggle('off', tool === 'away');
      left.textContent = say(n >= NEEDS[need].pieces ? 'noneLeft' : 'left', { n: NEEDS[need].pieces - n }) + (n ? ` · ${say('holds', { held: `${Math.floor(judged.held * 100 + 1e-9)}%` })}` : '');
      undo.disabled = !before; clear.disabled = !n;
      /* only once it is there: what others who came this way call it; and when it joins what we know nobody has joined */
      const found = judged.traits.filter(t => !visit.found.includes(t));
      if (found.length) { visit.found.push(...found); fresh = found[0]; onKeep(); }
      if (!judged.traits.includes(fresh)) fresh = judged.traits.at(-1) ?? null;
      kin.textContent = judged.traits.length >= 3 ? say('alone') : fresh ? kinOf(fresh) : '';
      shelve();
    }
  };
}
