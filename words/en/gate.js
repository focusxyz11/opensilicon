/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Gate',
  line: 'a few switches that decide',
  takes: { much: '{addGates} gates', of: 'to add two numbers' },
  changed: { much: '{addGates} gates', of: 'from sheets {broad} wide' },
  down: 'One of its four switches',
  levels: {
    stack: {
      name: 'On, unless both',
      lead: 'Two inputs, one output. It is off only while both are on.',
      body: [
        '[[Two wires|inputs]] come in, [[one wire|out]] goes out. This gate is called a NAND, and it is the only kind you need: adders, memory, everything above can be made of this one thing, copied often enough.',
        'It has no idea what is being decided.',
        'How large should it be? The sheets in its switches are {broad} wide here, and one chip may have them from a third of that to almost twice as wide. A wide one lets more current through, so the wire at its end is sooner full. But a wide gate is also more to fill for the gate before it, so doubling the width never halves the time. And every flip then takes more.',
        'Narrow gates are slower, each by itself. In return the rows move together, more of them fit on the same piece of silicon, and the wires between them get shorter. So a chip is not built of the best gate. Where a number has to hurry it has wide ones, and nearly everywhere else narrow ones.'
      ],
      turn: 'Make the switches narrower, and judge the machine by its energy. Then ask for many answers at once. Does it still notice?',
      asks: [
        'What is the smallest thing that can decide?',
        'What moves inside a gate?'
      ],
      keeps: 'Which wires meet, and what comes out.',
      guess: 'Which wire runs where, what the neighbours are, and that today’s chip has sheets as wide as IBM’s.'
    },
    real: {
      name: 'Four switches, joined',
      lead: 'At true size. It gives 0 only while both inputs are 1.',
      body: [
        'Two switches stand one after the other between the [[output]] and the [[ground rail|groundRail]]. Only if both are open is the wire joined to the ground. The other two stand side by side toward the [[supply rail|supplyRail]], and each of them alone is enough to join it there.',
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
      lead: 'One voltage on a blue strip opens one switch, shuts the other.',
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
      name: 'At work',
      lead: 'Click a strip. Both on, and electrons fill the output.',
      body: [
        'The [[output]] reads {reads}. While it fills or empties it reads neither. A clock tells the rest of the chip when to look, so nobody sees the in-between.',
        'It fills through [[two switches in a row|n]], so it fills slowly. It empties through either of [[the other two|p]]. A chip has to wait for the slower way.',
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
      lead: 'Click a beam. In a row, both hills must fall.',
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
        lead: 'Flips fill and empty the output wire. Click an input.',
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
    n: 'in a row',
    p: 'side by side',
    oneOut: 'one is out: the output reads {bit}',
    wayOut: 'cut: the output reads {bit}',
    ground: 'ground rail',
    supply: 'supply rail',
    ground0: 'ground rail: 0',
    supply1: 'supply rail: 1',
    wireReads: 'output',
    one: 'one input',
    other: 'the other',
    cell: '{size} nm, the cell',
    inputs: 'inputs',
    out: 'output'
  },
  /* what the hand can do to a thing, and undo */
  does: {
    oneOut: 'Take one out',
    oneBack: 'Put it back',
    wayOut: 'Cut the way to it',
    wayBack: 'Join it again',
    tip: 'Tip a beam'
  },
  /* name and line: pointed at. is, size, now, without, try, guess: its story, when it is looked at closely. A tie in a
     story names another part */
  parts: {
    input: { name: 'an input', line: 'Click to flip it.' },
    output: { name: 'output', line: 'It reads {reads}.' },
    groundRail: { name: 'ground rail', line: 'Joined to the output, it makes a 0.' },
    supplyRail: { name: 'supply rail', line: 'Your {supply}, at the end of its way down.' },
    n: { name: 'in a row', line: 'Each opens when its input is 1. Both must be open. Click to flip.' },
    p: { name: 'side by side', line: 'Each opens when its input is 0. One is enough. Click to flip.' },
    inputs: { name: 'inputs', line: 'Two wires. Orange while they are on.' },
    out: { name: 'output', line: 'One wire. Off only while both inputs are on.' },
    rails: { name: 'the rails', line: 'One rail to be joined to for on, one for off.' },
    switch: { name: 'a switch', line: 'Where a strip crosses the silicon. One of four.' },
    beam: { name: 'an input', line: 'Click to tip it the other way.' }
  }
};
