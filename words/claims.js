/* The lab's words, written once. There is one claim for each place the way down stops at, in the order it is
   travelled. The picture shows a claim's name and lead line; "Read on" opens the same claims as one page, and
   scrolling that page travels the same way down (kit/words.js). So the document and the world cannot disagree.

   A claim: id; at [zoom, level]; q, the core question felt here (words/questions.js); name; lead, the line the picture
   shows; body, its sentences; turn, something to do; asks, more questions, each a door to the place where it is felt;
   source, where its numbers come from.

   In braces, a number an engine or a fact gives (words/values.js), never typed here. {supply}, {copies} and {years} are
   shared with the world: the reader can pull them, and the picture follows. [[word]] or [[word|name]] ties a word to the
   name on the picture. */

import { STOPS } from '../places/chip/size.js';

const G = STOPS.gate;
const SKY = "Voltages and currents: SkyWater's open 130 nm transistor, modelled in ngspice. No open model exists for a 2 nm one.";
const IBM = "Sizes: IBM's 2 nm test chip, as Semiconductor Digest reported them.";

export const CLAIMS = [
  {
    id: 'chips', at: [STOPS.tray, 0], q: 'perfect', name: '240 chips, one design',
    lead: 'Lower the voltage and see which ones live. Point at a chip to ask it; click to go into it.',
    body: [
      'Every chip here was made from the same drawing, and no two came out the same. A switch is so small that a few atoms more or less change the voltage it turns on at.',
      'A chip works only if its worst switch works. Here each chip has {copies} switches and runs at {supply}: after {years}, {alive} of the 240 still work.',
      'Pull the number of switches down and the unlucky ones get rare. Push it up, and on every chip somebody is unlucky. The drawing never changed.'
    ],
    turn: 'Find the coolest chip you can: the lowest voltage at which 99 of 100 still last ten years. You are at {heat} of the heat.',
    asks: [['Could a chip go on working with broken switches in it?', 'chip'], ['Where does the heat come from?', 'switch-larger']],
    source: SKY
  },
  {
    id: 'chip', at: [STOPS.chip, 0], q: 'whole', name: 'One chip',
    lead: 'Face up, as it was made. Everything it will ever know comes in through these bumps.',
    body: [
      'In its package the chip lies face down on its bumps. Through them come its data and its power, and nothing else.',
      'One bump is lit. It brings the supply, the {supply} you set, and one blue wire carries it from here to a single gate. Follow it down.',
      'Nobody checks the switches one by one. The whole is trusted because every part has room to spare, and room costs heat.'
    ],
    turn: 'Lower the voltage, then go back up to the 240. Is yours still alive?',
    asks: [['What if parts were allowed to fail, and others noticed?', 'chips'], ['What is under the lid?', 'blocks']],
    source: 'The size of the chip and its bumps are drawn: IBM says only "the size of a fingernail".'
  },
  {
    id: 'blocks', at: [STOPS.blocks, 0], q: 'fluid', name: 'A city of blocks',
    lead: 'Logic beside memory, at every size. Point at a block to see what fetching a number from it costs.',
    body: [
      '[[Logic|logic]] does the work: it adds, compares, decides. Its shape is fixed on the day the chip is made. [[Memory|memory]] holds what may still change, and the program is part of that: what the machine does tomorrow is only numbers.',
      'But every number has to travel. Fetching one from memory on the chip costs about as much as {sram} adds. From memory outside the chip, about {dram}.',
      'So a machine can spend far more on moving numbers than on using them. Most ideas for a new machine begin here.'
    ],
    turn: 'Point at blocks near and far, then at the edge. If you could change one thing in this city, what would it be?',
    asks: [['What if memory could do the sums itself?', 'wiring'], ['Why not put everything close together?', 'wiring']],
    source: 'The floor plan is drawn: IBM publishes none. Energies: a 45 nm chip, Table I of Pedram et al.'
  },
  {
    id: 'top', at: [0.41, 0], q: 'geometry', name: 'The top wires',
    lead: 'The view is now about as wide as a human hair. The widest wires bring power.',
    body: [
      'A wire is like a pipe: a thin one resists. So the supply comes in on the widest wires there are, and narrows only near the end of its way.',
      'The thinner ones come in bundles and pieces, because each has somewhere to go.'
    ],
    turn: 'Point at a wire to see how wide it is.',
    asks: [['Could power come in from the other side, out of the way?', 'layers']],
    source: "The blue light is drawn on. The widths up here are drawn to fit."
  },
  {
    id: 'wiring', at: [STOPS.wiring, 0], q: 'geometry', name: 'One piece of the wiring',
    lead: 'Fifteen layers in the width of a red blood cell, cut open. Point at a layer; click to go to it.',
    body: [
      'Each layer runs across the one below it, like streets and avenues, so any two places can be joined with a few turns.',
      'Parts that talk want to sit close, because every step of wire costs time and energy. Parts that work get hot, and want to sit apart. All of it has to fit in the same small block.',
      'A bigger machine makes both worse at once: there is more to reach, and more heat in the middle.'
    ],
    turn: 'Follow the [[supply|the supply]] to the bottom and count its turns.',
    asks: [['What if chips were stacked, so wires went up and not out?', 'blocks'], ['How thin can a wire get?', 'layers']],
    source: "The piece is cut out and drawn apart; its layers are true size. Wiring: Intel 4's, its five lowest pitches as published, the rest drawn to fit."
  },
  {
    id: 'layers', at: [0.74, 0], q: 'geometry', name: 'Down through the layers',
    lead: 'Each one is finer than the last.',
    body: [
      'The lowest wires stand {m0} from one to the next. When a wire is this thin, electrons keep hitting its walls: make it half as wide and it resists more than twice as much.',
      'So shrinking helps the switch and hurts the wire.'
    ],
    asks: [['What waits at the bottom?', 'gate']],
    source: "Wiring: Intel 4's, its five lowest pitches as published, the rest drawn to fit."
  },
  {
    id: 'gate', at: [G, 0], q: 'digital', name: 'The smallest gate',
    lead: 'Two switches, one input: a 1 goes in, a 0 comes out. Click the input to flip it.',
    body: [
      'It is called a NOT. With the [[input]] at 1, one switch joins the [[output]] to the [[ground rail]]. With the input at 0, the other joins it to the [[supply rail]].',
      'Look for the 1 in here and you will not find it. There is a wire that is full of electrons or emptied of them, and an agreement about what to call that.'
    ],
    asks: [['What does the wire say while it is half full?', 'gate-larger']],
    source: "Two switches at their reported sizes. The gate's own wiring is drawn: IBM's cells are not published."
  },
  {
    id: 'gate-cutaway', at: [G, 1], q: 'digital', name: 'The gate, cut level',
    lead: 'One blue strip crosses both switches, so one voltage moves them opposite ways.',
    body: [
      'The two switches are made of slightly different stuff: [[silicon]] with extra electrons at the ends of one, [[silicon-germanium]] short of them at the ends of the other. That is why the same push opens one and shuts the other.',
      'Nothing here moves. This level shows what it is made of, and gives up time to do it.'
    ],
    source: "Two switches at their reported sizes. The gate's own wiring is drawn."
  },
  {
    id: 'gate-larger', at: [G, 2], q: 'digital', name: 'The gate at work',
    lead: 'Click anywhere on it to flip the input, and watch electrons fill the output wire or leave it.',
    body: [
      'The [[output wire]] reads {reads}. While it fills or empties it reads neither. A clock tells the rest of the chip when to look, so nobody sees the in-between.',
      'Lower the voltage from {supply}: the push weakens, and the wire takes longer to make up its mind. Look too early and you read a wrong answer.'
    ],
    turn: 'Lower the voltage, then flip the input quickly. Can you catch it on neither?',
    asks: [['What if we used the in-between, and did not hide it?', 'gate-idea']],
    source: 'A few dozen electrons stand for the real number, slowed about a trillion times: drawn to be watched.'
  },
  {
    id: 'gate-idea', at: [G, 3], q: 'digital', name: 'The bit is a level',
    lead: 'One input, two hills: as one goes down, the other comes up. The middle follows the lower one.',
    body: [
      'The level in the middle is the bit. Push the input a little and the middle hardly moves; push it past halfway and it runs to the other side.',
      'That is how something exact is made from something that wobbles: at every gate, small errors are pulled back and forgotten. It is also why each step throws energy away.'
    ],
    asks: [['What does it cost to forget?', 'switch-larger'], ['Must a machine be exact?', 'switch-idea']],
    source: 'No size here. The hills are drawn.'
  },
  {
    id: 'switch', at: [1, 0], q: 'physics', name: 'One switch',
    lead: 'A gate every {pitch}, each wrapped around three sheets of silicon. Point at a part to ask it.',
    body: [
      'This is a transistor as IBM built it for its 2 nm test chip. The [[gate]] reaches only {glen} along the current.',
      'A switch should be on or off. A real one is never quite off: the one we can measure freely, SkyWater\'s, passes {on} for each micrometre of its width when on, and still leaks {off} when off.'
    ],
    asks: [['What holds the current back?', 'switch-cutaway']],
    source: `${IBM} ${SKY}`
  },
  {
    id: 'switch-cutaway', at: [1, 1], q: 'physics', name: 'What it is made of',
    lead: 'Three sheets of silicon, each {thick} thick, held by the gate on every side.',
    body: [
      'Between the [[gate]] and each [[sheet|nanosheet]] lies an insulating skin a few atoms thick. At true size you can hardly see it, and it is the whole wall between on and off.',
      'The [[source]] and the [[drain]] are silicon with other atoms mixed in, so they always have charge to give.'
    ],
    asks: [['What if the wall were only one atom thick?', 'switch-larger']],
    source: `${IBM} The skin has no published figure: it is drawn.`
  },
  {
    id: 'switch-larger', at: [1, 2], q: 'physics', name: 'How it works',
    lead: 'Click to open or shut the gate. Electrons cross from source to drain while it is open.',
    body: [
      'Open, it carries {ratio} the current it leaks when shut. That gap is what makes it a switch.',
      'The orange glow is [[heat]]. Each flip leaves a little behind, and it falls with the square of the voltage: at {supply}, {heat} of what it was at the start.',
      'We spend all this to make electrons behave exactly. They never asked to.'
    ],
    turn: 'Shut the gate and wait. Does anything still get through?',
    asks: [['Which chips can stand a lower voltage?', 'chips'], ['Why can the voltage not fall for ever?', 'switch-idea']],
    source: SKY
  },
  {
    id: 'switch-idea', at: [1, 3], q: 'moore', name: 'Why it must be so',
    lead: 'The gate only lowers a hill. Heat decides who gets over it.',
    body: [
      'Electrons share out heat unevenly, so a few always have enough to cross. At room temperature, every {floor} the hill comes down lets ten times more across. No switch that works this way can do better, however small it is made.',
      'That is why the voltage stopped falling, and with it the easy gains. For decades, smaller also meant cooler. Something else has to take its place.',
      '{room}'
    ],
    turn: 'This is the bottom of the machine as it is built today. What would you put here instead of a hill?',
    asks: [['What would fail first at a lower voltage?', 'chips'], ['Where else could a machine save?', 'blocks']],
    source: `The floor is an exact law: ln 10 × kT/q at 27 °C. ${SKY}`
  }
];

export const claim = id => CLAIMS.find(c => c.id === id);

/* which claim the picture stands at, for a zoom and a level: on the way down the nearest one, at the gate and the
   switch the one for the level */
const WAY = CLAIMS.filter(c => c.at[0] < G);
const EDGE = [0.07, 0.2, 0.34, 0.5, 0.66];   // on the zoom dial, where the picture stops being one thing and becomes the next
export function claimAt(zoom, level = 0) {
  if (zoom < G - 0.012) { const i = EDGE.findIndex(e => zoom < e); return WAY[i < 0 ? WAY.length - 1 : i]; }
  const z = zoom < (G + 1) / 2 ? G : 1;
  return CLAIMS.find(c => c.at[0] === z && c.at[1] === Math.round(level));
}
