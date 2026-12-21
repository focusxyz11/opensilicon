/* The atlas: the one register of the lab. Everything it shows has an address, `place/level`, and is listed here and
   nowhere else. The page, the zoom rail, the level dial, search, the tests and MAP.md all read it.

   A place: id; zoom, where it stands on the way down; until, where the next one takes over; rail, whether it is named on
   the zoom rail; levels, the ones that are built, each with q, the core question felt there; from, where
   its numbers come from (both named in words/en/lab.js); and leads, the addresses its smaller questions lead to, in the order its words ask them.
   What a place says is in words/en/<id>.js; how it is drawn, in places/. */

import { LEVEL_IDS } from '../kit/levels.js';

export const PLACES = [
  { id: 'chips', zoom: 0, until: 0.07, rail: true, levels: { real: { q: 'perfect', from: ['sky'], leads: ['chip/real', 'switch/larger'] } } },
  { id: 'chip', zoom: 0.12, until: 0.2, rail: true, levels: { real: { q: 'whole', from: [], leads: ['chips/real', 'blocks/real'] } } },
  { id: 'blocks', zoom: 0.25, until: 0.34, rail: true, levels: { real: { q: 'fluid', from: ['energy'], leads: ['wiring/real', 'wiring/real'] } } },
  { id: 'topwires', zoom: 0.41, until: 0.5, levels: { real: { q: 'geometry', from: ['intel'], leads: ['lowwires/real'] } } },
  { id: 'wiring', zoom: 0.58, until: 0.66, rail: true, levels: { real: { q: 'geometry', from: ['intel'], leads: ['blocks/real', 'lowwires/real'] } } },
  { id: 'lowwires', zoom: 0.74, until: 0.848, levels: { real: { q: 'geometry', from: ['intel'], leads: ['gate/real'] } } },
  {
    id: 'gate', zoom: 0.86, until: 0.93, rail: true, levels: {
      real: { q: 'digital', from: ['ibm'], leads: ['gate/larger'] },
      cutaway: { q: 'digital', from: ['ibm'], leads: ['gate/larger'] },
      larger: { q: 'digital', from: ['sky'], leads: ['gate/idea'] },
      idea: { q: 'digital', from: ['sky'], leads: ['switch/larger', 'switch/idea'] }
    }
  },
  {
    id: 'switch', zoom: 1, until: 1, rail: true, levels: {
      real: { q: 'physics', from: ['sky', 'ibm'], leads: ['switch/cutaway'] },
      cutaway: { q: 'physics', from: ['sky', 'ibm'], leads: ['switch/larger'] },
      larger: { q: 'physics', from: ['sky'], leads: ['chips/real', 'switch/idea'] },
      idea: { q: 'moore', from: ['sky'], leads: ['chips/real', 'blocks/real'] }
    }
  }
];

/* every address, in the order the dive meets it: { address, place, level, at: [zoom, level's number], q, leads } */
export const ADDRESSES = PLACES.flatMap(p => LEVEL_IDS.filter(l => p.levels[l]).map(l => ({ address: `${p.id}/${l}`, place: p.id, level: l, at: [p.zoom, LEVEL_IDS.indexOf(l)], ...p.levels[l] })));
const byAddress = new Map(ADDRESSES.map(a => [a.address, a]));
export function find(address) { const a = byAddress.get(address); if (!a) throw new RangeError(`nothing stands at "${address}" (lab/atlas.js)`); return a; }

/* A route is an ordered list of addresses. A page of text is a route; the dive is the one the lab has now. */
export const ROUTES = { dive: ADDRESSES.map(a => a.address) };

/* what stands at a zoom and a level */
export const placeAt = zoom => PLACES.find(p => zoom < p.until) ?? PLACES.at(-1);
export function standing(zoom, level = 0) { const p = placeAt(zoom); return find(`${p.id}/${LEVEL_IDS[Math.round(level)] in p.levels ? LEVEL_IDS[Math.round(level)] : 'real'}`); }
