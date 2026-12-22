/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Gate',
  line: 'a few switches that decide',
  takes: { much: '{addGates} gates', of: 'to add two numbers once' },
  down: 'One of its four switches',
  levels: {
    stack: {
      name: 'On, unless both',
      lead: 'Two wires come in and one goes out. It is off only while both of the others are on.',
      body: [
        '[[Two wires|inputs]] come in, [[one|out]] goes out. This gate is called a NAND, and it is the only kind you need: adders, memory, everything above can be made of this one thing, copied often enough.',
        'It has no idea what is being decided.'
      ],
      asks: [
        'What is the smallest thing that can decide?',
        'What moves inside a gate?'
      ],
      keeps: 'Which wires meet, and what comes out.',
      guess: 'The wiring. At the other levels you find a simpler gate, with one wire in.'
    },
    real: {
      name: 'The smallest gate',
      lead: 'Two switches, one input: a 1 goes in, a 0 comes out. Click the input to flip it.',
      body: [
        'It is called a NOT. With the [[input]] at 1, one switch joins the [[output]] to the [[ground rail|groundRail]]. With the input at 0, the other joins it to the [[supply rail|supplyRail]].',
        'Look for the 1 in here and you will not find it. There is a wire that is full of electrons or emptied of them, and an agreement about what to call that.'
      ],
      asks: [
        'What does the wire say while it is half full?'
      ],
      keeps: 'Two switches at true size, wired as a NOT.',
      guess: "The gate's own wiring: IBM's cells are not published."
    },
    cutaway: {
      name: 'The gate, cut level',
      lead: 'One blue strip crosses both switches, so one voltage moves them opposite ways.',
      body: [
        'The two switches are made of slightly different stuff: [[silicon]] with extra electrons at the ends of one, [[silicon-germanium|sige]] short of them at the ends of the other. That is why the same push opens one and shuts the other.',
        'Nothing here moves. This level shows what it is made of, and gives up time to do it.'
      ],
      asks: [
        'What makes it move?'
      ],
      keeps: 'True size, cut level and seen from above. One plain colour for each material; wires above the cut are ink lines.',
      guess: "The gate's own wiring."
    },
    larger: {
      name: 'The gate at work',
      lead: 'Click anywhere on it to flip the input, and watch electrons fill the output wire or leave it.',
      body: [
        'The [[output wire|wire]] reads {reads}. While it fills or empties it reads neither. A clock tells the rest of the chip when to look, so nobody sees the in-between.',
        'Lower the voltage from {supply}: the push weakens, and the wire takes longer to make up its mind. Look too early and you read a wrong answer.'
      ],
      turn: 'Lower the voltage, then flip the input quickly. Can you catch it on neither?',
      asks: [
        'What if we used the in-between, and did not hide it?'
      ],
      keeps: 'How the charge moves. Bent to be seen: the skin is drawn {skin} times too thick, and time is slowed about a trillion times.',
      guess: 'How many electrons: a few dozen stand for the real number.'
    },
    idea: {
      name: 'The bit is a level',
      lead: 'One input, two hills: as one goes down, the other comes up. The middle follows the lower one.',
      body: [
        'The level in the middle is the bit. Push the input a little and the middle hardly moves; push it past halfway and it runs to the other side.',
        'That is how something exact is made from something that wobbles: at every gate, small errors are pulled back and forgotten. It is also why each step throws energy away.'
      ],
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
        lead: 'Every flip fills the output wire or empties it. Click to flip, and see which switch glows.',
        body: [
          'To write a 1, one switch fills the wire from the supply, and half the energy is lost on the way in. To write a 0, the other lets it all run out to the ground, and the other half is gone. Nothing is kept for the next flip.',
          'At {supply}, a flip leaves {heat} of the heat it left at {start}.',
          'Must it be thrown away? A wire could be emptied gently and its charge used again. Small machines have been built that do it. They pay in speed and in extra parts.'
        ],
        turn: 'Flip it a few times. Then lower the voltage and flip it again.',
        asks: [
          'What does it cost to forget?',
          'And what if nothing flips at all?'
        ],
        keeps: 'Which switch the current runs through, and so where the heat is made.',
        guess: "The gate's own wiring: IBM's cells are not published."
      }
    }
  },
  labels: {
    input: 'input',
    output: 'output',
    groundRail: 'ground rail',
    supplyRail: 'supply rail',
    strip: 'one gate strip',
    n: 'n switch',
    p: 'p switch',
    silicon: 'silicon',
    sige: 'silicon-germanium',
    ground: 'ground',
    supply: 'supply',
    wire: 'output wire',
    ground0: 'ground: reads 0',
    supply1: 'supply: reads 1',
    wireReads: 'output wire: reads {bit}',
    cell: '{size} nm, the cell',
    inputs: 'two wires in',
    out: 'one wire out'
  },
  parts: {
    input: { name: 'input', line: 'Click to flip it.' },
    output: { name: 'output', line: 'It reads {reads}.' },
    groundRail: { name: 'ground rail', line: 'Joined to the output, it makes a 0.' },
    supplyRail: { name: 'supply rail', line: 'Your {supply}, at the end of its way down.' },
    n: { name: 'n switch', line: 'Opens when the input is 1. Click to flip.' },
    p: { name: 'p switch', line: 'Opens when the input is 0. Click to flip.' },
    inputs: { name: 'two wires in', line: 'Orange while they are on.' },
    out: { name: 'one wire out', line: 'Off only while both of the others are on.' },
    rails: { name: 'power', line: 'One rail to be joined to for on, one for off.' },
    switch: { name: 'a switch', line: 'Where a strip crosses. Click to go in.' },
    beam: { name: 'the input', line: 'Click to tip it the other way.' }
  }
};
