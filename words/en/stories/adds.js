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
  blocks: {},
  switch: {
    pull: {
      is: 'A strip that lies over the silicon, on one side only. A fast switch has its gate all the way round.',
      now: 'Its pull has to get through [[a thick skin|skin]], so not much of it arrives.',
      without: 'Nothing would ever open the way from [[one end|from]] to [[the other|to]].'
    },
    skin: {
      is: 'Glass between [[the gate|pull]] and [[the silicon|atoms]]. No current is meant to pass.',
      now: 'Being thick, it lets next to nothing leak. That is what keeping a number asks for.',
      without: 'With a thin one the switch would be quicker, and the memory would forget sooner.',
      guess: 'How thick it is.'
    },
    from: {
      is: 'Silicon with other atoms mixed in, so that electrons are always waiting here.',
      now: 'While [[the gate|pull]] pulls, some of them set out for [[the other end|to]].',
      without: 'The way could open, and nobody would come.'
    },
    to: {
      is: 'The same stuff as [[the end they come from|from]].',
      now: 'Few arrive, and late. This switch takes about {slower} times as long as one made for adding.',
      without: 'Electrons could set out, and never get anywhere.'
    },
    atoms: {
      is: 'One flat piece of silicon. The current runs only along its top, right under [[the skin|skin]].',
      now: 'The way across is long, which keeps electrons in and makes the switch slow.',
      without: 'There would be nothing for [[the gate|pull]] to open or shut.'
    }
  }
};
