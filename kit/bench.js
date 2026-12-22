/* The bench: what a visitor does to a machine of their own, under the picture of it. Three jobs, each with what it
   costs on this machine and whether it runs at all; the moves; who has tried the last one; and the machines they have
   kept. The same moves can be made by hand in the picture (places/invent). Everything it says comes from lab/machine.js. */

import { JOB_IDS, MEMORIES, START, codeOf, readCode, countOf, isToday, adding, nameOf, percent, kinOf, worst } from '../lab/machine.js';
import { DOES } from './styles.js';
import { word } from '../words/index.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const say = (k, fill) => word(`blocks.machine.${k}`, fill);

/* a kept machine, small: its memories, blue where they add, and where the memory outside stands */
export function glyph(m) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), k = 2, r = (x, y, w, h, fill, line = 'none') => { const b = document.createElementNS(NS, 'rect'); for (const [a, v] of Object.entries({ x, y, width: w, height: h, rx: 1, style: `fill:${fill};stroke:${line};stroke-width:1` })) b.setAttribute(a, v); s.append(b); };
  s.setAttribute('viewBox', '0 0 50 28'); s.setAttribute('aria-hidden', 'true');
  r(1, 1, 26, 26, 'none', 'currentColor');
  MEMORIES.forEach((b, i) => r(14 + (b[0] / 1e6) * k, 14 + (b[2] / 1e6) * k, ((b[1] - b[0]) / 1e6) * k, ((b[3] - b[2]) / 1e6) * k, adding(m, i) ? DOES.adds : DOES.remembers));
  if (m.nearer === 2) r(4, 4, 20, 20, 'none', m.outAdds ? DOES.adds : '#b98f2e'); else r(m.nearer ? 30 : 39, 5, 10, 18, m.outAdds ? DOES.adds : DOES.remembers);
  return s;
}

/* onMove(change, move): one move, by its name. onJob(id). onLoad(machine). visit, onKeep: as in kit/words.js */
export function createBench({ onMove, onJob, onLoad, visit, onKeep }) {
  const root = el('section', 'bench'), button = (cls, f) => { const b = el('button', cls); b.type = 'button'; b.addEventListener('click', f); return b; };
  root.setAttribute('aria-label', say('bench'));
  visit.machines = (visit.machines ?? []).filter(readCode);
  visit.jobs ??= {};
  let now = null;
  const jobs = el('div', 'bench-jobs'), jobEls = Object.fromEntries(JOB_IDS.map(id => { const b = button('bench-job', () => onJob(id)), n = el('b'), s = el('span', '', say(`jobs.${id}`)), t = el('small'); b.append(n, s, t); jobs.append(b); return [id, { b, n, t }]; }));
  const next = { cells: m => { const n = MEMORIES.findIndex((_, i) => !adding(m, i)); return n < 0 ? { cells: 0, currents: 0 } : { cells: m.cells | (1 << n) }; }, currents: m => ({ currents: 1 - m.currents, ...(!m.currents && !m.cells ? { cells: 2 ** MEMORIES.length - 1 } : {}) }), nearer: m => ({ nearer: (m.nearer + 1) % 3 }), outAdds: m => ({ outAdds: 1 - m.outAdds }), skip: m => ({ skip: 1 - m.skip }) };
  const moves = el('div', 'bench-moves'), moveEls = Object.fromEntries(Object.keys(next).map(k => { const b = button('bench-move', () => onMove(next[k](now.machine), k)); moves.append(b); return [k, b]; }));
  const kin = el('p', 'bench-kin'), shelf = el('div', 'bench-shelf');
  kin.setAttribute('aria-live', 'polite');
  root.append(jobs, moves, kin);

  const keep = () => { const c = codeOf(now.machine); visit.machines = [...visit.machines.filter(x => x !== c), c].slice(-6); onKeep(); drawShelf(); };
  function drawShelf() {
    const c = codeOf(now.machine), kept = button('', keep), again = button('', () => onLoad({ ...START }));
    kept.textContent = say('keep'); again.textContent = say('again');
    shelf.replaceChildren(...visit.machines.map(x => { const m = readCode(x), b = button('kept', () => onLoad(m)); b.append(glyph(m)); b.title = nameOf(m); b.setAttribute('aria-label', nameOf(m)); b.setAttribute('aria-pressed', x === c); return b; }), ...(isToday(now.machine) ? [] : [...(visit.machines.includes(c) ? [] : [kept]), again]));
  }
  return {
    root, shelf,   // the shelf stands with the other things to do from here
    /* machine; job: the one running; results: every job's answer; last: the move made last */
    update({ machine, job, results, last }) {
      now = { machine };
      for (const id of JOB_IDS) {
        const o = results[id], { b, n, t } = jobEls[id], best = visit.jobs[id];
        n.textContent = percent(o.values.energy);
        b.classList.toggle('bad', !o.passes);
        b.setAttribute('aria-pressed', id === job);
        /* the least a job has cost here, on a machine that runs it */
        if (o.passes && !isToday(machine) && (!best || o.values.energy < best.energy - 0.05)) { visit.jobs[id] = { energy: o.values.energy, code: codeOf(machine) }; onKeep(); }
        const least = visit.jobs[id];
        t.textContent = o.why === 'hot' ? say('hot', { degrees: `${Math.round(o.values.degrees)} °C` }) : o.why === 'wrong' ? say('wrong', { n: Math.max(1, Math.round(o.values.wrong * 10)) }) : least && !isToday(machine) && least.code !== codeOf(machine) && least.energy < o.values.energy - 0.05 ? say('least', { least: percent(least.energy) }) : say('runs');
      }
      const n = countOf(machine);
      moveEls.cells.textContent = say(n ? 'moves.cellsOn' : 'moves.cells', { n, of: MEMORIES.length });
      moveEls.nearer.textContent = say(`moves.nearer${machine.nearer}`);
      for (const k of ['currents', 'outAdds', 'skip']) moveEls[k].textContent = say(`moves.${k}`);
      for (const [k, on] of Object.entries({ cells: n, currents: machine.currents, nearer: machine.nearer, outAdds: machine.outAdds, skip: machine.skip })) moveEls[k].setAttribute('aria-pressed', !!on);
      const w = worst(results), key = last === 'nearer' ? `nearer${machine.nearer}` : last;
      kin.textContent = (machine[last] && kinOf(key)) || (w !== null && !isToday(machine) ? say('runsAll', { worst: percent(w) }) : isToday(machine) ? say('begin') : say('notAll'));
      drawShelf();
    }
  };
}
