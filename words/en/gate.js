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
        'In a car with two doors, the light stays on as long as one of them is open. Only when both are shut does it go out.',
        'A gate decides like that, with a 1 for each shut door. [[Two wires|inputs]] come in, [[one|out]] goes out. This kind is called a NAND, and you need no other: any calculation can be made of it.',
        'How large should it be? The current in its switches runs through thin sheets of silicon, {broad} wide. Wider ones let more through, so the wire at the end is sooner filled or emptied. But they are also more to fill for the gate before, so twice the width is never twice as quick. And every flip takes more.',
        'A narrow gate is slower. But more of them fit on the same silicon, and the wires between them get shorter. So a chip has wide ones where a number must hurry, and narrow ones elsewhere.'
      ],
      turn: 'Pull the width, {broad}. The package writes {allNow} words a second, at {packTakes} each. Which width is best for {answers}? Does that change with their number?',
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
        'Two of its [[switches|switch]] go on at 1. They stand one after the other between the [[output]] and the [[ground rail|groundRail]], a long wire full of electrons: only both together join the two. The other two go on at 0. They stand side by side toward the [[supply rail|supplyRail]], which draws electrons out, and either is enough.',
        'One after the other means both. Side by side means either. That is all the thinking a gate does.',
        'Look for the 1 and you will not find it. There is a wire with more electrons, or fewer: we call that 0, or 1.'
      ],
      asks: [
        'What does the wire say while it is half full?'
      ],
      keeps: "True size, wired as on the stack. The switches are IBM's: nobody has published the ones in the chip above in this detail.",
      guess: "The gate's own wiring: IBM's cells are not published."
    },
    cutaway: {
      name: 'The gate, cut level',
      lead: 'One voltage opens one switch and shuts the other.',
      body: [
        'Why does the same voltage do both? The switches come in two kinds. [[The upper two|n]] end in silicon with electrons to spare. [[An input|input]] at 1 draws electrons in under it, until the way is full from end to end: open.',
        '[[The lower two|p]] end in silicon and germanium, made short of electrons, and here the gaps carry the current. The same 1 drives them off, and the way is shut.',
        'So one side lets go of the [[output]] as the other takes hold.'
      ],
      asks: [
        'What makes it move?'
      ],
      keeps: 'True size, cut level and seen from above. One plain colour for each material; wires above the cut are ink lines, with a dot where they join. The neighbours are left pale.',
      guess: "The gate's own wiring."
    },
    larger: {
      name: 'At work',
      lead: 'Click an input. Both on, electrons fill the output: 0.',
      body: [
        'The [[output]] reads {reads}. While it fills or empties it reads neither. A clock tells the rest of the chip when to look, so nobody sees the in-between.',
        'It fills slowly, through [[two switches in a row|n]], and empties through either of [[the other two|p]]. A chip waits for the slower way.',
        'Lower the voltage from {supply}: the push weakens, and the wire takes longer to decide. Look too early and you read a wrong answer.'
      ],
      turn: 'Lower the voltage and flip it. Can you catch the wire on neither?',
      asks: [
        'What if we used the in-between, and did not hide it?'
      ],
      keeps: 'How the charge moves. Bent to be seen: the skin is drawn {skin} times too thick, and time is slowed about a trillion times.',
      guess: 'How many electrons: a few dozen stand for the real number.'
    },
    idea: {
      name: 'Both, or either',
      lead: 'Two hills hold electrons back. Click an input to press one down.',
      body: [
        'What stops electrons in a shut switch is drawn as a hill. Each input is [[a beam|beam]] here: it presses one hill down on the left, and lets its other one rise on the right.',
        'Between them lies the [[output]]. Open to the left, it fills with electrons and reads 0. Open to the right, they run off, and it reads 1. Full is 0, for electrons pull a voltage down.',
        'An input that is a little off hardly moves the output; one past halfway sends it to the other side. That is how something exact is made from something that wobbles: at every gate, small errors are pulled back and forgotten.'
      ],
      turn: 'Set the inputs all four ways. When is the output full?',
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
        lead: 'Each flip fills the output wire, or empties it. Both leave heat.',
        body: [
          'To write a 1, a switch joins the output to the supply, which draws its electrons out. Half the energy that takes is lost on the way. To write a 0, two others join it to the ground, electrons run back in, and the other half is gone.',
          'The heat of a flip falls with the square of the voltage: at half of it, a quarter is left. Just now it is {heat} of the most.',
          'Must it be lost? A wire could be emptied gently and its charge used again. Small machines do it, and pay in speed and extra parts.'
        ],
        turn: 'Lower the voltage. How far does the heat fall before the first chip fails?',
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
    groundRail: 'ground',
    supplyRail: 'supply',
    n: 'in a row',
    p: 'side by side',
    oneOut: 'one out: reads {bit}',
    wayOut: 'cut: reads {bit}',
    ground: 'ground',
    supply: 'supply',
    ground0: 'full means 0',
    supply1: 'empty means 1',
    wireReads: 'output',
    one: 'first input',
    other: 'second input',
    cell: '{size} nm',
    inputs: 'inputs',
    out: 'output',
    switch: 'a switch'
  },
  /* what the hand can do to a thing, and undo */
  does: {
    oneOut: 'Take one out',
    oneBack: 'Put it back',
    wayOut: 'Cut the way to it',
    wayBack: 'Join it again',
    tip: 'Tip the first input',
    flip: 'Click to flip.'
  },
  /* name and line: pointed at. is, size, now, without, try, guess: its story, when it is looked at closely. A tie in a
     story names another part */
  parts: {
    input: { name: 'an input', line: 'A wire, and the strip it ends on.' },
    output: { name: 'output', line: 'It reads {reads}.' },
    groundRail: { name: 'ground rail', line: 'Joined to the output, it makes a 0.' },
    supplyRail: { name: 'supply rail', line: 'Your {supply}, at the end of its way down. Blue: a voltage is on it.' },
    n: { name: 'in a row', line: 'Each opens when its input is 1. Both must be open.' },
    p: { name: 'side by side', line: 'Each opens when its input is 0. One is enough.' },
    inputs: { name: 'inputs', line: 'Two wires. Blue while they are on.' },
    out: { name: 'output', line: 'One wire. Off only while both inputs are on.' },
    rails: { name: 'the rails', line: 'One rail to be joined to for on, one for off.' },
    switch: { name: 'a switch', line: 'Where a strip crosses the silicon. One of four.' },
    beam: { name: 'an input', line: 'Click to tip it the other way.' }
  }
};
