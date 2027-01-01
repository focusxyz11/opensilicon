/* What a hand can take hold of on a plate of the stack: a knob, as blue as the slider's, on the thing itself. Whatever else is dragged turns the picture,
   so the two are never mixed up. What it sets is what the slider under the picture sets, which stays for the keyboard and says the number.

   The knob never leaves its thing, held or not. A thing goes only its own way, and that way lies on the page as it lies, often aslant: the arrow points
   along it, and the thing is where its way comes nearest to the hand. Where the way is a few pixels long, too few to choose on, the hand goes further than
   the thing. Where there are only a few values it goes with the hand between them all the same, and what is set changes half way, forth and back at the same
   place; let go there, it settles onto the value that is set, and only then does it move without a hand.

   A plate says what of it can be held (places/plates/): grip = { k: the slider; at(): where the knob is; on(v): where it is with the slider at v, also between
   two of its few values; hold(v): the hand has it there, null: it has let go }. One whose slider `springs` goes back by itself. */

import { PULL, between, placeOf, valueAt } from '../lab/sliders.js';

const LEAST = 48, PARTS = 60, SETTLES = 0.25;   // px: a hand needs that much way from one end to the other, however small the picture is; in how many pieces the way is looked at; s
/* where a hand on a line of points, each with its u, comes nearest to it */
export function nearest(way, [x, y]) {
  let best = null, off = Infinity;
  for (let i = 1; i < way.length; i++) { const a = way[i - 1], b = way[i], dx = b.x - a.x, dy = b.y - a.y, f = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(a.x + f * dx - x, a.y + f * dy - y); if (d < off) { off = d; best = a.u + f * (b.u - a.u); } }
  return best;
}
/* where a thing that was let go at u is, so many seconds later, on its way to the value that is set */
export const settling = (u, to, s) => to + (u - to) * (1 - Math.min(1, s / SETTLES)) ** 3;

/* project(x, y, z): where that is on the page; onPull(slider, value) */
export function createGrip(host, { project, onPull }) {
  const el = document.createElement('div'), says = document.createElement('span');
  el.className = 'grip'; el.setAttribute('aria-hidden', 'true'); el.append(says); host.append(el);
  let now = null, held = null, free = null, seen = 0, box = null;   // free: let go between two values, and not there yet: { g, u, s }
  const page = e => { const b = host.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const lies = ({ g, y }, u) => { const [a, b, c] = g.on(between(g.k, u)); return project(a, b + y, c); };
  function go(e) {
    const q = page(e), { g, from, px, way, gear } = held;
    held.u = nearest(way, q.map((v, k) => px[k] + (v - from[k]) * gear)); g.hold(between(g.k, held.u));
    const v = valueAt(g.k, held.u); says.textContent = PULL[g.k].show(v); onPull(g.k, v);
  }
  el.addEventListener('pointerdown', e => {
    if (!now || e.button) return;
    const way = Array.from({ length: PARTS + 1 }, (_, i) => { const p = lies(now, i / PARTS); return p && { u: i / PARTS, x: p[0], y: p[1] }; }).filter(Boolean), px = project(...now.at); if (way.length < 2 || !px) return;
    e.preventDefault(); el.setPointerCapture(e.pointerId);
    held = { g: now.g, from: page(e), px, way, gear: Math.min(1, way.reduce((a, p, i) => a + (i && Math.hypot(p.x - way[i - 1].x, p.y - way[i - 1].y)), 0) / LEAST), u: free ? settling(free.u, placeOf(free.g.k, now.v), free.s) : placeOf(now.g.k, now.v) }; free = null;
    el.classList.add('held'); document.body.classList.add('holding'); says.textContent = PULL[held.g.k].show(now.v);
  });
  el.addEventListener('pointermove', e => { if (held) go(e); });
  const drop = () => { if (!held) return; if (PULL[held.g.k].springs) { held.g.hold(null); onPull(held.g.k, PULL[held.g.k].start); } else if (PULL[held.g.k].among && !matchMedia('(prefers-reduced-motion: reduce)').matches) free = { g: held.g, u: held.u, s: 0 }; else held.g.hold(null); held = null; el.classList.remove('held'); document.body.classList.remove('holding'); };
  for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(e, drop);
  return {
    held: () => !!held,
    /* where it stands, for no name to lie under it */
    taken: () => (box ? [box] : []),
    /* its slider has the keys: the knob shows that it is the same thing. asks: a hand is wanted here, and the knob comes forward, once */
    light(on, asks) { el.classList.toggle('lit', on); el.classList.toggle('asks', asks && !held && seen > 0.95); },
    /* g: what can be held now, or null; y: how high its plate lies; v: what its slider is at; dt */
    tick(g, y, v, dt) {
      if (held && held.g !== g) drop();
      if (free) { free.s += dt; if (free.g === g && free.s < SETTLES) g.hold(between(g.k, settling(free.u, placeOf(g.k, v), free.s))); else { free.g.hold(null); free = null; } }
      if (g) { const [a, b, c] = g.at(); now = { g, at: [a, b + y, c], y, v }; }
      const px = g && project(...now.at);
      seen += ((px ? 1 : 0) - seen) * (1 - Math.exp(-dt / 0.12));
      if (!px) { box = null; el.style.pointerEvents = 'none'; if (seen < 0.02) { el.style.visibility = 'hidden'; now = null; } }
      else {
        const u = held?.u ?? placeOf(g.k, v), a = lies(now, Math.max(0, u - 0.05)), b = lies(now, Math.min(1, u + 0.05));   // its way, just here
        if (a && b) el.style.setProperty('--way', `${Math.atan2(b[1] - a[1], b[0] - a[0]).toFixed(3)}rad`);
        box = { grip: true, x0: px[0] - 17, x1: px[0] + 17, y0: px[1] - 17, y1: px[1] + 17 }; el.style.pointerEvents = 'auto'; el.style.visibility = 'visible'; el.classList.toggle('left', px[0] > host.clientWidth - 170); el.style.transform = `translate(${px[0].toFixed(1)}px, ${px[1].toFixed(1)}px)`;
      }
      el.style.opacity = seen.toFixed(2);
    }
  };
}
