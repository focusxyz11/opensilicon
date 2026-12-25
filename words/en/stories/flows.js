/* The stories of the things of one machine, layer by layer, in English: numbers that flow. As in words/en/stories/adds.js. */

import inside from '../flows-inside.js';

export default {
  machine: {
    chips: { is: 'All the chips that one mind takes. None stands for others: count them.', now: 'Room for {flowRoom}, no more. With {flowNow} at work, {flowWaits} have nothing to do, on average.', without: 'Take one away, and a piece of the mind is missing. No other [[group]] has it.', try: 'Lay it over more chips. What gets better, and for whom?', guess: 'That a chip takes as much while it waits as at work.' },
    group: { is: 'A few chips that share one layer of the mind. They work together, and tell each other what they found.', now: '{flowEach} of them hold this layer, and no other.', without: 'Every word would stop here, for [[the others|chips]] could not go on without it.', try: 'Give each group more chips. Is a word through sooner?', guess: 'How often they have to tell each other something.' },
    answer: { is: 'What has been worked out of one word so far. It is little, for what the mind knows stays where it is.', now: 'It has {realLayers} groups to go through, and takes {flowMs} for it. Here it is slowed down very far.', without: '[[All the chips|chips]] would be on, and none would work.', try: 'Ask for more. When do no new lights come in?' },
    chip: { is: 'One [[of them all|chips]], on a card of its own.', now: 'It holds {flowHolds}, and reads all of it anew for every word that comes by.', without: 'A piece of the mind would be missing.' }
  },
  package: {
    chip: { is: 'A single chip that remembers and adds. There is nothing it has to wait for but [[its neighbour|links]].', size: '{flowSide}, a little smaller than the one in today’s package.', now: 'With {flowNow} it has work for {flowWorks} of the time. At work it gets about {flowWarm} warm.', without: 'No other has what lies on it.', try: 'Ask for more. Does it ever get to work without a pause?', guess: 'The cooler: as good as today’s. And the pauses: real ones are far longer.' },
    empty: { is: 'The place of a stack of memory. Today’s package has one at each of these, and a road from it to [[the chip|chip]].', now: 'Nothing lies here. What rolls by goes on to the next chip.', without: 'With memory here a few of these packages would hold the mind. And the road would be back.' },
    links: { is: 'Cables to the chips before it and after it.', now: 'One step takes {flowHop}. All steps together are {flowWay} of the time of a word.', without: 'Each [[chip]] would know one small piece of a mind, and could tell nobody.', guess: 'Where they leave the board.' },
    die: { is: '[[The chip|chip]] under its lid.', now: 'All of its memory can be read at the same time.', without: 'Only a board would be left.' }
  },
  chip: {
    memory: { is: 'Memory made of the chip’s own switches. It lies as near to the [[adders]] as anything can.', now: 'It holds {flowHolds} and is read at {flowInside} TB a second.', without: 'The adders would have to ask far away, as in today’s machine.', try: 'Lay the mind over more chips, and look at what gets free on this one.', guess: 'How much of the chip it takes.' },
    adders: { is: 'Strips that work out what comes by. Each strip can do one kind of thing, and does it for the whole chip.', now: 'They light up when a number passes in their [[lane|lanes]]. With {flowNow}, that is {flowWorks} of the time.', without: 'Numbers would run through and come out as they went in.', try: 'Ask for more. What gets shorter?', guess: 'How many strips there are, and where. And the pauses: real ones are far longer.' },
    lanes: { is: 'Straight ways from one edge to the other.', now: 'Nothing meets here and nothing gives way, for it is known beforehand what runs where, and when.', without: '[[Memory|memory]] and [[adders]] would stand side by side and never meet.' },
    part: { is: 'A small piece of an [[adding strip|adders]], a lane or two wide.', now: 'It takes what comes from the left and hands it on to the right.', without: 'The lane would end here.' },
    ...inside.stories.chip
  },
  blocks: {
    learned: { is: 'A number out of the mind. It was put here when the machine was started.', now: 'It is used again for every word that comes by, and never moves.', without: 'Its [[adder]] would hand on what it got, and a small thing the mind knows would be lost.', guess: 'That there is one for each adder. A real one has many in reach.' },
    adder: { is: 'It multiplies what comes in by [[what was learned|learned]], and adds that to the sum.', now: 'When a sum arrives it works for one beat. With {flowNow} in the machine most chips wait, so its whole row has work for only {flowWorks} of the time.', without: 'The sum could not get past.', try: 'Ask for more. Who gets the next sum, and how soon?', guess: 'The pauses between two words. Real ones are far longer.' },
    passes: { is: 'The sum so far. Each [[adder]] on its way has put something into it.', now: 'It goes one step at a time, and only ever forward.', without: 'The adders would have nothing to add to.', guess: 'How large it is drawn. It grows here, so that you see it being added to.' },
    out: { is: 'The end of the row. [[The sum|passes]] that leaves here is what the next group begins with.', now: 'The sums of one word leave one after another. Then nothing comes until the next word.', without: 'All that adding would have been for nothing.' },
    gate: { is: 'A few gates out of one of [[the adders|adder]]. Each looks at two wires and gives one answer.', now: 'It does not know whether its number came from far or near.', without: 'One digit would come out wrong, and often the ones after it too.' },
    ...inside.stories.blocks
  }
};
