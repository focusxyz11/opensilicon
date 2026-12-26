/* What a hand can take hold of in the picture of a question, where that is more than one thing (questions/<id>.js).
   kit/question.js knows one hand on one dial: across, and up. Here the picture says at every drawing what lies where, and a
   hand takes what is under it: that moves with it, never jumps to it, and nothing else moves. The same things can be reached
   by keyboard: Enter goes to the next one, the arrows move it. A name in the picture can be a way out, into the lab: it is a
   real link, and Back returns. And it keeps, in the visitor's own browser, how often this question was opened, so that it can
   be another one the second time (turn).

     const H = hands('perfect', { clock: 1, x: 0.3 }, (u, v, s) => { s.clock = 0.75 + 0.5 * u; });
     export default { engine, get start() { return H.begin([0.5]); }, two: true,
       input: (u, v) => { const s = H.state(u, v); return { clock: s.clock, wafer: s.turn % 3 }; },
       draw: H.draw((g, o, say, i, h) => { ...; h.hold('tick', { at: [x, y], on: [x - 20, y0, 40, h], to: ([x], s) => { s.clock = ...; } }); h.way(x, y, say('labels.wafer'), 'chip/real', 'c'); }) };

   The third argument says what the one dial does, for whoever sets it from outside (tests, and before a hand is there). */

import { atWork } from './ways.js';
import { word } from '../words/index.js';

const KEY = 'open-silicon-asked', clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const opened = id => { try { const all = JSON.parse(localStorage.getItem(KEY)) ?? {}, n = all[id] ?? 0; localStorage.setItem(KEY, JSON.stringify({ ...all, [id]: n + 1 })); return n; } catch { return 0; } };

const met = new Map();
/* whoever leaves a question on the way to something else finds it as it was; true: it was left like that */
export const leaveAsItIs = id => met.get(id)?.leave(), wasLeft = id => !!met.get(id)?.left();

export function hands(id, first, dial) {
  const s = { ...first, turn: 0 }, page = typeof document !== 'undefined';
  let canvas = null, box = null, held = null, over = null, on = 0, mine = false, keyed = false, last = null, paint = null, args = null, next = 0, before = 0, moving = false, left = false;
  let things = [], ways = [], links = [];
  const eased = new Map(), say = (k, fill) => word(`questions.${id}.${k}`, fill);   // its own words: it may be drawn once more while the next question is already on its way

  const hit = (t, [x, y]) => { if (t.near) return t.near([x, y]); const [a, b, w, h] = t.on; return x >= a && x <= a + w && y >= b && y <= b + h; };
  /* what is drawn last lies on top; of two things that are held at a point, the nearer one is meant */
  const under = p => { const all = things.filter(t => hit(t, p)), top = all.at(-1) ?? null, far = t => Math.hypot(t.at[0] - p[0], t.at[1] - p[1]); return top?.dot ? all.filter(t => t.dot).reduce((a, t) => (far(t) <= far(a) ? t : a)) : top; };
  const point = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const again = () => { if (!next && page) next = requestAnimationFrame(now => { next = 0; if (!args || !canvas?.isConnected) return; args[0].c.clearRect(0, 0, args[0].W, args[0].H); show(now); }); };

  function show(now = performance.now()) {
    const dt = Math.max(0, Math.min(0.05, (now - before) / 1000)) || 0.016;
    before = now; moving = false; things = []; ways = [];
    const [g] = args, h = {
      s, turn: s.turn, held: held?.name ?? null, over: held?.name ?? over ?? null,
      /* at: where it is held; on: [x, y, w, h], where a hand finds it, or near([x, y]), whether it is there; to([x, y], s):
         moves it there; or press(s, [x, y]); by: how far one press of an arrow key goes, in pixels. What is said last lies on top */
      hold(name, t) { const r = 24; things.push({ name, on: t.at && [t.at[0] - r, t.at[1] - r, 2 * r, 2 * r], dot: !!t.at && !t.on && !t.near, by: [g.B.w / 50, g.B.h / 25], ...t }); return h.over === name; },
      way: (x, y, text, address, align = 'l') => { ways.push({ x, y, text, address, align }); },
      /* a number that goes to where it should be in its own time, and asks to be drawn again until it is there */
      ease(k, to, late = 0.16) { if (!eased.has(k)) eased.set(k, to); const v = eased.get(k), n = v + (to - v) * (1 - Math.exp(-dt / late)), there = Math.abs(to - n) < 1e-3 * Math.max(1, Math.abs(to)); eased.set(k, there ? to : n); if (!there) moving = true; return there ? to : n; }
    };
    paint(...args, h);
    if (keyed && document.activeElement === canvas) { const t = things[on % things.length]; if (t) { if (t.at) g.ring(t.at[0], t.at[1], 18, g.P.accent, 2); else { const [x, y, w, k] = t.on; g.frame(x, y, w, k, g.P.accent, 2); } } }
    lay();
    if (moving) again();
  }

  /* whoever goes out through the picture finds it as it was: Back is the question again (kit/near.js), and what the hand had
     made of it is kept */
  function leave() { left = !!last; }
  met.set(id, { leave, left: () => left });

  /* the ways out are links that lie over the picture */
  function lay() {
    while (links.length > ways.length) links.pop().remove();
    ways.forEach((w, k) => {
      let a = links[k];
      if (!a) { a = links[k] = document.createElement('a'); Object.assign(a.style, { position: 'absolute', width: 'auto', margin: '0', padding: '4px 0', font: '600 13.5px/1.2 Inter, system-ui, sans-serif', color: 'var(--accent-ink)', textDecoration: 'underline', textDecorationThickness: '1px', textUnderlineOffset: '3px', whiteSpace: 'nowrap' }); for (const [e, d] of [['pointerenter', '2px'], ['focus', '2px'], ['pointerleave', '1px'], ['blur', '1px']]) a.addEventListener(e, () => { a.style.textDecorationThickness = d; }); a.addEventListener('click', leave); canvas.after(a); }
      if (a.textContent !== w.text) a.textContent = w.text;
      const to = atWork(w.address); if (a.getAttribute('href') !== to) a.setAttribute('href', to);
      a.style.left = `${(canvas.offsetLeft + w.x).toFixed(1)}px`; a.style.top = `${(canvas.offsetTop + w.y - 4).toFixed(1)}px`; a.style.translate = w.align === 'c' ? '-50% 0' : w.align === 'r' ? '-100% 0' : '0 0';
    });
  }

  function take(c) {
    canvas = c; links = []; c.classList.add('hands');
    let from = null;
    /* a finger that comes down on nothing scrolls the page, as anywhere else on it; on a thing it holds that, up and down too: the pointer has said so just before */
    c.addEventListener('touchstart', e => { if (held) e.preventDefault(); }, { passive: false });
    const go = p => { const q = [p[0] + from[0], p[1] + from[1]], t = things.find(t => t.name === held.name); t?.to?.([clamp(q[0], 0, c.clientWidth), clamp(q[1], 0, c.clientHeight)], s); };
    /* before kit's own hand: it goes on to draw, and to say what came of it */
    let tap = null;   // what only answers a press, under a finger: whether that scrolls or presses is known when it lifts
    c.addEventListener('pointerdown', e => {
      const p = point(e), t = under(p);
      keyed = false; if (e.isTrusted) tap = null;
      if (t?.press && e.pointerType === 'touch' && e.isTrusted) tap = { x: e.clientX, y: e.clientY };
      if (!t || (tap && e.isTrusted)) { e.stopImmediatePropagation(); return; }
      held = t; mine = true; on = things.indexOf(t); over = null;
      from = t.at && !t.jumps ? [t.at[0] - p[0], t.at[1] - p[1]] : [0, 0];
      if (t.press) t.press(s, p); else go(p);
      c.style.cursor = 'grabbing';
    }, true);
    c.addEventListener('pointermove', e => {
      const p = point(e);
      if (held) { mine = true; if (!held.press) go(p); return; }
      const t = under(p), name = t?.name ?? null;
      c.style.cursor = t ? (t.press ? 'pointer' : 'grab') : 'default';
      if (name !== over) { over = name; again(); }
    }, true);
    c.addEventListener('pointerup', e => { const at = tap; tap = null; if (at && Math.hypot(e.clientX - at.x, e.clientY - at.y) < 10) for (const k of ['pointerdown', 'pointerup']) c.dispatchEvent(new PointerEvent(k, { clientX: at.x, clientY: at.y, pointerId: e.pointerId, pointerType: 'touch', isPrimary: true, bubbles: true })); }, true);
    for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, () => { held = null; mine = false; c.style.cursor = 'grab'; again(); });
    c.addEventListener('pointerleave', () => { if (over && !held) { over = null; again(); } });
    c.addEventListener('blur', again);
    c.addEventListener('focus', () => { if (c.matches(':focus-visible')) { keyed = true; again(); } });   // by keyboard one sees at once which of them the arrows move
    c.addEventListener('keydown', e => {
      const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!things.length || (!d && e.key !== 'Enter' && e.key !== ' ')) return;
      if (!d) { e.preventDefault(); e.stopPropagation(); if (keyed) on = (on + (e.shiftKey ? things.length - 1 : 1)) % things.length; keyed = true; again(); return; }
      const t = things[on % things.length];
      keyed = mine = true;
      if (t.press) t.press(s, t.at); else t.to?.([t.at[0] + d[0] * t.by[0], t.at[1] + d[1] * t.by[1]], s);
    }, true);
    c.addEventListener('keydown', () => { mine = false; });
    /* the words round the picture take their room a moment after it is drawn first, and one more line when something is met:
       it takes the height that is left once they stand, with a line to spare on a narrow page, and keeps it until the window
       changes, so that nothing moves away from the hand */
    let size = '';
    const said = c.parentElement?.querySelector('.ask-verdict');
    const fit = () => { if (!c.isConnected) { removeEventListener('resize', fit); return; } const now = `${innerWidth} ${innerHeight}`; if (now === size || !c.clientHeight) return; size = now; if (said) said.style.minHeight = innerWidth <= 900 ? '2.8em' : ''; c.style.flex = c.style.height = ''; const h = c.clientHeight; c.style.flex = 'none'; c.style.height = `${h}px`; dispatchEvent(new Event('resize')); };
    addEventListener('resize', fit); requestAnimationFrame(fit); document.fonts?.ready.then(() => { size = ''; fit(); });
  }

  return {
    begin(start) { if (left) { left = false; return last; } Object.assign(s, first); eased.clear(); last = null; held = over = null; on = 0; s.turn = page ? opened(id) : 0; return start; },
    state(u, v = 0.5) { if (!mine && (!last || last[0] !== u || last[1] !== v)) dial(u, v, s); last = [u, v]; return s; },
    draw(f) { paint = f; return (g, o, _, i) => { args = [g, o, say, i]; if (g.c.canvas !== canvas) take(g.c.canvas); if (next) { cancelAnimationFrame(next); next = 0; } show(); }; },
    s
  };
}
