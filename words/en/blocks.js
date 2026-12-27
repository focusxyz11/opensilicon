/* The words of one place, in English. {numbers} and [[word|label]]: words/index.js. Where it leads: lab/atlas.js */
export default {
  rail: 'Block',
  line: 'adders here, memory there, a road between',
  takes: { much: 'one sum', of: 'two numbers in, one out' },
  changed: { much: 'one number', of: 'out of the memory, for {serves}' },
  down: 'A few gates out of its adder',
  levels: {
    stack: {
      name: 'One sum',
      lead: 'Fetch two numbers, add them, put one back. Adding is the cheap part.',
      body: [
        'Nobody walks to the warehouse for every screw: a box of them stands on the workbench. A block is that workbench, [[an adder|adder]] with a little [[memory]] beside it.',
        'A number from the warehouse, outside the chip, costs as much energy as {dram} adds. From the memory beside it, by [[this short road|road]], it is about {sram}: far less, and still much more than the work.',
        'But a number is not used up like a screw. Every answer needs the same numbers of the mind. So let each run past a second adder. With sixteen at one memory, and enough answers for all, a sum takes {adderSame} of the energy it takes with one.',
        'With a single answer, though, only the first adder has any use for it. And with seventeen answers for sixteen adders, the memory is read again for the last one alone. Adders with no answer to serve now, on average: {idleNow}.',
        "And today's whole machine? Most of its energy goes into the long road from outside, and waiting with everything switched on. Only when many answers share that road does this block count. As it is built, its sums and their fetching take {blockPart} of a word’s energy with {answers}, and {blockMost} with as many answers as fit. Sixteen adders at each memory would cut those {blockMost} to {blockBest}."
      ],
      turn: 'Put more adders at one memory, now {serves}. Then ask for more answers, now {answers}. When does nobody wait?',
      asks: [
        'What is an adder made of?',
        'Where does the energy go?'
      ],
      keeps: 'What happens, and in what order.',
      guess: 'How it is laid out, and that half of it is memory. Real adders multiply first. That today’s block uses a number for one answer only: its maker does not say. Time is slowed down very far.'
    },
    real: {
      name: 'A city of blocks',
      lead: 'Every core is the same: some memory, and four parts that calculate.',
      body: [
        '[[Logic|logic]] does the work, and its shape is fixed on the day the chip is made. [[Memory|memory]] holds what may still change, the program too. So the same chip can do something new tomorrow.',
        'Every core has memory of its own, because a number costs more the further it comes.'
      ],
      turn: 'Point at a few blocks. Which kind is there most of? What would you change in this city?',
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
        '[[One number stands over the other|digit]], [[the answer|answer]] under them. A switch is only on or off, so there are only two digits, 1 (blue) and 0, and each place is worth twice the one at its right. One and one is too much for its place, and [[a one is carried|carry]] to the next.',
        'Until the carry has come by, the answer is wrong, and looks like any other number. That is why a chip has a clock: nobody may look before it ticks.'
      ],
      turn: 'Find two numbers where one carry runs through every digit. Then lower the voltage, now {supply}.',
      asks: [
        'What does one gate do?',
        'Can the numbers keep up with it?'
      ],
      keeps: 'Every gate, what it answers and when. Drawn about {addLarge} times too large, and slowed down very far.',
      guess: 'How the gates lie, and that every gate takes equally long. Real ones work out several carries at once.'
    },
    idea: {
      name: 'Which of the two waits?',
      lead: 'Click lanes and adders. Get many sums done, and let neither wait.',
      body: [
        'Numbers or [[adders]]: whichever is fewer sets the pace. The other waits.',
        'They come in gusts, a row at a time, so there is [[a waiting room|room]]: memory on the chip. When it is full, [[the road|lanes]] stops.'
      ],
      turn: 'With one lane and one adder hardly anyone waits, and hardly anything gets done. How many sums a beat can you have before the waiting begins?',
      asks: ['Where does the whole machine wait like this?'],
      keeps: 'Whatever comes is used, or waits.',
      guess: 'The gusts, the size of the room, one beat for a sum.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Where the energy goes',
        lead: 'The deeper, the hotter. Fetch more from outside the chip: where does the heat go?',
        body: [
          'This is another, plainer job: fetch a number, add it, and again. With {far} in every 100 from outside, the adding makes {adds} of the heat, [[memory]] on the chip {near}, and the trips outside {away}.',
          'Memory and [[logic]] are kept apart, so this is mostly a machine for moving numbers.'
        ],
        turn: 'Pull the numbers from outside, now {far}, down to 0. Is adding the biggest part then?',
        asks: [
          'Why does distance cost so much?',
          'Must every sum be exact?'
        ],
        keeps: 'The heat each kind of block makes in this job. The deeper, the more.',
        guess: "The job and the floor plan. The trips outside are drawn at the chip's edge."
      },
      larger: {
        name: 'Heat from changing',
        lead: 'Every gate that changed left some heat, on the way to the answer too.',
        body: [
          'A gate that stays as it is costs next to nothing. Each time it changes, its wire is filled or emptied, and that is heat. Many change more than once, and a wrong answer costs as much as the right one.'
        ],
        turn: 'Flip one digit. How many gates changed?',
        asks: ['What happens in one gate?', 'And in the rest of the block?'],
        keeps: 'How often each gate changed.',
        guess: 'How the gates lie, and that every change costs the same.'
      }
    }
  },
  labels: {
    memory: 'memory',
    logic: 'logic',
    bump: 'the supply',
    road: 'the road',
    adder: 'the adder',
    one: 'one number: {n}',
    other: 'the other: {n}',
    answer: 'the answer: {n}',
    carry: 'the carry',
    adders: 'adders',
    heat: { memory: 'memory: {near} of the heat', logic: 'logic: {adds}', away: 'trips outside: {away}' }
  },
  waiting: {
    adders: 'on average, the adders wait',
    road: 'on average, the road waits',
    both: 'now one waits, now the other',
    little: 'on average, hardly a wait',
    at: { road: 'the road, stopped {much}', room: 'waiting room', adders: 'adders, idle {much}', out: '{much} sums a beat' },
    near: { road: '{much} stopped', room: 'waiting', adders: '{much} idle', out: '{much} sums' }
  },
  adding: {
    still: '{a} + {b} · the answer still reads {sum}',
    far: '{a} + {b} = {sum} · the carry ran through {far} digits',
    one: '{a} + {b} = {sum} · a carry goes one digit on',
    none: '{a} + {b} = {sum} · nothing to carry'
  },
  parts: {
    lanes: { name: 'a lane', line: 'Click to open or close it.' },
    adders: { name: 'a place for an adder', line: 'Click to fill or clear it.' },
    room: { name: 'the waiting room', line: 'Once it is full, the road stops.' },
    out: { name: 'the answers', line: 'One for two numbers.' },
    road: { name: 'the road', line: 'Short, and still the dear part.' },
    adder: { name: 'the adder', line: 'A step for each digit, eight of its {addSteps} drawn.' },
    digit: { name: 'a digit, worth {n}', line: 'Click to flip it.' },
    answer: { name: 'the answer', line: 'This digit is worth {n}. It reads something else until the carry has come by.' },
    carry: { name: 'the carry', line: 'One too many here, so it goes to the next digit.' },
    step: { name: 'one step', line: '{stepGates} gates for one digit.' },
    gate: { name: 'a few gates', line: 'One step of the adder is a handful of these.' },
    bump: { name: 'where the supply comes in', line: 'Power comes down through it.' },
    logic: { name: 'logic', line: 'Adds, compares, decides.' },
    memory: { name: 'memory', line: 'A number from here costs about {sram} adds.' },
    io: { name: 'the edge of the chip', line: 'Behind it is memory outside, {dram} adds away.' },
    logicHeat: { name: 'logic', line: 'All the adding makes {adds} of the heat of this job.' },
    memoryHeat: { name: 'memory', line: 'Fetching from here makes {near} of the heat.' },
    ioHeat: { name: 'the edge of the chip', line: 'The trips outside make {away} of the heat.' },
    other: { name: 'clocks and the rest', line: 'They keep time and test the others.' }
  }
};
