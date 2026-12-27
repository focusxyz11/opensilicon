/* What a hand can take hold of on a plate of the stack: a knob, as blue as the slider's, on the thing itself. Whatever else is dragged turns the picture,
   so the two are never mixed up. It goes where the hand goes; what it sets is what the slider under the picture sets, which stays for the keyboard and says the
   number. Nothing jumps to the hand, and once it lets go the thing settles at what can be. Where the picture is small the whole way is a few pixels long, too few to
   choose on: there the knob stays under the hand all the same, on a stem from the thing, and slides back to it when it is let go.

   A plate says what of it can be held (places/plates/): grip = { k: the slider, way: 'up', along the height, or 'floor', on the plate; ends: how low and how high
   it goes, for 'up', and for 'floor' the two ends of its way there, [[x, z], [x, z]], where that may be short on the page; sign: the arrow it bears, if not the usual one; at(): where the knob is; to(p): what the slider is at with the hand there, a height or [x, z]; hold(p): the hand is there, null: it has let go } */

import { PULL, placeOf, valueAt } from '../lab/sliders.js';
import { onLevel } from './touch.js';

const LEAST = 64;   // px: a hand needs that much way from one end to the other, however small the picture is

/* project(x, y, z): where that is on the page; ray(x, y): the one under a point of the page; onPull(slider, value) */
export function createGrip(host, { project, ray, onPull }) {
  const el = document.createElement('div'), says = document.createElement('span'), stem = document.createElement('i');
  el.className = 'grip'; el.setAttribute('aria-hidden', 'true'); el.append(stem, says); host.append(el);
  let now = null, held = null, seen = 0, off = [0, 0], box = null;   // off: how many pixels the knob stands beside the thing
  const page = e => { const b = host.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const floor = ([x, y], high) => { const r = ray(x, y), p = onLevel(r.o, r.d, high); return p && [p[0], p[2]]; };
  function go(e) {
    const q = page(e), { g, from, at, y } = held;
    let p;
    if (g.way === 'up') { const [lo, hi] = g.ends, a = project(at[0], y + lo, at[2]), b = project(at[0], y + hi, at[2]), long = a && b ? Math.max(LEAST, Math.abs(a[1] - b[1])) : LEAST; p = Math.max(lo, Math.min(hi, at[1] - y + (from[1] - q[1]) * (hi - lo) / long)); held.by = [0, -(p - at[1] + y) * long / (hi - lo)]; }
    else { const f = floor(q, at[1]); if (!f) return; p = [f[0] - held.off[0], f[1] - held.off[1]];
      /* a way that is short on the page is as long as a hand needs, along the same line */
      const [a, b] = (g.ends ?? []).map(([x, z]) => project(x, at[1], z)), long = a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) : LEAST;
      if (long < LEAST && long > 1) { const way = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], [e0, e1] = g.ends, all = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), stood = Math.hypot(at[0] - e0[0], at[2] - e0[1]) / all, u = Math.max(0, Math.min(1, stood + ((q[0] - from[0]) * way[0] + (q[1] - from[1]) * way[1]) / LEAST)); p = e0.map((v, k) => v + (e1[k] - v) * u); held.by = way.map(v => v * (u - stood) * LEAST); } }
    g.hold(p);
    const v = valueAt(g.k, placeOf(g.k, g.to(p))); says.textContent = PULL[g.k].show(v); onPull(g.k, v);
  }
  el.addEventListener('pointerdown', e => {
    if (!now || e.button) return;
    e.preventDefault(); el.setPointerCapture(e.pointerId);
    const from = page(e), at = [...now.at], f = now.g.way === 'floor' ? floor(from, at[1]) : null;
    held = { g: now.g, from, at, y: now.y, off: f ? [f[0] - at[0], f[1] - at[2]] : [0, 0] };
    el.classList.add('held'); document.body.classList.add('holding'); held.px = project(...at); says.textContent = PULL[held.g.k].show(now.v);
  });
  el.addEventListener('pointermove', e => { if (held) go(e); });
  const drop = () => { if (!held) return; held.g.hold(null); held = null; el.classList.remove('held'); document.body.classList.remove('holding'); };
  for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(e, drop);
  return {
    held: () => !!held,
    /* where it stands, for no name to lie under it */
    taken: () => (box ? [box] : []),
    /* its slider has the keys: the knob shows that it is the same thing */
    light(on) { el.classList.toggle('lit', on); },
    /* g: what can be held now, or null; y: how high its plate lies; v: what its slider is at; dt */
    tick(g, y, v, dt) {
      if (held && held.g !== g) drop();
      if (g) { const [a, b, c] = g.at(); now = { g, at: [a, b + y, c], y, v }; el.dataset.way = g.way; el.style.setProperty('--sign', `'${g.sign ?? (g.way === 'floor' ? '↔' : '↕')}'`); }
      const px = g && project(...now.at);
      seen += ((px ? 1 : 0) - seen) * (1 - Math.exp(-dt / 0.12));
      off = held ? (held.by && px ? [0, 1].map(k => held.px[k] + held.by[k] - px[k]) : [0, 0]) : Math.hypot(...off) < 0.5 ? [0, 0] : off.map(v => v * Math.exp(-dt / 0.09));
      if (!g) { box = null; el.style.pointerEvents = 'none'; if (seen < 0.02) { el.style.visibility = 'hidden'; now = null; } }
      else { box = { x0: px[0] - 17, x1: px[0] + 17, y0: px[1] - 17, y1: px[1] + 17 }; stem.style.height = `${Math.hypot(...off).toFixed(1)}px`; stem.style.rotate = `${Math.atan2(off[0], -off[1]).toFixed(3)}rad`; el.style.pointerEvents = 'auto'; el.style.visibility = 'visible'; el.classList.toggle('left', px[0] > host.clientWidth - 170); el.style.transform = `translate(${(px[0] + off[0]).toFixed(1)}px, ${(px[1] + off[1]).toFixed(1)}px)`; }
      el.style.opacity = seen.toFixed(2);
    }
  };
}
