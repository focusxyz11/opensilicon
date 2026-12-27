/* A big question, met. It opens out of the picture it stood over: its words stay and grow into the page's title, the layer
   under them draws back to the foot, and between the two the question's own picture comes, moved by hand; a challenge its
   engine judges, why it matters, and the ways on, to the places where it is felt and the questions it runs into. The
   layer stays in sight, small and still, and is the way back: everything goes the same way in and out. Nothing here
   moves by itself, and nothing here answers it. How far it is open is a dial, like every way (kit/dials.js).

   A question's picture is questions/<id>.js: { engine, start, two, steps, better, input, read, draw }. It is drawn on
   the open sky, in the frame's own colours (pen, below); its words are words/en/questions.js. */

import { again as last } from './visit.js';
import { askedAt } from '../fab/things.js';
import { QUESTIONS, find } from '../lab/atlas.js';
import { besides } from '../lab/seventeen.js';
import { raisedBy, splitThing } from '../lab/things.js';
import { leaveAsItIs, wasLeft } from './hands.js';
import { toMade } from './ways.js';
import { part, word } from '../words/index.js';
import { runEngine } from '../engines/contract.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ramp = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/* where the layer stays in sight, [x0, y0, x1, y1] on a page W by H: at the foot, in the middle, right under the question */
export function sightAt(W, H) { const h = W <= 900 ? 58 : clamp(H * 0.115, 60, 128), w = h * 2.2; return [(W - w) / 2, H - 14 - h, (W + w) / 2, H - 14]; }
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

/* onPlace(address): go there, once this is closed; it is told while the question is still open. onBack(): back to where it was met. onAll(): to all of them, beside the stack. layer(): the place it stands over. visit: what the browser keeps; onKeep(): it changed. called(): what the way back is called, where that is not a layer of the lab */
export function createQuestion(host, { onPlace, onBack, onAll = null, layer, visit, onKeep, still, called = null }) {
  const root = el('section', 'ask-page'), inside = el('div', 'ask-inside');
  root.tabIndex = -1;
  root.inert = true;
  root.append(inside);
  /* at the foot: the way back, which is the layer itself, and what lies under the picture, until it has been looked at */
  const foot = el('div', 'ask-foot'), back = el('button', 'ask-back'), backTo = el('span'), more = el('button', 'ask-more', word('lab.question.why'));
  back.type = more.type = 'button';
  back.append(backTo, el('i'));
  back.addEventListener('click', onBack);
  more.addEventListener('click', () => inside.querySelector('.ask-why').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }));
  const read = {};   // how far down each question was read
  root.addEventListener('scroll', () => { if (built && built === now) read[built] = root.scrollTop; }, { passive: true });
  root.addEventListener('scroll', () => more.classList.toggle('gone', root.scrollTop > 60), { passive: true });
  const sides = el('div', 'ask-sides'); foot.append(back, sides, more);   // where it stands beside the stack: the two that are next to it
  root.append(foot);
  host.append(root);
  visit.best ??= {};
  let now = null, built = null, card = null, u = 0, v = 0, canvas, title, reads, verdict, best, drag = false, turn = 0, again = 0;
  let over = null, was = 0, way = null, onward = false;   // onward: it closes on the way to somewhere else, not back to where its words stood; over: the words it opened from, { id, e }; was: how far it was open; way: where its title stands at both ends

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
    const readAt = wasLeft(id) ? read[id] ?? 0 : 0;
    card = mod;
    [u, v = 0.5] = card.start;
    const say = k => word(`questions.${id}.${k}`), first = el('div', 'ask-first');
    title = el('h1', '', say('ask'));
    title.classList.toggle('long', say('ask').length > 90);
    inside.dataset.id = id;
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
    felt.append(el('span', '', word('lab.question.met')), ...raisedBy(id).slice(0, 5).map(to => { const { address, id: thing } = splitThing(to), a = find(address), { name } = part(a.place, thing, {}, a.machine), at = word(`${a.place}.rail`); return b(name.includes('{') ? at : `${name}, ${at}`, () => { leaveAsItIs(id); onward = true; onPlace(to); show(null); }); }));   // right to the things that raise it, one at a place
    if (!called && askedAt(id).length) felt.append(b(word('lab.question.made'), () => { location.href = toMade(askedAt(id)[0]); }));
    meets.append(el('span', '', word('lab.question.meets')), ...QUESTIONS.find(q => q.id === id).meets.map(q => { const x = b('', () => { leaveAsItIs(id); show(q); }); x.append(el('i', '', word(`questions.${q}.ask`))); return x; }));
    if (onAll) meets.append(b(word('lab.all.back'), onAll));
    sides.replaceChildren(el('span', '', word('lab.all.meets')), ...besides(id).map(q => b(word(`questions.${q}.short`), () => { leaveAsItIs(id); show(q); }))); sit();
    ways.append(felt, meets);
    first.append(title, el('p', 'ask-stands', say('stands')), canvas, el('p', 'ask-drag', say('drag')), reads, dare);   // one screen, whatever its size: the picture takes what the words leave
    inside.replaceChildren(first, why, open, ways, el('p', 'ask-guess', word('lab.frame.guess', { what: say('guess') })));
    root.scrollTop = readAt;
    built = id; way = null;
    root.style.setProperty('--bar', `${root.offsetWidth - root.clientWidth}px`);   // where the page has a bar to scroll by, that stays clear
    draw(); requestAnimationFrame(() => draw(true));   // once more when the words round the picture have taken their room
  }

  /* where the title stands on the open page, and over the picture, if it came from there: [middle, top, how large] */
  function ends() {
    title.style.transform = '';
    const o = title.getBoundingClientRect(), size = e => parseFloat(getComputedStyle(e).fontSize), e = over?.id === built ? over.e : null, f = e?.getBoundingClientRect(), open = [o.left + o.width / 2, Math.max(o.top, -o.height)];
    return { at: [o.left + o.width / 2, o.top], open, from: f?.width && !onward ? [f.left + f.width / 2, f.top, size(e) / size(title)] : null };
  }
  /* how far it is open, 0 to 1, on every frame. First and last there is the picture with its question over it, and nothing else */
  function at(p) {
    if (p === was && (way || !built)) return;
    if (!p) { if (now) return; if (was) { root.classList.remove('on'); inside.replaceChildren(); if (over?.e.isConnected) over.e.closest('button')?.focus({ preventScroll: true }); } was = 0; built = null; way = null; return; }
    was = p;
    if (!built) return;
    if (!root.classList.contains('on')) { root.classList.add('on'); root.focus({ preventScroll: true }); }
    way ??= ends();
    const { from, open, at: lies } = way, k = 1 - p;
    title.style.transform = from && k ? `translate(${(mix(open[0], from[0], k) - lies[0]).toFixed(2)}px, ${(mix(open[1], from[1], k) - lies[1]).toFixed(2)}px) scale(${mix(1, from[2], k).toFixed(4)})` : '';
    title.style.opacity = from ? '' : ramp(0.4, 0.85, p).toFixed(3);
    root.style.setProperty('--open', ramp(0.5, 0.9, p).toFixed(3));    // the picture first, and what is said under it once the layer is past
    root.style.setProperty('--said-too', ramp(0.8, 1, p).toFixed(3));
  }

  /* open a question, out of the words of it that stand over the picture (e, if it is met there), or close it back there */
  function show(id, e) {
    if (id === now) return;
    if (id) onward = false;
    const before = now;
    now = id;
    card = null;   // the old picture is not moved while the next one is on its way
    way = null;
    clearTimeout(turn);
    if (id) {
      if (!before) { over = e ? { id, e } : null; const l = layer(); backTo.textContent = called ? called() : l === 'all' ? word('lab.all.back') : l === 'whole' ? word('lab.question.home') : word('lab.question.close', { layer: word(`${l}.rail`) }); }
      visit.heard = last(visit.heard, id); onKeep();   // so that it does not stand over the next picture as well
      if (before && !still) { inside.classList.add('away'); turn = setTimeout(() => { build(id).then(() => inside.classList.remove('away')); }, 180); } else { inside.classList.remove('away'); build(id); }
      root.inert = false;
    } else root.inert = true;
  }
  /* the two beside it, as far as there is room between the way back and the way on */
  function sit() { for (const c of ['', 'tight', 'tighter']) { sides.className = `ask-sides ${c}`; const seen = [...sides.children].filter(e => e.offsetWidth); if (seen.reduce((w, e) => w + e.offsetWidth + 20, 0) <= sides.clientWidth + 20) return; } }
  const fit = () => { sit(); const [x0, y0, x1] = sightAt(innerWidth, innerHeight); root.style.setProperty('--sight', `${(x1 - x0).toFixed(0)}px`); root.style.setProperty('--foot', `${(innerHeight - y0 + 10).toFixed(0)}px`); way = null; draw(); };
  addEventListener('resize', fit);
  fit();
  document.fonts?.ready.then(() => draw());
  /* a question that stands over the picture is fetched while it stands there, so that it opens at once */
  const ready = id => { if (id) import(`../questions/${id}.js`); };
  return { show, ready, at, fit, now: () => now, mine: () => !!over && over.id === built && !onward, open: () => !!now && !!built, root, set: (x, y) => { u = step(x); if (y !== undefined) v = y; drag = true; draw(); drag = false; } };
}
