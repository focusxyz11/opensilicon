/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Wiring',
  line: 'fifteen layers of wire, one on another',
  levels: {
    real: {
      name: 'One piece of the wiring',
      lead: 'Fifteen layers of wire, in a piece as wide as a red blood cell.',
      body: [
        'At a large dinner, those who talk the most should sit close together. So it is on a chip.',
        'Every step of wire costs time and energy, so parts that talk want to be near. Parts that work get hot, and want to be apart.',
        'Why so many layers? In one layer all wires run the same way, and in the next across, so two together reach any point. The low ones are fine, for neighbours. A long trip is quicker on a wide one, above.'
      ],
      turn: 'Follow the blue wire down and count its turns.',
      asks: [
        'What if chips were stacked, so wires went up and not out?',
        'How thin can a wire get?'
      ],
      keeps: 'Every layer at true size, cut out and drawn apart. A chip like this has eighteen: the two thickest lie above this piece, the finest below it. The wiring is Intel 4\'s: that of the chip above is not published.',
      guess: 'Every layer above the five lowest, and where the wires run: only a few of each layer are drawn. The blue light is ours too.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Distance is heat',
        lead: 'The longer a signal’s wire, the deeper its colour. Power wires stay pale.',
        body: [
          'Each time a signal changes, charge has to come or go along the whole wire, and the energy that took ends as heat.',
          'A millimetre of ordinary wire takes about as much charge as it takes to turn on {gates} switches, each a micrometre wide. Doing something is cheap. Telling somebody far away is not.',
          'So the best machine may not be the one with the fastest parts, but the one whose parts seldom have to call far.'
        ],
        turn: 'Find the longest wire you can. What might it be joining?',
        asks: [
          'How does the heat get out from in here?',
          'What is at the end of every wire?'
        ],
        keeps: 'Every layer at true size, drawn apart. Colour goes with the length of each wire.',
        guess: 'Where each wire runs, for only a few are drawn, and that all of them are equally busy.'
      }
    }
  },
  labels: {
    thick: 'for long trips',
    thin: 'for neighbours',
    supply: 'brings the power'
  },
  parts: {
    supply: { name: 'a power wire', line: '{supply}, on its way to the gate.' },
    published: { name: 'Layer {n} of {of}', line: 'Wires {pitch} nm apart, as published for Intel 4.' },
    guessed: { name: 'Layer {n} of {of}', line: 'Wires {pitch} nm apart. ≈ Our guess.' }
  }
};
