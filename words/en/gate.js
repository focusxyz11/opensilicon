/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Gate',
  line: 'a few switches that decide',
  takes: { much: '{addGates} gates', of: 'to add two numbers' },
  down: 'One of its four switches',
  levels: {
    stack: {
      name: 'On, unless both',
      lead: 'Two wires in, one out. It is off only while both are on.',
      body: [
        '[[Two wires|inputs]] come in, [[one|out]] goes out. This gate is called a NAND, and it is the only kind you need: adders, memory, everything above can be made of this one thing, copied often enough.',
        'It has no idea what is being decided.'
      ],
      asks: [
        'What is the smallest thing that can decide?',
        'What moves inside a gate?'
      ],
      keeps: 'Which wires meet, and what comes out.',
      guess: 'Which wire runs where, and what the neighbours are.'
    },
    real: {
      name: 'Four switches, joined',
      lead: 'At true size. It gives 0 only while both inputs are 1.',
      body: [
        'Two switches stand one after the other between the [[output|out]] and the [[ground rail|groundRail]]. Only if both are open is the wire joined to the ground. The other two stand side by side toward the [[supply rail|supplyRail]], and each of them alone is enough to join it there.',
        'One after the other means both. Side by side means either. That is all the thinking a gate does, and it is done by where things lie.',
        'Look for the 1 in here and you will not find it. There is a wire that is full of electrons or emptied of them, and an agreement about what to call that.'
      ],
      asks: [
        'What does the wire say while it is half full?'
      ],
      keeps: "True size, wired as on the stack. The switches are IBM's: nobody has published the ones in the chip above in this detail.",
      guess: "The gate's own wiring: IBM's cells are not published."
    },
    cutaway: {
      name: 'The gate, cut level',
      lead: 'One voltage on a blue strip opens one switch and shuts the other.',
      body: [
        'The switches come in two kinds, made of slightly different stuff. [[The upper two|n]] end in silicon with electrons to spare. [[The lower two|p]] end in silicon mixed with germanium that is short of them. That is why the same push opens one kind and shuts the other.',
        'Nothing here moves. This level shows what it is made of, and gives up time to do it.'
      ],
      asks: [
        'What makes it move?'
      ],
      keeps: 'True size, cut level and seen from above. One plain colour for each material; wires above the cut are ink lines, with a dot where they join. The neighbours are left pale.',
      guess: "The gate's own wiring."
    },
    larger: {
      name: 'The gate at work',
      lead: 'Click a strip. Electrons fill the output wire only while both are on.',
      body: [
        'The [[output wire|wire]] reads {reads}. While it fills or empties it reads neither. A clock tells the rest of the chip when to look, so nobody sees the in-between.',
        'It fills through two switches in a row, so it fills slowly. It empties through either of the other two. A chip has to wait for the slower way.',
        'Lower the voltage from {supply}: the push weakens, and the wire takes longer to make up its mind. Look too early and you read a wrong answer.'
      ],
      turn: 'Turn both on, then one of them off again. Lower the voltage: can you catch the wire on neither?',
      asks: [
        'What if we used the in-between, and did not hide it?'
      ],
      keeps: 'How the charge moves. Bent to be seen: the skin is drawn {skin} times too thick, and time is slowed about a trillion times.',
      guess: 'How many electrons: a few dozen stand for the real number.'
    },
    idea: {
      name: 'Both, or either',
      lead: 'Two hills in a row: both must come down. Side by side: one.',
      body: [
        'Each input is a beam. It presses one hill down on the left and lets its other hill rise on the right. The level in the middle is the bit: level with the left it reads 0, with the right it reads 1.',
        'Push an input a little and the middle hardly moves; push it past halfway and it runs to the other side. That is how something exact is made from something that wobbles: at every gate, small errors are pulled back and forgotten. It is also why each step throws energy away.'
      ],
      turn: 'Click a beam to tip it. In how many of the four ways does the middle stay up?',
      asks: [
        'What does it cost to forget?',
        'Must a machine be exact?'
      ],
      keeps: 'The reason, as heights. Nothing here has a size.',
      guess: 'The shape of the hills.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Fill it, then throw it away',
        lead: 'Every flip fills the output wire, or empties it. Click an input.',
        body: [
          'To write a 1, a switch fills the wire from the supply, and half the energy is lost on the way in. To write a 0, two others let it all run out to the ground, and the other half is gone. Nothing is kept for the next flip.',
          'At {supply}, a flip leaves {heat} of the heat it left at {start}.',
          'Must it be thrown away? A wire could be emptied gently and its charge used again. Small machines have been built that do it. They pay in speed and in extra parts.'
        ],
        turn: 'Flip it a few times. Then lower the voltage and flip it again.',
        asks: [
          'What does it cost to forget?',
          'And what if nothing flips at all?'
        ],
        keeps: 'Which switches the current runs through, and so where the heat is made.',
        guess: "The gate's own wiring: IBM's cells are not published."
      }
    }
  },
  labels: {
    groundRail: 'ground rail',
    supplyRail: 'supply rail',
    n: 'one after the other',
    p: 'side by side',
    ground: 'ground',
    supply: 'supply',
    wire: 'output wire',
    ground0: 'ground: reads 0',
    supply1: 'supply: reads 1',
    wireReads: 'output wire: reads {bit}',
    one: 'one input',
    other: 'the other',
    cell: '{size} nm, the cell',
    inputs: 'two wires in',
    out: 'one wire out'
  },
  /* name and line: pointed at. is, size, now, without, try, guess: its story, when it is looked at closely. A tie in a
     story names another part */
  parts: {
    input: {
      name: 'an input', line: 'Click to flip it.',
      is: 'A wire from somewhere else, and the metal strip it ends on. The strip works two switches: one of the two [[in a row|n]], one of the two [[side by side|p]].',
      size: 'The other strip is {pitch} away. Your fingernail grows that far in about {nailPitch}.',
      now: 'With {supply} on it, it says 1. With none, 0.',
      without: 'With one input alone, a gate can only say its opposite.',
      try: 'Lower the voltage and flip it. Does the [[output]] still answer as quickly?'
    },
    output: {
      name: 'output', line: 'It reads {reads}.',
      is: 'A wire that can be joined to either side: to the [[ground|groundRail]], which fills it with electrons, or to the [[supply|supplyRail]], which draws them out.',
      now: 'It reads {reads}. Filled, it counts as 0. Emptied, it counts as 1.',
      without: 'The gate would make up its mind, and no other gate would ever hear of it.',
      guess: 'Where it runs.'
    },
    groundRail: {
      name: 'ground rail', line: 'Joined to the output, it makes a 0.',
      is: 'A long wire that every gate in the row shares. It is held at no voltage at all, and always has electrons to give.',
      now: 'Only when both inputs are 1 is the [[output]] joined to it.',
      without: 'The [[supply rail|supplyRail]] could make a 1 once, and nothing could ever take it back.',
      guess: 'Where it runs.'
    },
    supplyRail: {
      name: 'supply rail', line: 'Your {supply}, at the end of its way down.',
      is: 'The twin of the [[ground rail|groundRail]], shared by the whole row as well. It draws electrons out of any wire that is joined to it.',
      now: 'It is held at {supply}. One input at 0 is enough to join the [[output]] to it, and then that reads 1.',
      without: 'The first 0 would be the last word. No output could get back to 1.',
      guess: 'Where it runs.'
    },
    n: {
      name: 'one after the other', line: 'Each opens when its input is 1. Both must be open. Click to flip.',
      is: 'Two switches in a row, on the way from the [[output]] to the ground. Their ends are silicon with electrons to spare.',
      size: 'From one to the other it is {pitch}, and between them they share an end.',
      now: 'A 1 on an [[input]] opens one of them. Whatever wants to pass has to get through both.',
      without: 'The output could never come down to 0.'
    },
    p: {
      name: 'side by side', line: 'Each opens when its input is 0. One is enough. Click to flip.',
      is: 'Two switches, each with a way of its own from the [[output]] to the supply. Their ends are silicon and germanium, short of electrons, and it is the gaps that carry the current.',
      size: 'From one to the other it is {pitch}, and they share the end in the middle.',
      now: 'A 0 on an [[input]] opens one of them.',
      without: 'The output could never get back up to 1.'
    },
    inputs: {
      name: 'two wires in', line: 'Orange while they are on.',
      is: 'Each comes from another gate somewhere, and ends on a strip that crosses two [[switches|switch]].',
      now: 'On means {supply}. Off means none. That is all a gate is ever told.',
      without: 'The gate would have nothing to decide, and the [[wire out|out]] would say the same for ever.'
    },
    out: {
      name: 'one wire out', line: 'Off only while both of the others are on.',
      is: 'The answer. Four switches join this wire to one of the two [[rails]], and it goes on to other gates as one of their [[inputs]].',
      now: 'At {supply}, a gate takes {slowness} to give it.',
      without: 'The gate would decide, and nobody would be told.'
    },
    rails: {
      name: 'power', line: 'One rail to be joined to for on, one for off.',
      is: 'Two wires that every gate in the row shares. One is held at {supply}, the other at none.',
      now: 'Each time the [[wire out|out]] goes on, charge comes in from the one. Each time it goes off, that charge leaves by the other.',
      without: 'The [[switches|switch]] would open and shut, and nothing would come of it.'
    },
    switch: {
      name: 'a switch', line: 'Where a strip crosses the silicon. One of four.',
      is: 'A strip of metal over a row of silicon: wherever the two cross, there is a switch.',
      size: 'The strip is {glen} wide. Your fingernail grows that far in about {nailGate}.',
      now: 'At {supply}, it takes {slowness}.',
      without: 'Take away any one of the four, and for one of the four ways the [[inputs]] can stand, the [[wire out|out]] is joined to nothing.',
      guess: 'The size, taken from a newer switch than the ones here.'
    },
    beam: {
      name: 'an input', line: 'Click to tip it the other way.',
      is: 'One input, drawn as a beam because it always does two things at once. It presses a hill down at one end and lets another rise at the other.',
      now: 'Down on the left, it clears one of the two hills toward the [[ground|groundRail]]. Down on the right, it clears a whole way to the [[supply|supplyRail]].',
      without: 'The hills would stay as they are, and the [[level in the middle|output]] would never change.'
    }
  }
};
