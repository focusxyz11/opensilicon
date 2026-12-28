/* Two numbers to choose at once, for a machine that is wrong only now and then (lab/cases.js, pairs): eight by eight squares, one number across, the
   other up, each from 0 to 7 along its side, and the two in hand stand out there. Press one, or pull over them; the arrow keys go too. What was tried stays marked, so a test one makes up becomes a map. onPair(i): it is tried. */

import { word } from '../words/index.js';

const N = 8, el = (cls, text) => { const e = document.createElement('span'); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

export function createGauges(onPair) {
  const e = el('gauges'), pad = el('gauges-pad'), cells = Array.from({ length: N * N }, () => el('')), sides = [el('gauges-one'), el('gauges-other')], digits = sides.map(s => Array.from({ length: N }, (_, i) => s.appendChild(el('', String(i)))));
  for (let y = N - 1; y >= 0; y--) for (let x = 0; x < N; x++) pad.append(cells[y * N + x]);
  pad.tabIndex = 0; pad.setAttribute('role', 'application'); e.append(sides[1], pad, sides[0]); sides.forEach(s => s.setAttribute('aria-hidden', 'true'));
  let at = null, down = false;
  const take = i => { if (i !== at) { at = i; onPair(i); } };
  const under = v => { const b = pad.getBoundingClientRect(), k = (p, from, size) => Math.max(0, Math.min(N - 1, Math.floor((p - from) / size * N))); return (N - 1 - k(v.clientY, b.top, b.height)) * N + k(v.clientX, b.left, b.width); };
  pad.addEventListener('pointerdown', v => { down = true; pad.setPointerCapture(v.pointerId); take(under(v)); v.stopPropagation(); });
  pad.addEventListener('pointermove', v => { if (down) take(under(v)); });
  for (const k of ['pointerup', 'pointercancel']) pad.addEventListener(k, () => { down = false; });
  pad.addEventListener('keydown', v => {
    const by = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[v.key]; if (!by) return;
    v.preventDefault(); v.stopPropagation(); const i = at ?? 0, x = i % N + (at === null ? 0 : by[0]), y = Math.floor(i / N) + (at === null ? 0 : by[1]);
    if (x >= 0 && x < N && y >= 0 && y < N) take(y * N + x);
  });
  return {
    e,
    /* marks: [[i, odd]], everything that was tried; now: the one in hand, or null */
    show({ id, marks, now }) {
      at = now; pad.setAttribute('aria-label', word(`lab.cases.${id}.pad`));
      digits.forEach((d, k) => d.forEach((s, v) => { s.className = now !== null && v === (k ? Math.floor(now / N) : now % N) ? 'now' : ''; }));
      const odd = new Map(marks); cells.forEach((c, i) => { c.className = `${odd.has(i) ? (odd.get(i) ? 'odd' : 'fine') : ''}${i === now ? ' now' : ''}`; });
    }
  };
}
