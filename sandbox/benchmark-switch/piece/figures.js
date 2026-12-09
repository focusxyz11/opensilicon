/* Figures on the object. A figure is a number standing at the part it is about (an HTML label at a 3D point, through
   stage/labels.js), never in a panel. Each says how true it is, in the same three ways everywhere:
     rough      a toy's number, said with ~ (Intuition)
     computed   an engine's model worked it out
     exact      a real tool's own result, with the tool's name
   A figure may carry today's bar: a short track with today's value as a tick and yours as a dot, so the verdict is
   read against today at a glance. A name is the quiet kind: what a part is called.

   Aiming for: stage/ (beside labels.js), once #23 is approved.

   createFigures(world, obj) → { show(list), clear() }
     a figure: { id, at: [x, y, z], value, what, mark: 'rough' | 'computed' | 'exact' | 'name', tool?, rank?,
                 bar?: { you, today, min, max, log?, better: 'lower' | 'higher' }, html?, tone?: 'warm' | 'bad' } */

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* the island's place labels keep their room (rank 10) even while a cell hides them: figures stand above them */
const OVER = 20;
const MARKS = { rough: 'rough', computed: 'computed', exact: 'real tool' };

function barHtml(b) {
  const f = b.log ? Math.log : (x => x), at = v => Math.max(0, Math.min(1, (f(v) - f(b.min)) / (f(b.max) - f(b.min)))) * 100;
  const ahead = b.you === b.today ? 'same' : (b.better === 'lower' ? b.you < b.today : b.you > b.today) ? 'ahead' : 'behind';
  return `<span class="fig-bar fig-bar-${ahead}" aria-hidden="true"><i class="fig-today" style="left:${at(b.today).toFixed(1)}%"></i>` +
    `<i class="fig-you" style="left:${at(b.you).toFixed(1)}%"></i></span>`;
}
function html(f) {
  if (f.mark === 'name') return esc(f.value);
  return `<b class="fig-value">${esc(f.value)}</b><span class="fig-what">${esc(f.what)}</span>` + (f.bar ? barHtml(f.bar) : '') + (f.html || '') +
    `<span class="fig-mark">${esc(f.tool || MARKS[f.mark])}</span>`;
}

export function createFigures(world, obj) {
  const shown = new Map();
  function drop(id) {
    const L = shown.get(id); if (!L) return;
    shown.delete(id);
    const i = world.labels.list.indexOf(L); if (i >= 0) world.labels.list.splice(i, 1);
    L.el.classList.add('fig-out');
    setTimeout(() => L.el.remove(), 450);
  }
  return {
    show(list) {
      const ids = new Set(list.map(f => f.id));
      for (const id of [...shown.keys()]) if (!ids.has(id)) drop(id);
      for (const f of list) {
        let L = shown.get(f.id);
        if (!L) {
          L = world.labels.add(obj, f.at, '', { layer: 'place', cls: `fig fig-${f.mark}${f.tone ? ' fig-tone-' + f.tone : ''}`, rank: OVER + (f.rank ?? (f.mark === 'name' ? 1 : 5)) });
          shown.set(f.id, L);
        }
        L.offset.set(...f.at);
        const h = html(f);
        if (L.html !== h) { L.el.innerHTML = h; L.html = h; }
      }
    },
    clear() { for (const id of [...shown.keys()]) drop(id); }
  };
}
