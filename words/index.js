/* The way to every visible word. Words live in words/<language>/, one file a place, one for each machine other than
   today's, one for the big questions and one for what all places share, and the stories of the things in them in
   words/<language>/stories/; strings only; nothing visible is written anywhere else (tests/system.test.js). English is complete. Another language
   may be partial: what it lacks shows in English, so a place can be translated on its own.

   To add a language: copy words/en/ to words/<code>/, translate the strings, and add the code to LANGUAGES. */

import lab from './en/lab.js';
import whole from './en/whole.js';
import mind from './en/mind.js';
import machine from './en/machine.js';
import package_ from './en/package.js';
import chip from './en/chip.js';
import blocks from './en/blocks.js';
import topwires from './en/topwires.js';
import wiring from './en/wiring.js';
import lowwires from './en/lowwires.js';
import gate from './en/gate.js';
import switch_ from './en/switch.js';
import atom from './en/atom.js';
import adds from './en/adds.js';
import beneath from './en/beneath.js';
import flows from './en/flows.js';
import cast from './en/cast.js';
import analog from './en/analog.js';
import taught from './en/taught.js';
import questions from './en/questions.js';
import stuck from './en/stuck.js';
import cards from './en/cards.js';
import mindTold from './en/stories/mind.js';
import machineTold from './en/stories/machine.js';
import packageTold from './en/stories/package.js';
import chipTold from './en/stories/chip.js';
import blocksTold from './en/stories/blocks.js';
import topwiresTold from './en/stories/topwires.js';
import wiringTold from './en/stories/wiring.js';
import gateTold from './en/stories/gate.js';
import switchTold from './en/stories/switch.js';
import atomTold from './en/stories/atom.js';
import addsTold from './en/stories/adds.js';
import beneathTold from './en/stories/beneath.js';
import flowsTold from './en/stories/flows.js';
import castTold from './en/stories/cast.js';
import analogTold from './en/stories/analog.js';
import taughtTold from './en/stories/taught.js';
import { find } from '../lab/atlas.js';

/* the parts of a place with their stories beside them: a thing has one entry, wherever its words are read */
const isObject = v => v && typeof v === 'object' && !Array.isArray(v);
const joined = (a, b) => Object.fromEntries([...new Set([...Object.keys(a ?? {}), ...Object.keys(b)])].map(k => [k, isObject(b[k]) ? joined(a?.[k], b[k]) : b[k] ?? a[k]]));
const withStories = (words, told) => Object.fromEntries(Object.entries(words).map(([id, w]) => [id, w && told[id] && w.parts ? { ...w, parts: joined(w.parts, told[id]) } : w]));
export const TOLD = { mind: mindTold, machine: machineTold, package: packageTold, chip: chipTold, blocks: blocksTold, topwires: topwiresTold, wiring: wiringTold, gate: gateTold, switch: switchTold, atom: atomTold, adds: addsTold, beneath: beneathTold, flows: flowsTold, cast: castTold, analog: analogTold, taught: taughtTold };
export const ENGLISH = withStories({ lab, questions, stuck, cards, whole, mind, machine, package: package_, chip, blocks, topwires, wiring, lowwires, gate, switch: switch_, atom, adds, beneath, flows, cast, analog, taught }, TOLD);
export const LANGUAGES = ['en'];

let now = ENGLISH, language = 'en';
const over = (base, more) => Object.fromEntries(Object.entries(base).map(([k, v]) => [k, more?.[k] === undefined ? v : isObject(v) ? over(v, more[k]) : more[k]]));
export const everyString = (v, f) => (typeof v === 'string' ? f(v) : Array.isArray(v) ? v.map(x => everyString(x, f)) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, everyString(x, f)])));

/* turn to a language. 'test' is a stand-in: every string in brackets, so a word that is not from here shows itself */
export async function speak(code) { await turnTo(code); if (typeof matchMedia === 'function' && matchMedia('(hover: none)').matches) now = byFinger(now); }
/* a finger does not click: what a word of the mouse is there, lab.touch says */
export const byFinger = words => { const to = words.lab.touch; return everyString(words, s => s.replace(new RegExp(`\\b(${Object.keys(to).join('|')})\\b`, 'g'), w => to[w])); };
async function turnTo(code) {
  if (code === 'test') { now = everyString(ENGLISH, s => `⟦${s}⟧`); language = code; return; }
  if (!LANGUAGES.includes(code) || code === 'en') { now = ENGLISH; language = 'en'; return; }
  const from = async (dir, keys) => Object.fromEntries(await Promise.all(keys.map(async k => [k, (await import(`./${code}/${dir}${k}.js`).catch(() => ({}))).default])));
  now = over(ENGLISH, withStories(await from('', Object.keys(ENGLISH)), await from('stories/', Object.keys(TOLD))));
  language = code;
}
export const speaking = () => (language === 'test' ? 'en' : language);

/* a number said in words (less than 1 in 100) begins a sentence with a large letter */
export const opening = (before, said) => (/[.?!]\s+$/.test(before) && typeof said === 'string' ? said.charAt(0).toUpperCase() + said.slice(1) : said);
/* a word by its path, its braces filled: word('gate.labels.input'), word('lab.frame.best', { heat, supply }) */
export function word(path, fill) {
  const s = path.split('.').reduce((o, k) => o?.[k], now);
  if (typeof s !== 'string') throw new RangeError(`no word at "${path}" (words/en/)`);
  return fill ? s.replace(/\{(\w+)\}/g, (all, k, at) => (k in fill ? opening(s.slice(0, at), fill[k]) : all)) : s;
}
/* what is told at more length of a big question, by the part of its page: paragraphs, one a line (lab/told.js) */
export const moreOf = id => Object.fromEntries(Object.entries(now.questions[id].more ?? {}).map(([k, s]) => [k, s.split('\n')]));
/* the numbers under a question's picture that are worth a word also when nothing has changed them */
export const stillOf = id => now.cards[id].still ?? {};
/* everything an address says: name, lead, body, turn, asks, keeps, guess, and its sources in words */
export function wordsAt(address) { const a = find(address), w = now[a.place]; return { ...(a.machine !== 'today' ? (a.level === 'stack' ? now[a.machine].says[a.place] : now[a.machine].inside[a.place][a.level]) : (a.follow ? w.follow[a.follow] : w.levels)[a.level]), sources: a.from.map(k => now.lab.sources[k]) }; }
/* the path to a machine's own words for something, or null where it has none and today's are said */
const own = (machine, path) => (path.split('.').reduce((o, k) => o?.[k], now[machine]) === undefined ? null : `${machine}.${path}`);
/* what a part of a place says when it is pointed at, with its key, so that it can be looked at closely; and its story,
   what is written of it (STORY), its braces and ties still in it. The lowest wires speak with the wiring's words */
export const STORY = ['is', 'size', 'now', 'without', 'try', 'guess'];
const LENT = { lowwires: 'wiring' };
const partAt = (place, key, machine) => own(machine, `parts.${place}.${key}.name`)?.replace(/\.name$/, '') ?? `${now[place]?.parts?.[key] ? place : LENT[place] ?? place}.parts.${key}`;
export const part = (place, key, fill = {}, machine = 'today') => { const at = partAt(place, key, machine); return { name: word(`${at}.name`, fill), line: word(`${at}.line`, fill), key, fill }; };
export const storyOf = (place, key, machine = 'today') => { const at = partAt(place, key, machine).split('.').reduce((o, k) => o?.[k], now); return Object.fromEntries(STORY.filter(k => at?.[k]).map(k => [k, at[k]])); };
/* the names a place puts on the picture, and what a layer is in a line */
export const labelsOf = (place, machine = 'today') => ({ ...now[place].labels, ...now[machine]?.labels?.[place] });
export const lineOf = (place, machine = 'today') => word(own(machine, `lines.${place}`) ?? `${place}.line`);
/* what one word takes at a layer: how much, and of what; and what its way down leads to. In another machine this is a chain of reasons, read from the top; as `alone`
   it is said to whoever stands at that layer only */
export const takesOf = (place, machine = 'today', fill = {}, as = 'takes') => { const at = (as === 'alone' && own(machine, `alone.${place}`)) || own(machine, `takes.${place}`) || `${place}.${as === 'alone' ? 'takes' : as}`; return { much: word(`${at}.much`, fill), of: word(`${at}.of`, fill) }; };
export const downOf = (place, machine = 'today') => word(own(machine, `down.${place}`) ?? `${place}.down`);
