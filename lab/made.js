/* The machine a visitor is making, as plain data: a need, and pieces standing on an empty ground. It has an address of
   its own, `#made-f04A05AB…`, so it can be kept and handed on. The laws are the engine's (engines/ground.js); what they
   come to is said here, in what the need asks for: days, hours, entries. Nothing is suggested. Only when something is
   there does the lab say what others call it. It is never shown at Real (tests/system.test.js). */

import { live, inside, NEEDS, KINDS, SIDE, FLOORS } from '../engines/ground.js';
import { figure } from '../engines/data/facts.js';
import { word } from '../words/index.js';

export const NEED_IDS = Object.keys(NEEDS), KIND_IDS = Object.keys(KINDS);
export const bare = () => Array.from({ length: SIDE * SIDE }, () => []);
export const count = c => c.reduce((s, k) => s + k.length, 0);

/* one piece more, one kind more in a piece, or the top piece gone. how: 'in' mixes into the piece that is there, 'on'
   puts another on top. Returns the new ground, or why not: 'full', 'edge', 'high', or null when nothing would change */
export function put(columns, need, i, kind, how) {
  if (!inside(i, NEEDS[need])) return 'edge';
  const c = columns[i], v = KINDS[kind], to = k => columns.map((x, j) => (j === i ? k : x));
  if (kind === 'away') return c.length ? to(c.slice(0, -1)) : null;
  if (how === 'in' && c.length && !(c.at(-1) & v)) return to([...c.slice(0, -1), c.at(-1) | v]);
  if (how === 'in' && c.length) return null;
  if (count(columns) >= NEEDS[need].pieces) return 'full';
  return c.length >= FLOORS ? 'high' : to([...c, v]);
}

/* today's way of meeting each need, on the same ground: memory on one side, adders on the other */
const lay = (mem, add) => { const c = bare(); for (const [x, z] of mem) c[z * SIDE + x] = [KINDS.remembers]; for (const [x, z] of add) c[z * SIDE + x] = [KINDS.adds]; return c; };
const line = (x, a, b) => Array.from({ length: b - a + 1 }, (_, k) => [x, a + k]);
export const TODAY = {
  forest: lay([...line(1, 3, 5), [2, 4]], line(6, 3, 5)),
  pocket: lay([...line(2, 2, 6), ...line(3, 3, 5)], [...line(5, 2, 5), ...line(6, 2, 5)]),
  ledger: lay(line(1, 2, 7), line(6, 2, 6))
};
const PAR = Object.fromEntries(NEED_IDS.map(n => [n, live(TODAY[n], NEEDS[n]).energy]));

/* everything there is to say of a machine: the engine's answer, how many times it beats today's, and what stops it */
export function judge(columns, need) {
  const n = NEEDS[need], r = live(columns, n), times = r.energy === null ? 0 : PAR[need] / r.energy;
  const has = k => r.pieces.some(p => p.v & KINDS[k]);
  const stops = !r.pieces.length ? 'empty' : !has('adds') ? 'noAdds' : !has('remembers') ? 'noMemory' : r.pace < 0.999 ? 'slow' : r.warmest > n.cool ? 'hot' : r.wrong > n.slack || (n.slack === 0 && r.wrong > 0) ? 'wrong' : null;
  const runs = stops === null, most = r.spent && Object.entries(r.spent).reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  return { ...r, times, stops, runs, met: runs && times >= n.goal, most, traits: r.energy === null ? [] : traitsOf(r) };
}
/* what kind of machine it has become, seen from what its numbers do */
export const TRAITS = ['place', 'near', 'tower', 'light', 'news'];
function traitsOf({ kinds: k, ways }) {
  const wires = ways.filter(w => w.by === 'wire'), steps = wires.reduce((s, w) => s + w.much, 0), far = wires.reduce((s, w) => s + w.much * (Math.abs(w.from.x - w.to.x) + Math.abs(w.from.z - w.to.z)), 0);
  return TRAITS.filter(t => ({ place: k.place > 0.4, near: k.place <= 0.4 && k.wire > 0.5 && far / steps < 1.35 && ways.length > 3, tower: k.up > 0.3, light: k.light + k.farlight > 0.25, news: k.news > 0.5 })[t]);
}
const F = (id, k) => figure(id, k).value;
const KIN = {
  place: () => ({ saved: `${F('memory-that-adds', 'saved')}%`, year: F('memory-that-adds', 'year') }),
  tower: () => ({ hot: `${Math.round(F('memory-on-top', 'onTop'))} °C`, year: F('memory-on-top', 'year') }),
  news: () => ({ power: `${F('only-what-changes', 'power')} mW`, year: F('only-what-changes', 'year') }), near: () => ({}), light: () => ({})
};
export const kinOf = t => word(`blocks.made.kin.${t}`, KIN[t]());

const round = v => (v < 9.95 ? Number(v.toFixed(1)) : v < 100 ? Math.round(v) : Math.round(v / 10) * 10).toLocaleString('en-US');
/* what today's machine gives, in what the need asks for: ours */
const GIVES = { forest: 36, pocket: 0.4, ledger: 1 };
export const gives = (need, times, who = word('blocks.made.it')) => word(`blocks.made.needs.${need}.gives`, { n: round(GIVES[need] * times), who });
export const says = (j, need) => word(`blocks.made.stops.${j.stops ?? (j.met ? 'met' : 'runs')}`, { pace: `${Math.floor(j.pace * 100)}%`, degrees: `${Math.round(j.warmest)} °C`, cool: `${NEEDS[need].cool} °C`, wrong: Math.max(1, Math.round(j.wrong * 10)), most: j.most ? word(`blocks.made.goes.${j.most}`) : '', times: j.times < 9.5 ? j.times.toFixed(1) : Math.round(j.times) });
/* a piece by what it is made of, and what that does */
export const pieceKey = v => KIND_IDS.filter(k => v & KINDS[k]).join('+');
export const pieceOf = v => ({ name: word(`blocks.made.pieces.${pieceKey(v)}.name`), line: word(`blocks.made.pieces.${pieceKey(v)}.line`) });

const LETTER = 'ABCDEFGHIJKLMNO';
export const codeOf = (columns, need) => need[0] + columns.map((c, i) => (c.length ? i.toString(36).padStart(2, '0') + c.map(v => LETTER[v - 1]).join('') : '')).join('');
export function readCode(code) {
  const need = NEED_IDS.find(n => n[0] === code?.[0]), rest = code?.slice(1) ?? '';
  if (!need || !/^([0-9a-z]{2}[A-O]{1,4})*$/.test(rest)) return null;
  const columns = bare();
  for (const [, at, c] of rest.matchAll(/([0-9a-z]{2})([A-O]+)/g)) { const i = parseInt(at, 36); if (i >= columns.length || !inside(i, NEEDS[need]) || columns[i].length) return null; columns[i] = [...c].map(l => LETTER.indexOf(l) + 1); }
  return count(columns) <= NEEDS[need].pieces ? { need, columns } : null;
}
/* the numbers its words may name */
export function madeWords({ columns, need, judged }) { return { need: word(`blocks.made.needs.${need}.short`), gives: judged.energy === null ? word('blocks.made.nothing') : gives(need, judged.times), today: gives(need, 1), state: says(judged, need), warmest: `${Math.round(judged.warmest)} °C`, pieces: String(count(columns)) }; }
export { NEEDS, KINDS, SIDE, FLOORS };
