/* The stories of the things of one place, in English: what stands beside a thing when it is looked at closely, and in the
   document under the sentence that names it. By its key, as in the parts of words/en/package.js. Every line may be left out:
     is       what it is, and what it is made of
     size     how large it really is
     now      what it does at this moment, with a number in braces from an engine
     without  what would happen without it
     try      what to do to it and what to watch, where lab/things.js says what can be done (tries)
     guess    what of this is our guess
   [[words|key]] ties words to another thing of this place, and leads there. Under 80 words in all. */
export default {
  memory: {
    is: 'Thin chips on each other, joined by wires that go straight through them. Their numbers reach [[the chip|chip]] over [[the road|road]].',
    size: '{stackSide} wide and {stackHigh} high, made of eight chips.',
    now: 'With {stacks} it holds {holds}. The mind takes {mindSize}, and {fits} answers fit beside it.',
    without: 'Its part of [[the road|road]] goes too. With too few the mind has no place.',
    try: 'With less of it, does the mind still fit?',
    guess: 'Eight chips a stack, as in an older package.'
  },
  base: {
    is: 'It remembers nothing. It passes on the numbers of [[the memory|memory]] above it, down to [[the road|road]].',
    guess: 'How thick it is.'
  },
  road: {
    is: 'Copper wires in [[the silicon under both|silicon]]. They go from below [[the memory|memory]] to below [[the chip|chip]].',
    size: 'Each is {lane} wide and at most {wayLong} long, {lanes} from every stack.',
    now: 'It carries {roadLeft}, on {roadLayers} layers. They take {ofEdge} of the {stackSide} of edge each stack has.',
    without: 'The chip would have nothing to add.',
    try: 'Widen it. What does it take of the edge?',
    guess: 'A wire keeps its pace, so a wider road needs more.'
  },
  chip: {
    is: 'One piece of silicon does all the sums, and gets the hottest. It lies on its face, its back to the cooler, joined from below to [[the road|road]].',
    size: '{die}, about as large as one can be made in a single piece.',
    now: '{busy} of its adders are at work. The rest wait: memory is slower.',
    without: '[[The memory|memory]] would hold a mind that never says a word.'
  },
  blank: {
    is: 'A piece of silicon with nothing in it. Of the six places beside [[the chip|chip]], five are for [[memory]].',
    without: 'There would be a hole, and nothing to support the rest there.',
    guess: 'Which of the six places it is.'
  },
  silicon: {
    is: 'A thin sheet that [[the chip|chip]] and [[the memory|memory]] both stand on. It has no switches: it only holds [[wires|road]] far finer than a board could.',
    size: '{under} thin.',
    without: 'The two would have to talk through the board, over far fewer wires.',
    guess: 'How large it is: a little more than what stands on it.'
  },
  board: {
    is: 'Layers of copper with plastic and glass between them. Power comes in through it, and everything that goes to other packages leaves this way.',
    size: '{packSide} on each side.',
    without: 'Nothing would reach [[the silicon|silicon]]: no power, no question.',
    guess: 'This size is an older package\'s. Its layers are ours.'
  },
  frame: {
    is: 'A ring of metal round the edge of [[the board|board]]. Silicon and board do not grow alike when they get warm, and it keeps them from bending.',
    without: 'The board could bend, and the bumps under [[the silicon|silicon]] could tear.',
    guess: 'Its shape.'
  },
  charge: {
    is: 'Small parts that take up charge and give it back at once. They stand as near to [[the chip|chip]] as there is room.',
    without: 'Whenever many switches flip together, the voltage would dip, and some would be too slow.',
    guess: 'How many there are, and where.'
  },
  skin: {
    is: 'The working part of [[the chip|chip]]: its switches, and all the wires that join them. The rest above it is plain silicon.',
    size: 'So thin that at true size it is hardly a line.',
    now: 'Its switches lie here in one single layer.',
    without: 'What is left is a small grey mirror.',
    guess: 'How thick the wires are: another chip\'s.'
  },
  through: {
    is: 'Copper that goes down through one chip after another. Without it the chips of [[the memory|memory]] could only be joined at their edges.',
    now: 'Numbers from every chip but the lowest pass through others on their way to [[the road|road]].',
    guess: 'Where they stand, and how thick they are.'
  },
  power: {
    is: 'Copper that goes from one side of [[the silicon|silicon]] to the other. Not for the numbers: they stay on top, in [[the road|road]].',
    without: 'The chip would have no way to its power.',
    guess: 'How many: these are another maker\'s.'
  },
  smallBumps: {
    is: 'Tiny drops of metal. They hold [[the chip|chip]] and [[the memory|memory]] in place, and each of them is a wire too.',
    without: 'They would be two pieces of silicon that merely lie side by side.',
    guess: 'How large they are. How close they stand is an older package\'s.'
  },
  largeBumps: {
    is: 'Drops of metal between [[the silicon|silicon]] and [[the board|board]]. The wires of a board are coarse, so here everything has to be larger.',
    without: 'The fine wires would end in nothing.',
    guess: 'Their size, and how close they stand: another maker\'s.'
  }
};
