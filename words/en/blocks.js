/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Block',
  line: 'adders here, memory there, a road between',
  takes: { much: 'one sum', of: 'two numbers in, one out' },
  down: 'A few gates out of its adder',
  levels: {
    stack: {
      name: 'One sum',
      lead: 'Fetch two numbers, add them, put one back. Adding is the cheap part.',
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
      lead: 'Every core is the same: some memory, and four parts that calculate.',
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
    },
    larger: {
      name: 'The adder at work',
      lead: 'Click a digit. The carry runs from step to step; the answer waits.',
      body: [
        'One number stands over [[the other|other]], as on paper, and [[the answer|answer]] comes out under them. There are only two digits, 0 and 1 (the blue ones), so one and one is already too much for its place, and [[a one is carried|carry]] to the next.',
        'Each of the {addSteps} digits has a step of its own, and a step is {stepGates} gates. That is all the {addGates}. Not one of them knows what a number is. Each looks at two wires, answers, and the next one looks at that.',
        'Until the carry has come by, the answer is wrong, and it looks like any other number. So the chip has a clock, and nobody may look before it ticks. At {supply} every gate takes {slowness}, and the clock has to wait for the longest way there is.'
      ],
      turn: 'Find two numbers where one carry has to run through every digit. Then lower the voltage and watch it go.',
      asks: [
        'Can the numbers keep up with it?',
        'What does one gate do?',
        'What does all this cost, beside the fetching?'
      ],
      keeps: 'Every gate, what it answers and when. Drawn about {addLarge} times too large beside the city, and slowed down very far.',
      guess: 'How the gates lie, and that every gate takes equally long. Real adders are larger, and work out several carries at once.'
    },
    idea: {
      name: 'Which of the two waits?',
      lead: 'Numbers come, adders use them. Open a lane, or add an adder.',
      body: [
        'Numbers come down [[the road|lanes]] in pairs. An [[adder|adders]] takes one pair, adds it, and is free for the next. Whichever there is less of sets the pace, and the other one waits. What waits is grey.',
        'Numbers never come evenly. So between the two lies [[a waiting room|room]]: memory, close to the adders. It fills in a gust and feeds the adders in a lull. When it is full, the road has to stand still. Memory on the chip is this room, and nothing else.',
        'The whole machine is this picture once more. At the Package numbers come from memory down a road, and behind it stand far more adders than the road can feed. That is what holds it up today.'
      ],
      turn: 'Can you set the two so that neither of them ever waits?',
      asks: [
        'Where does the whole machine wait like this?',
        'How large is the waiting room on a real chip?'
      ],
      keeps: 'The law: numbers come, wait, are used, and none gets lost. Every one is followed, beat by beat.',
      guess: 'How the gusts come, how much the waiting room holds, and that every sum takes one beat. Size is given up.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Where the energy goes',
        lead: 'Of every 100 numbers added, {far} come from outside. Pull that number.',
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
      },
      larger: {
        name: 'Heat from changing',
        lead: 'Every gate that changed left some heat, on the way to the answer too.',
        body: [
          'A gate that stays as it is costs next to nothing. Each time it changes, its wire is filled or emptied, and that is heat: the deeper, the more often it changed in this sum.',
          'Many change more than once, for until the carry has come by the answer is wrong, and a wrong one costs as much as a right one.'
        ],
        turn: 'Flip one digit. How many gates changed for it?',
        asks: ['What happens in one gate?', 'And in the rest of the block?'],
        keeps: 'How often each gate changed.',
        guess: 'How the gates lie, and that every change costs the same.'
      }
    }
  },
  labels: {
    memory: 'memory',
    logic: 'logic',
    bump: 'the supply comes in here',
    road: 'the road',
    adder: 'the adder',
    one: 'one number: {n}',
    other: 'the other: {n}',
    answer: 'the answer: {n}',
    carry: 'the carry',
    lanes: 'the road',
    room: 'the waiting room',
    adders: 'the adders'
  },
  waiting: {
    adders: 'Coming: {come}. Adders: {adders} · the adders wait {idle} of the time',
    road: 'Coming: {come}. Adders: {adders} · the road waits {stopped} of the time',
    both: 'Coming: {come}. Adders: {adders} · the adders wait {idle} of the time, the road {stopped}'
  },
  adding: {
    still: '{a} + {b} · the answer still reads {sum}',
    far: '{a} + {b} = {sum} · the carry ran through {far} digits',
    one: '{a} + {b} = {sum} · a carry goes one digit on',
    none: '{a} + {b} = {sum} · nothing to carry'
  },
  parts: {
    lanes: { name: 'a lane of the road', line: 'Click to close it.' },
    lanesNone: { name: 'room for a lane', line: 'Click, and more numbers come.' },
    lanesLast: { name: 'the last lane', line: 'Click beside it to open another.' },
    adders: { name: 'an adder', line: 'Blue while it adds, grey while it waits. Click to take it away.' },
    addersNone: { name: 'room for an adder', line: 'Click to put one here.' },
    addersLast: { name: 'the last adder', line: 'Click beside it to add another.' },
    room: { name: 'the waiting room', line: 'Memory near the adders. Full, and the road stands still.' },
    out: { name: 'the answers', line: 'One number for each pair.' },
    road: { name: 'the road', line: 'Short, and still the dear part.' },
    adder: { name: 'the adder', line: 'A step for each digit, eight of its {addSteps} drawn. The carry runs through them all.' },
    digit: { name: 'a digit, worth {n}', line: 'Click to flip it.' },
    answer: { name: 'the answer, worth {n} here', line: 'It reads something else until the carry has come by.' },
    carry: { name: 'the carry', line: 'One too many here, so it goes to the next digit.' },
    step: { name: 'one step', line: '{stepGates} gates for one digit. Click to go to one of them.' },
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
