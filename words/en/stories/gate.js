/* The stories of the things of one place, in English: what stands beside a thing when it is looked at closely, and in the
   document under the sentence that names it. By its key, as in the parts of words/en/gate.js. Every line may be left out:
     is       what it is, and what it is made of
     size     how large it really is
     now      what it does at this moment, with a number in braces from an engine
     without  what would happen without it
     try      what to do to it and what to watch, where lab/things.js says what can be done (tries)
     guess    what of this is our guess
   [[words|key]] ties words to another thing of this place, and leads there. Under 80 words in all. */
export default {
  input: {
    is: 'A wire from somewhere else, and the metal strip it ends on. The strip works two switches: one of the two [[in a row|n]], one of the two [[side by side|p]].',
    size: 'The other strip is {pitch} away. Your fingernail grows that far in about {nailPitch}.',
    now: 'With {supply} on it, it says 1. With none, 0.',
    without: 'With one input alone, a gate can only say its opposite.',
    try: 'Lower the voltage and flip it. Does the [[output]] still answer as quickly?'
  },
  output: {
    is: 'A wire that can be joined to either side: to the [[ground|groundRail]], which fills it with electrons, or to the [[supply|supplyRail]], which draws them out.',
    now: 'It reads {reads}. Filled, it counts as 0. Emptied, it counts as 1.',
    without: 'The gate would make up its mind, and no other gate would ever hear of it.',
    guess: 'Where it runs.'
  },
  groundRail: {
    is: 'A long wire that every gate in the row shares. It is held at no voltage at all, and always has electrons to give.',
    now: 'Only when both inputs are 1 is the [[output]] joined to it.',
    without: 'The [[supply rail|supplyRail]] could make a 1 once, and nothing could ever take it back.',
    guess: 'Where it runs.'
  },
  supplyRail: {
    is: 'The twin of the [[ground rail|groundRail]], shared by the whole row as well. It draws electrons out of any wire that is joined to it.',
    now: 'It is held at {supply}. One input at 0 is enough to join the [[output]] to it, and then that reads 1.',
    without: 'The first 0 would be the last word. No output could get back to 1.',
    guess: 'Where it runs.'
  },
  n: {
    is: 'Two switches in a row, on the way from the [[output]] to the ground. Their ends are silicon with electrons to spare.',
    size: 'From one to the other it is {pitch}, and between them they share an end.',
    now: 'A 1 on an [[input]] opens one of them. Whatever wants to pass has to get through both.',
    without: 'Take one out and turn both inputs on. The [[output]] is joined to nothing, and stays at what it last was.'
  },
  p: {
    is: 'Two switches, each with a way of its own from the [[output]] to the supply. Their ends are silicon and germanium, short of electrons, and it is the gaps that carry the current.',
    size: 'From one to the other it is {pitch}, and they share the end in the middle.',
    now: 'A 0 on an [[input]] opens one of them.',
    without: 'Take one out. For one of the four ways the inputs can stand, the [[output]] just keeps what it last was.'
  },
  inputs: {
    is: 'Each comes from another gate somewhere, and ends on a strip that crosses two [[switches|switch]].',
    now: 'On means {supply}. Off means none. That is all a gate is ever told.',
    without: 'The gate would have nothing to decide, and the [[output|out]] would say the same for ever.'
  },
  out: {
    is: 'The answer. Four switches join this wire to one of the two [[rails]], and it goes on to other gates as one of their [[inputs]].',
    now: 'At {supply}, a gate takes {slowness} to give it.',
    without: 'The gate would decide, and nobody would be told.'
  },
  rails: {
    is: 'Two wires that every gate in the row shares. One is held at {supply}, the other at none.',
    now: 'Each time the [[output|out]] goes on, charge comes in from the one. Each time it goes off, that charge leaves by the other.',
    without: 'The [[switches|switch]] would open and shut, and nothing would come of it.'
  },
  switch: {
    is: 'A strip of metal over a row of silicon: wherever the two cross, there is a switch.',
    size: 'The strip is {glen} wide. Your fingernail grows that far in about {nailGate}.',
    now: 'At {supply}, it takes {slowness}. No two are made quite alike, and every one has to pass for the same.',
    without: 'Take away any one of the four, and for one of the four ways the [[inputs]] can stand, the [[output|out]] is joined to nothing.',
    guess: 'The size, taken from a newer switch than the ones here.'
  },
  beam: {
    is: 'One input, drawn as a beam because it always does two things at once. It presses a hill down at one end and lets another rise at the other.',
    now: 'Down on the left, it clears one of the two hills toward the [[ground|groundRail]]. Down on the right, it clears a whole way to the [[supply|supplyRail]].',
    without: 'The hills would stay as they are, and the [[level in the middle|output]] would never change.'
  }
};
