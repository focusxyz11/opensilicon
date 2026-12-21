/* The frame of words: always in the same place and the same type, whatever the picture shows (the core, "Exploring
   it"). The question at the top; under it, on the way down, the
   name of what is in view and one line about it, and at a place the level and the question that level answers; at the foot the level
   dial, what this level keeps and bends, and the one control with the engine's number and verdict. Names on the
   picture and scale bars are placed here too, as HTML over the world, so words are never drawn into the scene.
   No side panels. */

import { LEVELS } from './levels.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function createFrame(host, { question, onLevel, onZoom, onSupply, supply, stops: places }) {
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
  const moment = el('div', 'moment'), momentName = el('h2'), momentLine = el('p');
  moment.append(momentName, momentLine);
  let momentNow = null, momentTimer = 0;
  const under = el('div', 'under');
  under.append(lvl, moment);
  top.append(q, under, clock);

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
  dial.append(zoom, track, row);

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
  const alive = el('p', 'alive');
  const verdict = el('p', 'verdict');
  control.append(head, slider, number, alive, verdict);

  const foot = el('footer', 'foot');
  foot.append(left, dial, control);
  const names = el('div', 'names');
  host.append(names, top, foot);

  const labelEls = [], barEls = [];

  return {
    /* level: the dial's value; shows the nearest level's words, fading as the dial passes between two */
    /* zoom: 0 the chip, 1 the switch; width: the picture's, in words. Away from the switch only Real is shown. */
    setZoom(value, width) {
      grip.style.left = `${railAt(value)}%`;
      if (across.textContent !== width) across.textContent = width;
      const at = places.reduce((a, p, k) => (Math.abs(p[1] - value) < Math.abs(places[a][1] - value) ? k : a), 0);
      placeEls.forEach((b, k) => b.setAttribute('aria-current', at === k ? 'true' : 'false'));
      /* the levels are for the gate and the switch: out of the way until there */
      const stood = Math.max(...places.slice(-2).map(p => 1 - Math.abs(value - p[1]) / 0.03), 0);
      row.style.opacity = track.style.opacity = String(0.25 + 0.75 * Math.min(1, stood));
    },
    /* on the way down: { name, line }, or null at a place, where the level's own line stands instead */
    setMoment(m) {
      const key = m ? m.name : '';
      if (momentNow === key) return;
      momentNow = key;
      moment.style.opacity = '0';
      lvl.classList.toggle('away', !!m);
      clearTimeout(momentTimer);
      if (!m) return;
      momentTimer = setTimeout(() => { momentName.textContent = m.name; momentLine.textContent = m.line; moment.style.opacity = '1'; }, 160);
    },
    setLevel(value, words) {
      const i = Math.round(value), near = 1 - Math.min(1, Math.abs(value - i) * 2.4);
      lvlName.textContent = LEVELS[i].name;
      lvlQ.textContent = LEVELS[i].question;
      lvl.style.opacity = marks.style.opacity = String(near);
      if (marks.textContent !== words) marks.textContent = words;
      knob.style.left = `${(value / (LEVELS.length - 1)) * 100}%`;
      stops.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    },
    setClock(show, on, words = on ? 'Gate on' : 'Gate off') {
      clock.style.opacity = String(show);
      clockDot.className = on ? 'on' : '';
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
      alive.textContent = `${aliveCount} of ${fates.length} chips still work after ten years`;
      verdict.textContent = words;
    },
    /* names on the picture: list of { text, px: [x, y] or null, w, on, down, tiny } */
    setLabels(list) {
      while (labelEls.length < list.length) { const e = el('span', 'label'); names.append(e); labelEls.push(e); }
      list.forEach((l, i) => {
        const e = labelEls[i], room = l.left ? 190 : 70, show = l.px && l.w > 0.04 && l.px[0] > room && l.px[0] < host.clientWidth - 70 && l.px[1] > 46;   // a name that would be cut by the page's edge is left out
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
