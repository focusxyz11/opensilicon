/* The stories of the things of one place, in English: what stands beside a thing when it is looked at closely, and in the
   document under the sentence that names it. By its key, as in the parts of words/en/switch.js. Every line may be left out:
     is       what it is, and what it is made of
     size     how large it really is
     now      what it does at this moment, with a number in braces from an engine
     without  what would happen without it
     try      what to do to it and what to watch, where lab/things.js says what can be done (tries)
     guess    what of this is our guess
   [[words|key]] ties words to another thing of this place, and leads there. Under 80 words in all. */
export default {
  gate: {
    is: 'Metal, wrapped round each [[sheet]], with the [[skin|oxide]] between. It lets electrons through or not. The Gate one layer up, four switches, lets a signal through or not.',
    size: 'It reaches {glen} along the current. Your fingernail grows that far in about {nailGate}.',
    now: 'On means {supply}. That takes the charge of about {toOpen} electrons.',
    without: 'Nobody could tell the electrons when to cross.',
    try: 'Lower the voltage and watch its charge. What else gets weaker?',
    guess: 'The charge, worked out from ordinary switches.'
  },
  sheet: {
    is: 'The way from [[one end|source]] to [[the other|drain]]: a strip of silicon that the [[gate]] holds from all four sides.',
    size: 'About {layers} layers of atoms thick, and {flat} times as wide: flat, like a ruler.',
    now: 'While the gate is on, electrons stream through. While it is off, only a rare one does.',
    without: "With one thick block in its place, electrons would slip through the middle, out of the gate's reach.",
    guess: 'What another length does.'
  },
  electrons: {
    is: 'What a current is made of. Atoms mixed into the [[two ends|source]] brought these along.',
    size: 'Nobody has ever found a size for one. They are balls only so that you can see them.',
    now: 'Heat keeps them restless. Those with enough energy get past the [[gate]].',
    without: 'There would be nothing to switch.',
    try: 'Lower the voltage and flip the gate. Do as many get across?',
    guess: 'How many: a few dozen stand for all.'
  },
  heat: {
    is: 'Energy that nobody can use any more. Electrons give it up on their way into the [[other end|drain]], and the atoms there tremble a little harder.',
    size: 'One flip is far too little to feel. All those of a chip together need a cooler.',
    now: 'At {supply}, each flip of the [[gate]] leaves {heat} of the most it can.',
    without: 'Chips could be piled up like bricks, and no machine would need a fan.'
  },
  oxide: {
    is: 'A skin round each [[sheet]] that carries no current: glass, and in new switches another oxide over it, of the metal hafnium.',
    size: 'A few atoms thick.',
    now: 'The pull of the [[gate]] goes through. Electrons should not.',
    without: 'Metal and silicon would touch, and the current would run off into the gate.',
    guess: 'How thick it is, and that all of it is glass.'
  },
  source: {
    is: 'Silicon with other atoms mixed in. Each brought an electron it does not need, so here there are always some to spare. Engineers call it the source.',
    size: 'It has to fit between two gates that stand {pitch} apart, from middle to middle.',
    now: 'Its [[electrons]] crowd up to the [[gate]]. A few always have enough heat to cross, even while it is shut.',
    without: 'The gate could open, and nobody would come through.'
  },
  drain: {
    is: 'The same stuff as the [[first end|source]], made in the same step. Only the voltage makes this one the drain, as engineers say: turn it round, and they change places.',
    now: 'Electrons arrive here with energy to lose, and it ends as [[heat]].',
    without: 'They would have no way on. After a moment, no more would come.'
  },
  ends: {
    is: 'Silicon with other atoms mixed in, so that it always carries. Two switches share it, the one on its left and the one on its right.',
    size: 'From one to the next it is {pitch}. Your fingernail grows that far in about {nailPitch}.',
    now: 'What the [[gate]] lets through arrives here, and leaves by the [[contact]] on top.',
    without: 'The sheets inside the gate would have nothing to hold them up.'
  },
  spacer: {
    is: 'A wall that carries no current, between the [[gate]] and the silicon at either end.',
    size: 'It is about as thick as one [[sheet]].',
    now: 'With the gate at {supply}, it keeps that voltage from leaking out sideways.',
    without: 'The gate would touch the ends, and its voltage would run off into them.',
    guess: 'Its thickness: read off a picture of the cut, never published.'
  },
  contact: {
    is: 'A plug of metal, standing on the end of a switch and leading up to the first [[copper wire|copper]].',
    size: 'It stands between two gates, {pitch} apart from middle to middle, and must touch neither [[gate]].',
    now: 'All the current of a switch goes in by one of these and out by another.',
    without: 'The switch would open and shut, and nobody would ever notice.',
    guess: 'Its shape, drawn to fit.'
  },
  copper: {
    is: 'The first of many layers of wire. It joins switches to their neighbours, through a [[contact]] or down to a [[gate]].',
    size: '{m0} from one to the next. Your fingernail grows that far in about {nailWire}.',
    now: 'Each change of a signal fills or empties a whole wire, now with {supply}.',
    without: 'There would be billions of switches, and none would know of another.',
    guess: "Where they run. How close they lie is Intel's figure, not IBM's."
  },
  silicon: {
    is: 'A slice of one great crystal. The [[sheets|sheet]] above were grown on it, layer by layer, and carry its order on.',
    size: 'It goes on far below the picture. The switches lie on it like frost on a road.',
    now: 'It carries hardly any current. It holds everything up, and leads the [[heat]] away.',
    without: 'There would be nothing to grow a switch on, and the heat would have no way out.'
  },
  pull: {
    is: 'Metal, wrapped round three [[sheets|atoms]] of silicon. It lets electrons through or not. The Gate one layer up, four switches, lets a signal through or not.',
    size: 'It reaches {glen} along the current. Your fingernail grows that far in about {nailGate}.',
    now: 'On means {supply}. With that, a switch takes {slowness}.',
    without: 'Electrons at [[one end|from]] would never be told when to cross.',
    try: 'Lower the voltage and watch its blue. How weak a pull would you still trust?'
  },
  from: {
    is: 'Silicon with other atoms mixed in. Each brought an electron it does not need, so there are always some waiting.',
    now: 'As soon as the [[gate|pull]] pulls, they cross through the [[sheets|atoms]].',
    without: 'The gate could open, and nobody would come through.'
  },
  to: {
    is: 'Made just like [[the first end|from]]. A voltage lies between the two, and that is why electrons run this way and not back.',
    now: 'What they lose on the way ends here as heat. At {supply}, a flip leaves {heat} of the most it can.',
    without: 'Electrons would get past the [[gate|pull]] and have nowhere to go. Soon no more would come.'
  },
  atoms: {
    is: 'One of three strips of silicon that run through the [[gate|pull]], from [[one end|from]] to the other.',
    size: 'It is about {layers} layers of atoms thick. The piece inside the gate has only {sheetAtoms} atoms or so. For fifty years switches got smaller; little is left to take away.',
    now: 'While the gate pulls, electrons stream through it. The atoms stay where they are.',
    without: "In one thick block, electrons would find a way through the middle, out of the gate's reach."
  },
  hill: {
    is: 'What [[electrons]] have to get over. It is energy, drawn as height: nothing you could touch.',
    size: 'Each {floor} it comes down lets ten times as many over, at room temperature.',
    now: 'The [[gate]] presses with {supply}. A few get over even when it does not press.',
    without: 'Off would mean nothing.',
    try: 'Lower the voltage, then press. How far does the hill still come down?',
    guess: 'Its shape, and how high it is drawn.'
  }
};
