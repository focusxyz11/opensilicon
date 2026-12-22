/* The atlas: the one register of the lab. Everything it shows has an address, `place/level`, and is listed here and
   nowhere else. The page, the zoom rail, the level dial, search, the tests and MAP.md all read it.

   A place: id; zoom, where it stands on the way down; until, where the next one takes over; rail, whether it is named on
   the zoom rail; levels, the ones that are built, each with from, where
   its numbers come from (named in words/en/lab.js), and leads, the addresses its smaller questions lead to, in the order its words ask them.
   A place may also be followed through: `follow` lists what (FOLLOWS) and at which levels it has its own words there;
   at the others it says what it says at Real. What stands with something followed is `place/level+heat`.
   asks: the big questions that can be met at a place. One at a time stands over its picture, in words, and another the
   next time; one that is touched by what the visitor is doing comes first (`when`, below). No question owns a place.
   invent: the level at which a visitor may change the place and make a machine of their own (lab/made.js). It is
   Idea and never Real, for nobody has built what they make.
   What a place says is in words/en/<id>.js; how it is drawn, in places/. There is no route: a visitor goes anywhere,
   and the page they read is made of where they have been (kit/words.js). */

import { LEVEL_IDS } from '../kit/levels.js';

/* what a visitor can take along through every place */
export const FOLLOWS = ['heat'];

export const PLACES = [
  { id: 'chips', zoom: 0, until: 0.07, rail: true, asks: ['perfect', 'trust', 'moore'], levels: { real: { from: ['sky'], leads: ['chip/real', 'chips/real+heat'] } }, follow: { heat: { real: { from: ['sky'], leads: ['chip/real+heat', 'blocks/real+heat'] } } } },
  { id: 'chip', zoom: 0.12, until: 0.2, rail: true, asks: ['whole', 'efficiency', 'geometry'], levels: { real: { from: [], leads: ['chips/real', 'blocks/real'] } }, follow: { heat: { real: { from: ['energy'], leads: ['blocks/real+heat', 'switch/real+heat'] } } } },
  { id: 'blocks', zoom: 0.25, until: 0.34, rail: true, asks: ['fluid', 'efficiency', 'geometry'], invent: 'idea', levels: { real: { from: ['energy'], leads: ['blocks/idea', 'wiring/real'] }, idea: { from: ['energy', 'machines'], leads: ['wiring/real+heat', 'gate/idea', 'switch/larger'] } },
    follow: { heat: { real: { from: ['energy'], leads: ['wiring/real+heat', 'blocks/idea'] }, idea: { from: ['energy', 'machines'], leads: ['blocks/real+heat', 'switch/idea+heat'] } } } },
  { id: 'topwires', zoom: 0.41, until: 0.5, asks: ['geometry', 'moore'], levels: { real: { from: ['intel'], leads: ['lowwires/real'] } }, follow: { heat: { real: { from: ['wire'], leads: ['wiring/real+heat'] } } } },
  { id: 'wiring', zoom: 0.58, until: 0.66, rail: true, asks: ['geometry', 'emergence', 'trust'], levels: { real: { from: ['intel'], leads: ['blocks/real', 'lowwires/real'] } }, follow: { heat: { real: { from: ['wire'], leads: ['chip/real+heat', 'gate/real+heat'] } } } },
  { id: 'lowwires', zoom: 0.74, until: 0.848, asks: ['emergence', 'perfect'], levels: { real: { from: ['intel'], leads: ['gate/real'] } }, follow: { heat: { real: { from: ['wire'], leads: ['gate/real+heat'] } } } },
  {
    id: 'gate', zoom: 0.86, until: 0.93, rail: true, asks: ['digital', 'physics', 'emergence'], levels: {
      real: { from: ['ibm'], leads: ['gate/larger'] },
      cutaway: { from: ['ibm'], leads: ['gate/larger'] },
      larger: { from: ['sky'], leads: ['gate/idea'] },
      idea: { from: ['sky'], leads: ['switch/larger', 'switch/idea'] }
    },
    follow: { heat: { real: { from: [], leads: ['gate/idea', 'switch/real+heat'] } } }
  },
  {
    id: 'switch', zoom: 1, until: 1, rail: true, asks: ['physics', 'digital', 'nature', 'moore'], levels: {
      real: { from: ['sky', 'ibm'], leads: ['switch/cutaway'] },
      cutaway: { from: ['sky', 'ibm'], leads: ['switch/larger'] },
      larger: { from: ['sky'], leads: ['chips/real', 'switch/idea'] },
      idea: { from: ['sky'], leads: ['chips/real', 'blocks/real+heat'] }
    },
    follow: { heat: { real: { from: ['sky'], leads: ['switch/idea+heat', 'chips/real+heat'] }, idea: { from: [], leads: ['switch/idea', 'chip/real+heat'] } } }
  }
];

/* The big questions. Each opens on a picture of its own that is moved by hand (questions/<id>.js), and is never
   answered. when: what a visitor may be doing that brings it up, following the heat or having broken chips; meets: the
   questions it runs into. More are added as they are good enough to show, and no page ever lists them all. */
export const QUESTIONS = [
  { id: 'perfect', when: 'broken', meets: ['whole', 'trust', 'moore'] },
  { id: 'digital', meets: ['physics', 'fluid'] },
  { id: 'whole', when: 'broken', meets: ['perfect', 'trust', 'emergence'] },
  { id: 'physics', meets: ['digital', 'nature', 'moore'] },
  { id: 'geometry', when: 'heat', meets: ['efficiency', 'fluid', 'perfect'] },
  { id: 'fluid', meets: ['geometry', 'efficiency', 'digital'] },
  { id: 'efficiency', when: 'heat', meets: ['geometry', 'moore'] },
  { id: 'trust', meets: ['whole', 'nature'] },
  { id: 'nature', meets: ['physics', 'emergence'] },
  { id: 'emergence', meets: ['whole', 'nature'] },
  { id: 'moore', meets: ['efficiency', 'physics'] }
];
export const placesOf = q => PLACES.filter(p => p.asks.includes(q)).map(p => p.id);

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

/* the question to meet at a place now: one that what is happening brings up, else any; the one heard longest ago first */
export function askAt(place, doing, heard) {
  const all = PLACES.find(p => p.id === place).asks, near = all.filter(q => QUESTIONS.find(x => x.id === q).when === doing), pool = near.length ? near : all;
  return pool.reduce((a, q) => (heard.lastIndexOf(q) < heard.lastIndexOf(a) ? q : a));
}
