/* The places that stand by themselves: each is drawn, named, pointed at and looked at by its own folder, and joined to the
   lab by one line here. kit/app.js asks them all the same few things and knows nothing else about them.

   A place is a function (stage, kit) that returns
     update(state)   draws it, and says how it is looked at: null when it is not in view, else { by, span, center, tilt,
                     turn, aside, alone }. by: 0 to 1, how far its own camera holds, between the way's and its own;
                     alone: nothing else of the inside is drawn. With aside it has fitted itself into `room`,
                     and the page or a question that makes the room small is already counted. A thing left out stays as the way has it
     holds(zoom, level)   whether what is under the pointer is its to say
     pick(o, d, values)   { ...part(place, id, values), boxes, proud, act }, or null. act: what a click does, { go: an address }
                          or { do: a function }
     grab({ o, d })       may be left out. What the hand has just taken hold of: a function that is told of every move, with
                          { o, d, dx, dy }, the ray under the pointer and how many pixels it went; or null, and the drag
                          turns the picture as it does everywhere
     labels()        [{ id, text, at, w }]
     bars()          [{ from, to, text, w }]
     telling()       may be left out. What it says just now, in the line under the caption: { show: 0 to 1, on, text }, or null
   state: { zoom, level, weights, style, heat, dt, still, held, into, away, small, size, unit, room, set, values, wait }.
   size: the page; unit: how many pixels a span is; room: the part of the page the words leave free; away: 0 to 1, how far
   the picture has drawn back for the page or a question; wait: how the machine does (engines/wait.js). */

import { createTrip } from './die/trip.js';

export const OWN = [createTrip];
