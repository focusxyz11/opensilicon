/* The names on the switch, and its scale bars (places/switch/index.js draws what they stand at). A thing the hand has changed
   says so by its name. */

import { sizesAt, BARED } from '../switch/layout.js';
import { SIZE } from '../switch/size.js';
import { storyOf, word } from '../../words/index.js';

const SKIN_AT = 24, SHEET_AT = -34;   // nm from the gate's middle: where the names of the skin and of a sheet stand

/* made: what the hand has changed (places/hold/index.js); crest(): how high the hill stands at Idea, floors: how high the paper
   lies at either end, slab: how deep it is */
export function createNames(made, { crest, floors, slab }) {
  /* names on the picture, for the frame to place: each belongs to a level and fades with it */
  function labels(w) {
    const t = sizesAt(0, made.now), b = sizesAt(1, made.now), up = t.rise + t.contact + t.wire, pitch = SIZE.gatePitch;
    const name = id => ({ id, text: made.says(id) ?? word(`switch.labels.${id}`) });
    /* the names of a sheet and of the skin stand beside the gate, each at the end of its own line of ink (leads); once it is another it says how, over the middle of it */
    const skin = s => (made.at.skin ? { ...name('oxide'), at: [0, s.sheetY[2] + s.sheetThick + s.oxide, 0] } : { ...name('oxide'), at: [SKIN_AT, s.sheetY[2] + s.sheetThick + s.oxide / 2, 0], on: true, beside: true });
    const sheet = s => (made.at.long ? { ...name('sheet'), at: [0, s.sheetY[2] + s.sheetThick, 0] } : { ...name('sheet'), at: [SHEET_AT, s.sheetY[1] + s.sheetThick / 2, 0], on: true });
    return [
      { ...name('gate'), at: [0, t.gateTop, -6], w: w.real },   // of the one switch that stands forward, and of no neighbour
      { ...name('copper'), at: [pitch * 1.5, up, BARED - 7.5], w: w.real },
      { ...name('contact'), at: [-pitch * 0.5 - 6, t.rise + t.contact * 0.6, SIZE.plug], w: w.real, left: true },
      { ...name('gate'), at: [0, t.gateTop, 0], w: w.cutaway },
      { ...sheet(t), w: w.cutaway },
      { ...skin(t), w: w.cutaway },
      { ...name('source'), at: [-pitch / 2, t.rise * 0.22, 0], w: w.cutaway, on: true },
      { ...name('drain'), at: [pitch / 2, t.rise * 0.22, 0], w: w.cutaway, on: true },
      { ...name('gate'), at: [SKIN_AT, b.sheetY[1] - b.sheetGap / 2, 0], w: w.larger, on: true, beside: true },   // off the metal, for that is what is clicked
      { ...sheet(b), w: w.larger },
      { ...skin(b), w: w.larger },
      { ...name('source'), at: [-pitch / 2, b.rise * 0.1, 0], w: w.larger, on: true },
      { ...name('drain'), at: [pitch / 2, b.rise * 0.1, 0], w: w.larger, on: true },
      { ...name('electrons'), at: [-pitch / 2, b.rise * 0.8, 0], w: w.larger, on: true },
      { ...name('gate'), at: [made.now.long / 2, crest() + 8, 12 - slab], w: w.idea, on: true, beside: true },
      { ...name('hill'), at: [0, (floors[0] + floors[1]) / 2 - 5, 0], w: w.idea, on: true },
      { ...name('source'), at: [-62, floors[0] - 6, 0], w: w.idea, on: true },
      { ...name('drain'), at: [58, floors[1] - 5, 0], w: w.idea, on: true }
    ];
  }

  /* the lines from those names to what they mean, as boxes on the cut, or null: the skin is a seam so thin that a name beside it would be taken for its neighbour's. The gate has one
     where it is bent. While one thing is looked at closely (close) a line stays where its name does: its own, and what its story names */
  const told = {}, left = (close, id) => { if (!close || close === id) return false; const at = `${close} ${id}`; return !(told[at] ??= new RegExp(`(\\[\\[|\\|)${id}\\]\\]`).test(JSON.stringify(storyOf('switch', close)))); };
  const leads = (s, close, bent) => [[made.at.skin || left(close, 'oxide'), s.half, SKIN_AT + 1, s.sheetY[2] + s.sheetThick + s.oxide / 2], [made.at.long || left(close, 'sheet'), SHEET_AT, -s.half, s.sheetY[1] + s.sheetThick / 2], [!bent || left(close, 'gate'), s.half, SKIN_AT + 1, s.sheetY[1] - s.sheetGap / 2]].map(([gone, x0, x1, y]) => (gone ? null : [x0, x1, y - 0.22, y + 0.22, 0.2, 0.6]));

  /* the scale bars: true size is shown with a bar wherever the level keeps it */
  function bars(w) {
    const t = sizesAt(0, made.now);
    return [
      { from: [0, t.gateTop, SIZE.rowPitch], to: [SIZE.gatePitch, t.gateTop, SIZE.rowPitch], text: word('switch.labels.pitch', { size: SIZE.gatePitch }), w: w.real },
      { from: [-t.half, -7, 0], to: [t.half, -7, 0], text: word('switch.labels.length', { size: Math.round(t.gateLength) }), w: w.cutaway }
    ];
  }

  return { labels, bars, leads };
}
