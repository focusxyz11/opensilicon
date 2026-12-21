/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Blocks',
  levels: {
    real: {
      name: 'A city of blocks',
      lead: 'Logic beside memory, at every size. Point at a block to see what fetching a number from it costs.',
      body: [
        '[[Logic|logic]] does the work: it adds, compares, decides. Its shape is fixed on the day the chip is made. [[Memory|memory]] holds what may still change, and the program is part of that: what the machine does tomorrow is only numbers.',
        'But every number has to travel. Fetching one from memory on the chip costs about as much as {sram} adds. From memory outside the chip, about {dram}.',
        'So a machine can spend far more on moving numbers than on using them. Most ideas for a new machine begin here.'
      ],
      turn: 'Point at blocks near and far, then at the edge. If you could change one thing in this city, what would it be?',
      asks: [
        'What if memory could do the sums itself?',
        'Why not put everything close together?'
      ],
      keeps: 'The kind of thing a chip shows from above.',
      guess: 'The whole floor plan: IBM publishes none.'
    }
  },
  labels: {
    memory: 'memory',
    logic: 'logic',
    bump: 'the supply comes in here'
  },
  parts: {
    logic: { name: 'logic', line: 'Adds, compares, decides. An add done here costs 1.' },
    memory: { name: 'memory', line: 'Fetching a number from here costs about {sram} adds.' },
    io: { name: 'the edge of the chip', line: 'Past here is memory outside. A number from there costs about {dram} adds.' },
    other: { name: 'clocks and the rest', line: 'Keeps time, senses heat, tests the others.' }
  }
};
