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
  number: {
    is: 'On its way it is no thing at all, only a pattern: {tripBits} wires, some charged and some empty. Every [[station]] reads it and makes it new.',
    size: 'As long as it gets in a tick: {stretch} of wire.',
    now: 'In the tick that brings it {stretch} further, light would get {lightFar}.',
    without: 'However many [[calculators|logic]] there are, they would have nothing to add.',
    try: 'Lower the voltage and send it off. What gets slower, what gets cheaper, and what stays?'
  },
  station: {
    is: 'A small store that catches the [[number]] as the clock ticks, and switches strong enough to push it on.',
    now: 'At {supply} the tick it waits for takes {slowness}.',
    without: 'On a bare wire, twice as far takes four times as long: there is more to fill, through more that resists. With stations, twice as far takes only twice as long.',
    guess: 'Where they stand, and that there is one for every tick.'
  },
  shared: {
    is: 'Memory that belongs to no core. What one has fetched, any of the others can use. It holds {sharedHolds}; outside the chip there is more than {sharedPart} times as much.',
    now: 'A core that asks for a [[number]] was measured: {askedNear} ticks from the near half, {askedFar} from the far one.',
    without: 'What one core has fetched, the next would have to fetch again, over [[the edge|io]].',
    guess: 'Where it lies.'
  },
};
