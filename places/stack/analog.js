/* The plates of physics that adds. Its upper ones: places/plates/analog-top.js; its lower ones: places/plates/analog-wires.js, analog-switch.js and analog-atom.js. */
import { mind, machine, package_ } from '../plates/analog-top.js';
import { chip, blocks } from '../plates/analog-wires.js';
import { gate, switch_ } from '../plates/analog-switch.js';
import { atom } from '../plates/analog-atom.js';

export default { mind, machine, package: package_, chip, blocks, gate, switch: switch_, atom };
