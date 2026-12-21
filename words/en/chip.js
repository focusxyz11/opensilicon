/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'One chip',
  levels: {
    real: {
      name: 'One chip',
      lead: 'Face up, as it was made. Everything it will ever know comes in through these bumps.',
      body: [
        'In its package the chip lies face down on its bumps. Through them come its data and its power, and nothing else.',
        'One bump is lit. It brings the supply, the {supply} you set, and one blue wire carries it from here to a single gate. Follow it down.',
        'Nobody checks the switches one by one. The whole is trusted because every part has room to spare, and room costs heat.'
      ],
      turn: 'Lower the voltage, then go back up to the 240. Is yours still alive?',
      asks: [
        'What if parts were allowed to fail, and others noticed?',
        'What is under the lid?'
      ],
      keeps: 'True size: the bare chip, face up.',
      guess: 'The size of the chip and of its bumps: IBM says only "the size of a fingernail".'
    }
  },
  labels: {
    size: 'about {side} mm'
  }
};
