/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Package',
  line: 'a chip and its memory, side by side',
  takes: { much: '{wordNumbers} numbers', of: 'cross here for one word' },
  changed: { much: '{wordNumbers} numbers', of: 'for a road of {roadLeft}' },
  down: 'The large chip in its middle',
  levels: {
    stack: {
      name: 'The road between',
      lead: 'One chip, its memory beside it, and one road between.',
      body: [
        'Think of a block in a city: workshops, tall warehouses beside them, a road between, so that nothing comes from far. Here [[the chip|chip]] does the work, and [[the memory|memory]] is the warehouse, for the chip has hardly any room.',
        'For every word, all the mind\'s numbers cross [[the road|road]], and shorter numbers cross sooner. It carries {road}, and reading takes {wait} of every hundred moments. The rest is for the sums and the chip\'s other work, so {busy} of its adders are at work. Blue ones work, grey ones wait.',
        'One way out is used every day. Write many answers at once, and what crosses serves them all. But what each has said has to be kept beside the mind, and only {fits} answers fit. Now, with {answers}, that makes {allNow} words a second.',
        'The other way out is a wider road. Its wires run side by side, and when they fill the edge of the chip, the next ones need a layer of their own. In ten years the sums such a chip can do grew {sumsGrew} times, and the road {roadGrew} times.'
      ],
      turn: 'Pull the road, now {road}, until reading takes just half of the time. How wide is it then, and what takes the other half?',
      asks: [
        'Why not add the numbers where they lie?',
        'If information weighs nothing, why does moving it cost so much?',
        'Why does one word need so many numbers?'
      ],
      keeps: 'What has to cross, and how much of the chip waits for it. The road is pulled long, and its layers apart, so that they can be seen. Really chip and memory almost touch.',
      guess: 'How long an answer is, and that the chip\'s other work takes as long however wide the road. Today\'s speeds come close to measured ones; the widest roads nobody has measured.'
    },
    real: {
      name: 'Hardly anything between',
      lead: 'Chip and memory almost touch. The road runs underneath. Lift a stack off.',
      body: [
        'This is the thing itself, {packSide} wide. In the middle lies [[the chip|chip]], on its face. Of six places at its sides, five can hold [[memory]], a stack of {each} each. The sixth holds [[a blank|blank]], plain silicon that only supports the rest.',
        'Why so close? Because every step a number travels takes time and power. Here the gap is about {apart}, and [[the road|road]] crosses it from below, inside [[a sheet of silicon|silicon]] {under} thin.',
        'Each stack has its own part of the road, {lanes} wires today, so one less costs room and road: with {stacks} it is {holds} and {roadLeft}, and {stays}. The wires take {ofEdge} of a stack\'s {stackSide} of edge. When that is full, more layers go under the first two: now there are {roadLayers}.'
      ],
      turn: 'Take memory off, now {stacks}, one at a time. With how few can the machine still write?',
      asks: [
        'What does it look like from the side?',
        'What is under the chip?',
        'What crosses here for every word?'
      ],
      keeps: 'True size: the chip\'s area, a stack, the board, the silicon under both.',
      guess: 'The gap, the shape of the chip, the silicon under both, the frame, and which place is the blank one. The board is an older package\'s. What a wire takes of the edge, however wide the road, is a sum of our own.'
    },
    cutaway: {
      name: 'Thin chips, one on another',
      lead: 'The same package, cut where memory and chip meet. Lift a thin chip.',
      body: [
        'At the left stands [[memory]]. What looked like one block is eight chips, each about {chipThin} thin, on [[one that only passes numbers on|base]]. A number comes down [[a wire through them|through]] and into [[the road|road]]. After {wayLong} at the most it goes up into [[the chip|chip]], where everything that calculates lies in [[one thin line|skin]] at the foot.',
        'What costs the most here? Not the part that calculates. For a newer package than this, with two such chips and {packHolds} of memory, Epoch AI estimates about {packCost} to make it. The chips are {packChips} of that, the memory {packMemory}. Most of the rest is for joining them, {packLost} of it for packages spoiled by that, good memory and all.',
        'Why make it, then? Its maker named a price of {packAsked}, and about {packIdea} for inventing it. So the first costs a fortune, and each one after it earns several times what it takes. Whoever sells very many can pay for the next invention. Others cannot begin.'
      ],
      turn: 'Point at the highest memory chip, then at the lowest. How different is the way?',
      asks: [
        'What if these chips could add?',
        'What is in the thin line?'
      ],
      keeps: 'True size, but the wires of the road are drawn four times as thick. The stack at the cut stays, even if you took it off.',
      guess: 'How the wires through the memory, the bumps and the board\'s layers stand: taken from other packages. What it costs is an estimate too, between {packLow} and {packHigh}. Its maker does not say.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Two that need different weather',
        lead: 'The chip runs hot. The memory beside it has to stay cooler.',
        body: [
          'Most of the power goes to [[the chip|chip]], and all of it ends as heat. So the chip lies on its face, with its back free for a cooler. The heat goes up, the numbers go down.',
          'But [[memory]] keeps each bit as a little charge, and charge leaks away sooner when it is warm. So what is best for the numbers, to stand as close as can be, is worst for the heat.',
          'Moving them costs too. To bring one number to the chip takes as much energy as {dram} adds. So the busier the road, the warmer.'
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
    left: '{holds} left: {stays}', cut: 'If they ended here: {holds}, {stays}', cutAll: 'If every stack ended here: {holds}, {stays}', deep: 'the road, {roadLayers} layers deep'
  },
  said: { fits: 'the mind still has room', lost: 'too little for the mind', part: '{some} of {all}' },
  does: { off: 'Take it off', back: 'Put it back', lift: 'Lift it, and all above it', close: 'Close the stack' },
  parts: {
    memory: { name: 'memory', line: 'Chips stacked on chips. All that the mind has learned has to fit in here.' },
    road: { name: 'the road', line: 'Thousands of fine wires. Every number for every word comes this way.' },
    chip: { name: 'the chip', line: 'It does the sums. {busy} of its adders are at work.' },
    memoryOff: { name: 'a stack of memory, off', line: 'What is left: {stacks}, {holds}, and, of the road, {roadLeft}. {stays}.' },
    blank: { name: 'a blank', line: 'Plain silicon, as high as the memory. It holds no numbers.' },
    silicon: { name: 'the silicon under both', line: 'Only {under} thick. It does no sums: it is there for the wires in it.' },
    board: { name: 'the board', line: '{packSide} wide. It brings the power in, and leads to the rest of the machine.' },
    frame: { name: 'the frame', line: 'It keeps the board flat.' },
    charge: { name: 'small cups of charge', line: 'They help out when the chip suddenly needs more power.' },
    thin: { name: 'one chip of memory', line: '{ofStack}, and about {chipThin} thin. This is the way its numbers take.' },
    topmost: { name: 'the highest chip of memory', line: '{ofStack}, like the others. It is thicker: nothing has to go through it.' },
    cutOff: { name: 'lifted off', line: 'Up here no wire reaches them.' },
    base: { name: 'the lowest chip of the stack', line: 'It remembers nothing. It passes on the numbers of those above.' },
    through: { name: 'wires through the memory', line: 'They run through every chip but the highest.' },
    power: { name: 'copper through the silicon', line: 'It leads from the large bumps up to the chip.' },
    smallBumps: { name: 'the small bumps', line: 'They join the chips to the silicon, thousands under each stack.' },
    largeBumps: { name: 'the large bumps', line: 'They join the silicon to the board.' },
    skin: { name: 'all that calculates', line: 'Every switch and every wire of the chip lies in this line.' }
  }
};
