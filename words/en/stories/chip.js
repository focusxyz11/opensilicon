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
    try: 'Lower the voltage, and watch the lit wire.',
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
    is: 'Small balls of solder on [[the coat|coat]]. A finished chip is turned over, set down on them, and they are melted fast.',
    now: 'All its power and all its numbers go through them, both ways. The blue one brings {supply}.',
    without: 'It would be a perfect chip that nobody could ever ask anything.',
    guess: 'How large they are, and how close they lie.'
  }
};
