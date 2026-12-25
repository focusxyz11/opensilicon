/* The stories of the things of one machine, layer by layer, in English: what stands beside a thing when it is looked at closely, and in the
   document under the sentence that names it. By its key, as in the parts of words/en/adds.js. Every line may be left out:
     is       what it is, and what it is made of
     size     how large it really is
     now      what it does at this moment, with a number in braces from an engine
     without  what would happen without it
     try      what to do to it and what to watch, where lab/things.js says what can be done (tries)
     guess    what of this is our guess
   [[words|key]] ties words to another thing of this place, and leads there. Under 80 words in all. */
export default {
  package: {
    memory: {
      is: 'Memory chips lying on each other. In every one of them some room was taken from the cells and given to small adders.',
      now: '{busyAdds} of its adders are at work. For each answer that is being written, all of it is read again.',
      without: "Every number would have to cross [[the road|road]] again, as in today's machine.",
      guess: 'That it comes as a stack. The samples that were built are flat.'
    },
    road: {
      is: "The same road as in today's machine. Nobody had to widen it.",
      now: 'Questions go in to [[the memory|memory]], answers come out. It could bring far more than it is asked for.',
      without: 'The memory and [[the big chip|rest]] could not speak to each other.'
    },
    rest: {
      is: "An ordinary chip, like today's. It hands out the work, collects the answers, and does the sums that do not suit [[the memory|memory]].",
      now: 'With one answer at a time, its own work is what takes longest.',
      without: 'Nobody would say what to add next.',
      guess: 'How much work is left for it.'
    },
    die: {
      is: 'One slice of [[the stack|memory]]: {banks} banks of cells, each with adders of its own.',
      now: 'All its banks can be open at once. Together they read {inside} times what could leave by [[the road|road]].'
    }
  },
  chip: {
    banks: {
      is: 'Rows of cells that share one way out. Only one row of a bank can be open at a time.',
      now: 'There are {banks}, and here they all work together, each with [[adders|hands]] of its own.',
      without: 'As one large bank, the whole chip could open only one row.'
    },
    hands: {
      is: 'Small adders, made in the same factory as the cells beside them, of the same slow switches.',
      size: 'What is made here takes up to {roomier} times the room it would take on a chip made for adding.',
      now: '{busyAdds} of them are at work.',
      without: 'A [[bank|banks]] would open a whole row, and most of it would be closed again unused.'
    },
    io: {
      is: 'The few wires that lead out of this chip.',
      now: 'Behind them the [[banks]] read {inside} times as much as fits through here.',
      without: 'The [[adders|hands]] would go on, and no answer would ever be heard.'
    },
    bank: {
      is: 'One of {banks}: cells at the back, [[adders|hands]] in front, and next to no way between them.',
      now: 'It opens a row, uses it up, and opens the next one.',
      without: 'The other [[banks]] would go on. The chip would only hold less.'
    }
  },
  blocks: {
    memory: {
      is: 'Rows of cells, each keeping one digit as a handful of electrons. Only one row can be open at a time.',
      now: 'It cannot give a single number. It opens a whole row, {rowHolds} of them, or nothing.',
      without: 'The [[adders]] would have to wait for numbers from far away.'
    },
    row: {
      is: '{rowHolds} numbers of the [[memory]], lifted out together and held ready.',
      now: 'Opening it takes {rowOpen} and closing it {rowClose}, however many are used in between.',
      without: 'While every row is shut, nothing can be read.',
      guess: 'How long it takes. That was simulated, not measured.'
    },
    store: {
      is: 'A small piece of quick memory that all {banks} banks share. It holds the numbers of the word that is being written.',
      now: 'For every {abreast} numbers from the [[memory]] it gives {abreast} of its own, and it serves every row again.',
      without: 'What comes from the memory would have nothing to be multiplied by.'
    },
    times: {
      is: 'They stand side by side. Each takes one number from [[the open row|row]] and one from [[the store|store]].',
      now: 'They are done with a bite every nanosecond. While a row opens or closes they stand idle.',
      without: 'Adding alone is not enough. What a mind has learned says how much each number counts.'
    },
    adder: {
      is: 'It takes two numbers and makes them one. The first row of them takes what [[the small calculators|times]] made, and the last one hands on to [[the total|total]].',
      now: 'They all work together, for {rowShare} of the time that a whole row takes.',
      without: 'All {abreast} results of a bite would have to leave, and there is no road for that.'
    },
    total: {
      is: 'One number that is kept while a row is used. What the last of [[the adders|adders]] makes is added to what is there.',
      now: 'Each bite makes it larger. Once the row is used up it leaves, and the next one begins at nothing.',
      without: 'A number would have to leave after every bite: {rowBites} for a row, in place of one.'
    },
    time: {
      is: 'The time that [[this row|row]] takes, drawn to one scale from left to right.',
      now: 'Grey, it opens or closes, and [[the adders|adder]] wait. Blue, they work, for {share}% of {ns} ns.'
    },
    adders: {
      is: 'First {abreast} small calculators that multiply. Behind them adders that make two into one, and again, until one number is left for [[the total|total]].',
      now: '{busyAdds} of the adders in this memory are at work.',
      without: 'The [[memory]] would open whole rows, and most of what is in them could go nowhere.'
    },
    answer: {
      is: 'What stood in [[the total|total]], on its way out of the bank.',
      now: 'One number leaves in place of {rowHolds} that were read for it.',
      without: 'All that adding would have been for nothing.'
    },
    gate: {
      is: 'A few gates out of one of [[the adders|adders]]. Each looks at two wires and gives one answer.',
      now: 'Its switches are about {slower} times slower than those of a chip made for adding. It decides the same.',
      without: 'One digit would come out wrong, and often the ones after it too.'
    }
  },
  switch: {
    pull: {
      is: 'A strip that lies over the silicon, on one side only. A fast switch has its gate all the way round.',
      now: 'Its pull has to get through [[the skin|skin]], {skinNow} of glass. The thicker that is, the slower [[the wire|wire]] fills.',
      without: 'Nothing would ever open the way from [[one end|from]] to [[the other|to]].'
    },
    skin: {
      is: 'Glass between [[the gate|pull]] and [[the silicon|atoms]]. The thinner it is, the sooner [[the wire|wire]] is full.',
      now: 'It is {skinNow} thick. The switch at [[a store|store]] is opened with {raised}, and the skin {skinHolds}.',
      without: 'Metal would lie on silicon, and electrons would run straight off into the gate.',
      guess: 'How thick it is, and that ten years are enough.'
    },
    from: {
      is: 'Silicon with other atoms mixed in, so that electrons are always waiting here.',
      now: 'While [[the gate|pull]] pulls, some of them set out for [[the other end|to]]. While it does not, they should stay in [[the store|store]].',
      without: 'The way could open, and nobody would come.'
    },
    to: {
      is: 'The same stuff as [[the end they come from|from]].',
      now: 'Those that arrive fill [[the wire|wire]]. This switch takes about {slower} times as long as one made for adding.',
      without: 'Electrons could set out, and never get anywhere.'
    },
    atoms: {
      is: 'One flat piece of silicon. The current runs only along its top, right under [[the skin|skin]].',
      now: 'The way across is {wayNow}. The longer it is, the better it keeps [[the number|store]], and the slower [[the wire|wire]] fills.',
      without: 'There would be nothing for [[the gate|pull]] to open or shut.',
      try: 'Make it shorter. Does the machine write more?',
      guess: 'That a row of memory opens and closes as fast as before, whatever its switches are like.'
    },
    store: {
      is: 'Where a number is kept: a tiny store of charge at [[one end|from]]. Full means one, empty means nothing.',
      now: 'It has been left alone for {refresh}. {keepLeft} is still there, and the rest has leaked away.',
      without: 'There would be nothing to keep, and the factory could make its switches fast.',
      guess: 'How much it loses at the start. We say a tenth.'
    },
    wire: {
      is: 'The wire this switch has to fill, so that the next gate hears of it. The current comes out of [[the other end|to]].',
      now: '[[The fast switch|fast]] has just filled its own. In the same time this one got to {keepFull}.',
      without: 'It could open and shut, and nobody would hear of it.',
      guess: 'That half of the load is the wire, and half the gate it leads to.'
    },
    fast: {
      is: 'A switch from the finest line, cut open: three sheets of silicon, each with [[a gate|pull]] all the way round.',
      now: 'Its wire is full. But it leaks far more than memory can stand, and its thin skin would not bear {raised}.',
      without: 'You would not see how large and slow the other one is.'
    }
  }
};
