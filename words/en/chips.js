/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: '240 chips',
  levels: {
    real: {
      name: '240 chips, one design',
      lead: 'Lower the voltage and see which ones live. Point at a chip to ask it; click to go into it.',
      body: [
        'Every chip here was made from the same drawing, and no two came out the same. A switch is so small that a few atoms more or less change the voltage it turns on at.',
        'A chip works only if its worst switch works. Here each chip has {copies} switches and runs at {supply}: after {years}, {alive} of the 240 still work.',
        'Pull the number of switches down and the unlucky ones get rare. Push it up, and on every chip somebody is unlucky. The drawing never changed.'
      ],
      turn: 'Find the coolest chip you can: the lowest voltage at which 99 of 100 still last ten years. You are at {heat} of the heat.',
      asks: [
        'Could a chip go on working with broken switches in it?',
        'Where does the heat come from?'
      ],
      keeps: 'True size.',
      guess: 'How the chips are laid out.'
    }
  },
  parts: {
    chip: { name: 'Chip {n}', line: 'Works down to {volts}. Click to go in.' },
    dead: { name: 'Chip {n}', line: 'Fails even at the highest voltage. Click to go in.' }
  }
};
