/* The words of what is built inside the machine whose numbers flow, in English. Its Block, Larger than life (places/flows): a field of
   adders that hand their numbers on. They are a part of words/en/flows.js. Strings only. */
export default {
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
  labels: { number: 'handed on', adder: 'an adder', sum: 'a sum, on its way out' },
  parts: {
    number: { name: 'a number, handed on', line: 'Read once, used {used} times. Pull it along.' },
    adder: { name: 'an adder', line: 'It uses what comes by and hands it on.' },
    kept: { name: 'a piece of the mind', line: 'Here it is a {k}. It never moves.' },
    sum: { name: 'a sum, growing', line: 'Each adder puts something to it and hands it forward.' },
    share: { name: 'how many work', line: 'Blue: the adders at work at this moment, of all {field}.' }
  },
  stories: {
    number: { is: 'One number of the answer that is being written. It comes in at the edge and runs from neighbour to neighbour.', now: 'It is used {used} times and was fetched once.', without: 'Every [[adder]] would have to fetch it for itself, and fetching costs far more than adding.', try: 'Take hold of it and pull. Everything goes along, for the whole field keeps one beat.' },
    adder: { is: 'A small calculator with [[a piece of the mind|kept]] beside it. It takes [[a number|number]] from the left and [[a sum|sum]] from behind, and hands both on.', now: 'For each answer it works during one beat. {atWork} of {field} are at work.', without: 'The rest of its row would get nothing, and the sums that come to it would be lost.', try: 'Stop it, and look at what leaves at the front.' },
    kept: { is: 'What the mind has learned, cut into pieces and laid out over the field. A large piece is a large number.', now: 'It lies still, and the numbers of the answer come to it.', without: 'The mind would have to be fetched again for every word, over [[the road|package/stack.road]].', guess: 'That one piece stays for good. In a real field each adder keeps many and takes one after the other, or gets new ones from memory close by.' },
    sum: { is: 'What a column has added up so far.', now: 'It grows with every [[adder]] it passes, and leaves with {rows} pieces in it.', without: 'The numbers would run through the field and nothing would come of them.' },
    share: { is: 'How many of the {field} adders are at work in this beat.', now: 'With {n} behind each other, each works during {n} of {beats} beats.', without: 'Nobody would see what waiting costs. An adder that waits was made, paid for and is kept warm.', try: 'Ask for more answers, one right behind the other.' }
  },
  /* what the picture says just now, and what a hand can do */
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
