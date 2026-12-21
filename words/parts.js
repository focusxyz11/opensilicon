/* What a thing says when it is pointed at: its name and one line. Written once, as the claims are. Numbers are filled
   in by the place, from its own sizes and the engines. */
export const PARTS = {
  gate: ['gate', 'The push here opens or shuts the switch. Click it.'],
  sheet: ['nanosheet', 'Silicon, {thick} thick. The current runs through it.'],
  oxide: ['oxide', 'The wall. It lets the push through and keeps the electrons in.'],
  source: ['source', 'Electrons wait here for the gate to open.'],
  drain: ['drain', 'Where they end up, giving off heat.'],
  ends: ['source or drain', 'The two ends of a neighbour switch.'],
  spacer: ['spacer', 'Keeps the gate and the ends from touching.'],
  contact: ['contact', 'A plug that joins the switch to the wires above.'],
  copper: ['copper wire', 'The lowest wires, {m0} from one to the next.'],
  silicon: ['silicon', 'The ground everything stands on.'],
  hill: ['the gate', 'Click to press the hill down, or let it go.'],
  input: ['input', 'Click to flip it.'],
  output: ['output', 'It reads {reads}.'],
  groundRail: ['ground rail', 'Joined to the output, it makes a 0.'],
  supplyRail: ['supply rail', 'Your {supply}, at the end of its way down.'],
  n: ['n switch', 'Opens when the input is 1. Click to flip.'],
  p: ['p switch', 'Opens when the input is 0. Click to flip.'],
  beam: ['the input', 'Click to tip it the other way.'],
  logic: ['logic', 'Adds, compares, decides. An add done here costs 1.'],
  memory: ['memory', 'Fetching a number from here costs about {sram} adds.'],
  io: ['the edge of the chip', 'Past here is memory outside. A number from there costs about {dram} adds.'],
  other: ['clocks and the rest', 'Keeps time, senses heat, tests the others.'],
  supply: ['the supply', '{supply}, on its way to the gate.'],
  bump: ['the supply bump', 'Your {supply} comes in here.']
};
export const say = (key, v = {}) => { const [name, line] = PARTS[key]; return { name, line: line.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '') }; };
