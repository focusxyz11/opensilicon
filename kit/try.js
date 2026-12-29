/* The picture of a question that one tries: moved by hand, with a challenge that its engine judges. It takes the place of the question's thing for as long as the page
   tells of it (kit/worlds.js). It is questions/<id>.js: { engine, start, two, steps, better, input, read, draw }, drawn in the frame's own colours (pen, below); its words
   are words/en/questions.js. Nothing here moves by itself, and nothing here answers the question. */

import { wasLeft } from './hands.js';
import { word } from '../words/index.js';
import { runEngine } from '../engines/contract.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const P = { ink: '#1f232b', quiet: '#7d8087', faint: '#b1ada3', accent: '#2f66d8', hot: '#cf4a16', warm: '#e3a24f' };

/* a few strokes, the same for every picture */
export function pen(c, W, H, B) {
  const with_ = (a, f) => { c.save(); c.globalAlpha = a; f(); c.restore(); };
  const line = (pts, tone, w = 1, dash = null, a = 1) => with_(a, () => { c.strokeStyle = tone; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; if (dash) c.setLineDash(dash); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); });
  const dot = (x, y, r, tone, a = 1) => with_(a, () => { c.fillStyle = tone; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); });
  const box = (x, y, w, h, tone, a = 1) => with_(a, () => { c.fillStyle = tone; c.fillRect(x, y, Math.max(0, w), Math.max(0, h)); });
  return {
    c, W, H, B, P, line, dot, box,
    ring: (x, y, r, tone, w = 1, a = 1, dash = null) => with_(a, () => { c.strokeStyle = tone; c.lineWidth = w; if (dash) c.setLineDash(dash); c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.stroke(); }),
    frame: (x, y, w, h, tone, t = 1, a = 1) => with_(a, () => { c.strokeStyle = tone; c.lineWidth = t; c.strokeRect(x + t / 2, y + t / 2, Math.max(0, w - t), Math.max(0, h - t)); }),
    /* what the hand holds: a line, or a point */
    handle: ([a, b]) => { line([a, b], P.accent, 3); box((a[0] + b[0]) / 2 - 6, (a[1] + b[1]) / 2 - 20, 12, 40, P.accent); },
    knob: (x, y) => { dot(x, y, 10, '#f5f2eb'); dot(x, y, 7, P.accent); },
    lab: (x, y, text, align = 'l', strong = false, tone = null) => with_(1, () => { c.font = `${strong ? 600 : 450} 13.5px Inter, system-ui, sans-serif`; c.fillStyle = tone ?? (strong ? P.ink : '#55585f'); c.textBaseline = 'top'; c.textAlign = align === 'c' ? 'center' : align === 'r' ? 'right' : 'left'; c.fillText(text, x, y); })
  };
}

/* visit: what the browser keeps; onKeep(): it changed */
export function createTry({ visit, onKeep }) {
  const root = el('div', 'ask-try'), reads = el('div', 'ask-reads'), verdict = el('p', 'ask-verdict'), best = el('p', 'ask-best');
  verdict.setAttribute('aria-live', 'polite'); visit.best ??= {};
  let now = null, card = null, canvas = null, u = 0, v = 0, drag = false, again = 0;
  const run = i => (card.engine ? runEngine(card.engine, i) : card.run(i)), sideOf = W => (W > 700 ? Math.max(40, (W - 1060) / 2) : 22);
  function draw(only = false) {
    if (!card || !canvas) return;
    const W = canvas.clientWidth, H = canvas.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (!W || !H) return;   // the page tells of something else
    if (canvas.width !== Math.round(W * d) || canvas.height !== Math.round(H * d)) { canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); }
    const c = canvas.getContext('2d'), i = card.input(u, v), o = run(i), side = sideOf(W), say = (k, fill) => word(`questions.${now}.${k}`, fill);
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, W, H);
    /* a picture that is still on its way to what the hand asks for says so, and is drawn again */
    if (card.draw(pen(c, W, H, { x: side, y: 30, w: W - 2 * side, h: H - 52 }), o, say, i, u, v) === true) { cancelAnimationFrame(again); again = requestAnimationFrame(() => draw(true)); }
    if (only) return;
    const r = card.read(o, say, i);
    reads.replaceChildren(...r.reads.map(([n, k, bad, fill]) => { const e = el('p', bad ? 'bad' : ''); e.append(el('b', '', n), el('span', '', say(`reads.${k}`, fill))); return e; }));
    verdict.textContent = o.passes ? say('won', { score: r.said }) : say('lost');
    verdict.classList.toggle('won', !!o.passes);
    if (o.passes && r.score !== null && card.better && drag) { const b = visit.best[now]; if (!b || (card.better === 'high' ? r.score > b.score : r.score < b.score)) { visit.best[now] = { score: r.score, said: r.said }; onKeep(); } }
    const kept = visit.best[now];
    best.textContent = kept ? word('lab.question.best', { score: kept.said }) : '';
    canvas.setAttribute('aria-valuetext', r.reads.map(([n, k, , fill]) => `${n} ${say(`reads.${k}`, fill)}`).join(', '));
    canvas.setAttribute('aria-valuenow', Math.round(u * 100));
  }
  const step = k => { const n = card.steps; return n ? Math.round(k * n) / n : k; };
  const to = e => { if (!card) return; const b = canvas.getBoundingClientRect(), side = sideOf(b.width); u = step(clamp((e.clientX - b.left - side) / (b.width - 2 * side))); if (card.two) v = clamp(1 - (e.clientY - b.top - 30) / (b.height - 60)); draw(); };
  function build(id) {
    const say = k => word(`questions.${id}.${k}`);
    canvas = el('canvas', `ask-picture${card.two ? ' two' : ''}`);
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'slider');
    canvas.setAttribute('aria-label', `${word('lab.question.move')}. ${say('drag')}`);
    canvas.setAttribute('aria-valuemin', '0'); canvas.setAttribute('aria-valuemax', '100');
    canvas.addEventListener('pointerdown', e => { drag = true; canvas.setPointerCapture(e.pointerId); to(e); });
    canvas.addEventListener('pointermove', e => { if (drag) to(e); });
    for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, () => { drag = false; });
    canvas.addEventListener('keydown', e => {
      const x = { ArrowRight: 1, ArrowLeft: -1 }[e.key], y = { ArrowUp: 1, ArrowDown: -1 }[e.key];
      if (!card || (!x && !(y && card.two))) return;
      e.preventDefault(); e.stopPropagation();
      if (x) u = clamp(u + x / (card.steps ?? 50)); if (y && card.two) v = clamp(v + y / 25);
      drag = true; draw(); drag = false;
    });
    const at = el('div', 'ask-field'); at.append(canvas);   // the ways out of a picture lie over it (kit/hands.js)
    root.replaceChildren(at, reads, verdict, best);
  }
  addEventListener('resize', () => draw());
  document.fonts?.ready.then(() => draw());
  return {
    root, draw, now: () => (card ? now : null),
    /* another question's picture: as it is at first, or as it was left. Whether it had been left */
    async show(id) {
      if (id === now) return; now = id; card = null; if (!id) return;
      const mod = (await import(`../questions/${id}.js`)).default; if (now !== id) return;
      card = mod; [u, v = 0.5] = card.start; build(id); draw(); requestAnimationFrame(() => draw(true));   // once more when the words round it have taken their room
    },
    wasLeft,
    set: (x, y) => { u = step(x); if (y !== undefined) v = y; drag = true; draw(); drag = false; }
  };
}
