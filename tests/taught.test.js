/* A net that learns in what it is made of (engines/taught.js): taught two kinds of thing it knows both, shown one kind alone it loses the other. Its law is held to both nets that were built and measured. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge, runEngine } from '../engines/contract.js';
import taught, { ANSWER, APART, LEARNED, LEAST, MOST, NEAR, NEW, PIECES, PLACE, SETTLES, STEP, TEACHING, TOP, UNFAIR, WANT, ask, fresh, knows, mayLeak, net, piece, teach, things, wandered } from '../engines/taught.js';
import { fact, figure } from '../engines/data/facts.js';

const G = k => figure('a-net-that-teaches-itself', k).value, B = k => figure('it-never-settles', k).value, at = input => runEngine(taught, input).values, gap = (a, b) => Math.max(...a.open.map((g, i) => Math.abs(g - b.open[i])));
const all = things(), [one, other] = [all.slice(0, 4), all.slice(4)], first = teach(fresh(), all, 2);   // it knows both

/* the smallest net that was built: a low end, a high end, what goes in, and where the answer stands; two pieces that learn, and one that cannot */
const small = net({ crossings: 4, pieces: [[0, 3], [1, 3]], fixed: [[2, 3, B('third')]], unfair: [B('one'), B('other')], learns: B('learns'), most: B('widest') });
const TASKS = [[B('high'), B('first')], [B('low'), B('second')]].map(([v, want]) => ({ held: [[0, B('low')], [1, B('high')], [2, v]], ends: [3], want })), offBy = open => TASKS.map(t => 1000 * Math.abs(t.want - small.asked(open, t).answer));
const show = (open, task, seconds, how) => { const g = [...open]; for (let i = 0; i < Math.round(seconds / STEP); i++) small.show(g, task, how); return g; }, mean = ([a, b]) => (a ** 2 + b ** 2) / 2;
const round = (turn, how, from = [4, 4]) => { let a, b = from; for (let i = 0; i < Math.ceil(Math.max(12, 0.5 / turn)); i++) { a = show(b, TASKS[0], turn, how); b = show(a, TASKS[1], turn, how); } return [a, b]; };
/* the large net, wired for another task: its crossings, how fast it learned there, and the W it takes to answer */
const large = net({ crossings: 16, pieces: PIECES, unfair: UNFAIR, learns: 2 * 1400 }), takes = (open, t) => { const { volts } = large.asked(open, t); return PIECES.reduce((s, [a, b], i) => s + piece(open[i], volts[a], volts[b]).watts, 0); };
const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* how much of what is off is of each shape, one shape after the other, as its makers part it; mV */
const shapes = rows => { const out = []; for (const row of rows) { let n = row; for (const b of out) { const c = n.reduce((s, v, i) => s + v * b[i], 0); n = n.map((v, i) => v - c * b[i]); } const l = Math.hypot(...n); out.push(n.map(v => v / l)); } return off => out.map(b => 1000 * Math.abs(b.reduce((s, v, i) => s + v * off[i], 0))); };

test('the net is four by four and joined round its edges: 16 crossings, four pieces at each, and what comes in goes out', () => {
  assert.equal(PIECES.length, G('pieces')); assert.equal(UNFAIR.length, G('pieces')); assert.equal(new Set(PIECES.map(p => [...p].sort((a, b) => a - b).join())).size, 32);
  for (let i = 0; i < G('crossings'); i++) assert.equal(PIECES.flat().filter(c => c === i).length, 4);
  const held = [...PLACE.one, ...PLACE.other, PLACE.low, PLACE.high]; assert.equal(new Set([...held, ...PLACE.reads]).size, 8); for (const p of PIECES) assert.equal(p.filter(c => [...held, ...PLACE.reads].includes(c)).length, 1, 'every piece leads from one that is held or read to one that is free');
  for (const state of [fresh(), first, { open: PIECES.map((_, i) => (i % 3 ? LEAST : MOST)) }]) for (const t of all) {
    const { volts, pieces, watts } = ask(state, t), out = Array(16).fill(0); pieces.forEach((p, i) => { out[PIECES[i][0]] += p.amps; out[PIECES[i][1]] -= p.amps; assert.ok(p.watts >= 0); });
    out.forEach((a, i) => { if (!held.includes(i)) assert.ok(Math.abs(a) < 2e-6, `${i}: ${a} A`); }); assert.ok(watts > 0); for (const v of volts) assert.ok(v >= B('bottom') - 1e-9 && v <= TOP + 1e-9, 'none stands outside what is held');
  }
  const r = dice(4); for (let n = 0; n < 500; n++) { const open = PIECES.map(() => (r() < 0.5 ? LEAST : LEAST + 5 * r() ** 3)), task = { held: [0, 5, 10, 14].map(i => [i, TOP * r()]), ends: [3] }, warm = Float64Array.from({ length: 16 }, () => TOP * r()); const a = large.asked(open, task).volts, b = large.asked(open, task, warm).volts; a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-3, 'it settles at one place, wherever it began')); }
});

test('the smallest net walks as far as the one that was measured, and is off by as much, within a factor of two', () => {
  /* rounds of so many s, half for each thing; the error in V², as the study counts it; how far the two pieces went, in V */
  for (const [whole, error, way] of [[0.002, 4.6e-5, 0.014], [0.02, 6.8e-5, 0.133], [0.08, 3.2e-4, 0.56], [0.2, 1.6e-3, 1.91], [2, 1.86e-3, 2.23]]) {
    const [a, b] = round(whole / 2), off = (mean(offBy(a)) + mean(offBy(b))) / 2e6, walks = Math.hypot(a[0] - b[0], a[1] - b[1]);
    assert.ok(off / error < 2 && off / error > 0.5, `${whole} s: off ${off}, measured ${error}`); assert.ok(walks / way < 1.25 && walks / way > 0.75, `${whole} s: walks ${walks}, measured ${way}`);
  }
  const [a, b] = [[2, 5], [5, 1.5]].map(from => round(0.05, {}, from)[1]); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.02, 'the same way wherever it began: no chance is in it');
  for (const turn of [0.001, 0.05, 0.5]) for (const how of [{ bias: 0 }, { even: true }]) for (const g of round(turn, how)) assert.ok(Math.max(...offBy(g)) < 5, `${turn} ${JSON.stringify(how)}: fair pieces, or an even pull, find the place where both are right`);
});

test('the large net learns to tell like from unlike, as the one that was built: first what lies evenly over all four pairs, last what makes them unlike, and all right within five seconds', () => {
  const [a, b, low, high, up, down] = [14, 5, 15, 11, 6, 1], U = -G('unlike') / 1000, pairs = [[0, 0, 0], [0, 0.45, U], [0.45, 0, U], [0.45, 0.45, 0]], tasks = pairs.map(([x, y, want]) => ({ held: [[a, x], [b, y], [low, 0.11], [high, 0.33]], ends: [up, down], want }));
  const r = dice(11), open = Float64Array.from(PIECES, () => 2), off = () => tasks.map(t => large.asked(open, t).answer - t.want), part = shapes([[1, 1, 1, 1], pairs.map(p => p[1]), pairs.map(p => p[0]), pairs.map(p => p[0] * p[1])]), before = tasks.map(large.start), after = tasks.map(large.start);
  const teachFor = s => { for (let i = 0; i < s / STEP; i++) { const k = Math.floor(r() * 4); large.show(open, tasks[k], { nudge: 0.5 }, before[k], after[k]); } return part(off()); }, start = part(off()), soon = teachFor(0.15), then = teachFor(0.85), last = teachFor(LEARNED - 1);
  assert.ok(soon[0] < start[0] * 0.8 && soon[3] > start[3] * 0.9, `${start} then ${soon}`); assert.ok(then[0] < start[0] / 2 && then[3] > start[3] / 2, `${then}`); assert.ok(last[3] < start[3] / 3, `${last}`);
  tasks.forEach((t, i) => assert.equal(t.want < 0, off()[i] + t.want < U / 2, `off by ${off().map(e => (1000 * e).toFixed(0))} mV`));
  const w = tasks.reduce((s, t) => s + takes(open, t), 0) / 4 * 1e6; assert.ok(w > G('unlikeTakes') / 3 && w < G('unlikeTakes') * 3, `${w} µW`);
});

test('and a curve: how high it lies by 0.04 s, how steep by 1 s, how bent by 4 s', () => {
  const [high, low, goes, ends] = [4, 0, 13, 12], x = Array.from({ length: 8 }, (_, i) => i * 0.45 / 7), tasks = x.map(v => ({ held: [[high, 0.45], [low, 0], [goes, v]], ends: [ends], want: v < 0.31 ? 0.12 + 0.15 * v / 0.31 : 0.27 }));
  const open = Float64Array.from(PIECES, () => 2), part = shapes([x.map(() => 1), x, x.map(v => v * v)]), look = () => part(tasks.map(t => large.asked(open, t).answer - t.want)), before = tasks.map(large.start), after = tasks.map(large.start), seen = [look()];
  for (let i = 1; i <= 4 / STEP; i++) { large.show(open, tasks[i % 8], {}, before[i % 8], after[i % 8]); if ([0.04, 1, 4].some(s => Math.abs(i * STEP - s) < STEP / 2)) seen.push(look()); }
  const [none, soon, then, last] = seen; assert.ok(soon[0] < none[0] / 10 && soon[1] > none[1] / 2, `${none} then ${soon}`); assert.ok(then[1] < none[1] / 3 && then[2] > none[2] / 2, `${then}`); assert.ok(last[2] < none[2] / 2 && last[0] + last[1] < 10, `${last}`);
  const w = tasks.reduce((s, t) => s + takes(open, t), 0) / 8 * 1e6; assert.ok(w > G('curvesTake') / 2 && w < G('curvesTake') * 2, `${w} µW`);
});

test('shown two kinds together it knows both in half a second, and goes on knowing them, though its pieces wander', () => {
  for (const e of knows(fresh()).each) assert.ok(Math.abs(e) < 1e-9, 'a new one says nothing at all'); assert.equal(knows(fresh()).right, 0); const half = knows(teach(fresh(), all, 0.5)); assert.equal(half.right, 8); const k = knows(first); assert.equal(k.right, 8); assert.ok(k.one > 0.8 && k.other > 0.8); assert.ok(Math.min(k.each[1], k.each[2]) > Math.max(k.each[0], k.each[3]), 'surer where the two readings differ more');
  const late = teach(first, all, 10), w = wandered(first, late); assert.ok(w.right === 8 && w.one < 0.1 && w.other < 0.1 && w.moved > 0.5, JSON.stringify(w));
});

test('shown one kind alone it loses the other, and after that calls it by the wrong name, the second kind sooner than the first; a fair net would not', () => {
  const lost = [0.1, 0.2, 0.5, 1.5, 5].map(s => wandered(first, teach(first, one, s))); lost.slice(1).forEach((w, i) => assert.ok(w.other > lost[i].other && w.moved > lost[i].moved)); assert.ok(lost[1].right === 8 && lost[3].right === 4 && lost[3].other > 1 && lost[3].one === 0, JSON.stringify(lost));
  const back = [1.5, 3].map(s => knows(teach(first, other, s)).right); assert.ok(back[0] > 4 && back[1] === 4, `${back}`);
  const fair = teach(fresh(), all, 2, { bias: 0 }); assert.equal(knows(teach(fair, one, 5, { bias: 0 })).right, 8);
  const turns = [0.02, 0.1, 0.3, 0.75, 1.5, 3].map(turn => at({ turn })); turns.slice(1).forEach((v, i) => assert.ok(v.other < turns[i].other && v.walks > turns[i].walks)); assert.ok(turns.every(v => v.knew === 8 && v.shown > 0.7));
  assert.ok(Math.abs(at({ turn: 0.02 }).walks / at({ turn: 0.01 }).walks - 2) < 0.1, 'twice as long, twice as far'); assert.ok(judge(taught, { turn: 0.1 }).passes && !judge(taught, { turn: 1.5 }).passes); assert.ok(turns[1].other > 0.8 * turns[0].other, 'with a tenth of a second for each it stays nearly as it is, as was measured');
  assert.match(judge(taught, { turn: 1.5 }).verdict, /everything/); assert.match(judge(taught, { deaf: 20 }).verdict, /never/);
});

test('two ways out: an even pull, which was built, and being deaf to what is weak, which has a best value in between', () => {
  for (const turn of [0.1, 1.5, 3]) assert.ok(at({ turn, even: 1 }).other > 1, `${turn}`);
  const deaf = [0, 1, 2.5, 7, 20].map(deaf => at({ deaf })); assert.ok(deaf[1].other > deaf[0].other && deaf[2].other > 0.8 && deaf[2].right === 8 && deaf[2].other > deaf[3].other && deaf[3].other > deaf[4].other, JSON.stringify(deaf)); assert.ok(deaf[4].knew < 8, 'too deaf, and it does not even learn');
  assert.ok(figure('deaf-to-what-is-weak', 'better').value > 1); assert.match(fact('deaf-to-what-is-weak').detail, /^Worked out, not built/);
});

test('the more alike the two kinds, the less sure it is; asked for little, the usual way mistakes some, and an even pull none', () => {
  const sure = [NEAR, 0.167, 0.25, 0.333, APART].map(apart => at({ apart, turn: STEP * 4 })); sure.slice(1).forEach((v, i) => assert.ok(v.shown > sure[i].shown, `${v.shown}`)); assert.ok(sure[0].shown < 0.2);
  for (const apart of [NEAR, 0.167, 0.25, APART]) { const ring = things(apart, 0.018), k = knows(teach(fresh(), ring, 3, { even: true }), ring), plain = knows(teach(fresh(), ring, 3), ring); assert.ok(k.right === 8 && k.one + k.other > plain.one + plain.other && plain.right < 8, `${apart}: ${k.right} and ${plain.right}`); }
  const loose = things(APART, 0.018), firm = things(APART), net_ = teach(fresh(), firm, 1); assert.ok(Math.abs(ask(net_, loose[0]).sure * 0.018 - ask(net_, firm[0]).sure * WANT) < 1e-9, 'how sure is counted by what is asked of it');
});

test('it bears a hand: one that comes in frames, lets go, says nothing, or changes its mind', () => {
  const before = Float64Array.from(first.open); let now = first; for (let i = 0; i < 90; i++) now = teach(now, one, 1 / 60); const once = teach(first, one, 1.5); assert.ok(gap(now, once) < 0.01, `${gap(now, once)}: in 90 frames as in one go`); assert.deepEqual(first.open, before, 'the net that went in is as it was');
  for (const how of [{}, { even: true }, { deaf: 3 }]) for (const frame of [0.00005, 0.00025, 0.0107]) { let g = first; const n = Math.round(0.107 / frame); for (let i = 0; i < n; i++) g = teach(g, all, frame, how); const whole = teach(first, all, n * frame, how); assert.ok(gap(g, whole) < 1e-6 && g.next === whole.next, `${frame} s a frame: ${gap(g, whole)}`); }
  for (const odd of [-1, NaN, undefined, 0]) assert.deepEqual(teach(first, all, odd), { ...first, open: first.open }, `${odd} s`);
  const still = teach(first, [], 100); assert.ok(gap(still, first) === 0 && still.rest === 0 && still.open !== first.open, 'let go of, it stays'); const half = knows(first, one); assert.ok(half.other === null && half.right === 4 && wandered(first, still, one).other === null, 'of a kind that is not there nothing is said'); assert.ok(knows(teach(first, all.map(t => ({ ...t, kind: 0 })), 3)).right < 8, 'left on with nobody to say what is right, it forgets by itself');
  const turned = all.map(t => ({ ...t, kind: -t.kind })); assert.equal(knows(teach(first, turned, 0.5)).right, 0, 'told the opposite, it says the opposite'); assert.equal(knows(teach(teach(first, turned, 0.5), all, 0.5)).right, 8);
  assert.equal(knows(teach(teach(first, one, 1.5), all, 1)).right, 8, 'what it lost it learns again'); for (const g of teach(first, one, 20).open) assert.ok(g >= LEAST && g <= MOST);
  const start = performance.now(); teach(first, all, 1); assert.ok(performance.now() - start < 1000, 'a second of it is worked out in less than a second');
});

test('a piece: a switch that is never only on or off, and the charge that holds it there', () => {
  const p = piece(NEW, 0.2, 0.1), wide = piece(MOST, 0.2, 0.1), shut = piece(LEAST, 0.2, 0.1); assert.ok(1 / p.conducts > 600 && 1 / p.conducts < 900 && 1 / wide.conducts > 200 && 1 / wide.conducts < 300 && shut.open === 0 && shut.amps < p.amps / 5 && wide.open === 1); assert.equal(piece(LEAST, 0.4, 0.35).conducts, 0, 'where both ends stand higher than it is open it is shut'); for (const [g, a, b] of [[NEW, 0.2, 0.1], [LEAST, 0.4, 0.1], [LEAST, 0.05, 0.42]]) { const q = piece(g, a, b); assert.ok(Math.abs(q.amps - q.conducts * (a - b)) < 1e-15); }
  assert.ok( Math.abs(piece(NEW, 0.1, 0.2).amps + p.amps) < 1e-12);
  assert.ok(Math.abs(p.charge - 5.5e-6) < 1e-9 && p.electrons > 3.4e13 && p.electrons < 3.5e13); assert.ok(Math.abs(mayLeak(0.1, 3600) - 6.1e-11) < 1e-12, 'less than a ten-billionth of an ampere, to keep it for an hour');
});

test('to answer takes next to nothing, about what the makers measured, to learn takes nearly all, and what was measured is told apart from what is worked out here', () => {
  assert.ok(TEACHING * LEARNED / ANSWER > 1e9 && SETTLES < STEP / 10 && WANT < TOP); for (const t of all) { const w = ask(first, t).watts * 1e6; assert.ok(w > G('curvesTake') / 2 && w < G('curvesTake') * 2, `${w} µW`); } assert.match(fact('a-net-that-teaches-itself').detail, /^Measured/); assert.match(fact('it-never-settles').detail, /^Measured/);
  for (const o of Object.values(taught.outputs)) assert.equal(o.kind, 'modeled');
});
