/* The stories of the things of one place, in English: what stands beside a thing when it is looked at closely, and in the
   document under the sentence that names it. By its key, as in the parts of words/en/blocks.js. Every line may be left out:
     is       what it is, and what it is made of
     size     how large it really is
     now      what it does at this moment, with a number in braces from an engine
     without  what would happen without it
     try      what to do to it and what to watch, where lab/things.js says what can be done (tries)
     guess    what of this is our guess
   [[words|key]] ties words to another thing of this place, and leads there. Under 80 words in all. */
export default {
  memory: {
    is: 'Rows of tiny cells, each keeping one digit. A row is opened, and its numbers come out together, onto [[the road|road]].',
    now: 'Fetching one number from here costs about as much as {sram} adds.',
    without: 'Every number would have to come from outside the chip, at about {dram} adds each.'
  },
  road: {
    is: 'Wires side by side, from [[memory]] to [[the adder|adder]]. To send a digit, a wire has to be filled with charge, or emptied.',
    now: 'A number that comes this way has cost about {sram} adds before anything is added.',
    without: 'Memory and adders would have to be one thing.'
  },
  adder: {
    is: 'A row of small steps, one for each digit. Each is a handful of [[gates|gate]], and hands its carry to the next.',
    size: '{addGates} gates in all, for {addSteps} digits. Real ones take more.',
    now: 'Until the carry has run through, the answer is wrong. At {supply} every gate takes {slowness}.',
    without: 'The chip could keep numbers and send them about, and never work one out.',
    try: 'Put more of them behind it. Which ones turn blue, and which stay grey?'
  },
  gate: {
    is: 'A few gates of one step of [[the adder|adder]]. Each looks at two wires and gives one answer.',
    now: 'It knows nothing of the sum it is part of.',
    without: 'This digit would come out wrong, and often the ones after it too.'
  },
  digit: {
    is: 'One place of a number, as on paper, only that there are just two digits: 0 and 1. It goes down into [[the step|step]] under it.',
    now: 'This place is worth {n}. Raised and blue it counts, flat it does not. The arrow keys add it, or take it away.',
    without: 'Take the largest digit away, and you can count only half as far.'
  },
  answer: {
    is: 'One digit from each [[step]], and one more place at the left for a last carry.',
    now: 'It always reads some number. Until [[the carry|carry]] has come by it is a wrong one, and nothing about it tells you so.',
    without: 'The sum would be done, and nobody would know.'
  },
  carry: {
    is: 'What was too much for one place, handed to the next [[step]] as on paper. It is a vote: it goes on when at least two of the three that came in are 1.',
    now: 'The further it has to run, the longer [[the answer|answer]] takes. At {supply} every gate takes {slowness}.',
    without: 'Every digit would be added alone, and one and one would come to nothing.'
  },
  step: {
    is: 'One digit of each number goes in at the back, and a carry from the right. [[One digit of the answer|answer]] comes out in front, and a new [[carry]] at the left.',
    size: '{stepGates} gates, all of the same kind.',
    now: 'It answers again whenever one of its wires changes, so it may change its mind more than once.',
    without: 'The digits at its left would never get their carry.'
  },
  logic: {
    is: 'The parts that calculate: adders, multipliers, and what decides between them. All of it is gates. What they work on lies in [[memory]].',
    now: 'In the plain job of this page all the adding makes {adds} of the heat.',
    without: 'Everything would be kept, and nothing worked out.'
  },
  io: {
    is: 'Here the chip ends. Wires lead on to the memory outside, which holds far more.',
    now: 'A number from out there costs about {dram} adds. One from [[memory]] on the chip, about {sram}.',
    without: 'Whatever does not fit on the chip could not be used at all.'
  },
  other: {
    is: 'A clock that keeps everyone in step, sensors that feel how warm it gets, and circuits that test the others.',
    now: 'None of it adds a single number.',
    without: 'With no common beat, the [[logic]] would read answers that are not finished.',
    guess: 'How much room it takes.'
  },
  bump: {
    is: 'A ball of solder on top of the wires. Current comes in through it and goes down, layer by layer, to the [[logic]] and the [[memory]].',
    now: 'It brings {supply}.',
    without: 'The blocks under it would have to be fed from further off.',
    guess: 'Its size and its place. Real ones are smaller, and there are far more.'
  },
  lanes: {
    is: 'Numbers come in pairs, for a sum takes two. An open lane brings one pair a beat on average: now a few at once, now none.',
    now: 'When [[the waiting room|room]] is full, all lanes stand still. The arrow keys open one more, or shut one.',
    without: 'The [[adders]] could be as quick as they like, with nothing to add.',
    guess: 'How unevenly the numbers come.'
  },
  room: {
    is: 'Memory close to the adders. Whatever comes too early is kept here until somebody has time for it.',
    now: 'When it fills up, there are too few [[adders]]. When it stands empty, too few [[lanes]].',
    without: 'Every gust would stop the road, and every lull would stop the adders.',
    guess: 'How much fits into it.'
  },
  adders: {
    is: 'Each is the whole adder from Larger than life, all {addGates} gates of it, closed into one block.',
    now: 'Blue, it adds a pair. Grey, it waits for one from [[the waiting room|room]]. The arrow keys put in one more, or take one away.',
    without: 'If it only ever stood grey, nobody would miss it. If not, [[the road|lanes]] backs up.',
    try: 'Lower the voltage. A sum takes longer now, and the road does not notice. Who waits?'
  },
  out: {
    is: 'One number for every two that went into [[an adder|adders]].',
    now: 'On a real chip it goes back to memory, or straight on into the next sum.',
    without: 'The sum would be done, and nobody would know.'
  }
};
