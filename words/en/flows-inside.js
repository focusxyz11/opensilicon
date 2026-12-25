/* The words of what is built inside the machine where numbers flow, in English, both Larger than life: its Chip, crossed by a row of
   numbers (places/flows/across.js), and its Block, a field of adders that hand on (places/flows/index.js). They are a part of
   words/en/flows.js and of words/en/stories/flows.js. Strings only. */
export default {
  chip: {
    name: 'Used on the way',
    lead: 'Pull the numbers across, and on to the next group.',
    body: [
      'In today’s machine a number crosses the chip to be used once, at the end of its way. Here the way itself is the work. [[A row of numbers|row]] comes in at one edge and runs to the other, and every strip it passes does something with it.',
      'The cream strips are [[memory]]. Each gives the piece of the mind that lies in it, just as the numbers come by. The large ones are [[fields of adders|field]], where the two are multiplied and added up. [[In the middle|middle]] stand calculators for whatever else a word needs. Nothing goes to and fro, and nothing has to be brought from outside.',
      'But there is no other memory. All that this chip knows has to lie on it, and that is {flowHolds}. The mind has {flowMind}. So it takes {chips}. A group of {inGroup} keeps one of the mind’s {groups} layers, and [[the numbers go on|next]] from group to group until they have been through all of them.',
      'Look at [[all the chips|chain]] in front. Only when the last group is done is one word written, and only then can the next one begin. With a single answer one group works, and {flowOthers} chips wait for their turn.',
      'So let more people ask. But [[what an answer has said|said]] has to lie on the chips too, and the mind has taken nearly all there is. That is the odd thing about this machine: it has far more adders than it can use, and to use them it needs still more chips, for their memory.'
    ],
    turn: 'Ask for 30 answers, so that half of the groups could work. What is missing? Get it, and see what it costs when only one answer is left.',
    asks: ['What happens inside one of the fields?', 'How does a number cross today’s chip?', 'What does the whole row look like?'],
    keeps: 'How many chips one mind takes, how many of them are at work, and how much of their memory is taken.',
    guess: 'How wide each strip is, that the numbers go in one direction only, and that each group is done before the next begins. The chip is drawn less deep than it is, ten numbers for hundreds, and once they have left it all goes much faster.'
  },
  blocks: {
    name: 'Handed on',
    lead: 'Pull a number along. Click an adder to stop it.',
    body: [
      'Fetching a number is the dear part, and using it is cheap. So here a number is fetched once, at the edge, and then handed on. [[The number|number]] runs along its row, and every [[adder]] it passes uses it and gives it to the next. No wire is longer than the way to a neighbour.',
      '[[What was learned|kept]] does not move at all. A piece of it lies on each adder. The adder multiplies the number that comes by with its own piece, adds that to [[the sum|sum]] that arrives from behind, and hands the sum forward. When a sum leaves at the front, a whole column has worked on it.',
      'Number and sum have to meet at the right moment. So every row starts a little later than the one behind it, and a word crosses the field as a slanting front. Each adder works for it during one single beat, and then waits.',
      'Now look at [[how many work|share]]. With one word it is 1 beat of {oneBeats} for each of them. Google built such a field with 256 rows of 256. There one word keeps an adder busy for 1 beat of {tpuBeats}. Many words right behind each other fill the field, and that can be done when a question is read: all its words are there already. When an answer is written it cannot, for each word has to wait until the one before it is known.',
      'And everything hangs together. In today’s chip an adder that fails is one adder less. Here it hands nothing on: the rest of its row gets no number, and the sums that came to it are lost. Such a field has to be whole, or has to know a way round.'
    ],
    turn: 'Stop one adder so that only one sum comes out wrong. Then find one that spoils them all.',
    asks: ['How does the Block of today do it?', 'What does one adder do?', 'What if one reading served every answer?'],
    keeps: 'When each adder works, how many wait, and every sum: each is really worked out. A larger ball is a larger number, a higher bar a larger sum.',
    guess: 'How it is laid out, and how few there are: {field} adders for tens of thousands. The numbers are small and whole. A beat is slowed down very far. And the next round is drawn to follow soon; in the whole machine a word has to go through every other chip first.'
  },
  labels: {
    chip: { field: 'adders', said: 'room for answers', next: 'to the next group' },
    blocks: { number: 'a number, handed on', sum: 'a sum' }
  },
  parts: {
    chip: {
      row: { name: 'numbers on their way', line: 'Every strip they pass uses them. Pull them along.' },
      said: { name: 'room for the answers', line: 'What {n} have said lies here. It takes {saidTakes} of the memory, and the mind {mindTakes}.' },
      field: { name: 'a field of adders', line: 'In there too, numbers are handed on. Click to go in.' },
      middle: { name: 'the middle', line: 'Calculators for all that is not multiplying and adding.' },
      next: { name: 'the way to the next group', line: 'What is learned here has been used. The next group knows the next layer.' },
      chain: { name: 'group {k} of {groups}', line: 'Its {inGroup} chips keep one layer of the mind.' }
    },
    blocks: {
      number: { name: 'a number, handed on', line: 'Read once, used {used} times. Pull it along.' },
      kept: { name: 'what was learned', line: 'Here it is a {k}. It never moves.' },
      sum: { name: 'a sum, growing', line: 'Each adder puts something to it and hands it forward.' },
      share: { name: 'how many work', line: 'Blue: the adders at work at this moment, of all {field}.' }
    }
  },
  stories: {
    chip: {
      row: { is: 'The numbers of one answer, side by side. They cross the chip together.', now: 'They are used in every strip, and are never put back.', without: 'All of the chip would stand still, [[memory]] and [[adders|field]] alike.' },
      said: { is: 'What each answer has said so far. For the next word the mind looks back at all of it, so it has to lie at hand.', now: '{n} take {saidTakes} of the memory, and {asked} are asked for. The rest of it is [[the mind|memory]].', without: 'The mind would not know how its own sentence began.', try: 'Ask for more answers until no more fit.' },
      field: { is: 'Hundreds of rows of adders that hand their numbers to each other.', now: 'It works while [[the numbers|row]] are in it, and then waits.', without: 'What [[the memory|memory]] gives would meet nothing.' },
      middle: { is: 'Calculators for sums of another kind: comparing, rounding, choosing.', now: 'All [[the numbers|row]] that cross the chip come past here.', without: 'The mind could only multiply and add.' },
      next: { is: 'Wires from the edge of this chip to the next group.', now: 'Only [[the numbers|row]] of the answer cross. What the mind has learned stays where it is.', without: 'Every chip would know a small piece, and none could finish a word.' },
      chain: { is: 'All {chips} that one mind takes, in groups. The numbers go through them row by row, and turn at the end of each.', now: '{work} of {chips} are at work, and {wait} wait for [[the numbers|row]].', without: 'With even one group missing, no word would come out at the end.', try: 'Ask for more answers. Or click any group and stand there.' }
    },
    blocks: {
      number: { is: 'One number of the word that is being worked on. It comes in at the edge and runs from neighbour to neighbour.', now: 'It is used {used} times and was fetched once. Pulled along, it takes all the others with it, for the whole field keeps one beat.', without: 'Every [[adder]] would have to fetch it for itself, and fetching costs far more than adding.' },
      kept: { is: 'What the mind has learned, cut into pieces and laid out over the field. A large piece is a large number.', now: 'It lies still on [[its adder|adder]], and the numbers of the word come to it.', without: 'The mind would have to be fetched again for every word.', guess: 'That one piece stays for good. In a real field each adder keeps many and takes one after the other, or gets new ones from memory close by.' },
      sum: { is: 'What a column has added up so far.', now: 'It grows with every [[adder]] it passes, and leaves with {rows} pieces in it.', without: 'The numbers would run through the field and nothing would come of them.' },
      share: { is: 'How many of the {field} [[adders|adder]] are at work in this beat.', now: 'With {n} right behind each other, each works during {n} of {beats} beats.', without: 'Nobody would see what waiting costs. An adder that waits was made, paid for and is kept warm.', try: 'Send more words, one right behind the other.' }
    }
  },
  /* what the pictures say just now, and what a hand can do */
  chain: {
    on: 'group {at} of {groups} works, and this chip in it',
    waits: 'this chip waits: the numbers are in the others',
    all: '{work} of {chips} at work',
    go: 'Go to group {k}',
    full: 'the memory is full: {n} of {asked} answers are written',
    one: 'One more answer',
    more: 'Take {k} chips'
  },
  field: {
    word: 'one word: each adder works 1 beat of {beats}',
    words: '{n} words: each adder works {n} beats of {beats}',
    stopped: '{s} stopped · {idle} more get nothing · wrong sums: {wrong} of {columns}',
    share: '{atWork} of {field} at work',
    stop: 'Stop it',
    goOn: 'Let it work again',
    mend: 'Mend them all'
  }
};
