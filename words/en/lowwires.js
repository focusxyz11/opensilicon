/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Lowest wires',
  levels: {
    real: {
      name: 'Down through the layers',
      lead: 'Each one is finer than the last.',
      body: [
        'The lowest wires stand {m0} from one to the next. When a wire is this thin, electrons keep hitting its walls: make it half as wide and it resists more than twice as much.',
        'So shrinking helps the switch and hurts the wire.'
      ],
      asks: [
        'What waits at the bottom?'
      ],
      keeps: 'True size.',
      guess: 'Which wire goes where.'
    }
  }
};
