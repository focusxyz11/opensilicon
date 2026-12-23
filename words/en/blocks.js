/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Block',
  line: 'adders here, memory there, a road between',
  takes: { much: 'one sum', of: 'after another: two numbers come in, one goes out' },
  down: 'A few gates out of its adder',
  levels: {
    stack: {
      name: 'One sum',
      lead: 'Two numbers are fetched, added and put back. The adding is the cheap part.',
      body: [
        'One row of [[memory]] opens and its numbers take [[the road|road]]. In [[the adder|adder]] a carry runs from one end to the other, as it does on paper. Then the sum goes back.',
        'Fetching a number from memory on the chip costs about as much as {sram} adds. So most of what this block spends, it spends on the way.'
      ],
      turn: 'Watch one sum from start to end. How long is anything being added?',
      asks: [
        'What is an adder made of?',
        'Where does the energy go?'
      ],
      keeps: 'What happens, and in what order.',
      guess: 'How it is laid out. Time is slowed down very far.'
    },
    real: {
      name: 'A city of blocks',
      lead: 'Every core is the same: a strip of memory, and four parts that calculate. Point at one to see what a number from it costs.',
      body: [
        '[[Logic|logic]] does the work: it adds, compares, decides. Its shape is fixed on the day the chip is made. [[Memory|memory]] holds what may still change, and the program is part of that: what the machine does tomorrow is only numbers.',
        'But every number has to travel. Fetching one from memory on the chip costs about as much as {sram} adds. From memory outside the chip, about {dram}.',
        'So a machine can spend far more on moving numbers than on using them. Most ideas for a new machine begin here.'
      ],
      turn: 'Point at blocks near and far, then at the edge. If you could change one thing in this city, what would it be?',
      asks: [
        'What does one block do?',
        'Why not put everything close together?'
      ],
      keeps: 'How many cores there are, and what each has in it.',
      guess: 'Where each part lies: no floor plan is published.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Where the energy goes',
        lead: 'Watch numbers travel to be added. Of every 100, {far} come from outside the chip: pull that number.',
        body: [
          'The job here is as plain as can be: fetch a number, add it, and again. With {far} in every 100 fetched from outside, the adding makes {adds} of the heat. Fetching from [[memory]] on the chip makes {near}, and the trips outside make {away}.',
          'So this machine is mostly a machine for moving numbers. It comes from keeping memory and [[logic]] apart, which is simpler to build and simpler to think about.',
          'Look at where the orange is, and you are looking at what a different machine could save.'
        ],
        turn: 'Pull the trips outside down to none. Is the adding the biggest part now?',
        asks: [
          'Why does distance cost so much?',
          'Must every sum be exact?'
        ],
        keeps: 'The heat each kind of block makes in this job. The deeper, the more; each runner stands for numbers on their way.',
        guess: "The job and the floor plan. The trips outside are drawn at the chip's edge."
      }
    }
  },
  labels: {
    memory: 'memory',
    logic: 'logic',
    bump: 'the supply comes in here',
    road: 'the road',
    adder: 'the adder'
  },
  parts: {
    road: { name: 'the road', line: 'Short, and still the dear part.' },
    adder: { name: 'the adder', line: 'Eight small steps, one for each digit. The carry runs through all of them.' },
    gate: { name: 'a few gates', line: 'One step of the adder is a handful of these. Click to go in.' },
    logic: { name: 'logic', line: 'Adds, compares, decides. An add done here costs 1.' },
    memory: { name: 'memory', line: 'Fetching a number from here costs about {sram} adds.' },
    io: { name: 'the edge of the chip', line: 'Past here is memory outside. A number from there costs about {dram} adds.' },
    logicHeat: { name: 'logic', line: 'All the adding makes {adds} of the heat of this job.' },
    memoryHeat: { name: 'memory', line: 'Fetching from here and places like it makes {near} of the heat.' },
    ioHeat: { name: 'the edge of the chip', line: 'The trips outside make {away} of the heat.' },
    other: { name: 'clocks and the rest', line: 'Keeps time, senses heat, tests the others.' }
  }
};
