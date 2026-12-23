/* The frame round the picture: how it is drawn, at the foot, from the stack to the idea; and the one control, which on
   the stack is how much the machines are given to do, with how fast each of them does it right under it, and inside it the voltage, with the engine's number and verdict. Names on the picture, what is pointed at, and scale bars are placed here too,
   as HTML over the world, so words are never drawn into the scene. The question and the claims are in kit/words.js. */

import { LEVELS } from './levels.js';
import { HEATS } from './styles.js';
import { word } from '../words/index.js';
import { MACHINES } from '../lab/atlas.js';
import { PULL, aSecond, count, joules } from '../lab/numbers.js';
import { GOAL } from '../engines/copies.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function createFrame(host, { onLevel, onMachine, onSupply, onAnswers, onBest, onAsk, supply }) {
  host.innerHTML = '';
  /* the dial: how a layer looks on the stack, then the four levels, and a knob that sits wherever it is, between stops too */
  const dial = el('nav', 'dial');
  dial.setAttribute('aria-label', word('lab.frame.levelDial'));
  const track = el('div', 'track'), knob = el('div', 'knob');
  track.append(knob);
  const STOPS = [{ id: 'stack' }, ...LEVELS], stops = STOPS.map((l, i) => {
    const b = el('button', 'stop', word(`lab.levels.${l.id}.name`));
    b.type = 'button';
    b.addEventListener('click', () => onLevel(l.id));
    return b;
  });
  const row = el('div', 'stops');
  row.append(...stops);
  const levels = el('div', 'levels');
  levels.append(track, row);
  dial.append(levels);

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
  /* and on the stack: how many answers the machine is given to write at once */
  const give = el('section', 'control give'), giveHead = el('label', 'control-head'), giveN = el('output', 'volts'), giveSlider = el('input'), A = PULL.answers, top = Math.log2(A.max);
  giveHead.append(el('span', 'control-name', word('lab.frame.atOnce')), giveN);
  Object.assign(giveSlider, { type: 'range', min: 0, max: 1, step: 0.01, value: 0 });
  giveSlider.setAttribute('aria-label', word('lab.frame.atOnce'));
  giveSlider.addEventListener('input', () => onAnswers(Math.round(2 ** (Number(giveSlider.value) * top))));
  give.append(giveHead, giveSlider);

  /* the machines: the name of each, how many words a second it writes and what each word takes, and under both a line as long
     as that is beside the most */
  const race = el('div', 'race'), runs = MACHINES.map((m, i) => {
    const b = el('button', 'run'), [n, e] = [el('output', 'volts'), el('output', 'volts')], line = el('i'), took = el('i', 'took');
    b.type = 'button';
    b.append(el('b', '', word(m.id === 'today' ? 'whole.machine' : `${m.id}.rail`)), n, e, line, took);
    b.addEventListener('click', () => onMachine(i));
    return { b, n, e, line, took };
  });
  race.setAttribute('aria-label', word('lab.frame.machines'));
  const heads = el('p', 'race-heads'); heads.append(el('span', '', word('lab.frame.race')), el('span', '', word('lab.frame.took')));
  race.append(heads, ...runs.map(r => r.b));

  give.append(race);

  const foot = el('footer', 'foot');
  const controls = el('div', 'controls');
  controls.append(control, give);
  foot.append(dial, controls);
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
  const measure = () => { taken = [levels, controls, big, ...lines].map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width).map(([e, r]) => ({ e, x0: r.left - 6, x1: r.right + 6, y0: r.top - 6, y1: r.bottom + 6 })); };
  const seen = new ResizeObserver(measure);
  [host, levels, controls, big].forEach(e => seen.observe(e));
  const boxOf = l => { const w = l.text.length * 7.1 + 14, x = l.left ? l.px[0] - 20 - w : l.px[0] - w / 2, y = l.px[1] + (l.left || l.on ? -10 : l.down ? 22 : -42); return { x0: x, x1: x + w, y0: y, y1: y + 20 }; };
  const meet = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  const onControls = l => { const b = boxOf(l); return taken.some(r => r.e.style.opacity !== '0' && meet(b, r)); };

  const labelEls = [], barEls = [];
  let lit = null;   // the name being pointed at, in the words or on the picture

  return {
    /* up: 1 on the stack, 0 inside a layer; level: which of the four, between two of them too; built: the ones that exist
       here, the stack among them. One that does not is left hollow and cannot be chosen. show: 0 at the whole stack */
    setLevel(up, level, built, show) {
      const at = (1 - up) * (1 + level), now = Math.round(at);
      stops.forEach((b, k) => { const has = built.includes(STOPS[k].id); if (b.disabled === has) { const name = word(`lab.levels.${STOPS[k].id}.name`); b.disabled = !has; b.textContent = has ? name : ''; b.title = has ? '' : word('lab.frame.notYet', { level: name }); b.setAttribute('aria-label', has ? name : b.title); } b.setAttribute('aria-current', k === now ? 'true' : 'false'); });
      knob.style.left = `${(at / (STOPS.length - 1)) * 100}%`;
      levels.style.opacity = show.toFixed(3);
      levels.style.visibility = show > 0.02 ? 'visible' : 'hidden';
      control.style.display = up > 0.5 ? 'none' : '';
      give.style.display = up > 0.5 ? '' : 'none';
    },
    /* answers: how many are asked for at once; all: words a second of each machine at that; took: J for each word; which: the one in view. left:
       where the control begins beside the whole pile, under the column, or null; gathered: 0 there, 1 at the foot's right */
    setGive(answers, all, took, which, left, gathered) {
      give.classList.toggle('used', answers > 1);
      giveN.textContent = answers.toLocaleString('en-US');
      const v = Math.log2(answers) / top;
      if (Math.abs(Number(giveSlider.value) - v) > 0.006) giveSlider.value = v;
      controls.style.translate = left === null || gathered === 1 ? '' : `${((left - (controls.offsetLeft + foot.offsetLeft)) * (1 - gathered)).toFixed(1)}px 0`;
      const most = Math.max(...all), dear = Math.max(...took);
      runs.forEach((r, i) => {
        const t = aSecond(all[i]);
        if (r.n.textContent !== t) r.n.textContent = t;
        const j = joules(took[i]);
        if (r.e.textContent !== j) r.e.textContent = j;
        r.took.style.scale = `${Math.max(0.03, took[i] / dear).toFixed(4)} 1`;
        r.line.style.scale = `${Math.max(0.03, all[i] / most).toFixed(4)} 1`;
        r.b.setAttribute('aria-pressed', i === which ? 'true' : 'false');
      });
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
      verdict.textContent = word(passes ? 'lab.frame.holds' : 'lab.frame.fails', { supply: `${v.toFixed(2)} V`, switches: count(GOAL.copies) });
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
    light(n) { lit = n; },
    /* names on the picture: list of { text, px: [x, y] or null, w, on, down, tiny }. `within`: the picture's plate while
       reading, [x0, y0, x1, y1], which no name may leave */
    setLabels(list, within = null) {
      const [x0, y0, x1, y1] = within ?? [0, 0, host.clientWidth, 1e4], one = lit && list.some(l => l.id === lit);   // the others are dim only while the lit one is in view
      const door = list.find(l => l.is === 'door' && l.px && l.w > 0.04), way = door && (b => ({ x0: b.x0 - 8, x1: b.x1 + 8, y0: b.y0 - 2, y1: b.y1 + 2 }))(boxOf(door));   // the way down is never covered: a name in its place is left out
      while (labelEls.length < list.length) { const e = el('span', 'label'); names.append(e); labelEls.push(e); }
      for (let i = list.length; i < labelEls.length; i++) { labelEls[i].style.opacity = '0'; labelEls[i].style.pointerEvents = 'none'; delete labelEls[i].dataset.lit; }
      list.forEach((l, i) => {
        const e = labelEls[i], edge = host.clientWidth <= 900 ? 46 : 70, room = l.left ? 190 : edge, show = l.px && l.w > 0.04 && l.px[0] > x0 + room && l.px[0] < x1 - edge && l.px[1] > y0 + 46 && l.px[1] < y1 - 14 && (within || (!onControls(l) && boxOf(l).x0 > 4 && boxOf(l).x1 < x1 - 4)) && !(way && l !== door && meet(boxOf(l), way));   // a name that would be cut by the page's edge is left out
        e.style.opacity = show ? String(Math.min(1, l.w * l.w * 1.2)) : '0';
        e.style.pointerEvents = show ? '' : 'none';   // a name that is gone is not in the way of the one that is there
        if (one && show) e.dataset.lit = l.id === lit ? 'on' : 'off'; else delete e.dataset.lit;
        if (!show) return;
        if (e.textContent !== l.text) e.textContent = l.text;
        e.dataset.id = l.id;
        e.className = 'label' + (l.left ? ' left' : l.on ? ' on' : l.down ? ' down' : ' up') + (l.tiny ? ' tiny' : '') + (l.is ? ` ${l.is}` : '');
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
        /* its size stands right beside the middle of the bar: under a level one, else on the side away from the picture's middle */
        let nx = -dy / (len || 1), ny = dx / (len || 1);
        if (Math.abs(dx) > 2 * Math.abs(dy) ? ny < 0 : nx * (b.a[0] + dx / 2 - innerWidth / 2) < 0) { nx = -nx; ny = -ny; }
        const room = 7.1 * b.text.length + 24, edge = b.a[0] + dx / 2 + nx * (10 + room);
        if (edge < 44 || edge > innerWidth) { nx = 0; ny = Math.max(dy, -dy) / 20 + 1; }   // no room at its side: under its end
        t.style.transform = `translate(${(dx / 2 + nx * 10).toFixed(1)}px, ${(dy / 2 + ny * 10).toFixed(1)}px) translate(${(50 * nx - 50).toFixed(1)}%, ${(50 * Math.min(1, ny) - 50).toFixed(1)}%)`;
      });
    },
    slider, giveSlider
  };
}
