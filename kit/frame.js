/* The frame round the picture: the zoom rail and the level dial at the foot, what this view bends, and the one control
   with the engine's number and verdict. Names on the picture, what is pointed at, and scale bars are placed here too,
   as HTML over the world, so words are never drawn into the scene. The question and the claims are in kit/words.js. */

import { LEVELS } from './levels.js';
import { HEATS } from './styles.js';
import { word } from '../words/index.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function createFrame(host, { onLevel, onZoom, onSupply, onBest, onAsk, supply, stops: places }) {
  host.innerHTML = '';
  /* the level dial: four stops and a knob that sits wherever the dial is, between stops too */
  const dial = el('nav', 'dial');
  dial.setAttribute('aria-label', word('lab.frame.levelDial'));
  const track = el('div', 'track'), knob = el('div', 'knob');
  track.append(knob);
  const stops = LEVELS.map((l, i) => {
    const b = el('button', 'stop', word(`lab.levels.${l.id}.name`));
    b.type = 'button';
    b.addEventListener('click', () => onLevel(i));
    return b;
  });
  const row = el('div', 'stops');
  row.append(...stops);
  /* above it, the zoom: every place to stop on the way down, by name, with the width of the picture on its knob */
  const zoom = el('div', 'zoom');
  const rail = el('div', 'track'), grip = el('div', 'knob'), across = el('span', 'across');
  grip.append(across);
  rail.append(grip);
  /* the places stand evenly on the rail, whatever share of the way lies between two of them */
  const railAt = v => { let i = 0; while (i < places.length - 2 && v > places[i + 1][1]) i++; const a = places[i][1], b = places[i + 1][1]; return ((i + (v - a) / (b - a)) / (places.length - 1)) * 100; };
  const placeEls = places.map(([name, z]) => {
    const b = el('button', 'stop place', name);
    b.type = 'button';
    b.style.left = `${railAt(z)}%`;
    b.addEventListener('click', () => onZoom(z));
    rail.append(b);
    return b;
  });
  zoom.append(rail);
  const levels = el('div', 'levels');
  levels.append(track, row);
  dial.append(levels, zoom);

  /* followed: what its colours mean, from a little to the most */
  const scale = el('p', 'scale'), bar = el('i');
  bar.style.background = `linear-gradient(to right, #cbc6bb, ${HEATS.join(', ')})`;
  scale.append(el('span', '', word('lab.follow.heat.least')), bar, el('span', '', word('lab.follow.heat.most')));

  /* the one control */
  const control = el('section', 'control');
  const head = el('label', 'control-head');
  const headName = el('span', 'control-name', word('lab.frame.breakIt'));
  const volts = el('output', 'volts');
  head.append(headName, volts);
  const slider = el('input');
  Object.assign(slider, { type: 'range', min: supply.min, max: supply.max, step: 0.01, value: supply.value });
  slider.setAttribute('aria-label', word('lab.frame.supply'));
  slider.addEventListener('input', () => onSupply(Number(slider.value)));
  const number = el('p', 'number');
  const numberValue = el('b'), numberName = el('span', '', word('lab.frame.heat'));
  number.append(numberValue, ' ', numberName);
  const alive = el('span', 'alive');
  const verdict = el('p', 'verdict');
  /* the coolest setting found so far that the engine passes: a score to beat, and a way back to it */
  const best = el('button', 'best');
  best.type = 'button';
  best.hidden = true;
  best.addEventListener('click', () => onBest());
  /* the engine's words open above the control while it is used, or once something has given way */
  const says = el('div', 'says');
  says.append(verdict, best);
  number.append(' · ', alive);
  control.append(says, head, slider, number);

  const foot = el('footer', 'foot');
  foot.append(dial, control);
  const names = el('div', 'names');
  /* what the pointer is on: its name and one line, beside it */
  const tip = el('div', 'tip'), tipName = el('b'), tipLine = el('span');
  tip.append(tipName, tipLine);
  tip.setAttribute('role', 'status');
  /* the big question that stands over the picture, as itself: it can be read without touching anything, and gone into */
  const big = el('button', 'big-ask'), bigText = el('span'), bigIn = el('small', '', word('lab.question.into'));
  big.type = 'button';
  big.append(bigText, bigIn);
  big.addEventListener('click', () => { const r = big.getBoundingClientRect(); onAsk(big.dataset.id, [(r.left + r.width / 2) / host.clientWidth, (r.top + r.height / 2) / host.clientHeight]); });
  host.append(names, big, tip, scale, foot);
  /* where the controls and the status line stand: no name may lie on them. Measured again only when one changes size. */
  let taken = [], lines = [];
  const measure = () => { taken = [levels, zoom, control, big, ...lines].map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width).map(([e, r]) => ({ e, x0: r.left - 6, x1: r.right + 6, y0: r.top - 6, y1: r.bottom + 6 })); };
  const seen = new ResizeObserver(measure);
  [host, levels, zoom, control, big].forEach(e => seen.observe(e));
  const onControls = l => {
    const w = l.text.length * 6.4 + 12, x = l.left ? l.px[0] - 20 - w : l.px[0] - w / 2, y = l.px[1] + (l.left || l.on ? -10 : l.down ? 22 : -42);
    return taken.some(r => r.e.style.opacity !== '0' && x < r.x1 && x + w > r.x0 && y < r.y1 && y + 20 > r.y0);
  };

  const labelEls = [], barEls = [];

  return {
    /* level: the dial's value; shows the nearest level's words, fading as the dial passes between two */
    /* zoom: 0 the chip, 1 the switch; width: the picture's, in words. Away from the switch only Real is shown. */
    setZoom(value, width) {
      grip.style.left = `${railAt(value)}%`;
      if (across.textContent !== width) across.textContent = width;
      const at = places.reduce((a, p, k) => (Math.abs(p[1] - value) < Math.abs(places[a][1] - value) ? k : a), 0);
      placeEls.forEach((b, k) => b.setAttribute('aria-current', at === k ? 'true' : 'false'));
    },
    /* the level dial, `built`: the levels that exist at this place; a level that
       does not is left hollow and cannot be chosen */
    setLevel(value, built) {
      const i = Math.round(value);
      stops.forEach((b, k) => { const has = built.includes(LEVELS[k].id); if (b.disabled === has) { b.disabled = !has; b.title = has ? '' : word('lab.frame.notYet'); } });
      knob.style.left = `${(value / (LEVELS.length - 1)) * 100}%`;
      stops.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    },
    /* id: the question that stands here now, or null; w: how much it is there. Another one comes in once the last has gone */
    setQuestion(id, w) {
      const same = big.dataset.id === (id ?? ''), show = same && id ? w : 0, was = Number(big.style.opacity || 0);
      if (!same && was < 0.02) { big.dataset.id = id ?? ''; bigText.textContent = id ? word(`questions.${id}.ask`) : ''; big.classList.toggle('long', bigText.textContent.length > 90); }
      const v = was + (show - was) * 0.16;
      big.style.opacity = (Math.abs(v - show) < 0.01 ? show : v).toFixed(3);
      big.inert = !(v > 0.4 && id);
      big.style.visibility = v > 0.01 ? 'visible' : 'hidden';
    },
    setFollow(f) { scale.style.opacity = f.toFixed(2); },
    /* the engine's answer at the supply the control is set to */
    setEngine({ supply: v, heat, fates, aliveCount, passes, years, best: b }) {
      volts.textContent = `${v.toFixed(2)} V`;
      numberValue.textContent = `${heat.toFixed(0)}%`;
      alive.textContent = word('lab.frame.alive', { alive: aliveCount, all: fates.length, years });
      control.classList.toggle('used', v < supply.max - 0.001);
      verdict.textContent = word(passes ? 'lab.frame.holds' : 'lab.frame.fails', { supply: `${v.toFixed(2)} V` });
      if (Number(slider.value) !== v) slider.value = v;
      best.hidden = !b;
      if (b) best.textContent = word('lab.frame.best', { heat: `${b.heat.toFixed(0)}%`, supply: `${b.supply.toFixed(2)} V` });
    },
    /* t: { name, line, px, lift: how much higher it stands, so it covers nothing a hand is working on }, or null */
    setTip(t) {
      tip.classList.toggle('on', !!t?.name);
      if (!t?.name) return;
      if (tipName.textContent !== t.name) tipName.textContent = t.name;
      if (tipLine.textContent !== t.line) tipLine.textContent = t.line;
      const w = tip.offsetWidth, h = tip.offsetHeight, x = t.px[0] + 18 + w > host.clientWidth - 12 ? t.px[0] - w - 18 : t.px[0] + 18;
      tip.style.transform = `translate(${x.toFixed(0)}px, ${Math.max(10, Math.min(host.clientHeight - h - 10, t.px[1] - h - 8 - (t.lift ?? 0))).toFixed(0)}px)`;
    },
    /* lines of words, outside this frame, that no name may lie on either; `moves`: what shifts them */
    keepOff(els, moves = []) { lines = els; els.concat(moves).forEach(e => seen.observe(e)); },
    /* light one name on the picture, by its id, and quiet the others; null: none */
    light(n) { for (const e of labelEls) { if (n) e.dataset.lit = e.dataset.id === n ? 'on' : 'off'; else delete e.dataset.lit; } },
    /* names on the picture: list of { text, px: [x, y] or null, w, on, down, tiny }. `within`: the picture's plate while
       reading, [x0, y0, x1, y1], which no name may leave */
    setLabels(list, within = null) {
      const [x0, y0, x1, y1] = within ?? [0, 0, host.clientWidth, 1e4];
      while (labelEls.length < list.length) { const e = el('span', 'label'); names.append(e); labelEls.push(e); }
      for (let i = list.length; i < labelEls.length; i++) labelEls[i].style.opacity = '0';
      list.forEach((l, i) => {
        const e = labelEls[i], room = l.left ? 190 : 70, show = l.px && l.w > 0.04 && l.px[0] > x0 + room && l.px[0] < x1 - 70 && l.px[1] > y0 + 46 && l.px[1] < y1 - 14 && (within || !onControls(l));   // a name that would be cut by the page's edge is left out
        e.style.opacity = show ? String(Math.min(1, l.w * l.w * 1.2)) : '0';
        if (!show) return;
        if (e.textContent !== l.text) e.textContent = l.text;
        e.dataset.id = l.id;
        e.className = 'label' + (l.left ? ' left' : l.on ? ' on' : l.down ? ' down' : ' up') + (l.tiny ? ' tiny' : '');
        e.style.transform = `translate(${l.px[0].toFixed(1)}px, ${l.px[1].toFixed(1)}px)`;
      });
    },
    /* scale bars: list of { a: [x, y], b: [x, y], text, w } in pixels */
    setBars(list) {
      for (let i = list.length; i < barEls.length; i++) barEls[i].e.style.opacity = '0';
      while (barEls.length < list.length) {
        const e = el('div', 'bar'), line = el('i'), t = el('span');
        e.append(line, t); names.append(e); barEls.push({ e, line, t });
      }
      list.forEach((b, i) => {
        const { e, line, t } = barEls[i], show = b.a && b.b && b.w > 0.04;
        e.style.opacity = show ? String(Math.min(1, b.w * b.w * 1.2)) : '0';
        if (!show) return;
        const dx = b.b[0] - b.a[0], dy = b.b[1] - b.a[1], len = Math.hypot(dx, dy);
        e.style.transform = `translate(${b.a[0].toFixed(1)}px, ${b.a[1].toFixed(1)}px)`;
        line.style.width = `${len.toFixed(1)}px`;
        line.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`;
        if (t.textContent !== b.text) t.textContent = b.text;
        t.style.transform = `translate(${(dx / 2).toFixed(1)}px, ${(Math.max(0, dy) + 10).toFixed(1)}px) translateX(-50%)`;
      });
    },
    slider
  };
}
