/* The atlas: the one register of the lab. Everything it shows has an address, `place/level`, and is listed here and
   nowhere else. The page, the zoom rail, the level dial, search, the tests and MAP.md all read it.

   A place: id; zoom, where it stands on the way down; until, where the next one takes over; rail, whether it is named on
   the zoom rail; levels, the ones that are built, each with q, the core question felt there; from, where
   its numbers come from (both named in words/en/lab.js); and leads, the addresses its smaller questions lead to, in the order its words ask them.
   A place may also be followed through: `follow` lists what (FOLLOWS) and at which levels it has its own words there;
   at the others it says what it says at Real. What stands with something followed is `place/level+heat`.
   What a place says is in words/en/<id>.js; how it is drawn, in places/. There is no route: a visitor goes anywhere,
   and the page they read is made of where they have been (kit/words.js). */

import { LEVEL_IDS } from '../kit/levels.js';

/* what a visitor can take along through every place */
export const FOLLOWS = ['heat'];

export const PLACES = [
  { id: 'chips', zoom: 0, until: 0.07, rail: true, levels: { real: { q: 'perfect', from: ['sky'], leads: ['chip/real', 'chips/real+heat'] } }, follow: { heat: { real: { q: 'perfect', from: ['sky'], leads: ['chip/real+heat', 'blocks/real+heat'] } } } },
  { id: 'chip', zoom: 0.12, until: 0.2, rail: true, levels: { real: { q: 'whole', from: [], leads: ['chips/real', 'blocks/real'] } }, follow: { heat: { real: { q: 'geometry', from: ['energy'], leads: ['blocks/real+heat', 'switch/real+heat'] } } } },
  { id: 'blocks', zoom: 0.25, until: 0.34, rail: true, levels: { real: { q: 'fluid', from: ['energy'], leads: ['blocks/real+heat', 'wiring/real'] } }, follow: { heat: { real: { q: 'fluid', from: ['energy'], leads: ['wiring/real+heat', 'gate/idea'] } } } },
  { id: 'topwires', zoom: 0.41, until: 0.5, levels: { real: { q: 'geometry', from: ['intel'], leads: ['lowwires/real'] } }, follow: { heat: { real: { q: 'geometry', from: ['wire'], leads: ['wiring/real+heat'] } } } },
  { id: 'wiring', zoom: 0.58, until: 0.66, rail: true, levels: { real: { q: 'geometry', from: ['intel'], leads: ['blocks/real', 'lowwires/real'] } }, follow: { heat: { real: { q: 'geometry', from: ['wire'], leads: ['chip/real+heat', 'gate/real+heat'] } } } },
  { id: 'lowwires', zoom: 0.74, until: 0.848, levels: { real: { q: 'geometry', from: ['intel'], leads: ['gate/real'] } }, follow: { heat: { real: { q: 'geometry', from: ['wire'], leads: ['gate/real+heat'] } } } },
  {
    id: 'gate', zoom: 0.86, until: 0.93, rail: true, levels: {
      real: { q: 'digital', from: ['ibm'], leads: ['gate/larger'] },
      cutaway: { q: 'digital', from: ['ibm'], leads: ['gate/larger'] },
      larger: { q: 'digital', from: ['sky'], leads: ['gate/idea'] },
      idea: { q: 'digital', from: ['sky'], leads: ['switch/larger', 'switch/idea'] }
    },
    follow: { heat: { real: { q: 'physics', from: [], leads: ['gate/idea', 'switch/real+heat'] } } }
  },
  {
    id: 'switch', zoom: 1, until: 1, rail: true, levels: {
      real: { q: 'physics', from: ['sky', 'ibm'], leads: ['switch/cutaway'] },
      cutaway: { q: 'physics', from: ['sky', 'ibm'], leads: ['switch/larger'] },
      larger: { q: 'physics', from: ['sky'], leads: ['chips/real', 'switch/idea'] },
      idea: { q: 'moore', from: ['sky'], leads: ['chips/real', 'blocks/real+heat'] }
    },
    follow: { heat: { real: { q: 'physics', from: ['sky'], leads: ['switch/idea+heat', 'chips/real+heat'] }, idea: { q: 'moore', from: [], leads: ['switch/idea', 'chip/real+heat'] } } }
  }
];

/* every address, from the outside in: { address, place, level, follow, at: [zoom, level's number], q, from, leads } */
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
