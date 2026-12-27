/* Where the things of a picture lie. A place says it as a plate of the stack does, in `spots`: a list of
     { id, as, name, boxes, at, r, act, now, entire }
   id: the key of its words; as: other keys that are the same thing (a chip that is dead is a chip); name: the id of its name
   on the picture, or several; boxes: [x0, x1, y0, y1, z0, z1] each, in the world, what stands forward when it is looked
   at closely; at: its middle, where the view goes; r: how far round it, for a thing with no box of its own; act: what a
   click does to it; now: for a thing that is moved while it is looked at, a function that gives its boxes; entire: all of
   it is to be seen, however wide it is, or a number: from at most so many times as far as the place is. What pick returns may say with `whole`, a list of boxes, what the piece that was
   pointed at belongs to: a wire, and all of its layer. Pure. */

/* the thing of a list that a key or a name on the picture belongs to */
export const byKey = (spots, key) => spots.find(s => s.id === key || s.as?.includes(key)) ?? null;
export const byName = (spots, name) => spots.find(s => s.name === name || (Array.isArray(s.name) && s.name.includes(name))) ?? null;
