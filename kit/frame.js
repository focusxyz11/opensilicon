/* The frame round the picture: how it is drawn, at the foot, from the stack to the idea; and the one control,
   with how the machines do right under it. Names on the picture, what is pointed at, and scale bars are placed here too,
   as HTML over the world, so words are never drawn into the scene. The question and the claims are in kit/words.js. */

import { LEVELS } from './levels.js';
import { HEATS } from './styles.js';
import { word } from '../words/index.js';
import { MACHINES } from '../lab/atlas.js';
import { PULL, changes, placeOf, pulled, steps, valueAt } from '../lab/sliders.js';
import { MEASURES, judged, judgedBeside } from '../lab/measures.js';
import { spanOf } from '../lab/dare.js';

const LEAST = 0.006, FAR = 4, LONG = 1.3, TODAYS = changes('today');   // the shortest line there is: a dot, so that one of six times as much is longer
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function createFrame(host, { onLevel, onMachine, onEye, onPull, onAsk }) {
  host.innerHTML = '';
  /* the dial: how a layer looks on the stack, then the four levels, and a knob that sits wherever it is, between stops too */
  const dial = el('nav', 'dial');
  dial.setAttribute('aria-label', word('lab.frame.levelDial'));
  const track = el('div', 'track'), knob = el('div', 'knob');
  track.append(knob);
  const STOPS = [{ id: 'stack' }, ...LEVELS], stops = STOPS.map((l, i) => {
    const b = el('button', 'stop', word(`lab.levels.${l.id}.name`));
    b.type = 'button';
    b.dataset.asks = word(`lab.levels.${l.id}.question`);   // what this way of looking answers, said while it is pointed at (kit/style.css)
    b.addEventListener('click', () => onLevel(l.id));
    return b;
  });
  const row = el('div', 'stops');
  row.append(...stops);
  const levels = el('div', 'levels');
  levels.append(track, row);
  /* its knob goes with the hand along the line, and once that lets go, to the nearest way of drawing: there it waits for the picture */
  let slid = null;   // { from, at: where the hand has it, in stops, to: the stop it was let go at, on: since when }
  const stopAt = v => STOPS.map((_, k) => k).filter(k => !stops[k].disabled).reduce((a, k) => (Math.abs(k - v) < Math.abs(a - v) ? k : a), 0);
  track.addEventListener('pointerdown', e => { if (e.button) return; slid = { from: e.clientX, at: null, to: null }; track.setPointerCapture(e.pointerId); });
  track.addEventListener('pointermove', e => { if (!slid || slid.to !== null || (slid.at === null && Math.abs(e.clientX - slid.from) < 4)) return; const r = track.getBoundingClientRect(), last = stops.findLastIndex(b => !b.disabled); slid.at = Math.max(0, Math.min(last, (e.clientX - r.left) / r.width * (STOPS.length - 1))); });
  track.addEventListener('pointerup', () => { if (!slid || slid.at === null) { slid = null; return; } slid.to = stopAt(slid.at); slid.on = performance.now(); onLevel(STOPS[slid.to].id); });
  track.addEventListener('pointercancel', () => { slid = null; });
  /* a click on the line, or beside a name, is meant for the stop that is nearest */
  levels.addEventListener('click', e => { if (e.target.closest('.stop') || slid) return; const off = s => { const r = s.getBoundingClientRect(); return Math.abs((r.left + r.right) / 2 - e.clientX); }, there = stops.filter(s => !s.disabled && s.getClientRects().length); if (there.length) there.reduce((a, s) => (off(s) < off(a) ? s : a)).click(); });
  dial.append(levels);

  /* followed: what its colours mean, from a little to the most */
  const scale = el('p', 'scale'), bar = el('i');
  bar.style.background = `linear-gradient(to right, #cbc6bb, ${HEATS.join(', ')})`;
  scale.append(el('span', '', word('lab.follow.heat.least')), bar, el('span', '', word('lab.follow.heat.most')));

  /* the one control. On the whole stack it is how much the machine is asked for; at a layer that can be changed by hand it
     is that change, on its plate and wherever inside the picture answers to it (lab/sliders.js). Under it the machines race */
  const control = el('section', 'control');
  let kind = 'answers';
  const head = el('label', 'control-head'), headName = el('span', 'control-name'), value = el('output', 'volts'), slider = el('input');
  head.append(headName, value);
  Object.assign(slider, { type: 'range', min: 0, max: 1, step: 0.005, value: 0 });
  let held = false, paired = null, set = null;   // set: what it stands at; paired: for which slider, and when last, today's machine stood beside itself changed
  slider.addEventListener('pointerdown', () => { held = true; });
  for (const up of ['pointerup', 'pointercancel']) addEventListener(up, () => { held = false; });
  slider.addEventListener('input', () => { set = valueAt(kind, Number(slider.value)); onPull(kind, set); });
  slider.addEventListener('keydown', e => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { e.preventDefault(); set = pulled(kind, set, by * (e.shiftKey ? 5 : 1)); onPull(kind, set); } });   // by keyboard every press is one step that changes something

  /* the race: today's machine, the same with what was changed in it, and every other, by one measure at a time (lab/measures.js),
     with a line as long as that is beside the most. The measure's name stands over the numbers; click it, and they are judged
     by the next. What it means is said beside it while it is pointed at. Beside it stands the dare, and in the lane of the machine
     that is changed a mark: where the line has to get to (lab/dare.js) */
  const race = el('div', 'race'), RUNS = [{ id: 'today', name: word('whole.machine') }, { id: 'changed', name: '' }, ...MACHINES.slice(1).map(m => ({ id: m.id, name: word(`${m.id}.rail`) }))], runs = RUNS.map(m => {
    const b = el('button', `run ${m.id}`), name = el('b', '', m.name), n = el('output', 'volts'), line = el('i'), goal = el('s');
    b.type = 'button';
    b.append(name, n, line, goal);
    b.addEventListener('click', () => { onMachine(m.id === 'changed' ? 0 : MACHINES.findIndex(k => k.id === m.id)); });
    for (const [ev, on] of [['pointerenter', true], ['focus', true], ['pointerleave', false], ['blur', false]]) b.addEventListener(ev, () => onEye(on && m.id !== 'changed' ? MACHINES.findIndex(k => k.id === m.id) : null));
    return { id: m.id, is: m.name, b, name, n, line, goal };
  });
  race.setAttribute('aria-label', word('lab.frame.machines'));
  const RACE = MACHINES.filter(m => !m.job).length; document.body.style.setProperty('--machines', RACE);   // as many lines have room (kit/style.css). One that writes no words is in no race, and has its line only while it is looked at
  const IDLE = new Set(MACHINES.filter(m => m.job).map(m => m.id));
  const heads = el('p', 'race-heads'), by = el('button', 'judge'); let chose = MEASURES[0], asks = false, alone = false;   // the measure the visitor turned to, which stays through all layers until they turn it again; and whether its name is pointed at
  by.type = 'button';
  by.addEventListener('click', () => { chose = MEASURES[(MEASURES.indexOf(chose) + 1) % MEASURES.length]; });
  for (const [on, v] of [['pointerenter', true], ['focus', true], ['pointerleave', false], ['blur', false]]) by.addEventListener(on, e => { if (!alone && (on === 'focus' ? by.matches(':focus-visible') : v || e.pointerType !== 'touch')) asks = v; });   // a press brings the focus too, and it comes back with a page: that is nobody asking
  addEventListener('pointerdown', e => { if (e.target !== by && e.target !== over) asks = false; });   // a finger does not leave: what it asked for stands until the next touch
  const over = el('span', 'dare', word('lab.frame.judged'));
  for (const [on, v] of [['pointerenter', true], ['pointerdown', true], ['pointerleave', false]]) over.addEventListener(on, e => { if (v || e.pointerType !== 'touch') asks = v && runs.some(r => !r.b.hidden && !r.goal.hidden) && 'mark'; });   // the dare says what its mark is
  /* how many answers it is asked for goes along from place to place. Where no slider says so, it stands over the number, and there is a way back (one) */
  const one = el('button', 'judge one', word('lab.frame.oneAgain')); one.type = 'button'; one.hidden = true; one.addEventListener('click', () => onPull('answers', PULL.answers.start));
  heads.append(over, by, one);
  race.append(heads, ...runs.map(r => r.b));
  /* and what the slider has to say itself: at a lower voltage, how many chips still work */
  const note = el('p', 'note');
  control.append(head, slider, race, note);

  const foot = el('footer', 'foot');
  const controls = el('div', 'controls');
  controls.append(control);
  foot.append(dial, controls);
  const names = el('div', 'names');
  /* what the pointer is on: its name and one line, beside it */
  const tip = el('div', 'tip'), tipName = el('b'), tipLine = el('span'), tipHint = el('small');
  tip.append(tipName, tipLine, tipHint);
  tip.setAttribute('role', 'status');
  /* the big question that stands over the picture, as itself: it can be read without touching anything, and gone into */
  const big = el('button', 'big-ask'), bigBet = el('em'), bigText = el('span'), bigIn = el('small', '', word('lab.question.into'));
  big.type = 'button';
  big.append(bigBet, bigText, bigIn);
  big.addEventListener('click', () => onAsk(big.dataset.id, bigText));
  host.append(names, big, tip, scale, foot);
  /* where the controls and the status line stand: no name may lie on them. Measured again only when one changes size. */
  let taken = [], lines = [], high_ = 0;
  const measure = () => { crowded.rests = 0; high_ = Math.round(host.clientHeight - control.getBoundingClientRect().top); document.body.style.setProperty('--controls', `${high_}px`); taken = [levels, controls, big, ...lines].map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width).map(([e, r]) => ({ e, x0: r.left - 6, x1: r.right + 6, y0: r.top - 6, y1: r.bottom + 6 })); };
  const seen = new ResizeObserver(measure);
  [host, levels, controls, big].forEach(e => seen.observe(e));
  let tall = 20;   // how high a name is taken to be: in a low window as it is, for there they stand close
  const boxOf = l => { if (l.is?.includes('stuck')) { const w = Math.min(l.text.length * 8, 230), high = Math.ceil(l.text.length * 8 / 230) * 21 + 24; const x = l.px[0] + (l.dx ?? 0), off = (l.far ?? 22) - 22; return l.down ? { x0: x - w / 2, x1: x + w / 2, y0: l.px[1] + 22 + off, y1: l.px[1] + high + off } : { x0: x - w / 2, x1: x + w / 2, y0: l.px[1] - high - off, y1: l.px[1] - 22 - off }; } const own = l.is === 'door' && l.far ? 6 : 0, high = tall + own, w = l.text.length * 7.1 + 14 + own * 4, x = l.left ? l.px[0] - 20 - w : l.px[0] - w / 2 + (l.dx ?? 0), y = l.px[1] + (l.left || l.on ? -10 : l.down ? l.far ?? 22 : -(l.far ?? 22) - high); return { x0: x, x1: x + w, y0: y, y1: y + high }; };   // a door is a little larger than a name
  const meet = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  const onControls = l => { const b = boxOf(l); return taken.some(r => r.e.style.opacity !== '0' && meet(b, r)); };

  /* on a narrow page the plate is small, and a name would lie on the very thing it names: there it stands beside the plate, over it or under it, on a longer line.
     How far from its thing that is, so that it clears the plate, in one of three rows; and what each way costs: its line is short, goes past no other name, and not over what a hand takes hold of */
  const FOUR = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  function edgeOf(plate, over, x0, x1) {
    const far = over ? Math.min : Math.max; let most = null;
    for (let i = 0; i + 3 < plate.corners.length; i += 4) for (const [m, n] of FOUR) {   // what stands there, four corners each
      const a = plate.corners[i + m], b = plate.corners[i + n], lo = Math.max(x0, Math.min(a[0], b[0])), hi = Math.min(x1, Math.max(a[0], b[0]));
      if (lo > hi) continue;
      const at = x => (a[0] === b[0] ? far(a[1], b[1]) : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])), y = far(at(lo), at(hi));
      most = most === null ? y : far(most, y);
    }
    return most;
  }
  function clearOf(plate, { over, row }, l) {
    l.down = !over; l.far = 22; if (row === null) return;
    const b = boxOf(l), y = edgeOf(plate, over, b.x0, b.x1) ?? l.px[1];
    l.far = Math.max(22, (over ? l.px[1] - y : y - l.px[1]) + (over ? 12 : 9) + row * (tall + 5));
  }
  const lineOf = l => ({ x0: l.px[0] - 3, x1: l.px[0] + 3, y0: l.down ? l.px[1] : l.px[1] - l.far, y1: l.down ? l.px[1] + l.far : l.px[1] });
  const ways_ = rows => [true, false].flatMap(over => rows.flatMap(row => [0, 0.25, -0.25, 0.5, -0.5, 0.75, -0.75, 1, -1].map(by => ({ over, row, by })))), ROWS = ways_([0, 1, 2]), NEAR = ways_([null]);   // in a page too low for all of them one stands at its thing, as anywhere else, and is not left out

  const labelEls = [], barEls = [];
  let lit = null;   // the name being pointed at, in the words or on the picture
  /* on a small page, and in a low window, two names may come to lie on each other: the later one is left out, and stays out while the picture has these names, so that none of them comes and goes */
  const crowded = { of: '', at: '', rests: 0, out: new Set(), put: new Map() };

  return {
    /* up: 1 on the stack, 0 inside a layer; level: which of the four, between two of them too; built: the ones that exist
       here, the stack among them. Each keeps its own place on the dial; one that is not built is not there. show: 0 at the whole stack */
    /* the level a hand has its knob at, for the picture to go along; or null */
    dialled: () => (slid?.at != null && slid.to === null ? Math.max(stops.findIndex((b, k) => k && !b.disabled) - 0.995, slid.at - 1) : null),
    /* and between the stack and the first way of drawing beside it: 0.97 nearer to the stack, 0 beyond, or null where no hand has it. Half way there would be two pictures over each other, or none */
    raised: () => (slid?.at != null && slid.to === null ? (stopAt(slid.at) ? 0 : 0.97) : null),
    setLevel(up, level, built, show) {
      const is = (1 - up) * (1 + level);
      if (slid && slid.to !== null && (Math.abs(is - slid.to) < 0.02 || performance.now() - slid.on > 6000)) slid = null;
      const at = slid?.to ?? slid?.at ?? is, now = slid?.at != null ? stopAt(at) : Math.round(at);
      stops.forEach((b, k) => { const has = built.includes(STOPS[k].id); if (b.disabled === has) b.disabled = !has; b.setAttribute('aria-current', k === now ? 'true' : 'false'); });
      track.style.setProperty('--built', `${STOPS.findLastIndex(s => built.includes(s.id)) / (STOPS.length - 1) * 100}%`);
      knob.style.left = `${(at / (STOPS.length - 1)) * 100}%`;
      if (built.length < 2) show = 0;   // one way of looking is nothing to choose
      levels.style.opacity = show.toFixed(3);
      levels.style.visibility = show > 0.02 ? 'visible' : 'hidden';
    },
    /* rests: at the whole stack, and no hand has pulled anything yet: then of the other machines only the lines are seen, until one is pointed at; none: nothing here answers to a slider, so there is none; stopped: what is in view does not work just now, so it is in no race; races: whether it changes how the machines do; moved: whether a hand has changed the machine in view; several: more than one package writes a word together; work: how many answers are asked for, where that is not one and no slider here says it, or 0; what: which it is here, v, what that is set to, and all that is set; changed: what the visitor changed in today's machine, by
       its name in the race, or null; note: the slider's own line, { text, bad }, or null; runs: { today, changed, … }, each { all, energy, altered: what a hand has made of that machine, `altered` or `older`, or nothing } or null; which: the one in view; unreal: a rule of the world is thought away; dare(measure): what is dared by it (lab/dare.js), or null;
       job: for a machine that writes no words, at its own layers: how its own job goes, { said, of, part: 0 to 1 }, in place of the race, or null; left: where the control begins beside the whole pile, under the column, or null; gathered: 0 there, 1 at the foot's right */
    setControl({ rests, none, stopped, races, moved, several, what, v, all, own, beside, changed, note: says, runs: does, which, unreal, dare: daring, work, bound = false, left, gathered, job = null }) {
      set = v;
      /* a hand that passes the place where the slider began still has its machine beside today's, and lets it go a moment after it has let go itself: no other comes in under it */
      const now = performance.now(), own_ = what in TODAYS && !unreal;
      if (does.today && does.changed && own_) paired = { what, at: now };
      else if (own_ && which === 'today' && does.today && paired?.what === what && (held || now - paired.at < 1200)) { if (held) paired.at = now; does = { today: does.today, changed: does.today }; which = 'changed'; changed = runs[1].name.textContent; }
      if (what !== kind || !headName.textContent) { kind = what; slider.step = steps(what) < 20 ? 1 / steps(what) : 0.005; slider.value = placeOf(what, v); headName.textContent = word(`lab.sliders.${what}.do`); slider.setAttribute('aria-label', headName.textContent); control.dataset.what = what; }
      const to = placeOf(what, v), said = own ?? (PULL[what].short ?? PULL[what].show)(v, all);   // own: a place may know better what its slider stands at
      if (value.textContent !== said) { value.textContent = said; slider.setAttribute('aria-valuetext', said); }
      if (valueAt(what, Number(slider.value)) !== v || (!held && document.activeElement !== slider && Math.abs(Number(slider.value) - to) > 0.002)) slider.value = to;   // where the hand has put it, it stays, for as long as that says the same
      control.classList.toggle('used', moved || unreal || (what === 'answers' && v > 1) || !races);
      const many = work > 0 && races && !control.classList.contains('used') && host.clientWidth > 900; control.classList.toggle('many', many); one.hidden = !many || bound;
      control.classList.toggle('alone', !races);
      control.classList.toggle('moved', moved);
      control.classList.toggle('has-change', !!changed);
      control.classList.toggle('none', none);
      control.classList.toggle('rests', rests);
      control.classList.toggle('stopped', stopped);
      const W = host.clientWidth, room = left === null || gathered >= 0.5 || W <= 900 ? null : Math.min(344, W - left - 28);   // beside the pile there is as much as the column leaves
      controls.style.width = room === null ? '' : `${room}px`;
      control.classList.toggle('two', W > 900 && (room ?? control.clientWidth) < 330);
      controls.style.translate = left === null || gathered === 1 ? '' : `${((left - (controls.offsetLeft + foot.offsetLeft)) * (1 - gathered)).toFixed(1)}px 0`;
      if (IDLE.has(which) !== control.classList.contains('with-own')) document.body.style.setProperty('--machines', RACE + (control.classList.toggle('with-own') && host.clientWidth <= 900 ? 1 : 0)); for (const id of IDLE) if (id !== which) does[id] = null;
      if (alone !== !!job) { alone = by.disabled = !!job; asks = false; }   // one that writes no words is judged by its own job, and by nothing else
      const m = chose, named = job?.of ?? word(`lab.measures.${m.id}.name`), ours = id => id === 'today' || id === 'changed', two = ours(which) && does.today && what in TODAYS && (W <= 900 || runs.every(r => !does[r.id] || ours(r.id))), mine = does.today && does.changed && runs.every(r => !does[r.id] || ours(r.id)), field = (mine ? [does.today, does.changed] : beside).map(d => judged(m, d).v).sort((a, b) => b - a), widest = two ? spanOf(m.id, does.today.answers, all, what) : (m.less ? 1.5 : 1) * (!mine && field[0] > FAR * field[1] ? LONG * field[1] : field[0]), dares = daring(m.id), dare = W <= 900 && !moved ? null : dares, most = Math.max(widest, dares && !m.less ? dares.goal * 1.02 : 0, ...(unreal ? Object.entries(does).filter(([id, d]) => d && (!two || ours(id))).map(([, d]) => judged(m, d).v) : [])), said_ = rests || job ? '' : unreal ? word('lab.without.not') : many ? word('lab.frame.atOnce', { n: work }) : dare?.text ?? word(`lab.frame.${several ? 'judgedAll' : work ? 'judgedAt' : 'judged'}`, { n: work });   // beside every machine as it is by itself, so that one alone is not always the longest, and a line keeps its length while its number does; what a hand does to what a word takes has room over that. Where only today's is seen, and what a hand made of it (on a narrow page at every layer), they are measured by each other (lab/dare.js), or both would be a dot. On a narrow page nobody is dared before a hand has changed something: there it was one more line that nobody understood. A world that is not real is drawn at the scale of the real one, or its longest line would be shorter than a real one of less
      if (by.textContent !== named) by.textContent = named;
      if (over.textContent !== said_) over.textContent = said_;
      race.classList.toggle('less', !!m.less);
      race.classList.toggle('met', !!dare?.met);
      race.classList.toggle('unreal', unreal);
      const gives = says ?? (dare?.price ? { text: dare.price } : null);   // it stands where the third machine did, so nothing moves for it
      if (note.textContent !== (gives?.text ?? '')) note.textContent = gives?.text ?? '';
      note.classList.toggle('bad', !!gives?.bad);
      const stand = runs.filter(r => does[r.id]), said_of = judgedBeside(m, stand.map(r => does[r.id]));   // two that read the same and are not have one digit more
      for (const r of runs) {
        const d = does[r.id], own = job && r.id === which;
        r.b.hidden = !d || (job && !own);
        if (!d) continue;
        { const is = r.id === 'changed' ? changed : d.altered && !job ? word(`lab.frame.${d.altered}`, { name: r.is }) : r.is; if (r.name.textContent !== is) r.name.textContent = is; }
        const { v, said } = said_of[stand.indexOf(r)], t = own ? job.said : said ?? word('lab.frame.none');
        if (r.n.textContent !== t) { r.n.textContent = t; r.b.classList.toggle('guessed', t.startsWith('≈')); }
        { const long = own ? Math.max(LEAST, job.part).toFixed(4) : said ? Math.min(1, Math.max(LEAST, v / most)).toFixed(4) : 0; r.line.style.scale = `${long} 1`; r.line.style.setProperty('--long', long || 1); r.line.classList.toggle('beyond', !!said && v > most * 1.001); }   // one that leaves all others far behind runs off, and is drawn broken: or the others would be dots
        r.goal.hidden = !dare || r.id !== which;
        if (!r.goal.hidden) r.goal.style.right = `${(dare.goal / most * 100).toFixed(2)}%`;
        r.b.setAttribute('aria-pressed', r.id === which ? 'true' : 'false'); r.b.setAttribute('aria-disabled', r.id === which || (which === 'changed' && r.id === 'today') ? 'true' : 'false');   // the one that is in view leads nowhere
      }
    },
    /* id: the question that stands here now, or null; w: how much it is there. Another one comes in once the last has gone */
    /* bet: what the machine in view has to do with it (lab/bets.js), or null: a line over it, in the color of the problem; holds: whether that is still what holds the machine up */
    setQuestion(id, bet, holds, w) {
      bigBet.classList.toggle('past', !holds);
      const as = `${id ?? ''} ${bet?.key ?? ''}`, same = big.dataset.as === as, show = same && id ? w : 0, was = Number(big.style.opacity || 0);
      if (!same && was < 0.02) { big.dataset.as = as; big.dataset.id = id ?? ''; bigBet.textContent = bet ? `${bet.again ? `${word('lab.question.again')} ` : ''}${word(`questions.${id}.bets.${bet.machine}`)}` : ''; bigText.textContent = !id ? '' : id.startsWith('stuck:') ? word(`stuck.${id.slice(6)}.ask`) : word(`questions.${id}.ask`); bigIn.textContent = word(id?.startsWith('stuck:') ? 'stuck.look' : 'lab.question.into'); big.classList.toggle('long', bigText.textContent.length > 90); }
      const v = was + (show - was) * (show < was ? 0.4 : 0.16);
      big.style.opacity = (Math.abs(v - show) < 0.01 ? show : v).toFixed(3);
      big.inert = !(v > 0.4 && id);
      big.style.visibility = v > 0.01 ? 'visible' : 'hidden';
    },
    /* on a narrow page there is no room at its foot: there it stands over the title, in the place of the words that say what is followed (kit/style.css) */
    setFollow(f) {
      const at = f > 0.01 && host.clientWidth <= 900 ? document.querySelector('.level-line.followed > span:last-of-type')?.getBoundingClientRect() : null;
      scale.style.transform = at?.width ? `translate(${(at.left + at.width / 2).toFixed(1)}px, ${(at.top + at.height / 2).toFixed(1)}px) translate(-50%, -50%)` : '';
      scale.style.opacity = f.toFixed(2);
    },
    /* whatever was said of what is pointed at is over: a question is open */
    hush() { asks = false; document.body.classList.remove('judges'); tip.classList.remove('on'); },
    /* t: { name, line, px, lift: how much higher it stands, so it covers nothing a hand is working on }, or null */
    setTip(t) {
      document.body.classList.toggle('judges', !!asks && host.clientWidth <= 900);   // on a narrow page it stands in the place of the words, which come back after it (kit/style.css): never on the picture
      if (asks) { const r = control.getBoundingClientRect(), w = `lab.measures.${chose.id}`, small = host.clientWidth <= 900; t = { line: word(asks === 'mark' ? 'lab.frame.mark' : `${w}.line`), hint: small || asks === 'mark' ? '' : word('lab.frame.another'), px: [r.left - 28, r.top], small }; }   // over the control, for the slider and its number stay in sight
      tip.classList.toggle('on', !!(t?.name || t?.line));
      if (!t?.name && !t?.line) return;
      if (tipName.textContent !== (t.name ?? '')) tipName.textContent = t.name ?? '';
      if (tipLine.textContent !== t.line) tipLine.textContent = t.line;
      if (tipHint.textContent !== (t.hint ?? '')) tipHint.textContent = t.hint ?? '';
      if (t.small) { const c = document.querySelector('.caption').getBoundingClientRect(); tip.style.transform = `translate(${((c.left + c.right - tip.offsetWidth) / 2).toFixed(0)}px, ${((c.top + c.bottom - tip.offsetHeight) / 2).toFixed(0)}px)`; return; }
      const w = tip.offsetWidth, h = tip.offsetHeight, x = Math.max(10, t.px[0] + 18 + w > host.clientWidth - 12 ? t.px[0] - w - 18 : t.px[0] + 18), over = Math.max(10, Math.min(host.clientHeight - h - 10, t.px[1] - h - 8 - (t.lift ?? 0)));
      /* over the pointer; under it where the thing's own name would be covered, for that can be clicked */
      const covers = labelEls.some(e => { if (!t.thing || e.dataset.thing !== t.thing || e.style.opacity === '0') return false; const r = e.getBoundingClientRect(); return r.right > x && r.left < x + w && r.bottom > over && r.top < over + h; });
      tip.style.transform = `translate(${x.toFixed(0)}px, ${(covers ? Math.min(host.clientHeight - h - 10, t.px[1] + 24) : over).toFixed(0)}px)`;
    },
    /* lines of words, outside this frame, that no name may lie on either; `moves`: what shifts them */
    keepOff(els, moves = []) { lines = els; els.concat(moves).forEach(e => seen.observe(e)); },
    /* light one name on the picture, by its id or its thing's, and quiet the others; null: none */
    light(n) { lit = n; },
    /* names on the picture: list of { text, px: [x, y] or null, w, on, down, tiny }. `within`: the picture's plate while
       reading, [x0, y0, x1, y1], which no name may leave; off: where other names stand, [{ x0, x1, y0, y1 }], and on a narrow page the plate itself, { corners: four of it, and four of each thing on it }, beside which they stand */
    setLabels(list, within = null, off = []) {
      if (within && host.clientWidth <= 900) list = list.filter(l => l.is !== 'door');   // beside the words of a narrow page the picture is small, and one goes on down by reading: the way down would only lie on what is read about
      const lies = off.find(o => o.corners), plate = within || document.body.classList.contains('near') ? null : lies; if (lies) off = off.filter(o => o !== lies);   // close to one thing the page is that thing's
      const [x0, y0, x1, y1] = within ?? [0, 0, host.clientWidth, 1e4], isLit = l => l.id === lit || l.thing === lit, one = lit && list.some(isLit);   // the others are dim only while the lit one is in view
      const onOthers = l => { const b = boxOf(l); return off.some(o => meet(b, o)); };
      tall = host.clientWidth > 900 && host.clientHeight <= 760 ? 24 : 20;
      const door = list.find(l => l.is === 'door' && l.px && l.w > 0.04), way = door && (b => ({ x0: b.x0 - 8, x1: b.x1 + 8, y0: b.y0 - 2, y1: b.y1 + 2 }))(boxOf(door));   // the way down is never covered: a name in its place is left out
      while (labelEls.length < list.length) { const e = el('span', 'label'); e.setAttribute('role', 'button'); names.append(e); labelEls.push(e); }
      for (let i = list.length; i < labelEls.length; i++) { labelEls[i].style.opacity = '0'; labelEls[i].style.pointerEvents = 'none'; labelEls[i].tabIndex = -1; delete labelEls[i].dataset.lit; }
      const small = host.clientWidth <= 900, tight = small || host.clientHeight <= 760, stood = small ? list.filter(l => l.is === 'token' && l.px && l.w > 0.04).map(l => { const h = l.text.length * 3.4 + 2; return { x0: l.px[0] - h, x1: l.px[0] + h, y0: l.px[1] - 8, y1: l.px[1] + 8 }; }) : [], names_ = tight ? list.filter(l => l.w > 0.04 && l.is !== 'token').map(l => l.id).join() : '';
      if (names_ !== crowded.of) { crowded.of = names_; crowded.rests = 0; crowded.out.clear(); crowded.put.clear(); }
      /* and once more when the picture has come to rest there: on the way to it they lay elsewhere */
      if (tight && crowded.rests < 4) { const at = (plate ? plate.corners.slice(0, 4) : list.map(l => l.px)).map(p => p && p.map(Math.round)).join(); crowded.rests = at === crowded.at ? crowded.rests + 1 : 0; crowded.at = at; if (crowded.rests === 4) { crowded.out.clear(); if (!plate) crowded.put.clear(); } }
      /* there a name that would run over the edge moves in, as far as its line still stands under it; and one that would lie on another tries the
         other side of its thing (but for one that `stays` on its own: over there it would hide what it names), and a step aside, before it is left out */
      if (plate) {
        /* the names come once the picture is there; from then on each keeps its place, unless something else has come there */
        const all = list.filter(l => l.px && l.w > 0.04 && l.is !== 'token' && !l.left && !l.on).sort((a, b) => (b.is === 'door') - (a.is === 'door')), here = all.every(l => l.w > 0.9) && crowded.rests >= 4, lines_ = [];
        const lay = (l, { by, ...o }) => { l.dx = 0; l.far = 22; const b = boxOf(l), half = (b.x1 - b.x0) / 2, x = l.px[0] + by * (half - 12); l.dx = Math.max(12 - half, Math.min(half - 12, by * (half - 12) + Math.max(x0 + 6 + half - x, 0) + Math.min(x1 - 6 - half - x, 0))); clearOf(plate, o, l); return boxOf(l); };
        const free = l => { const b = boxOf(l), line = lineOf(l); return b.y0 > y0 + 40 && !stood.some(o => meet(b, o) || meet(line, o)) && !lines_.some(o => meet(b, o)) && !onControls(l) && !onOthers(l); };
        for (const l of all) {
          if (crowded.out.has(l.id)) continue;
          let to = crowded.put.get(l.id);
          if (here && (!to || crowded.rests === 4 || (lay(l, to), !free(l)))) {
            const was = to, cost = o => { lay(l, o); return l.far + 16 * Math.abs(o.by) + (o === was ? -60 : 0) + (off.some(g => g.grip && meet(lineOf(l), g)) ? 50 : 0); };
            const best = list => list.map(o => ({ o, c: cost(o) })).sort((a, b) => a.c - b.c).find(({ o }) => { lay(l, o); return free(l); })?.o; to = best(was && was.row !== null ? [was, ...ROWS] : ROWS) ?? (host.clientHeight < 760 ? best(was ? [was, ...NEAR] : NEAR) : null);
            if (to) crowded.put.set(l.id, to); else { crowded.put.delete(l.id); crowded.out.add(l.id); }
          }
          if (!to) { l.w = 0; continue; }
          const b = lay(l, to); stood.push({ x0: b.x0 - 4, x1: b.x1 + 4, y0: b.y0 - 3, y1: b.y1 + 3 }); lines_.push(lineOf(l));
        }
      }
      else if (tight) for (const l of list) {
        if (!l.px || l.w < 0.9 || l.is === 'token' || l.left || crowded.out.has(l.id)) continue;
        const half = l.text.length * 3.55 + 7, most = l.on || l.is ? 0 : half - 14, home = !!l.down, at = ({ over, by }) => { l.down = home !== over; const x = l.px[0] + by * most; l.dx = most && Math.max(-most, Math.min(most, by * most + Math.max(x0 + 6 + half - x, 0) + Math.min(x1 - 6 - half - x, 0))); return boxOf(l); };
        const free = b => b.y0 > y0 + 40 && !stood.some(o => meet(b, o)) && !(way && l !== door && meet(b, way)) && !onControls(l) && !onOthers(l);
        if (!crowded.put.has(l.id)) { const to = most ? [0, 1, -1].flatMap(by => (l.stays ? [false] : [false, true]).map(over => ({ over, by }))).sort((a, b) => Math.abs(a.by) + a.over * 0.5 - Math.abs(b.by) - b.over * 0.5).find(o => free(at(o))) : (b => (stood.some(o => meet(b, o)) ? null : { over: false, by: 0 }))(boxOf(l)); if (to) crowded.put.set(l.id, to); else { crowded.out.add(l.id); l.down = home; l.dx = 0; continue; } }
        stood.push(at(crowded.put.get(l.id)));
      }
      list.forEach((l, i) => {
        const e = labelEls[i], edge = l.is === 'token' ? l.text.length * 4 + 4 : small ? (l.dx ? 16 : 46) : 70, room = l.left ? 190 : edge, show = l.px && l.w > 0.04 && !crowded.out.has(l.id) && l.px[0] > x0 + room && l.px[0] < x1 - edge && l.px[1] > y0 + 46 && l.px[1] < y1 - 14 && !onOthers(l) && (within || (!onControls(l) && boxOf(l).x0 > 4 && boxOf(l).x1 < x1 - 4)) && !(way && l !== door && meet(boxOf(l), way));   // a name that would be cut by the page's edge is left out
        e.style.opacity = show ? String(Math.min(1, l.w * l.w * 1.2)) : '0';
        e.style.pointerEvents = show ? '' : 'none'; e.tabIndex = show && (l.thing || l.is?.startsWith('does') || l.press) ? 0 : -1; e.press = l.press;   // a name that is gone is not in the way of the one that is there
        if (one && show) e.dataset.lit = isLit(l) ? 'on' : 'off'; else delete e.dataset.lit;
        if (!show) return;
        if (e.textContent !== l.text) e.textContent = l.text;
        e.dataset.id = l.id;
        if (l.thing) e.dataset.thing = l.thing; else delete e.dataset.thing;
        e.className = 'label' + (l.left ? ' left' : l.on ? ' on' : l.down ? ' down' : ' up') + (l.tiny ? ' tiny' : '') + (l.is ? ` ${l.is}` : '') + (l.fresh ? ' fresh' : '');
        e.style.transform = `translate(${l.px[0].toFixed(1)}px, ${l.px[1].toFixed(1)}px)`;
        e.style.setProperty('--dx', `${(l.dx ?? 0).toFixed(1)}px`); e.style.setProperty('--far', `${(l.far ?? 22).toFixed(1)}px`);
      });
      document.body.classList.toggle('door', !!plate && !!door && door.w > 0.5 && !crowded.out.has(door.id));   // it says what lies under this layer, so the list need not
    },
    /* the things whose names can be read on the picture just now */
    named: () => [...new Set(labelEls.filter(e => e.dataset.thing && Number(e.style.opacity) > 0.5).map(e => e.dataset.thing))],
    /* scale bars: list of { a: [x, y], b: [x, y], text, w } in pixels; within: the picture's plate while reading, where no control stands */
    setBars(list, within = null) {
      for (let i = list.length; i < barEls.length; i++) barEls[i].e.style.opacity = '0';
      while (barEls.length < list.length) {
        const e = el('div', 'bar'), line = el('i'), t = el('span');
        e.append(line, t); names.prepend(e); barEls.push({ e, line, t });
      }
      list.forEach((b, i) => {
        const { e, line, t } = barEls[i], show = b.a && b.b && b.w > 0.04 && !taken.some(r => { const x = (b.a[0] + b.b[0]) / 2, y = (b.a[1] + b.b[1]) / 2; return !within && r.e.style.opacity !== '0' && x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1; });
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
        const mid = b.a[0] + dx / 2, half = room / 2 - 6, aside = nx ? 0 : Math.max(0, (within?.[0] ?? 0) + half - mid) + Math.min(0, (within?.[2] ?? innerWidth) - half - mid);   // and never over the edge
        t.style.transform = `translate(${(dx / 2 + nx * 10 + aside).toFixed(1)}px, ${(dy / 2 + ny * 10).toFixed(1)}px) translate(${(50 * nx - 50).toFixed(1)}%, ${(50 * Math.min(1, ny) - 50).toFixed(1)}%)`;
      });
    },
    /* how far the control reaches up from the foot, and whether the machines race under it */
    controls: () => high_, measure, races: () => !control.classList.contains('alone') && !control.classList.contains('none'),
    slider
  };
}
