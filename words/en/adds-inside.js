/* The words of what is built inside memory that adds, in English: one bank, Larger than life (places/adds). They are a part of
   words/en/adds.js. Strings only. */
export default {
  larger: {
    name: 'One row, used up',
    lead: 'Click the open row to use less of it.',
    body: [
      'Behind lies [[one bank|memory]] of the memory. It cannot give a single number. It has to open [[a whole row|row]], {rowHolds} of them, and that takes {rowOpen}. Until then nothing in front of it has anything to do.',
      'Then it goes fast. Every nanosecond {abreast} numbers fall, and each meets one from [[the shelf|store]], which holds the word that is being written and serves every row again. {abreast} [[multipliers|times]] take the pairs. The [[adders|adder]] behind them make two into one, and again, and again, and the last one goes onto [[the running total|total]].',
      'A whole row gives {rowBites} such bites. Then the memory still holds its numbers, only their turn is over. One number leaves, in place of them all. The row is closed, which takes another {rowClose}, and the next one opens. For a whole row that is {rowNs}, and the adders work for {rowShare} of it.',
      'Opening and closing cost the same however little you take. That is the matter with memory that has only a narrow road: it opens a whole row, sips, and closes it again.'
    ],
    turn: 'Click just under the top of the open row, so that only a sip of it is used. How much shorter is its time in front now, and for how few numbers?',
    asks: ['Why does it not simply open faster?', 'What does one of these adders do?', 'What if one reading served every answer?'],
    keeps: 'How long opening, using and closing take, against each other, and every number: each is really worked out, and the larger the ball, the larger it is.',
    guess: 'How it is laid out. The times were simulated, not measured. The first bite is slowed down more than the rest, later ones go down four as one, and the numbers are small and whole; real ones have a point in them.'
  },
  /* what the picture says just now, and the names in it */
  bank: {
    opening: 'a row opens · the adders wait',
    eating: '{n} of {all} numbers used',
    closing: '{n} numbers in {ns} ns · one leaves, the row closes',
    whole: 'all {all} numbers in {most} ns',
    cost: '{n} numbers in {ns} ns · all {all} take {most} ns',
    one: 'one bite by hand · {n} of {all} numbers used',
    stopped: 'time stands still · {n} of {all} used · click the row to go on',
    soon: 'the row has to open first · then the next bite falls',
    shut: 'this row closes, the next one opens · then a bite falls',
    sum: 'the total: {n}',
    time: '{ns} ns'
  }
};
