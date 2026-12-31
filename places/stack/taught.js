/* The plates of a net that teaches itself: its Mind and Block (places/plates/taught-net.js), its Switch (taught-switch.js), and four layers it does without, each with the outlines of what stands there in today's machine. */
import { mind, blocks } from '../plates/taught-net.js';
import { switch_ } from '../plates/taught-switch.js';
import { nothing } from '../plates/taught-parts.js';

const cut = (x, z, hx, hz) => [x - hx, x + hx, z - hz, z + hz];
const packages = [-34, -14, 6, 26].flatMap(x => [-11, 11].map(z => cut(x, z, 7.6, 7.6)));
const memory = [-36, 36].flatMap(x => [-12, 0, 12].map(z => cut(x, z, 7, 5)));
const fields = [-37.5, -12.5, 12.5, 37.5].flatMap(x => [-13.4, 0, 13.4].map(z => cut(x, z, 11, 5.4))).filter(([a, b, c, d]) => !(a < 3 && b > -3 && c < 3 && d > -3));
const gates = [-12.4, 0, 12.4].flatMap(x => [-13, 13].map(z => cut(x, z, 3.1, 5.4))).concat([[-49, 49, -20.6, -19], [-49, 49, 19, 20.6]]);

export default { mind, machine: nothing(packages, [0.9, 0.6]), package: nothing([cut(0, 0, 16, 14), ...memory], [1.6, 1.1]), chip: nothing(fields, [4, 2.6]), blocks, gate: nothing(gates, [6, 1.6], 'work', 2.2), switch: switch_ };
