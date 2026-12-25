/* The stories of the things of one machine, layer by layer, in English: memory with its adders beneath. As in
   words/en/stories/adds.js. */
import inside from '../flows-inside.js';

export default {
  package: {
    memory: { is: 'Pieces lying on each other. Each is a memory chip and, joined to its underside, a chip full of adders.', now: 'What it reads falls straight down and is used by all the answers that are being written.', without: "Every number would have to cross [[the road|road]] again, as in today's machine.", guess: 'How high they can lie on each other.' },
    lowest: { is: 'The piece at the bottom of every pile. The cooler is far above it, and [[all the others|memory]] are in between.', now: 'With {answers} at once, in a pile {high}, it is {hottest} warm.', without: 'The one above it would be the lowest, and hardly any cooler.', try: 'Pile it higher. What gets better, and what gets warmer?', guess: 'How warm it is. A real pile has some spots that are warmer than the rest.' },
    road: { is: "The same road as in today's machine.", now: 'It carries questions to [[the memory|memory]] and answers back, and could carry far more.', without: 'The memory and [[the big chip|rest]] could not speak to each other.' },
    rest: { is: "Today's big chip. It hands out the work, collects the answers, and does the sums that do not suit [[the memory|memory]].", now: 'With few answers at a time, its own work is what takes longest.', without: 'Nobody would say what to add next.', guess: 'How much work is left for it.' },
    piece: { is: 'Two chips from two factories, joined copper to copper. It looks like one slice of [[the stack|memory]].', now: 'It holds four gigabytes, and adds with all of it.', without: 'The others would go on, and something the mind has learned would be missing.' }
  },
  chip: {
    banks: { is: 'A memory chip like any other. Its factory did not have to learn anything new.', now: 'All its banks can be open at once, for each has [[ways|ways]] of its own.', without: 'The [[adders]] would have nothing to add.' },
    ways: { is: 'Copper in the one chip and copper in the other, pressed together and warmed until they grew into one.', now: 'There are {waysBeneath} for each bank, and what falls through them lands right at [[the adders|adders]].', without: 'The numbers would have to go round by the edge, as they always did.', guess: 'How long and thick they are drawn. The real ones are finer than a hair.' },
    adders: { is: 'Adders side by side, made by a line that is good at it. They fill the room that the ends of [[the ways|ways]] leave them.', now: 'They wait right where the numbers land.', without: 'The memory could read, and nobody would use it.' },
    bank: { is: 'What belongs to one bank: its [[ways]], and the [[adders]] that take what falls.', now: 'It works by itself, like all the others.', without: 'The bank above it would have nobody to read to.' },
    ...inside.chipStories
  },
  blocks: {
    ways: { is: 'The lower ends of the copper that comes down from the bank above.', now: '{waysBeneath} of them end here. Each brings a new number whenever [[its control|controls]] says so.', without: 'The [[adders]] would starve.' },
    controls: { is: 'Small circuits, one for each of [[the ways|ways]]. They open it at the right moment, and catch what falls.', now: 'Together they take {controlsBeneath} of all the room under the bank. [[Adders|adders]] could stand there.', without: 'Numbers would arrive at any moment, and nobody could tell one from the next.' },
    adders: { is: 'Rows of small calculators. Every number runs past all of them.', now: 'Each row multiplies it by something of its own, and so each writes another answer.', without: 'What [[the ways|ways]] bring would only fall.', guess: 'How many rows there are, and how they stand.' },
    answer: { is: 'What each row of [[adders]] has added up.', now: 'One leaves every row, from the same numbers read once.', without: 'All that adding would have been for nothing.' },
    gate: { is: 'A few gates out of one of [[the adders|adders]]. Each looks at two wires and gives one answer.', now: 'It is as quick as a gate in the big chip, for it was made the same way.', without: 'One digit would come out wrong, and often the ones after it too.' },
    ...inside.stories
  }
};
