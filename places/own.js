/* The places that stand by themselves: each is drawn, named, pointed at and looked at by its own folder, and joined to the
   lab by one line here. kit/app.js asks them all the same few things and knows nothing else about them.

   A place is a function (stage, kit) that returns
     group           all it draws, in one group; it sets its own `visible` in every update
     update(state)   draws it, and says how it is looked at: null when it is not in view, else { by, span, center, tilt,
                     turn, aside, alone }. by: 0 to 1, how far its own camera holds, between the way's and its own;
                     alone: 1 when nothing else of the inside is drawn, and between 1 and 0 while it is laid over what comes
                     next, seen from the same place; bent: it is not drawn at its own size, so none is said;
                     turns: how much of a drag it is turned by, 1 if left out. A thing left out stays as
                     the way has it
     holds(zoom, level, made)   whether what is under the pointer is its to say; made: which machine it is, counted as in machines/index.js
     pick(o, d, values)   { ...part(place, id, values), boxes, proud, act }, or null. act: what a click does, { go: an address }
                          or { do: a function }, or what else kit/app.js knows (act)
     grab({ o, d })       may be left out. What the hand has just taken hold of: a function that is told of every move, with
                          { o, d, dx, dy }, the ray under the pointer and how many pixels it went; or null, and the drag
                          turns the picture as it does everywhere. The arrow keys use it too, on the thing that stands forward
     telling()       may be left out. What happens just now, in words, over the caption: { on, text }, or null
     labels()        [{ id, text, at, w }], and is: 'does' with do: a function, for a name that is itself something to click
     spots(values)   its things and where they lie (kit/things.js)
     stops()         may be left out. Whether a hand has just stopped it, so that no number of what it does is shown
     values()        may be left out. Numbers and words of its own that change, for the braces in its stories: { name: text }
     bars()          [{ from, to, text, w }]
     beside          may be left out. How many pixels its names take at its right, where it is the plate of a page; 168 if it does not say
   state: { zoom, level, made, weights, style, heat, dt, still, held, into, away, small, size, unit, room, wider, close, set, pull, values,
   wait, plate }.
   set: what every slider is set to (lab/sliders.js); pull(id, value): the hand has set one of them in the picture. size: the page; unit: how many pixels a span is; room: the part of the page the words leave free; wider: how much
   wider than it says every view is made, so that the words have room, for a place that has measured that itself; close: the thing
   that is looked at closely, or null; away: 0 to 1, how far
   the picture has drawn back for the page or a question; wait: how the machine does (engines/wait.js); plate: what its plate on the stack is
   drawn in, { group, room }, room being the part of the page it has there. */

/* of two that are in view at once, the later one's camera is laid over the earlier one's */
import { createPackage } from './package/index.js';
import { createMachine } from './machine/index.js';
import { createMind } from './mind/index.js';
import { createHand as createCount } from './queue/hand.js';
import { createCut } from './die/cut.js';
import { createTrip } from './die/trip.js';
import { createDark } from './dark/index.js';
import { createInside } from './free/index.js';
import { createFold } from './fold/index.js';
import { createStand } from './wires/stand.js';
import { createHand } from './gate/hand.js';
import { createKeep } from './keep/index.js';
import { createGrip } from './beneath/index.js';
import { createHand as createFlowing } from './flows/index.js';
import { createAcross } from './flows/across.js';
import { createMeet } from './meet/index.js';

export const OWN = [
  createPackage,
  createMachine,
  createMind,
  createCount,
  createCut,
  createTrip,
  createDark,
  createInside,
  createFold,
  createStand,
  createHand,
  createKeep,
  createGrip,
  createFlowing,
  createAcross,
  createMeet
];
