/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Lowest wires',
  line: 'the finest wires, down to the gates',
  levels: {
    real: {
      name: 'Down through the layers',
      lead: 'The nearer to the gates, the finer they get.',
      body: [
        'However wide the main roads of a town are, every house needs a path to its own door. So does every gate.',
        'So [[these wires|published]] are the finest, the lowest only {m0} from one to the next. But in so thin a wire electrons keep hitting the walls: half as wide, it resists more than twice as much. Shrinking helps the switch and hurts the wire.',
        'Here [[the supply|supply]] takes room from the numbers. On a test chip it came from the other side of the switches, through the silicon: the voltage sagged {behindSag} less, and the chip ran {behindFaster} faster.'
      ],
      turn: 'Pull the voltage, {supply}. What does the blue wire do?',
      asks: [
        'What waits at the bottom?'
      ],
      keeps: 'True size.',
      guess: 'Which wire goes where. Only a few of them are drawn, so that the lit one can be followed.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Many small trips',
        lead: 'Most wires here only reach a neighbour. The long pale ones bring power.',
        body: [
          'One hop costs almost nothing, but it is paid billions of times.',
          'The cheapest kind of machine is one where neighbours do most of the talking.'
        ],
        asks: [
          'What does a single flip leave behind?'
        ],
        keeps: 'Colour goes with the length of each wire, as drawn here.',
        guess: 'Which wire goes where, for only a few are drawn, and that all of them are equally busy.'
      }
    }
  }
};
