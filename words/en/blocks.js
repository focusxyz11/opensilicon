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
    },
    idea: {
      name: 'A machine of your own',
      lead: '{machine}. Running {job}, most of its energy goes to {neck}.',
      body: [
        'The same city, with only what matters left. Blue adds. Cream [[remembers]]. Orange is a number on its way, and nearly all of the cost.',
        'Nearly every new machine people have invented is a way out of that walk: move fewer numbers, over shorter distances, by something cheaper. Here are five of those moves. Click a memory and it adds where its numbers lie. Drag the [[memory outside|outside]] nearer. Click that too.',
        'Nothing is free. A memory that adds holds less. Currents add almost for nothing, and are never quite exact. What stands on top of a chip keeps its heat in. And each time you remove a cost, another one that was hidden behind it becomes the largest.',
        'Right now this machine runs {job} on {costs} of the energy that today\'s machine needs. {all}'
      ],
      turn: 'Find the machine a watching eye would want, then give it to a bank. What would a machine look like that you would trust with both?',
      asks: [
        'Why does moving cost so much?',
        'Must every sum be exact?',
        'What if only what changes were counted?'
      ],
      keeps: 'What each move does to the energy, and which cost is left. Nothing here has a size.',
      guess: 'The three jobs, how the moves join, and that nobody has built this whole machine. Each move alone has been built or simulated.'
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
      },
      idea: {
        name: 'Where your machine is warm',
        lead: '{machine}, running {job}: {outside} for trips outside, {across} for crossing the chip.',
        body: [
          'The deeper a part is, the more of the energy it spends, against what the whole of today\'s machine spends on the same job.',
          'Heat moves when you move the work. Bring the memory in and the trips get cheap, but what warmth is left stands in one place. Under a stack this chip would be at {degrees}.',
          'So a machine is not only a plan for numbers. It is a plan for letting heat out.'
        ],
        turn: 'Put the [[memory outside|outside]] on top for a chatbot, then cool it without taking it off again.',
        asks: [
          'Where does today\'s machine spend its energy?',
          'Is there a least that a switch must spend?'
        ],
        keeps: 'Where the energy goes in your machine. Nothing here has a size.',
        guess: 'The three jobs, how the moves join, and that heat follows energy at one fixed speed.'
      }
    }
  },
  labels: {
    memory: 'memory',
    logic: 'logic',
    bump: 'the supply comes in here',
    remembers: 'remembers: click it',
    adds: 'adds',
    outside: 'memory outside: drag it',
    hot: '{degrees} under the stack'
  },
  /* a machine of your own (lab/machine.js, kit/bench.js) */
  machine: {
    make: 'Make your own machine',
    bench: 'Your machine',
    today: "Today's machine",
    name: 'A {how} {what}',
    what: { 0: 'town', 1: 'harbour', 2: 'tower' },
    how: { skip: 'watchful', currents: 'flowing', all: 'thinking', some: 'half-thinking', outAdds: 'far-reaching' },
    jobs: { eye: 'a watching eye', chatbot: 'a chatbot', bank: 'a bank' },
    goes: { outside: 'trips to the memory outside', across: 'crossing the chip', reading: 'reading, where the numbers lie', converting: 'turning currents back into bits', adding: 'adding, at last', checking: 'finding out what has changed' },
    moves: { cells: 'Add inside the memory', cellsOn: 'Add inside the memory: {n} of {of}', currents: 'Add by currents', nearer0: 'Bring the outside nearer', nearer1: 'Outside: beside the chip', nearer2: 'Outside: on top', outAdds: 'Add out there too', skip: 'Move only what changed' },
    runs: "of today's energy",
    least: 'your best: {least}',
    hot: 'too hot: {degrees}',
    wrong: '{n} in 1,000 wrong',
    runsAll: 'It runs all three, none on more than {worst}.',
    notAll: 'It cannot run all three.',
    begin: 'Three jobs, and no machine is best at all of them. Click a memory to begin.',
    keep: 'Keep it',
    again: 'Start again',
    kin: {
      currents: 'IBM built one, {year}: {right} of small pictures named right, against {exact} done exactly.',
      outAdds: 'Samsung tried it, {year}: {saved} less energy on speech recognition.',
      nearer1: 'Chips for AI do this today: about {beside} pJ a bit, against {board} from the board.',
      nearer2: 'Simulated at imec, {year}: the chip under it at {hot}, against {cool} with memory beside.',
      skip: "IBM's TrueNorth, {year}: a million neurons watched video on {power}."
    }
  },
  parts: {
    logic: { name: 'logic', line: 'Adds, compares, decides. An add done here costs 1.' },
    memory: { name: 'memory', line: 'Fetching a number from here costs about {sram} adds.' },
    io: { name: 'the edge of the chip', line: 'Past here is memory outside. A number from there costs about {dram} adds.' },
    logicHeat: { name: 'logic', line: 'All the adding makes {adds} of the heat of this job.' },
    memoryHeat: { name: 'memory', line: 'Fetching from here and places like it makes {near} of the heat.' },
    ioHeat: { name: 'the edge of the chip', line: 'The trips outside make {away} of the heat.' },
    cell: { name: 'a memory', line: 'Click, and it adds where its numbers lie. It will hold half as many.' },
    cellAdds: { name: 'a memory that adds', line: 'Its numbers need not cross the chip to be added. Click to undo.' },
    adders: { name: 'logic', line: 'It can do anything, so every number has to come here for it.' },
    stack: { name: 'memory outside', line: 'Drag it nearer, even onto the chip. Click, and it adds too.' },
    stackAdds: { name: 'memory outside, adding', line: 'Only its answers travel, and what is not adding. Click to undo.' },
    other: { name: 'clocks and the rest', line: 'Keeps time, senses heat, tests the others.' }
  }
};
