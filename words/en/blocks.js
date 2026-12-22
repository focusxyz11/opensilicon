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
      name: 'An empty ground',
      lead: 'The city is cleared. Somebody needs {need}. Your machine so far: {gives}.',
      body: [
        'There is no machine to choose from here. There is a need, a ground, and four kinds of matter: one remembers, one adds, one sends by light, one wakes only when there is news. Put them down where you like. As soon as something remembers and something adds, it runs.',
        'Nobody has told the lab which arrangements are good. It only knows a few laws. A number costs energy for every step it travels. What works gets warm, and warms its neighbours. Kinds of matter that share a piece share its room. The rest follows from where you put things.',
        'So everything pulls on something else. Together is near, and hot. Apart is cool, and far. Up is short, and cannot breathe.',
        'Now: {state}'
      ],
      turn: 'Mix two kinds of matter that nobody would mix. What has it become?',
      asks: [
        'Why does distance cost so much?',
        'Must every sum be exact?',
        'What is the smallest thing that can decide?'
      ],
      keeps: 'What your arrangement does to energy, heat and time. Nothing here has a size.',
      guess: 'The three needs, and how much light, looking and warmth cost. Adding, fetching and stacking are measured. Nobody has built what you make here.'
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
        lead: 'The warmest piece stands at {warmest}. What it gives: {gives}.',
        body: [
          'Every piece warms the ones around it, and most of all the one beneath it. A piece in the middle has nowhere to send its heat.',
          'So a machine is not only a plan for numbers. It is a plan for letting heat out, and an empty place can be the best piece in it.',
          'Today\'s machine meets the same need like this: {today}.'
        ],
        turn: 'Take one piece away, and make everything else better by it.',
        asks: [
          'Where does today\'s machine spend its energy?',
          'Is there a least that a switch must spend?'
        ],
        keeps: 'How warm each piece gets against the others. Nothing here has a size.',
        guess: 'How far warmth reaches, and how much more it stays under a stack.'
      }
    }
  },
  labels: {
    memory: 'memory',
    logic: 'logic',
    bump: 'the supply comes in here',
    outside: 'memory outside'
  },
  /* a machine of one's own (lab/made.js, kit/bench.js) */
  made: {
    make: 'Invent a machine',
    bench: 'Your machine',
    otherNeed: 'Another need',
    nothing: 'nothing yet',
    it: 'It',
    needs: {
      forest: { wants: 'A camera must watch a forest for a year, on one battery.', short: 'a camera to watch a forest for a year, on one battery', gives: '{who} lasts {n} days' },
      pocket: { wants: 'A mind that fits in a pocket, talks all day, and never burns the hand.', short: 'a mind that fits in a pocket, talks all day and never burns the hand', gives: '{who} talks for {n} hours' },
      ledger: { wants: 'A ledger too big to hold, for the price of almost nothing, and never one entry wrong.', short: 'a ledger too big to hold, almost for free, and never one entry wrong', gives: '{n} million entries for a cent' }
    },
    stops: {
      empty: 'Put something down.',
      noAdds: 'It remembers. Nothing happens to what it remembers.',
      noMemory: 'It can add. It has nothing to add.',
      slow: 'It cannot keep up: {pace} of the sums are done in time.',
      hot: 'It is too hot: {degrees} at its warmest, and it must stay under {cool}.',
      wrong: 'It is not exact: {wrong} answers in 1,000 come out wrong.',
      runs: '{times} times today\'s. Most of its energy goes to {most}.',
      met: 'That will do: {times} times today\'s. Most of its energy goes to {most}.'
    },
    goes: { moving: 'moving numbers across the ground', outside: 'fetching from far outside', reading: 'reading what it remembers', adding: 'adding', looking: 'looking for news' },
    matter: {
      remembers: 'remembers', adds: 'adds', light: 'light', news: 'wakes for news', away: 'take away',
      remembersIs: 'Holds numbers.', addsIs: 'Adds numbers that reach it.', lightIs: 'Sends numbers by light: a little to make and to read, then nothing, however far.', newsIs: 'Sleeps until something has changed.', awayIs: 'Takes the top piece off.'
    },
    how: { in: 'mix it in', on: 'put it on top' },
    outsideIs: 'What the ground cannot hold lies here. Every number from it comes a very long way.',
    left: '{n} pieces left',
    noneLeft: 'no pieces left',
    holds: 'holds {held} of it all',
    name: 'Give it a name',
    undo: 'Undo',
    clear: 'Clear the ground',
    today: "See today's",
    edge: 'the ground ends here',
    alone: 'We know of no machine that joins all of this.',
    kin: {
      place: 'You let memory do the adding. Samsung built one so in {year}: {saved} less energy on speech.',
      near: 'You put every adder beside its memory. Others who came this way call it dataflow.',
      tower: 'You built upward. Imec simulated a memory on a chip in {year}, and the chip reached {hot}.',
      light: 'You let light carry the numbers. Others who came this way call it an optical link.',
      news: 'You let it sleep until there is news. IBM\'s TrueNorth, {year}: a million neurons watching video on {power}.'
    },
    pieces: {
      remembers: { name: 'memory', line: 'Holds numbers. What it holds must travel to be added.' },
      adds: { name: 'an adder', line: 'Adds what reaches it, and gets warm.' },
      'remembers+adds': { name: 'memory that adds', line: 'Its numbers stay where they are. It holds half, and adds at half the pace.' },
      light: { name: 'a lamp', line: 'Numbers near it can leave as light, to any other lamp.' },
      'remembers+light': { name: 'memory that shines', line: 'It can be read from anywhere. It holds half.' },
      'adds+light': { name: 'light that adds', line: 'Waves that meet do the sum, almost for free and almost right.' },
      'remembers+adds+light': { name: 'a crystal that thinks', line: 'Holds, shines and adds, a third of each, and almost right.' },
      news: { name: 'a doorkeeper', line: 'Wakes for news. Alone it guards nothing: mix it into something.' },
      'remembers+news': { name: 'memory that speaks up', line: 'Sends only what has changed. It holds half.' },
      'adds+news': { name: 'a neuron', line: 'Rests until something new arrives. It adds at half the pace.' },
      'remembers+adds+news': { name: 'a living cell', line: 'Holds, adds and sleeps, a third of each.' },
      'light+news': { name: 'a firefly', line: 'A lamp that only shines when there is something to say.' },
      'remembers+light+news': { name: 'a memory of fireflies', line: 'Holds a third, and flashes when it changes.' },
      'adds+light+news': { name: 'a spark', line: 'Adds a flash of news by light, almost right, at a third of the pace.' },
      'remembers+adds+light+news': { name: 'a bit of everything', line: 'Does all four, a quarter of each.' }
    }
  },
  parts: {
    logic: { name: 'logic', line: 'Adds, compares, decides. An add done here costs 1.' },
    memory: { name: 'memory', line: 'Fetching a number from here costs about {sram} adds.' },
    io: { name: 'the edge of the chip', line: 'Past here is memory outside. A number from there costs about {dram} adds.' },
    logicHeat: { name: 'logic', line: 'All the adding makes {adds} of the heat of this job.' },
    memoryHeat: { name: 'memory', line: 'Fetching from here and places like it makes {near} of the heat.' },
    ioHeat: { name: 'the edge of the chip', line: 'The trips outside make {away} of the heat.' },
    other: { name: 'clocks and the rest', line: 'Keeps time, senses heat, tests the others.' }
  }
};
