/* How the fab's matter looks. What the lab has too looks as it does there (kit/styles.js), on the stack's paper; what only a
   factory ever sees has colours of its own, here and nowhere else. */

import { stackStyle, INK, MATTER as PARTS, FLOWS } from '../../kit/styles.js';
import { TONES } from '../stack/parts.js';

export const STYLE = stackStyle();
const AS = { silicon: 'silicon', sige: 'sige', sheet: 'sheet', spacer: 'spacer', doped: 'doped', oxide: 'oxide', gate: 'gate', contact: 'contact', copper: 'copper' };
export const OWN = { silicon: '#b9b8b2', glass: '#dfe5e4', standin: '#9d93a5', resist: '#cf8d9b', lit: '#f0cf74', mask: INK, light: '#eebb3c', memory: PARTS.remembers, tube: '#555b66', spoiled: '#6b4a3c' };

/* a look for one kind of matter: the kit's, with its own colour where it has one */
export function lookOf(kit, name) {
  const m = kit.copy(AS[name] ?? 'oxide');
  m.transparent = true;
  m.userData.matter = name;
  return m;
}
/* after the kit has dressed its copies, each frame */
export function dress(m, THREE, spoil = 0) {
  const own = OWN[m.userData.matter];
  if (own) { m.color.set(own); m.userData.side.set(own); }
  if (m.userData.matter === 'copper') m.userData.side.copy(m.color).multiplyScalar(0.94);
  if (spoil > 0) { const c = dress.spoiled ??= new THREE.Color(OWN.spoiled); m.color.lerp(c, 0.8 * spoil); m.userData.side.lerp(c, 0.8 * spoil); }
}
export const HEAT = FLOWS.heat;
/* what the factory is painted with, the floor and its machines alike */
export const PAINT = { shell: '#fbfaf6', grey: TONES.wait, dark: TONES.dark, window: '#39404e', blue: TONES.work, wafer: '#aeb6c2', film: '#dcebf2', light: OWN.light, plasma: '#8f7ad6', copper: '#d98f58', pad: '#7d9184', mask: INK, warm: TONES.moves, box: '#c3bcad', floor: '#e6e2d7', yellow: '#f3dd98', road: '#dcd6c8', wall: '#dedacf', cream: TONES.memory, suit: '#ffffff', face: '#e8c9ae', cut: '#cfc8b9', hollow: '#4b5261' };
