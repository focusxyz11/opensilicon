/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Lowest wires',
  line: 'the finest wires, down to the gates',
  levels: {
    real: {
      name: 'Down through the layers',
      lead: 'Each one is finer than the last.',
      body: [
        'The lowest wires stand {m0} from one to the next. When a wire is this thin, electrons keep hitting its walls: make it half as wide and it resists more than twice as much.',
        'So shrinking helps the switch and hurts the wire.',
        'The supply needs room down here too, right beside the wires that carry numbers. On a test chip it came in through the back of the silicon instead, from the other side of the switches. The voltage sagged {behindSag} less, and the chip ran {behindFaster} faster.'
      ],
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
        lead: 'Most wires here only reach a neighbour, and stay pale.',
        body: [
          'One hop costs almost nothing. But there are more of these wires than of any other kind, and small costs paid billions of times are not small.',
          'A place where neighbours do most of the talking is the cheapest kind of machine there is. Brains are wired a lot like that.'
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
