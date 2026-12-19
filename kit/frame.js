/* The frame of words: always in the same place and the same type, whatever the picture shows (the core, "Exploring
   it"). The question at the top; under it the level and the question that level answers; at the foot the level
   dial, what this level keeps and bends, and the one control with the engine's number and verdict. Names on the
   picture and scale bars are placed here too, as HTML over the world, so words are never drawn into the scene.
   No side panels. */

import { LEVELS } from './levels.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function createFrame(host, { question, onLevel, onSupply, supply }) {
  host.innerHTML = '';
  const top = el('header', 'top');
  const q = el('h1', 'question', question);
  const lvl = el('p', 'level-line');
  const lvlName = el('b'), lvlQ = el('span');
  lvl.append(lvlName, lvlQ);
  /* where a level shows time slowed, a clock: is the gate on or off just now */
  const clock = el('p', 'clock');
  const clockDot = el('i'), clockWords = el('span');
  clock.append(clockDot, clockWords);
  top.append(q, lvl, clock);

  /* the level dial: four stops and a knob that sits wherever the dial is, between stops too */
  const dial = el('nav', 'dial');
  dial.setAttribute('aria-label', 'Level of visualization');
  const track = el('div', 'track'), knob = el('div', 'knob');
  track.append(knob);
  const stops = LEVELS.map((l, i) => {
    const b = el('button', 'stop', l.name);
    b.type = 'button';
    b.addEventListener('click', () => onLevel(i));
    return b;
  });
  const row = el('div', 'stops');
  row.append(...stops);
  dial.append(track, row);

  const marks = el('p', 'marks');
  const source = el('p', 'source');
  const left = el('div', 'foot-left');
  left.append(marks, source);

  /* the one control */
  const control = el('section', 'control');
  const head = el('label', 'control-head');
  const headName = el('span', 'control-name', 'Break it: lower the voltage');
  const volts = el('output', 'volts');
  head.append(headName, volts);
  const slider = el('input');
  Object.assign(slider, { type: 'range', min: supply.min, max: supply.max, step: 0.01, value: supply.value });
  slider.setAttribute('aria-label', 'Supply voltage, volts');
  slider.addEventListener('input', () => onSupply(Number(slider.value)));
  const number = el('p', 'number');
  const numberValue = el('b'), numberName = el('span', '', ' of the heat each flip left at the start');
  number.append(numberValue, numberName);
  const chips = el('div', 'chips');
  chips.setAttribute('role', 'img');
  const dots = Array.from({ length: 240 }, () => { const d = el('i'); chips.append(d); return d; });
  const alive = el('p', 'alive');
  const verdict = el('p', 'verdict');
  control.append(head, slider, number, chips, alive, verdict);

  const foot = el('footer', 'foot');
  foot.append(left, dial, control);
  const names = el('div', 'names');
  host.append(names, top, foot);

  const labelEls = [], barEls = [];
  let lastFates = '';

  return {
    /* level: the dial's value; shows the nearest level's words, fading as the dial passes between two */
    setLevel(value, marksBy) {
      const i = Math.round(value), near = 1 - Math.min(1, Math.abs(value - i) * 2.4);
      lvlName.textContent = LEVELS[i].name;
      lvlQ.textContent = LEVELS[i].question;
      lvl.style.opacity = marks.style.opacity = String(near);
      marks.textContent = marksBy[LEVELS[i].id];
      knob.style.left = `${(value / (LEVELS.length - 1)) * 100}%`;
      stops.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    },
    setClock(show, on) {
      clock.style.opacity = String(show);
      clockDot.className = on ? 'on' : '';
      const words = on ? 'Gate on' : 'Gate off';
      if (clockWords.textContent !== words) clockWords.textContent = words;
    },
    setSource(text, url, model) {
      source.innerHTML = '';
      const a = el('a', '', text);
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
      source.append('Sizes: ', a, '. ', model);
    },
    /* the engine's answer at the supply the control is set to */
    setEngine({ supply: v, heat, fates, aliveCount, verdict: words }) {
      volts.textContent = `${v.toFixed(2)} V`;
      numberValue.textContent = `${heat.toFixed(0)}%`;
      const keyOf = fates.join('');
      if (keyOf !== lastFates) {
        lastFates = keyOf;
        fates.forEach((f, i) => { dots[i].className = f === 0 ? 'ok' : f === 1 ? 'worn' : 'dead'; });
        chips.setAttribute('aria-label', `${aliveCount} of ${fates.length} chips alive after ten years`);
      }
      alive.textContent = `${aliveCount} of ${fates.length} chips, a billion switches each, work for ten years`;
      verdict.textContent = words;
    },
    /* names on the picture: list of { text, px: [x, y] or null, w, on, down, tiny } */
    setLabels(list) {
      while (labelEls.length < list.length) { const e = el('span', 'label'); names.append(e); labelEls.push(e); }
      list.forEach((l, i) => {
        const e = labelEls[i], show = l.px && l.w > 0.04;
        e.style.opacity = show ? String(Math.min(1, l.w * l.w * 1.2)) : '0';
        if (!show) return;
        if (e.textContent !== l.text) e.textContent = l.text;
        e.className = 'label' + (l.left ? ' left' : l.on ? ' on' : l.down ? ' down' : ' up') + (l.tiny ? ' tiny' : '');
        e.style.transform = `translate(${l.px[0].toFixed(1)}px, ${l.px[1].toFixed(1)}px)`;
      });
    },
    /* scale bars: list of { a: [x, y], b: [x, y], text, w } in pixels */
    setBars(list) {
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
