/* How each layer is made, told in words (words/en/made.js): what stands beside which part, who says so, and the numbers in it. Two pages read it: the factory's, where the
   picture is made as one reads (fab/page.js), and the lab's own page of a layer (kit/leaf.js). */

import { making as figure } from '../engines/data/making.js';
import { lapOf, TODAY } from '../engines/lap.js';
import { WORDS } from '../engines/learn.js';
import { DICE } from '../places/fab/wafer.js';
import { SIZE } from '../places/switch/size.js';

/* each chapter, from the ground up, with its parts: from which step to which (`room`: in another room than the layer's own), or the thing of the factory that is looked at; and who says so */
export const CHAPTERS = [
  { id: 'atom', parts: { melt: { steps: ['melt', 'melt'], cite: ['melted-silicon', 'pot-dissolves'] }, pull: { steps: ['dip', 'pull'], cite: ['crystal-pulled'] }, saw: { steps: ['saw', 'wafer'], cite: ['crystal-pulled'] } } },
  { id: 'switch', parts: { films: { steps: ['bare', 'films'], cite: ['sheets-in-order'] }, rows: { steps: ['rowsPrint', 'rowsCarve'], cite: ['straight-down', 'eleven-mirrors', 'many-lenses'] }, standin: { steps: ['standCover', 'sides'], cite: ['sheets-in-order'] }, ends: { steps: ['endsCarve', 'flash'], cite: ['sheets-in-order', 'hot-switches'] }, gate: { steps: ['glass', 'wrap'], cite: ['sheets-in-order'] }, plugs: { steps: ['holes', 'plugs'], cite: ['switches-stand', 'one-chip-many-floors'] } } },
  { id: 'gate', parts: { trench: { steps: ['wire-cover-1', 'wire-carve-1'], cite: ['copper-not-carved'] }, fill: { steps: ['wire-fill-1', 'wire-polish-1'], cite: ['copper-bath', 'sharp-at-one-height'] } } },
  { id: 'blocks', parts: { layers: { steps: ['wire-cover-2', 'done'], cite: ['layers-in-all'] } } },
  { id: 'chip', parts: { print: { steps: ['blank', 'print'], cite: ['many-lenses'] }, again: { steps: ['again', 'again'], cite: ['layers-in-all', 'steps-in-all'] }, tried: { steps: ['try', 'try'], cite: ['faults-switched-off'] }, picked: { steps: ['cut', 'pick'], cite: [] } } },
  { id: 'package', parts: { sheet: { steps: ['sheet', 'sheet'], cite: ['sheet-between'] }, join: { steps: ['chip', 'memory'], cite: ['stacked-memory'] }, board: { steps: ['board', 'joined'], cite: ['seven-pieces'] }, apart: { room: 'adds', steps: ['lines', 'cut'], cite: ['adders-in-memory', 'whole-or-tried'] }, count: { room: 'adds', steps: ['works', 'works'], cite: ['doors-or-adders', 'adders-in-memory'] } } },
  { id: 'machine', parts: { heat: { steps: ['board', 'coolers'], cite: ['one-box'] }, joined: { steps: ['between', 'power'], cite: ['one-box'] }, on: { steps: ['on', 'on'], cite: ['one-box'] } } },
  { id: 'mind', parts: { guess: { steps: ['chance', 'read'], cite: [] }, speaks: { steps: ['again', 'says'], cite: [] }, large: { steps: ['many', 'many'], cite: ['one-mind-taught'] } } },
  { id: 'line', parts: { five: { cite: ['four-levels'] },
    /* a machine that is cut open. The reader meets it by the sentence that stands beside it (words/en/stories/fab.js), and there it stands open */
    print: { opens: 'print', thing: 'print', cite: ['print-speed', 'eleven-mirrors', 'few-grains'] }, carve: { opens: 'carve', thing: 'carve', cite: ['straight-down', 'straighter-with-volts', 'film-lasts'] },
    fill: { opens: 'fill', thing: 'fill', cite: ['face-down', 'slowly-first'] }, polish: { opens: 'polish', thing: 'polish', cite: ['turning-pad', 'pressed-and-turned'] }, cover: { opens: 'cover', thing: 'cover', cite: ['shower', 'turn-of-gas'] },
    waiting: { thing: 'waits', cite: ['small-boxes'] }, lap: { thing: 'masks', cite: ['laps-to-learn', 'half-the-time', 'one-roof'] },
    /* picks: what the reader may ask for, and the things of the factory that stand forward then */
    world: { picks: { netherlands: ['print'], austria: ['masks'], japan: ['crystal', 'cover', 'carve'], korea: ['pack'], taiwan: ['cover', 'print', 'carve', 'fill', 'polish'], states: ['cover', 'carve'] }, cite: ['one-printer', 'one-mirror', 'mask-machines', 'two-wafer-makers', 'who-makes-what'] },
    pace: { picks: { computing: ['masks'], idea: ['print'], years: ['cover', 'print', 'carve', 'fill', 'polish', 'fans'], people: ['people'] }, cite: ['one-night', 'twenty-years', 'who-makes-what'] } } }
];

const now = lapOf(TODAY);
export const celsius = (id, k) => `${figure(id, k).toLocaleString('en-US')}\u00a0°C`;
/* every number that its sentences name */
export const NUMBERS = {
  hot: celsius('hot-switches', 'hot'), done: celsius('switches-stand', 'most'), thick: `${SIZE.sheetThick} nm`, melts: celsius('melted-silicon', 'melts'),
  drawings: figure('layers-in-all', 'layers'), steps: figure('steps-in-all', 'steps').toLocaleString('en-US'), dice: DICE.length, pieces: figure('seven-pieces', 'pieces'),
  slower: figure('adders-in-memory', 'slower'), looser: figure('adders-in-memory', 'looser'),
  packages: figure('one-box', 'packages'), supplies: figure('one-box', 'supplies'), draws: `${figure('one-box', 'draws')} kW`, weighs: `${figure('one-box', 'weighs')} kg`,
  count: WORDS ** 2, numbers: `${figure('one-mind-taught', 'numbers')} billion`, read: `${figure('one-mind-taught', 'read')} trillion`, years: 10 * Math.round(figure('one-mind-taught', 'hours') / 87660),
  lapDays: Math.round(now.days), lapWork: Math.round(now.work), short: figure('who-makes-what', 'short').toLocaleString('en-US')
};
