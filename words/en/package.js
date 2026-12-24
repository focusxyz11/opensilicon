/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Package',
  line: 'a chip and its memory, side by side',
  takes: { much: '{wordNumbers}', of: 'numbers cross the road' },
  changed: { much: '{wordNumbers}', of: 'numbers cross a road of {road}' },
  down: 'The large chip in its middle',
  levels: {
    stack: {
      name: 'The road between',
      lead: 'One chip, its memory beside it, and one road between.',
      body: [
        'For every word, all that the mind has learned has to cross [[the road|road]] once. Out of every hundred moments a word takes, that is {wait}. The sums themselves are soon done: {busy} of the calculators are at work. Blue ones work, grey ones wait.',
        'One way out is used every day. Write many answers at once, and what crosses serves them all: with {answers} at once, all of them together get {allNow} words a second. But every answer has to be kept in the [[memory]] too, beside the mind, and after {fits} there is no room left.',
        'The other way out is a wider road. This one carries {road}. Widen it, and see how far that helps: a chip has more to do for a word than to read. In ten years the sums such a chip can do grew {sumsGrew} times, and the road {roadGrew} times.'
      ],
      turn: 'Widen the road until the problem is somewhere else. How much faster is the machine by then?',
      asks: [
        'Why not add the numbers where they lie?',
        'What does the chip do with them?',
        'Why does one word need so many numbers?'
      ],
      keeps: 'What has to cross, and how much of the chip waits for it. The road is pulled long so that it can be seen: really the two almost touch.',
      guess: 'How long an answer is, and that all the other work of the chip takes as long however wide the road. Today\'s speeds come close to measured ones. Nobody has measured the widest roads like this.'
    },
    real: {
      name: 'Hardly anything between',
      lead: 'Chip and memory almost touch. The road runs underneath. Take a stack off.',
      body: [
        'This is the thing itself, {packSide} wide. In the middle lies [[the chip|chip]], on its face. On both sides stands [[memory]]: five stacks, {each} in each. The sixth place holds [[a blank|blank]], a piece of plain silicon that is only there to support the rest.',
        'On the stack the road was long, so that you could see it. Here you have to look for it. [[The gap|road]] is about {apart}, and the wires cross it from below, inside a sheet of silicon {under} thin that both of them stand on.',
        'Each stack has {lanes} wires of its own for numbers. With today\'s road they take {ofEdge} of the {stackSide} of edge that a stack turns to the chip. Widen the road, and they take more. When the edge is full, a second road has to go under the first: at {road} it takes {roadLayers} layers of wire.'
      ],
      turn: 'How many stacks can you take off before the mind no longer fits?',
      asks: [
        'What does it look like from the side?',
        'What is under the chip?',
        'What crosses here for every word?'
      ],
      keeps: 'True size: the chip\'s area, a stack, the board, the silicon under both. What a wire costs of the edge is a sum of our own.',
      guess: 'The gap, the shape of the chip, how large the silicon under both is, and the frame. The board is an older package\'s, and which place is the blank one is not published. That a wire keeps its pace when the road gets wider is ours too.'
    },
    cutaway: {
      name: 'Thin chips, one on another',
      lead: 'The same package, cut through where memory and chip meet. Open the stack.',
      body: [
        'At the left stands [[memory]]. What looked like one block is eight chips, each about {chipThin} thin, on one that only passes numbers on. Wires go straight through all of them. A whole stack is {stackHigh} high.',
        'A number comes down one of those wires, through a bump, and into [[the road|road]]: wires {lane} wide, in {roadLayers} layers. After {wayLong} at the most it goes up into [[the chip|chip]].',
        'And look at the chip. Nearly all of it is plain silicon, there to hold and to carry heat away. Everything that calculates, and every wire it needs, lies in [[one thin line|skin]] at its foot.'
      ],
      turn: 'Point at the highest memory chip, then at the lowest. How different is the way?',
      asks: [
        'What if these chips could add?',
        'What is in the thin line?'
      ],
      keeps: 'True size, for everything but the wires of the road: they are drawn four times as thick, to be seen.',
      guess: 'Where the wires through the memory stand and how thick they are, how large the bumps are, and the layers of the board. The stack is put together like an older one, and the large bumps are another maker\'s.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Two that need different weather',
        lead: 'The chip runs hot. The memory beside it has to stay cooler.',
        body: [
          'Most of the power that comes in goes to [[the chip|chip]], and all of it ends as heat. That is why the chip lies on its face: its back is free for a cooler. The heat goes up, the numbers go down.',
          'But [[memory]] keeps each bit as a little charge, and charge leaks away sooner when it is warm. So what is best for the numbers, to stand as close as can be, is worst for the heat.',
          'Moving the numbers costs too. To bring one from here to the chip takes as much energy as {dram} adds. So the road that waits for nothing is a warm one.'
        ],
        turn: 'Where would you put the memory: close, or cool?',
        asks: [
          'Where in the chip is it hottest?',
          'How many numbers have to cross?'
        ],
        keeps: 'Which part runs hotter than which.',
        guess: 'How much hotter: no map of its heat is published. The more, the deeper.'
      }
    }
  },
  labels: {
    memory: 'memory', road: 'the road', chip: 'the chip', blank: 'a blank', skin: 'all that calculates',
    left: '{holds} left: {stays}'
  },
  said: { fits: 'the mind still fits', lost: 'the mind of {mindSize} no longer fits' },
  parts: {
    memory: { name: 'memory', line: 'Chips stacked on chips. All that the mind has learned lies here.' },
    road: { name: 'the road', line: 'Thousands of fine wires. Every number for every word comes this way.' },
    chip: { name: 'the chip', line: 'It does the sums. {busy} of its calculators are at work.' },
    chipIn: { name: 'the chip', line: 'You see its back. It works on the other side. Click to turn it over.' },
    stackOn: { name: 'a stack of memory', line: '{each}, and {lanes} wires to the chip. Click to take it off.' },
    stackOff: { name: 'taken off', line: 'So thin are its chips. {stacks} stacks are left, with {holds}: {stays}. Click to put it back.' },
    blank: { name: 'a blank', line: 'Plain silicon as high as the memory. It holds no numbers: it is there to support the rest. Click it.' },
    silicon: { name: 'the silicon under both', line: 'Only {under} thick. It does no sums: it is there for the wires in it.' },
    fill: { name: 'the filling', line: 'Poured in between, so that nothing moves.' },
    board: { name: 'the board', line: '{packSide} wide. It brings in the power and leads to the rest of the machine.' },
    frame: { name: 'the frame', line: 'It keeps the board flat when everything gets warm.' },
    charge: { name: 'small stores of charge', line: 'When the chip suddenly starts to work, they give at once what the supply brings too late.' },
    thin: { name: 'one chip of memory', line: '{ofStack}, and about {chipThin} thin. This is the way its numbers take. Click to lift it, and all above it.' },
    chipOff: { name: 'cut off', line: 'No wire reaches these any more. Click to close the stack.' },
    base: { name: 'wires through the memory', line: 'They run through every chip but the highest, down to one that passes the numbers on.' },
    wire: { name: 'a wire of the road', line: '{lane} wide, one of {lanes} for each stack. They lie in {roadLayers} layers.' },
    under: { name: 'power, straight through', line: 'Copper through the silicon, from the large bumps to the chip.' },
    smallBumps: { name: 'the small bumps', line: 'They join the chips to the silicon, thousands under each stack.' },
    largeBumps: { name: 'the large bumps', line: 'They join the silicon to the board, and let the power in.' },
    skin: { name: 'all that calculates', line: 'Every switch and every wire of the chip lies in this line. Click the chip to go in.' },
    die: { name: 'the chip', line: 'Plain silicon, nearly all of it. It holds the thin line at its foot, and leads its heat up. Click to go in.' }
  }
};
