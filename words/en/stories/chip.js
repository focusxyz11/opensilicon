/* The stories of the things of one place, in English: what stands beside a thing when it is looked at closely, and in the
   document under the sentence that names it. By its key, as in the parts of words/en/chip.js. Every line may be left out:
     is       what it is, and what it is made of
     size     how large it really is
     now      what it does at this moment, with a number in braces from an engine
     without  what would happen without it
     try      what to do to it and what to watch, where lab/things.js says what can be done (tries)
     guess    what of this is our guess
   [[words|key]] ties words to another thing of this place, and leads there. Under 80 words in all. */
export default {
  chip: {
    is: 'One piece of silicon, cut from a round slice that held dozens like it. It is full of [[adders|logic]].',
    size: '{die}: close to the largest piece a factory can print at once.',
    now: 'For your visit the lab made 240 from one drawing. At {supply}, {alive} of them still work after {years}.',
    without: 'Its memory would be full of numbers, and nobody would do anything with them.',
    try: 'Lower the voltage. Which chips go dark first, and why those?'
  },
  logic: {
    is: 'Thousands in every core. Each multiplies two numbers and adds the result to a sum. They are built for that and nothing else; which numbers they get can change at every tick of the clock.',
    now: '{busy} are at work. The others wait for numbers that come over [[the edge|io]]. If these came faster, power would run out next.',
    without: 'A chip could keep numbers and pass them on, and never find out anything.'
  },
  memory: {
    is: 'Many small pieces between [[the adders|logic]]. Six switches keep one digit, a 1 or a 0. That is quick, and takes a lot of room.',
    size: 'All of it together holds {keeps}. The mind is {mindSize}.',
    now: 'A number from here costs as much energy as {sram} adds. From outside the chip it is about {dram}.',
    without: 'Every number would have to come over [[the edge|io]] again, each time it is used.',
    try: 'Keep more on the chip. What makes room for it?'
  },
  io: {
    is: 'The only ways in and out. Along two sides they lead to the memory that stands beside the chip, along the front to other chips.',
    now: 'At most {road} come in here, and [[the adders|logic]] could use far more.',
    without: 'Whatever the chip finds out would stay inside it.',
    guess: 'Which side is for what.'
  },
  coming: {
    is: 'A piece of what the AI has learned. It lay in memory beside the chip, came in over [[the edge|io]], and is on its way to [[an adder|logic]].',
    now: 'Its trip took the energy of about {dram} adds. It is used once for each answer, and must come again for the next word.',
    without: '[[The memory|memory]] here holds little, and the adders would soon have nothing to add.',
    guess: 'Which way each one takes. Real ones are smaller, faster and far more.'
  },
  blocks: {
    is: 'A piece that was drawn once and copied: some [[adders|logic]], some [[memory]], and the wires that join them.',
    size: '{cores} cores in {clusters} clusters, and every core is put together from the same few kinds of block.',
    now: 'Programs drew this chip, and they ran on other chips.',
    without: 'Somebody would have to draw {transistors} switches, one by one.'
  },
  skin: {
    is: 'All of a chip but the [[silicon]] that carries it: eighteen layers of wire, and under the lowest of them [[the switches|switches]].',
    size: 'It is {skinHigh} high. The silicon under it is about {skinUnder} times as thick.',
    now: 'Everything the chip does is done in here, and nearly all of the heat is made here.',
    without: 'You would hold a mirror: a small, polished plate of silicon.',
    guess: 'How thick the layers of wire above the five lowest are.'
  },
  silicon: {
    is: 'A piece of one single crystal. It was there first, and [[the skin|skin]] was built on top of it.',
    size: '{slab} thick. Only the uppermost part in {switchUnder} is made into [[switches]].',
    now: 'It lets the heat through to its back, where a cooler waits.',
    without: 'Nothing would hold the skin together. Yet most of it could be ground away, and the chip would go on thinking.',
    guess: 'How thick this one was left.'
  },
  switches: {
    is: 'All {transistors} of them lie side by side, in one single layer. None stands on another.',
    size: 'That layer is {switchHigh} high, about {switchLayers} layers of atoms. Your fingernail grows that far in about {nailSwitch}.',
    now: 'The lit wire ends at one of them and holds it ready, at {supply}.',
    without: '[[Wires|layer]] can carry a number, but never make anything of it.',
    guess: "Their size: these are a newer chip's."
  },
  layer: {
    is: 'In one layer all wires run the same way, and in the next they run across. The small ends come straight at you.',
    size: 'From the lowest layer to the top one, wires move about {coarser} times further apart.',
    now: 'Low ones join neighbours. High ones bring power down from [[the bumps|bumps]].',
    without: 'Every way that turns a corner here would end here, short of [[the switches|switches]].',
    guess: 'Which wire runs where, and how far apart above the five lowest layers.'
  },
  coat: {
    is: 'The last thing made at the factory: a cover over the [[top wires|layer]], open only where [[a bump|bumps]] stands.',
    now: 'It keeps damp air away from the copper.',
    without: 'The copper would go bad, as an old roof does, and these wires have little to lose.',
    guess: 'How thick it is.'
  },
  bumps: {
    is: 'Small balls of solder on [[the coat|coat]]. A finished chip is turned over, set down on them, and they are melted to hold it there.',
    now: 'All its power and all its numbers go through them, both ways. The blue one brings {supply}.',
    without: 'It would be a perfect chip that nobody could ever ask anything.',
    guess: 'How large they are, and how close they lie.'
  },
  number: {
    is: 'On its way it is no thing at all, only a pattern: {tripBits} wires, some charged and some empty. Every [[station]] reads it and makes it new.',
    size: 'As long as it gets in a tick: {stretch} of wire.',
    now: 'In the tick that brings it {stretch} further, light would get {lightFar}.',
    without: 'However many [[adders|logic]] there are, they would have nothing to add.',
    try: 'Lower the voltage and send it off. What gets slower, what gets cheaper, and what stays?'
  },
  cluster: {
    is: 'One of the {clusters} clusters of this chip, with thousands of [[adders|logic]] in it. Its height is its speed.',
    size: 'A real one is a few millimetres wide, and flat.',
    now: 'It gives off a little for being on, and much more for being fast.',
    without: '[[The cooler|cooler]] would have room for the others.',
    try: 'Take a smaller cooler. How many can still be on?'
  },
  work: {
    is: 'Everything the chip has been given to do, from left to right. Left of the line one step waits for the last, so only one [[cluster]] can do it. Right of it, all of them can take a part.',
    now: 'Blue is done. Nothing on the chip knows what it is for.',
    without: 'The chip would be warm for nothing.',
    guess: 'How much of a job has to wait. It is different for each, so the line is yours to move.'
  },
  cooler: {
    is: 'A tray for heat. Every [[cluster]] puts in what it gives off, and where the tray ends nothing more is carried away.',
    size: 'In a data center it is a tower of metal in a storm of air. In a phone it is little more than the case.',
    without: 'A chip like this at full work would be too hot in {lasts}.',
    try: 'Take the largest, then the smallest. Which [[clusters|cluster]] are worth their heat?'
  },
  best: {
    is: 'It does the same [[work]] with the same [[cooler]], and always chooses its [[clusters|cluster]] as well as they can be chosen.',
    now: 'Nobody thought it out. It was found by trying a great many ways.',
    without: 'You would never know if there is more to be had.',
    guess: 'That there is none better. No proof was sought.'
  },
  station: {
    is: 'A few switches that catch the [[number]] as the clock ticks, and stronger ones that push it on.',
    now: 'At {supply} the tick it waits for takes {slowness}.',
    without: 'On a bare wire, twice as far takes four times as long: there is more to fill, through more that resists. With stations, twice as far takes only twice as long.',
    guess: 'Where they stand, and that there is one for every tick.'
  },
  shared: {
    is: 'Memory that belongs to no core. What one has fetched, any of the others can use. It holds {sharedHolds}; outside the chip there is more than {sharedPart} times as much.',
    now: 'A core that asks for a [[number]] was measured: {askedNear} ticks from the near half, {askedFar} from the far one.',
    without: 'What one core has fetched, the next would have to fetch again, over [[the edge|io]].',
    guess: 'Where it lies.'
  }
};
