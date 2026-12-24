/* The words of one machine, in English: memory that adds. `says` holds what the whole of it and each layer says, as a
   place's levels do; lines, takes, down, labels and parts only what is other than today's (words/en/<place>.js). `takes`,
   read from the top, is one chain of reasons: what each change forces on the next. Strings only. */
export default {
  rail: 'Memory that adds',
  line: 'small adders inside the memory, so the numbers stay where they are',
  whatIf: 'What if the memory could add?',
  slow: 'Every adder is busy, and its switches are slow.',
  rest: "The big chip's own work takes longest now.",
  lines: {
    package: 'memory with adders in it, and a quiet road',
    chip: 'a memory chip, an adder in every bank',
    blocks: 'the adders right under the memory',
    switch: 'a slower switch, from a memory factory'
  },
  takes: {
    package: { much: 'only answers', of: 'cross the road' },
    chip: { much: 'so {banks} banks', of: 'get adders of their own' },
    blocks: { much: 'so no road', of: '{abreast} numbers fall straight in' },
    switch: { much: 'but {slower} times slower', of: 'for it is made to keep' }
  },
  down: {
    package: 'One of its memory chips',
    chip: 'One of its sixteen banks',
    blocks: 'A few gates out of one of its adders',
    switch: 'A corner of its silicon'
  },
  says: {
    whole: {
      name: 'Memory that adds',
      lead: 'The adders go to the numbers. Four layers change, four never notice.',
      body: [
        "Today's machine waits because every number has to cross one road. So turn it round: leave the numbers in the memory, and put small adders in there with them. Only questions and answers still use the road.",
        'By our sum this writes about {timesAdds} words for every one of today\'s, for one answer at a time. One that was built reached nearly {pimFaster} times, on one job. The way inside is far wider than that, but the big chip still has all its other work to do. And there is nothing in reserve: with {answers} at once it writes {allAdds} words a second, all together, and today\'s machine {allToday}.',
        'It is the same with energy. A word takes {takesAdds} here and {takesToday} there. A short way costs less than a long one, and a word that is soon done keeps the machine awake for less long. But what today\'s machine has brought over its road once serves all its answers. Here every answer reads everything again.',
        'So neither is the better machine. It depends on what you ask of it, and also on what you count: for a while the faster one is the one that takes more.'
      ],
      turn: 'Pull {answers} up until both take the same energy. Then on, until both write as fast. How far apart are the two?',
      asks: [
        'What moved into the memory?',
        'Why can it not simply add faster?',
        'What was the matter with the old one?'
      ],
      keeps: 'Which layers change, and which do not.',
      guess: 'The size of it: one maker\'s sample, copied until it holds as much as today\'s. How fast it reads inside and the energy were simulated, not measured. And the big chip\'s other work: we take it to be the same as today\'s.'
    },
    mind: {
      name: 'The same mind',
      lead: 'Nothing changes here, only that the words come sooner.',
      body: [
        'The same [[layers of sums|layers]], the same [[looking back|looks]]. That is what a stack is good for: change the middle, and the top need not know.',
        'It works because this mind does one kind of sum again and again, on numbers that hardly ever change. A mind that did something else at every step would gain nothing from it.'
      ],
      asks: [
        'Where are the sums done now?',
        'How was it before?'
      ],
      keeps: 'That the mind is the same one, number for number.',
      guess: 'That all of its sums can move into the memory. Looking back uses numbers that are new for every word, and those are harder to keep there.'
    },
    machine: {
      name: 'The same box',
      lead: 'Other packages, in the same machine.',
      body: [
        'Boards, [[power|supply]], [[coolers|cooler]]: all as before. Only what lies under the coolers is another thing.',
        'Yet the heat has moved. The memory used to rest beside the chip and is now at work itself, and memory does not like to be warm: the warmer it is, the sooner it forgets.'
      ],
      asks: [
        'What is in the package now?',
        'What is this machine made of?'
      ],
      keeps: 'What stays when a layer in the middle changes.',
      guess: 'That it fits in the same box. The samples that exist sit on cards of their own.'
    },
    package: {
      name: 'The road is quiet',
      lead: 'The sums are done inside the memory. Only answers cross.',
      body: [
        'Blue is at work, and now that is [[the memory|memory]]. Every one of its chips has {banks} small adders, one beside each bank. Together they read {inside} times as much as could ever leave by [[the road|road]].',
        '[[The big chip|rest]] hands out the work, collects the answers, and does what is left. For the sums it is no longer needed. But with one answer at a time, what is left is what takes longest.',
        'This has been built. In {pimYear} a maker put adders into the memory of an ordinary package: on one job it ran nearly {pimFaster} times as fast, for {pimSaved} less energy.'
      ],
      turn: 'Go back to today\'s machine and compare: which part is blue, and which is grey?',
      asks: [
        'What does such a memory chip look like?',
        'What did the road look like before?'
      ],
      keeps: 'What crosses the road, and what no longer has to.',
      guess: 'How much of its other work the big chip still has to do. We take it to be the same as today\'s.'
    },
    chip: {
      name: 'A memory chip with hands',
      lead: 'Sixteen banks of memory, each with a row of adders at its foot.',
      body: [
        'Seen from outside, a memory chip opens one drawer at a time: that is all its few [[ways out|io]] can carry. Inside, all of its [[banks|banks]] can be open together.',
        'So give each bank [[adders|hands]] of its own. They cost room: every bit of silicon that adds is silicon that does not remember.'
      ],
      asks: [
        'What happens in one bank?',
        'What did the big chip look like?'
      ],
      keeps: 'How many banks there are, and that each has its own adders.',
      guess: 'The floor plan, and how much room the adders take.'
    },
    blocks: {
      name: 'No road at all',
      lead: 'A row stays open until it is used up. One number leaves.',
      body: [
        'A whole row of [[the bank|memory]] opens at once, as it always did. Before, nearly all of it was closed again unused, because only a sip of it fits on the road. Now it stays open, and its numbers fall {abreast} at a time into [[small calculators|adders]] a hair away.',
        'The first {abreast} multiply: each takes a number from the row and one from [[a small store|store]] that all the banks share. The others add, two by two, until one number is left, and that one goes onto [[the running total|total]].',
        'So it goes on, bite after bite, until the row is used up. Only then does a number leave: one, for {rowHolds} that were read.'
      ],
      turn: 'Count what goes in and what comes out.',
      asks: [
        'If it is this simple, what holds it up?',
        'How far did a number travel before?'
      ],
      keeps: 'What happens, in what order, and how little leaves.',
      guess: 'How it is laid out, how few bites are drawn for a row, and the time: slowed down very far.'
    },
    gate: {
      name: 'The same gate',
      lead: 'Still on, unless both. It only takes longer.',
      body: [
        'Nothing changes in what a gate does. The same [[two wires|inputs]], the same [[one|out]].',
        'But a memory factory lays only {wires} layers of wire over its switches, and today\'s chips have more than a dozen. Fewer ways to join gates means that fewer of them fit.'
      ],
      asks: [
        'Why is it slower?',
        'How does a gate work?'
      ],
      keeps: 'What the gate decides.',
      guess: 'How much slower we draw it.'
    },
    switch: {
      name: 'Made to keep, not to hurry',
      lead: 'A switch that hardly leaks is a slow one.',
      body: [
        'Memory keeps a number as a handful of electrons. If they leaked away, it would be forgotten. So its factory gives every switch [[a thick skin|skin]] and a long way from [[one end|from]] to [[the other|to]]. That keeps electrons in. It also makes the [[gate|pull]] weak and the switch slow: about {slower} times slower than one made for adding, and up to {roomier} times as large.',
        'The adders have to be made of these, in the same factory, on the same piece of silicon. So they are few and slow, and with more answers to write there is nothing more to get out of them.',
        'You took a problem away at one layer, and here it is again at another. That is what inventing a machine is like.'
      ],
      turn: 'What would you change here, so that it both keeps and hurries?',
      asks: [
        'Is it other silicon?',
        'What does a fast switch look like?',
        'When is this machine the better one?',
        'What if the adders moved out?'
      ],
      keeps: 'What is thicker, what is longer, and that both make it slower.',
      guess: 'How thick and how long. Every factory keeps its recipe to itself.'
    },
    atom: {
      name: 'The same silicon',
      lead: 'The same atoms, by another recipe.',
      body: [
        'Both factories begin with the same [[silicon]] and the same kind of [[guest|other]]. How many guests, how thick a skin, how long a way: nothing else sets a switch that hurries apart from one that keeps.',
        'A factory is built round one recipe. That, and no law of nature, is why memory and sums have lived apart for so long.'
      ],
      asks: [
        'What does the recipe do to a switch?',
        'And what is all this for?'
      ],
      keeps: 'That both machines are made of the same thing.',
      guess: 'That there are only two recipes. There are many, and some are being mixed.'
    }
  },
  /* and what is built inside it, by its level */
  inside: {
    blocks: {
      larger: {
        name: 'One row, used up',
        lead: 'A whole row opens and is used up. Click on it to use less.',
        body: [
          'Behind lies [[one bank|memory]] of the memory. It cannot give a single number. It has to open [[a whole row|row]], {rowHolds} of them, and that takes {rowOpen}. Until then nothing in front of it has anything to do.',
          'Then it goes fast. Every nanosecond {abreast} numbers fall, and each meets one from [[the store|store]], which holds the word that is being written and serves every row again. {abreast} small calculators multiply the pairs. The [[adders|adder]] behind them make two into one, and again, and again, and the last one goes onto [[the running total|total]].',
          'After {rowBites} such bites the row is used up. The memory still holds its numbers, only their turn is over. One number leaves, in place of them all. The row is closed, which takes another {rowClose}, and the next one opens. In all that is {rowNs}, and the adders work for {rowShare} of it.',
          'Opening and closing cost the same however little you take. That is the matter with memory that has only a narrow road: it opens a whole row, sips, and closes it again.'
        ],
        turn: 'Click just under the top of the open row, so that only a sip of it is used. What does one number cost now?',
        asks: ['Why does it not simply open faster?', 'What does one of these adders do?'],
        keeps: 'How long opening, using and closing take, against each other, and every number: each is really worked out, and the larger the ball, the larger it is.',
        guess: 'How it is laid out. The times were simulated, not measured. The first bite is slowed down more than the rest, later ones go down four as one, and the numbers are small and whole; real ones have a point in them.'
      }
    }
  },
  labels: {
    package: { memory: 'memory at work', road: 'a quiet road', rest: 'the big chip' },
    chip: { hands: 'its adders', io: 'the way out', banks: 'one bank' },
    blocks: { memory: 'memory', adders: 'its adders', row: 'the open row', store: 'the shared store', total: 'the total', answer: 'one number' },
    switch: { gate: 'gate', skin: 'a thick skin', from: 'one end', to: 'the other' }
  },
  parts: {
    package: {
      memory: { name: 'memory that adds', line: 'Between the cream that remembers lies the blue that adds.' },
      road: { name: 'the road', line: 'Questions go in, answers come out. Nothing else.' },
      rest: { name: 'the big chip', line: 'It hands out the work. For these sums it is not needed.' },
      die: { name: 'one memory chip', line: 'The top one of eight, and all of them add.' }
    },
    chip: {
      banks: { name: 'a bank', line: 'A part of the memory that can be opened by itself.' },
      hands: { name: 'its adders', line: '{busyAdds} of them are at work.' },
      io: { name: 'the way out', line: 'All that ever leaves this chip goes through here.' },
      bank: { name: 'one bank and its adders', line: 'One of {banks} on this chip, and all of them can work at once.' }
    },
    blocks: {
      memory: { name: 'one bank of memory', line: 'One row opens at a time, all of it at once, and stays open until it is used up.' },
      adders: { name: 'its adders', line: 'The first {abreast} multiply. The others add, two by two, until one number is left.' },
      store: { name: 'a small store', line: 'The other number of every pair. All the banks share it.' },
      total: { name: 'the running total', line: 'Every bite is added to it, until the row is used up.' },
      answer: { name: 'one number', line: 'The only one that leaves, for {rowHolds} read.' },
      gate: { name: 'a few gates', line: 'An adder here is made of the same gates as anywhere.' },
      row: { name: 'the open row', line: 'Click here to use {n} numbers of it. That takes {ns} ns.' },
      times: { name: '{abreast} small calculators', line: 'Each multiplies a pair. Click to stop time and take one bite.' },
      adder: { name: 'an adder', line: 'Makes two numbers into one.' },
      time: { name: 'the time of this row', line: 'Grey: it opens, it closes. Blue: the adders work, {share}% of {ns} ns.' }
    },
    switch: {
      pull: { name: 'the gate', line: 'It has to pull through a thick skin, so it pulls weakly.' },
      skin: { name: 'a thick skin', line: 'Nothing leaks through it. That is what memory needs.' },
      from: { name: 'one end', line: 'Electrons wait here.' },
      to: { name: 'the other end', line: 'Fewer arrive, and later.' },
      atoms: { name: 'the silicon', line: 'One flat piece, and the current stays at its surface.' }
    }
  },
  /* one bank, Larger than life: what it says just now, and the names in it */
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
