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
  follow: {
    heat: {
      real: {
        name: 'The heat each chip needs',
        lead: 'Deep orange needs the most. Point at two neighbours and compare.',
        body: [
          'Every chip has a lowest voltage it can live on, and the heat of a flip goes with the square of the voltage. The luckiest chip here could run on {least} of the heat a flip leaves at {start}. The unluckiest needs {most}.',
          'Give them all one voltage and it has to suit the weakest, so every strong chip burns more than it must. Makers do sort their chips, and some tune each one. That takes time on a test machine, for every chip.',
          'These 240 are batch {batch}, drawn for this visit. Come back and you get others.'
        ],
        turn: 'Lower the voltage slowly. Which go dark first, the pale ones or the deep ones?',
        asks: [
          'What if a chip could find its own voltage?',
          'What inside a chip makes the heat?'
        ],
        keeps: 'True size. The deeper the orange, the more heat that chip needs; everything else goes quiet.',
        guess: 'How the chips are laid out.'
      }
    }
  },
  parts: {
    chip: { name: 'Chip {n}', line: 'Works down to {volts}. Click to go in.' },
    needs: { name: 'Chip {n}', line: 'Lives down to {volts}. There a flip leaves {need} of the heat it leaves at {start}. Click to go in.' },
    dead: { name: 'Chip {n}', line: 'Fails even at the highest voltage. Click to go in.' }
  }
};
