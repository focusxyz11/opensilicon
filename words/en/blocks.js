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
        'One row of [[memory]] opens and its numbers take [[the road|road]]. In [[the adder|adder]] a carry runs through. Then the sum goes back.',
        'Fetching one costs about {sram} adds. So most of what is spent here is spent on the way.',
        'Can a number be used more than once, now that it is here? Each answer the machine is writing needs all the numbers of the mind, the very same ones. So put another adder behind the first and let the number run past both: read once, used for two answers. With sixteen adders at one [[memory]], and answers enough for all of them, a sum takes only about {adderSame} of the energy.',
        'It saves room too. Fewer memories are needed for as many adders, so on the same piece of silicon more adders fit.',
        'But somebody has to ask. With a single answer only the first adder has any use for the number, and the others stay grey. With one answer too many the whole row has to be opened again, just for that one. Now {idleNow} adders wait, on average.'
      ],
      turn: 'Pull {serves} until there are eight, and then {answers} further and further up. With which numbers of answers does nobody wait?',
      asks: [
        'What is an adder made of?',
        'Where does the energy go?'
      ],
      keeps: 'What happens, and in what order.',
      guess: 'How it is laid out, and that half of it is memory. That today’s block uses a number for one answer only: its maker does not say. Time is slowed down very far.'
    },
    real: {
      name: 'A city of blocks',
      lead: 'Every core is the same: some memory, and four parts that calculate.',
      body: [
        '[[Logic|logic]] does the work, and its shape is fixed on the day the chip is made. [[Memory|memory]] holds what may still change, and the program is part of that: what the machine does tomorrow is only numbers.',
        'But every number has to travel, and that costs far more than using it. Most ideas for a new machine begin here.'
      ],
      turn: 'Point at blocks, then at the edge. What would you change in this city?',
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
        'One number stands over [[the other|digit]], [[the answer|answer]] under them. The only digits are 0 and 1 (blue), so one and one is too much for its place, and [[a one is carried|carry]] to the next.',
        'Each digit has a step of {stepGates} gates.',
        'Until the carry has come by, the answer is wrong, and looks like any other number. So the chip has a clock, and nobody may look before it ticks.'
      ],
      turn: 'Find two numbers where one carry runs through every digit. Then lower the voltage.',
      asks: [
        'What does one gate do?',
        'Can the numbers keep up with it?'
      ],
      keeps: 'Every gate, what it answers and when. Drawn about {addLarge} times too large, and slowed down very far.',
      guess: 'How the gates lie, and that every gate takes equally long. Real ones work out several carries at once.'
    },
    idea: {
      name: 'Which of the two waits?',
      lead: 'Click lanes and adders, on and off, until neither has to wait.',
      body: [
        'Numbers or [[adders]]: whichever is fewer sets the pace. The other waits.',
        'They come in gusts, so there is [[a waiting room|room]]: memory on the chip. When it is full, [[the road|lanes]] stops.',
        'The whole machine is this again: at the Package, adders wait for a road.'
      ],
      turn: 'Can it be done at all?',
      asks: ['Where does the whole machine wait like this?'],
      keeps: 'Whatever comes is used, or waits.',
      guess: 'The gusts, the size of the room, one beat for a sum.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Where the energy goes',
        lead: 'Of every 100 numbers added, {far} come from outside. Pull that number.',
        body: [
          'The job: fetch a number, add it, and again. With {far} in every 100 from outside, the adding makes {adds} of the heat, [[memory]] on the chip {near}, and the trips outside {away}.',
          'Memory and [[logic]] are kept apart, so this is mostly a machine for moving numbers.'
        ],
        turn: 'Pull them to none. Is adding the biggest part now?',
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
          'A gate that stays as it is costs next to nothing. Each time it changes, its wire is filled or emptied, and that is heat. Many change more than once, for a wrong answer costs as much as a right one.'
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
    room: 'waiting room',
    adders: 'adders'
  },
  waiting: {
    set: 'Lanes: {come}, adders: {adders} · {waits}',
    adders: 'the adders wait {idle} of the time',
    road: 'the road waits {stopped} of the time',
    both: 'the adders wait {idle} of the time, the road {stopped}',
    little: 'hardly a wait: adders {idle}, road {stopped}'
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
