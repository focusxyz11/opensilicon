/* The switch place's engines, one per level. Each lives in places/switch/engines/ and follows kernel/engines.js. */

import swing from './engines/swing.js';
import toy from './engines/toy.js';
import invent from './engines/invent.js';
import sky130 from './engines/sky130.js';
import copies from './engines/copies.js';

export const engines = [swing, toy, invent, sky130, copies];
