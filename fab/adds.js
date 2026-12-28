/* A machine from the lab comes to be made: memory that adds. Its adders are drawn out of the memory and down onto a chip of their
   own, that chip is made by an old line or by the visitor's own, and the engine (engines/made.js) says at once what machine that
   is and how many of it come out of a wafer. The picture is places/fab/adds.js; the visitor's line is fab/line.js, as it stands. */

import { runEngine } from '../engines/contract.js';
import run, { madeAs, FEWEST, MOST, WHERE, START, PIECES } from '../engines/made.js';
import { FITS } from '../engines/today.js';
import { experiment, keepOwn, keepUse, needKept, visitorsOwn } from '../kit/visit.js';
import { createNeed } from '../kit/need.js';
import { needOf, serves } from '../lab/needs.js';
import { waitAt } from '../lab/numbers.js';
import { HIGHEST, LOWEST } from '../engines/warm.js';
import { lapOf, TODAY } from '../engines/lap.js';

const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
const put = (e, k, v) => { if (e[k] !== v) e[k] = v; }, whole = v => Math.round(v).toLocaleString('en-US');

export function createMaking({ scene, redo, frame, say }) {
  /* what was made on an earlier visit goes on from there; and what is made now is the lab's third machine (kit/visit.js) */
  const set = scene.set, was = visitorsOwn(); if (was.ways) set.ways = was.ways;
  set.answers = experiment().answers ?? set.answers; set.high = experiment().high ?? set.high;   // and as many answers as were asked for in the lab, and piled as high
  /* somebody it is built for (lab/needs.js) came along from the lab: how many ask is theirs then, and what can be set in its place is how high the memory is piled */
  const kept = needKept(), who = kept?.taken && needOf(kept.who) ? kept.who : null, needs = createNeed(() => {}); let foot = 0; if (who) set.answers = needOf(who).n; frame.append(needs.layer);
  /* whatever a hand changes here goes along to the lab: the machine, and for how many answers it was judged. Looking and reading change nothing */
  const by_ = change => { change(); if (set.where) keepOwn({ ways: set.ways, own: set.where === 2 ? 1 : 0 }); keepUse({ answers: set.answers, high: set.high }); };
  const panel = el('section', 'knobs making'), knobs = {}, won = new Set();
  const knob = (id, min, max, step) => {
    const row = el('label'), head = el('span', 'knob-head'), value = el('output'), input = el('input');
    Object.assign(input, { type: 'range', min, max, step, value: set[id] }); input.setAttribute('aria-label', say(`adds.${id}`));
    input.addEventListener('input', () => by_(() => { set[id] = Number(input.value); }));
    head.append(el('b', '', say(`adds.${id}`)), value); row.append(head, input); panel.append(row);
    knobs[id] = { row, input, value };
  };
  knob('answers', 1, FITS, 1); knob('high', LOWEST, HIGHEST, 1); knob('ways', FEWEST, MOST, 32);
  /* who makes that chip */
  const by = el('p', 'by'), makers = WHERE.map((w, i) => { const b = el('button', '', say(`adds.by.${w}`)); b.type = 'button'; b.addEventListener('click', () => by_(() => { set.where = i; })); by.append(b); return b; });
  panel.append(by);
  /* three machines, two ways to count, both all answers together, as the lab's race does */
  const table = el('table', 'counts'), head = el('tr'), rows = {};
  head.append(el('td'), ...['words', 'wafer'].map(k => el('th', '', say(`adds.count.${k}`)))); table.append(head);
  for (const k of ['today', 'memory', 'this']) { const r = el('tr', k), a = el('td'), c = el('td'); for (const x of [a, c]) x.append(el('b'), el('i')); r.append(el('th', '', say(`adds.race.${k}`)), a, c); table.append(r); rows[k] = { r, a, c }; }
  const told = el('p'); panel.append(table, told); frame.append(panel);
  const show = (cell, v, most, less) => { put(cell.firstChild, 'textContent', whole(v)); cell.lastChild.style.width = `${Math.max(2, Math.min(1, v / most) * 100).toFixed(1)}%`; cell.classList.toggle('less', less); };

  const line = () => { const l = lapOf({ ...redo.state, films: 0 }); return { line: Math.min(9e4, l.parts.line.days), houses: Math.max(1, l.parts.masks.days + l.parts.pack.days) }; };
  const now = () => ({ ...set, ...line() });
  return {
    panel, set,
    /* how it serves them, over the picture, where else the question stands; none while it is being made */
    tell(on) { needs.tell(null, who && on ? { who, ...serves(who, set.where ? waitAt(set.answers, 2, { ways: set.ways, own: set.where === 2 ? 1 : 0, high: set.high }) : waitAt(set.answers, 1)) } : null); if (who && on) foot = needs.layer.offsetTop + needs.layer.offsetHeight + 8; return !!who; }, foot: () => foot,
    /* where the adders are let go */
    drop(v) { scene.hold(null); by_(() => { set.where = v > 0.5 ? (set.where || 2) : 0; }); },
    /* while it is read of: first how the two are joined, then both ways of making it, the one after the other */
    read(part, far) { const to = part === 'count' && far < 0.3 ? 0 : 2; if (set.where !== to) set.where = to; },
    /* which machine of the lab this is, and the other way round */
    machine: () => (set.where ? 'beneath' : 'adds'), as(m) { if (m === 'adds') set.where = 0; else set.where ||= visitorsOwn().own === 0 ? 1 : 2; },
    /* a part that is there only beneath the memory brings that way of making it along */
    need(id) { if (!set.where && ['doors', 'ways', 'silicon'].includes(id)) set.where = 2; },
    move() { by_(() => { set.where = set.where ? 0 : 2; }); },
    flow: () => { const m = madeAs(now()); return Math.min(1, m.words / 200); },
    acts: id => (id === 'adders' ? [{ says: () => say(set.where ? 'adds.up' : 'adds.down'), on: () => by_(() => { set.where = set.where ? 0 : 2; }) }] : id === 'ways' || id === 'silicon' ? [{ says: () => say(set.tried ? 'adds.blind' : 'adds.try'), on: () => { set.tried = set.tried ? 0 : 1; } }] : id === 'doors' ? [{ says: () => say('adds.fewer'), on: () => by_(() => { set.ways = Math.max(FEWEST, set.ways / 2); knobs.ways.input.value = set.ways; }) }, { says: () => say('adds.more'), on: () => by_(() => { set.ways = Math.min(MOST, set.ways * 2); knobs.ways.input.value = set.ways; }) }] : []),
    fill() { const m = madeAs(now()); return { good: whole(m.good), pieces: PIECES, waysNow: whole(set.ways), days: whole(m.days) }; },
    /* what the engine says of it, in words, and the two counts */
    judge(small) {
      const input = now(), r = runEngine(run, input), m = madeAs(input), where = WHERE[set.where], same = JSON.stringify(redo.state) === JSON.stringify(TODAY);
      if (r.passes) won.add(`${where}${set.answers > 16 ? '+' : ''}`);
      for (const [k, v] of Object.entries({ answers: whole(set.answers), high: say('adds.piled', { n: set.high }), ways: say('adds.each', { ways: whole(set.ways) }) })) put(knobs[k].value, 'textContent', v);
      for (const k of ['ways', 'high']) knobs[k].row.classList.toggle('idle', !set.where);
      knobs.answers.row.hidden = !!who; knobs.high.row.hidden = !who && set.high === LOWEST;
      makers.forEach((b, i) => b.setAttribute('aria-pressed', String(i === set.where)));
      const all = v => v * set.answers, most = Math.max(m.words, m.inMemory, m.today.words), mem = m.inMemory * set.answers * m.today.machines, many = Math.max(m.perWafer, mem, m.today.perWafer);
      show(rows.today.a, all(m.today.words), all(most), false); show(rows.today.c, m.today.perWafer, many, false);
      show(rows.memory.a, all(m.inMemory), all(most), m.inMemory < m.today.words); show(rows.memory.c, mem, many, mem < m.today.perWafer);
      show(rows.this.a, all(m.words), all(most), m.words < m.today.words); show(rows.this.c, m.perWafer, many, m.perWafer < m.today.perWafer);
      rows.this.r.hidden = !set.where; rows.memory.r.classList.toggle('now', !set.where);
      const f = { answers: whole(set.answers), words: whole(all(m.words)), today: whole(all(m.today.words)), machines: whole(m.machines), before: whole(m.today.machines), days: whole(m.days), good: whole(m.good), pieces: PIECES };
      put(told, 'textContent', say(small ? 'adds.backShort' : where === 'own' && !same ? 'adds.backYours' : 'adds.back', f));
      return { why: r.why, name: say(`adds.${where}.name`), lead: say(`adds.${where}.lead`), note: say(`adds.${r.why}`, f), dare: say(!won.size ? (m.inMemory > m.today.words ? 'adds.few' : 'adds.dare') : r.why === 'dear' ? 'adds.cheaper' : won.has('own+') || won.has('own') ? (won.has('old') || won.has('old+') ? 'adds.learning' : 'adds.older') : 'adds.farther', f) };
    }
  };
}
