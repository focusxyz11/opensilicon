/* The words of what is built inside the machine whose adders lie beneath the memory, in English: under one bank, Larger than
   life (places/beneath). They are a part of words/en/beneath.js. Strings only. */
export default {
  larger: {
    name: 'Read once, used by all',
    lead: 'Every row writes another answer.',
    body: [
      'Numbers fall from the bank by [[the ways|ways]] at the back. Under each way [[a control|controls]] catches them. Then they run forward, past one [[row of adders|adders]] after another, and nothing is used up by being used: the last row gets the same number as the first.',
      'Every row holds numbers of its own, the cream ones. They belong to the answer that the row is writing. It multiplies what comes by by what it holds, and adds along the row, from left to right, onto [[its own total|answer]]. So the same numbers come to another sum in every row.',
      'What one answer needs is read here in {underOnce}. In memory that adds it takes only {underAgain}, for there a number has no way to go. But there every answer needs a reading of its own. Look at [[the two times|there]] in front: the upper one stays as it is, and the lower one gets a piece longer with every row. With {underTurns} answers they have changed places.',
      'It does not go on for ever. {underRoom} answers are as many as the adders under a real bank can serve while the numbers fall. One more, and the numbers have to wait for the adders.',
      'And the room is shared. Behind [[the line|line]] stand the controls, in front of it there is place for adders. Push the line back, and more rows fit; but there are fewer ways, and the reading takes longer for all of them. Neither end is the right one. It depends on how many are asking.'
    ],
    turn: 'Push the line all the way back. How many rows does it take now, until reading once is worth it?',
    asks: ['How does the memory do it by itself?', 'How is all this packed?', 'What is one adder made of?'],
    keeps: 'How the two times stand to each other, how much room the controls take, and every sum: each is really worked out.',
    guess: 'How it is laid out. Few numbers are drawn for very many, one way for many, and far fewer rows than fit. The numbers are small and whole, and time is slowed down very far. How fast the other memory reads was simulated.'
  },
  labels: { line: 'the line', row: 'one answer', here: 'here', there: 'memory that adds' },
  parts: {
    line: { name: 'the line between', line: 'Drag it: controls behind it, adders in front.' },
    place: { name: 'room for a row', line: 'One more row, and {n} answers are written.' },
    here: { name: 'reading once, here', line: 'All the bank holds, in {underOnce}. Every row uses it.' },
    there: { name: 'the same, in memory that adds', line: 'Every answer reads again. For {n} that is {underAll}.' }
  },
  stories: {
    line: { is: 'Where the room of [[the controls|controls]] ends and that of [[the adders|adders]] begins. Whoever designs such a chip has to draw it somewhere.', now: '{waysBeneath} ways come down, and their controls take {controlsBeneath} of the room.', without: 'There is no way round it: what one of them gets, the other loses.', guess: 'How many rows fit here. A real bank has room for far more of them.' },
    place: { is: 'Bare silicon in front of [[the line|line]]. A row of [[adders]] fits here.', now: 'What falls runs over it, and nobody takes anything from it.', without: 'No other answer could join in.' },
    here: { is: 'The time in which the whole bank comes down by [[the ways|ways]] once. Drawn to one scale with [[the other|there]].', now: 'It takes {underOnce}, for one answer or for all of them. A real bank can serve {underRoom} that way, before its adders fall behind.' },
    there: { is: 'What as many answers take where the adders lie inside the memory. Each piece is one reading.', now: 'One reading is quicker than [[the one here|here]], because nothing has to fall. But for {n} answers it is done {n} times: {underAll}.', guess: 'How fast it reads. That was simulated, not measured.' }
  },
  /* what the picture says just now, and what a hand can do */
  under: {
    one: 'reading for one answer',
    answers: 'reading for {n} answers',
    drawn: '{all} answers, {n} drawn',
    both: '≈ {underOnce} here, ≈ {underAll} in memory that adds',
    short: '≈ {underOnce} here, ≈ {underAll} there',
    furthest: 'no further: beyond {ways} we have no figures',
    least: 'no further: most adders would only wait',
    ahead: 'all {n} done here · there {k} of {n}',
    more: 'Add a row',
    less: 'Take one off',
    fewer: 'Fewer ways, more room',
    most: 'All the ways again'
  }
};
