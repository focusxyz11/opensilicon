/* A big question, met. It opens out of its own words in the picture and closes back into them, over the same world: the
   question in the middle of the page, under it one picture that is moved by hand, a challenge its engine judges, why it
   matters, and the ways on, to the places where it is felt and the questions it runs into. Nothing here moves by
   itself, and nothing here answers it.

   A question's picture is questions/<id>.js: { engine, start, two, steps, better, input, read, draw }. It is drawn on
   the open sky, in the frame's own colours (pen, below); its words are words/en/questions.js. */

import { QUESTIONS, ADDRESSES, placesOf } from '../lab/atlas.js';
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

/* onPlace(address): go there. onOpen(id or null). visit: what the browser keeps; onKeep(): it changed */
export function createQuestion(host, { onPlace, onOpen, visit, onKeep, still }) {
  const root = el('section', 'ask-page'), inside = el('div', 'ask-inside');
  root.tabIndex = -1;
  root.inert = true;
  root.append(inside);
  const close = el('button', 'ask-close', word('lab.question.close'));
  close.type = 'button';
  close.addEventListener('click', () => show(null));
  /* what lies under the picture says so, until it has been looked at */
  const more = el('button', 'ask-more', word('lab.question.why'));
  more.type = 'button';
  more.addEventListener('click', () => inside.querySelector('.ask-why').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }));
  root.addEventListener('scroll', () => more.classList.toggle('gone', root.scrollTop > 60), { passive: true });
  root.append(close, more);
  host.append(root);
  visit.best ??= {};
  let now = null, card = null, u = 0, v = 0, from = [0.5, 0.4], canvas, reads, verdict, best, drag = false, turn = 0, again = 0;

  const input = () => card.input(u, v), run = i => (card.engine ? runEngine(card.engine, i) : card.run(i));
  function draw(only = false) {
    if (!card || !canvas) return;
    const W = canvas.clientWidth, H = canvas.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (!W || !H) return;
    if (canvas.width !== Math.round(W * d) || canvas.height !== Math.round(H * d)) { canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); }
    const c = canvas.getContext('2d'), i = input(), o = run(i), side = W > 700 ? Math.max(40, (W - 1060) / 2) : 22, say = (k, fill) => word(`questions.${now}.${k}`, fill);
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
  const to = e => { if (!card) return; const b = canvas.getBoundingClientRect(), side = b.width > 700 ? Math.max(40, (b.width - 1060) / 2) : 22; u = step(clamp((e.clientX - b.left - side) / (b.width - 2 * side))); if (card.two) v = clamp(1 - (e.clientY - b.top - 30) / (b.height - 60)); draw(); };

  async function build(id) {
    const mod = (await import(`../questions/${id}.js`)).default;
    if (now !== id) return;
    card = mod;
    [u, v = 0.5] = card.start;
    const say = k => word(`questions.${id}.${k}`), ask = el('h1', '', say('ask'));
    ask.classList.toggle('long', say('ask').length > 90);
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
    reads = el('div', 'ask-reads'); verdict = el('p', 'ask-verdict'); verdict.setAttribute('aria-live', 'polite'); best = el('p', 'ask-best');
    const dare = el('div', 'ask-dare'); dare.append(el('span', '', word('lab.question.dare')), el('h2', '', say('dare')), verdict, best);
    const why = el('div', 'ask-why'); for (const k of ['chip', 'ai', 'beyond']) { const d = el('div'); d.append(el('h3', '', word(`lab.question.${k}`)), el('p', '', say(k))); why.append(d); }
    const open = el('div', 'ask-open'); open.append(el('span', '', word('lab.question.open')), el('p', '', say('open')));
    const ways = el('div', 'ask-ways'), felt = el('div'), meets = el('div'), b = (text, f) => { const x = el('button', '', text); x.type = 'button'; x.addEventListener('click', f); return x; };
    felt.append(el('span', '', word('lab.question.met')), ...placesOf(id).map(p => b(word(`${p}.rail`), () => { show(null); onPlace(ADDRESSES.find(a => a.place === p).address); })));
    meets.append(el('span', '', word('lab.question.meets')), ...QUESTIONS.find(q => q.id === id).meets.map(q => { const x = b('', () => show(q)); x.append(el('i', '', word(`questions.${q}.ask`))); return x; }));
    ways.append(felt, meets);
    inside.replaceChildren(ask, el('p', 'ask-stands', say('stands')), canvas, el('p', 'ask-drag', say('drag')), reads, dare, why, open, ways, el('p', 'ask-guess', word('lab.frame.guess', { what: say('guess') })));
    root.scrollTop = 0;
    draw();
  }

  /* open a question out of a point of the page (shares of its width and height), or close it back there */
  function show(id, at) {
    if (at) from = at;
    if (id === now) return;
    const was = now;
    now = id;
    card = null;   // the old picture is not moved while the next one is on its way
    clearTimeout(turn);
    if (id) {
      root.style.setProperty('--x', `${from[0] * 100}%`); root.style.setProperty('--y', `${from[1] * 100}%`);
      visit.asked = [...(visit.asked ?? []).filter(q => q !== id), id]; onKeep();
      if (was && !still) { inside.classList.add('away'); turn = setTimeout(() => { build(id).then(() => inside.classList.remove('away')); }, 180); } else { inside.classList.remove('away'); build(id).then(() => { if (now === id) root.classList.add('on'); }); }
      if (was) root.classList.add('on');
      root.inert = false;
      root.focus({ preventScroll: true });
    } else { root.classList.remove('on'); root.inert = true; turn = setTimeout(() => inside.replaceChildren(), 950); }
    document.body.classList.toggle('asking', !!id);
    onOpen(id);
  }
  addEventListener('resize', () => draw());
  document.fonts?.ready.then(() => draw());
  /* a question that stands over the picture is fetched while it stands there, so that it opens at once */
  const ready = id => { if (id) import(`../questions/${id}.js`); };
  return { show, ready, now: () => now, root, set: (x, y) => { u = step(x); if (y !== undefined) v = y; drag = true; draw(); drag = false; } };
}
