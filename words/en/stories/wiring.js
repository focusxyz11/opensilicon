/* The stories of the things of one place, in English: what stands beside a thing when it is looked at closely, and in the
   document under the sentence that names it. By its key, as in the parts of words/en/wiring.js. Every line may be left out:
     is       what it is, and what it is made of
     size     how large it really is
     now      what it does at this moment, with a number in braces from an engine
     without  what would happen without it
     try      what to do to it and what to watch, where lab/things.js says what can be done (tries)
     guess    what of this is our guess
   [[words|key]] ties words to another thing of this place, and leads there. Under 80 words in all. */
export default {
  supply: {
    is: 'One of many ways down for the current, from a bump on top of the chip to a single gate. On every layer it turns a corner and drops to the next, down to [[the finest wires|published]].',
    now: 'It is held at {supply}. A flip at its end leaves {heat} of the heat it left at {start}.',
    without: 'The gate at the bottom could never make a 1.',
    try: 'Lower the voltage and watch it. What else gets weaker?',
    guess: 'Where it turns.'
  },
  published: {
    is: 'One of the five lowest layers. All its wires run one way, and those of the next run across. Glass lies in between, left out here. On a real chip a program finds the way of each, by trying.',
    size: 'The lowest stand {m0} from one to the next. Your fingernail grows that far in about {nailWire}.',
    now: 'A signal from a wider layer ends here, beside [[the supply|supply]]. Electrons keep hitting the walls of a wire this thin.',
    without: 'Every gate would be there, finished, and alone.',
    guess: 'Which wire goes where.'
  },
  guessed: {
    is: 'A layer for longer trips. The higher it lies, the wider its wires, for a wide wire resists less.',
    now: 'Its wires join places that are too far apart for the [[lowest layers|published]].',
    without: 'Wires would have to go round one another, as in a town with no bridges. Many could never be joined at all.',
    guess: 'How far apart its wires stand, and where they run.'
  }
};
