/* The words of what is built inside the machine whose numbers flow, in English. Its Block, Larger than life (places/flows): a field of
   adders that hand their numbers on. They are a part of words/en/flows.js. Strings only. */
export default {
  chip: {
    larger: {
      name: 'Used on the way',
      lead: 'Pull the numbers across, and on to the next group.',
      body: [
        'In today’s machine a number crosses the chip to be used once, at the end of its way. Here the way itself is the work. [[A row of numbers|row]] comes in at one edge and runs to the other, and every strip it passes does something with it.',
        'Cream is [[memory]]. It gives the piece of the mind that lies right there, and the piece only has to go a few steps. The large ones are [[fields of adders|field]], where the two are multiplied and added up. [[In the middle|middle]] stand calculators for whatever else a word needs. Nothing goes to and fro, and nothing leaves the chip to be fetched.',
        'But there is no other memory. All that this chip knows has to lie on it, and that is {chipHolds}. The mind has {mindSize}. So it takes {chips} of these chips. A group of {inGroup} keeps one of the mind’s {groups} layers, and [[the numbers go on|next]] from group to group until they have been through all of them.',
        'Look at [[all the chips|chain]] in front. Only when the last group is done is one word written, and only then can the next one begin. With a single answer one group works, and {others} chips wait for their turn. A chip that waits costs as much as one that works. This machine is made for being asked by many at once.'
      ],
      turn: 'Click the last group and pull the numbers across. Then ask for more answers. How many until half of the chips work?',
      asks: ['What happens inside one of the fields?', 'How does a number cross today’s chip?', 'What does the whole of it look like?'],
      keeps: 'How many chips one mind takes, how many of them are at work, and that each keeps its piece for good.',
      guess: 'How wide each strip is, that the numbers go in one direction only, and that each group is done before the next begins. The chip is drawn less deep than it is, ten numbers for hundreds, and once they have left it all goes much faster.'
    }
  },
  blocks: {
    larger: {
      name: 'Handed on',
      lead: 'Pull a number along. Click an adder to stop it.',
      body: [
        'Fetching a number is the dear part, and using it is cheap. So here a number is fetched once, at the edge, and then handed on. [[The number|number]] runs along its row, and every [[adder]] it passes uses it and gives it to the next. No wire is longer than the way to a neighbour.',
        'What the mind has learned does not move at all. [[A piece of it|kept]] lies on each adder. The adder multiplies the number that comes by with its own piece, and adds that to [[the sum|sum]] that arrives from behind. Then it hands the sum forward. When a sum leaves at the front, a whole column has worked on it.',
        'Every row starts one beat after the row behind it, so that number and sum meet at the right moment. That is why an answer crosses the field as a slanting front. Each adder works for it during one single beat, and then waits.',
        'Now look at [[how many work|share]]. With one answer it is 1 beat of {oneBeats} for each of them. Google built such a field with 256 rows of 256. There one answer keeps an adder busy for 1 beat of {tpuBeats}. More answers, one right behind the other, fill the field. If nobody asks, it stands still.',
        'And everything hangs together. In today’s chip an adder that fails is one adder less. Here it hands nothing on: the rest of its row gets no number, and the sums that came to it are lost. Such a field has to be whole, or has to know a way round.'
      ],
      turn: 'Stop one adder so that only one sum comes out wrong. Then stop one that spoils them all.',
      asks: ['How does the Block of today do it?', 'What does one adder do?', 'What if one reading served every answer?'],
      keeps: 'When each adder works, how many wait, and every sum: each is really worked out. A larger ball is a larger number, a higher bar a larger sum.',
      guess: 'How it is laid out, and how few there are: {field} adders for tens of thousands. The numbers are small and whole. A beat is slowed down very far. And the next word is drawn to follow soon; in the whole machine it has to wait until this one has been through every other chip.'
    }
  },
  chipLabels: { field: 'adders', memory: 'memory', next: 'on' },
  labels: { number: 'handed on', adder: 'an adder', sum: 'a sum, on its way out' },
  chipParts: {
    row: { name: 'numbers on their way', line: 'Every strip they pass uses them. Pull them along.' },
    memory: { name: 'memory', line: 'A piece of the mind lies here for good, {chipHolds} on this chip.' },
    field: { name: 'a field of adders', line: 'Numbers are handed on in there too. Click to go in.' },
    middle: { name: 'the middle', line: 'Calculators for all that is not multiplying and adding.' },
    next: { name: 'the way to the next group', line: 'What is learned here has been used. The next group knows the next layer.' },
    chain: { name: 'group {k} of {groups}', line: 'Its {inGroup} chips keep one layer of the mind.' }
  },
  parts: {
    number: { name: 'a number, handed on', line: 'Read once, used {used} times. Pull it along.' },
    adder: { name: 'an adder', line: 'It uses what comes by and hands it on.' },
    kept: { name: 'a piece of the mind', line: 'Here it is a {k}. It never moves.' },
    sum: { name: 'a sum, growing', line: 'Each adder puts something to it and hands it forward.' },
    share: { name: 'how many work', line: 'Blue: the adders at work at this moment, of all {field}.' }
  },
  chipStories: {
    row: { is: 'The numbers of one answer, side by side. They cross the chip together.', now: 'They are used in every strip, and are never put back.', without: 'All of the chip would stand still. It does nothing by itself.', try: 'Pull them over the edge.' },
    memory: { is: 'Fast memory, the kind that lies on every chip in small pieces. Here it is most of the chip.', now: 'It keeps {chipHolds}. [[The adders|field]] are a few steps away, so reading is quick and cheap.', without: 'The mind would have to come over a road again.', guess: 'How the strips lie, and how wide they are.' },
    field: { is: 'Hundreds of rows of adders that hand their numbers to each other.', now: 'It works while [[the numbers|row]] are in it, and then waits.', without: 'What [[the memory|memory]] gives would meet nothing.' },
    middle: { is: 'Calculators for sums of another kind: comparing, rounding, choosing.', now: 'Everything that crosses the chip comes past here.', without: 'The mind could only multiply and add.' },
    next: { is: 'Wires from the edge of this chip to the next group.', now: 'Only the numbers of the answer cross. What the mind has learned stays where it is.', without: 'Every chip would know a small piece, and none could finish a word.' },
    chain: { is: 'All {chips} chips that one mind takes, in groups. The numbers go through them row by row, and turn at the end of each.', now: '{work} of {chips} are at work, and {wait} wait.', without: 'With even one group missing, no word would come out at the end.', try: 'Ask for more answers. Or click any group and stand there.' }
  },
  stories: {
    number: { is: 'One number of the answer that is being written. It comes in at the edge and runs from neighbour to neighbour.', now: 'It is used {used} times and was fetched once.', without: 'Every [[adder]] would have to fetch it for itself, and fetching costs far more than adding.', try: 'Take hold of it and pull. Everything goes along, for the whole field keeps one beat.' },
    adder: { is: 'A small calculator with [[a piece of the mind|kept]] beside it. It takes [[a number|number]] from the left and [[a sum|sum]] from behind, and hands both on.', now: 'For each answer it works during one beat. {atWork} of {field} are at work.', without: 'The rest of its row would get nothing, and the sums that come to it would be lost.', try: 'Stop it, and look at what leaves at the front.' },
    kept: { is: 'What the mind has learned, cut into pieces and laid out over the field. A large piece is a large number.', now: 'It lies still, and the numbers of the answer come to it.', without: 'The mind would have to be fetched again for every word, over [[the road|package/stack.road]].', guess: 'That one piece stays for good. In a real field each adder keeps many and takes one after the other, or gets new ones from memory close by.' },
    sum: { is: 'What a column has added up so far.', now: 'It grows with every [[adder]] it passes, and leaves with {rows} pieces in it.', without: 'The numbers would run through the field and nothing would come of them.' },
    share: { is: 'How many of the {field} adders are at work in this beat.', now: 'With {n} behind each other, each works during {n} of {beats} beats.', without: 'Nobody would see what waiting costs. An adder that waits was made, paid for and is kept warm.', try: 'Ask for more answers, one right behind the other.' }
  },
  /* what the picture says just now, and what a hand can do */
  chain: {
    on: 'group {at} of {groups} works, and this chip in it',
    waits: 'this chip waits: the numbers are in the others',
    all: '{work} of {chips} at work',
    short: '{work} of {chips} chips at work',
    go: 'Go to group {k}'
  },
  field: {
    answer: 'one answer: each adder works 1 beat of {beats}',
    answers: '{n} answers: each adder works {n} beats of {beats}',
    one: 'one stopped: {idle} more get nothing, {wrong} sums of {columns} go wrong',
    many: '{s} stopped: {idle} more get nothing, {wrong} sums of {columns} go wrong',
    share: '{atWork} of {field} at work',
    stop: 'Stop it',
    goOn: 'Let it work again',
    mend: 'Mend them all'
  }
};
