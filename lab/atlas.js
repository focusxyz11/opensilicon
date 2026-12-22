/* The atlas: the one register of the lab. Everything it shows has an address, `place/level`, and is listed here and
   nowhere else. The page, the zoom rail, the level dial, search, the tests and MAP.md all read it.

   A place: id; zoom, where it stands on the way down; until, where the next one takes over; rail, whether it is named on
   the zoom rail; levels, the ones that are built, each with from, where
   its numbers come from (named in words/en/lab.js), and leads, the addresses its smaller questions lead to, in the order its words ask them.
   A place may also be followed through: `follow` lists what (FOLLOWS) and at which levels it has its own words there;
   at the others it says what it says at Real. What stands with something followed is `place/level+heat`.
   asks: the big questions that wait in the picture of a place, and where: how far right of the middle and above it, as
   shares of the page. No question owns a place, and most are met in several (QUESTIONS, below).
   invent: the level at which a visitor may change the place and make a machine of their own (lab/machine.js). It is
   Idea and never Real, for nobody has built what they make.
   What a place says is in words/en/<id>.js; how it is drawn, in places/. There is no route: a visitor goes anywhere,
   and the page they read is made of where they have been (kit/words.js). */

import { LEVEL_IDS } from '../kit/levels.js';

/* what a visitor can take along through every place */
export const FOLLOWS = ['heat'];

export const PLACES = [
  { id: 'chips', zoom: 0, until: 0.07, rail: true, asks: { perfect: [-0.33, 0.27], trust: [0.05, 0.36], moore: [0.36, 0.2] }, levels: { real: { from: ['sky'], leads: ['chip/real', 'chips/real+heat'] } }, follow: { heat: { real: { from: ['sky'], leads: ['chip/real+heat', 'blocks/real+heat'] } } } },
  { id: 'chip', zoom: 0.12, until: 0.2, rail: true, asks: { whole: [-0.3, 0.2], efficiency: [0.3, 0.26], geometry: [0.36, -0.08] }, levels: { real: { from: [], leads: ['chips/real', 'blocks/real'] } }, follow: { heat: { real: { from: ['energy'], leads: ['blocks/real+heat', 'switch/real+heat'] } } } },
  { id: 'blocks', zoom: 0.25, until: 0.34, rail: true, asks: { fluid: [-0.34, 0.16], efficiency: [0.06, 0.37], geometry: [0.35, 0.14] }, invent: 'idea', levels: { real: { from: ['energy'], leads: ['blocks/idea', 'wiring/real'] }, idea: { from: ['energy', 'machines'], leads: ['wiring/real+heat', 'gate/idea', 'switch/larger'] } },
    follow: { heat: { real: { from: ['energy'], leads: ['wiring/real+heat', 'blocks/idea'] }, idea: { from: ['energy', 'machines'], leads: ['blocks/real+heat', 'switch/idea+heat'] } } } },
  { id: 'topwires', zoom: 0.41, until: 0.5, asks: { geometry: [-0.3, 0.24], moore: [0.34, 0.18] }, levels: { real: { from: ['intel'], leads: ['lowwires/real'] } }, follow: { heat: { real: { from: ['wire'], leads: ['wiring/real+heat'] } } } },
  { id: 'wiring', zoom: 0.58, until: 0.66, rail: true, asks: { geometry: [-0.33, 0.2], emergence: [0.34, 0.24], trust: [-0.38, -0.1] }, levels: { real: { from: ['intel'], leads: ['blocks/real', 'lowwires/real'] } }, follow: { heat: { real: { from: ['wire'], leads: ['chip/real+heat', 'gate/real+heat'] } } } },
  { id: 'lowwires', zoom: 0.74, until: 0.848, asks: { emergence: [-0.32, 0.24], perfect: [0.34, 0.2] }, levels: { real: { from: ['intel'], leads: ['gate/real'] } }, follow: { heat: { real: { from: ['wire'], leads: ['gate/real+heat'] } } } },
  {
    id: 'gate', zoom: 0.86, until: 0.93, rail: true, asks: { digital: [-0.35, 0.2], physics: [0.36, 0.24], emergence: [0.4, -0.08] }, levels: {
      real: { from: ['ibm'], leads: ['gate/larger'] },
      cutaway: { from: ['ibm'], leads: ['gate/larger'] },
      larger: { from: ['sky'], leads: ['gate/idea'] },
      idea: { from: ['sky'], leads: ['switch/larger', 'switch/idea'] }
    },
    follow: { heat: { real: { from: [], leads: ['gate/idea', 'switch/real+heat'] } } }
  },
  {
    id: 'switch', zoom: 1, until: 1, rail: true, asks: { physics: [-0.35, 0.22], digital: [0.36, 0.2], nature: [-0.4, -0.1], moore: [0.41, -0.1] }, levels: {
      real: { from: ['sky', 'ibm'], leads: ['switch/cutaway'] },
      cutaway: { from: ['sky', 'ibm'], leads: ['switch/larger'] },
      larger: { from: ['sky'], leads: ['chips/real', 'switch/idea'] },
      idea: { from: ['sky'], leads: ['chips/real', 'blocks/real+heat'] }
    },
    follow: { heat: { real: { from: ['sky'], leads: ['switch/idea+heat', 'chips/real+heat'] }, idea: { from: [], leads: ['switch/idea', 'chip/real+heat'] } } }
  }
];

/* The big questions. Each opens on a picture of its own that is moved by hand (questions/<id>.js), and is never
   answered. mark: its sign, drawn in a square of 24; meets: the questions it runs into. More are added as they are good
   enough to show, and no page ever lists them all. */
export const QUESTIONS = [
  { id: 'perfect', mark: 'M5 8l0 0M9 15l0 0M13 6l0 0M17 12l0 0M7 19l0 0M15 18l0 0M19 6l0 0', meets: ['whole', 'trust', 'moore'] },
  { id: 'digital', mark: 'M2 16h4V8h6v8h6V8h4', meets: ['physics', 'fluid'] },
  { id: 'whole', mark: 'M5 6l0 0M12 6l0 0M19 6l0 0M5 15l4 4 10-10', meets: ['perfect', 'trust', 'emergence'] },
  { id: 'physics', mark: 'M2 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0', meets: ['digital', 'nature', 'moore'] },
  { id: 'geometry', mark: 'M4 4h16v16H4zM9 9h6v6H9z', meets: ['efficiency', 'fluid', 'perfect'] },
  { id: 'fluid', mark: 'M4 4h16v16H4zM12 4v16M15 8h2M15 12h2M15 16h2', meets: ['geometry', 'efficiency', 'digital'] },
  { id: 'efficiency', mark: 'M13 2L5 14h6l-1 8 8-12h-6z', meets: ['geometry', 'moore'] },
  { id: 'trust', mark: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-6', meets: ['whole', 'nature'] },
  { id: 'nature', mark: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18', meets: ['physics', 'emergence'] },
  { id: 'emergence', mark: 'M7.5 8.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M4 14.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M11 14.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0', meets: ['whole', 'nature'] },
  { id: 'moore', mark: 'M4 20V5M9 20v-9M14 20v-5M19 20v-2', meets: ['efficiency', 'physics'] }
];
export const placesOf = q => PLACES.filter(p => q in p.asks).map(p => p.id);

/* every address, from the outside in: { address, place, level, follow, at: [zoom, level's number], from, leads } */
const said = (p, l, follow, own) => ({ address: `${p.id}/${l}${follow ? `+${follow}` : ''}`, place: p.id, level: l, follow, at: [p.zoom, LEVEL_IDS.indexOf(l)], ...own });
export const ADDRESSES = PLACES.flatMap(p => LEVEL_IDS.filter(l => p.levels[l]).map(l => said(p, l, null, p.levels[l])));
/* and every one that has its own words while something is followed */
export const FOLLOWED = PLACES.flatMap(p => FOLLOWS.flatMap(f => LEVEL_IDS.filter(l => p.follow?.[f]?.[l]).map(l => said(p, l, f, p.follow[f][l]))));
export const FINDINGS = [...ADDRESSES, ...FOLLOWED];
const byAddress = new Map(FINDINGS.map(a => [a.address, a]));
export const has = address => byAddress.has(address);
export function find(address) { const a = byAddress.get(address); if (!a) throw new RangeError(`nothing stands at "${address}" (lab/atlas.js)`); return a; }

/* what stands at a zoom and a level, and what it says while `follow` is followed */
export const placeAt = zoom => PLACES.find(p => zoom < p.until) ?? PLACES.at(-1);
export function standing(zoom, level = 0, follow = null) {
  const p = placeAt(zoom), l = LEVEL_IDS[Math.round(level)] in p.levels ? LEVEL_IDS[Math.round(level)] : 'real';
  return follow && p.follow?.[follow] ? find(`${p.id}/${p.follow[follow][l] ? l : 'real'}+${follow}`) : find(`${p.id}/${l}`);
}
