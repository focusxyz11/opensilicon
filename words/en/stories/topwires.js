/* The stories of the things of one place, in English: what stands beside a thing when it is looked at closely, and in the
   document under the sentence that names it. By its key, as in the parts of words/en/topwires.js. Every line may be left out:
     is       what it is, and what it is made of
     size     how large it really is
     now      what it does at this moment, with a number in braces from an engine
     without  what would happen without it
     try      what to do to it and what to watch, where lab/things.js says what can be done (tries)
     guess    what of this is our guess
   [[words|key]] ties words to another thing of this place, and leads there. Under 80 words in all. */
export default {
  power: {
    is: 'Copper, made wide on purpose: a thin wire loses some of the voltage on the way. The room it takes, no other can have.',
    now: 'It is held at {supply} and hardly moves, while every [[signal wire|signal]] beside it goes up and down. On a real chip every second one is held at none: charge has to get out again too.',
    without: 'Billions of switches would wait below, and not one of them could fill a wire.',
    guess: 'How wide it is.'
  },
  signal: {
    is: 'A wire of copper that carries one bit at a time, from one block to another. No electron makes the whole trip: they all shift a little, like water in a hose that is already full.',
    size: 'A millimetre of it takes as much charge as the gates of {gates} switches, each a micrometre wide.',
    now: 'At {supply} it counts as 1, at none 0, beside a [[wide wire|power]] that hardly moves.',
    without: 'No other block would ever hear from this one.'
  },
  below: {
    is: 'A piece of the plan of the chip, some adders or some memory. All the work is done down there, in the switches. The wires only bring and take.',
    now: 'It gets its power from [[the wide wires|power]], and its numbers over [[the narrow ones|signal]].',
    without: 'The wires would have nobody to feed, and nothing to carry.',
    guess: 'Where each block ends. Between it and these wires lie sixteen more layers, left out here so that you can look down.'
  }
};
