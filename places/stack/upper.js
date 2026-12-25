/* The upper four plates: what the machine does, the machine, one of its packages, and the chip in it. Each is a function
   that builds a plate and gives { update(t, state), spots, door }. t: seconds; state.busy: how much of the chip works
   (engines/wait.js), 0 to 1; state.set: what a hand has set (lab/sliders.js). spots: named parts, to point at. door: the part that is the next
   layer down, [x, y, z] and how wide it is. */

/* the plates of the Mind, the Machine, the Package and the Chip, which a hand changes */
export { mind } from '../plates/mind.js';
export { machine } from '../plates/machine.js';
export { pack } from '../plates/package.js';
export { chip } from '../plates/chip.js';
