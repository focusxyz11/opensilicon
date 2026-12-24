/* The places that stand by themselves: each is drawn, named, pointed at and looked at by its own folder, and joined to the
   lab by one line here. kit/app.js asks them all the same few things and knows nothing else about them.

   A place is a function (stage, kit) that returns
     update(state)   draws it, and says how it is looked at: null when it is not in view, else { by, span, center, tilt,
                     turn, aside, alone }. by: 0 to 1, how far its own camera holds, between the way's and its own;
                     alone: nothing else of the inside is drawn. A thing left out stays as the way has it
     holds(zoom, level)   whether what is under the pointer is its to say
     pick(o, d, values)   { ...part(place, id, values), boxes, proud, act }, or null
     labels()        [{ id, text, at, w }]
     bars()          [{ from, to, text, w }]
   state: { zoom, level, weights, style, heat, dt, still, held, into, away, small, size, unit, room, set, values, wait }.
   size: the page; unit: how many pixels a span is; room: the part of the page the words leave free; away: 0 to 1, how far
   the picture has drawn back for the page or a question; wait: how the machine does (engines/wait.js). */

export const OWN = [];
