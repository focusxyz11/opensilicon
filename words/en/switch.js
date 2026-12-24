/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Switch',
  line: 'a transistor, on or off',
  takes: { much: 'four switches', of: 'in every gate' },
  changed: { much: 'four switches', of: 'in every gate, at {supply}' },
  down: 'A corner of one of its sheets',
  levels: {
    stack: {
      name: 'On, or off',
      lead: 'The gate pulls, and electrons cross. It lets go, and they stop.',
      body: [
        'Three thin [[sheets]] run from [[one end|from]] to [[the other|to]], with the [[gate]] wrapped round them. Its voltage alone decides whether anything gets through.',
        'That voltage can be lowered: it is at {supply}. Every flip then costs less, {heat} of what it did at {start}. But the gate pulls more weakly, so the whole chip takes longer. As long as it waits for the road anyway, that hardly shows.',
        'Go too low, and two things go wrong. A slow machine is awake for longer, and that costs more than the flips save. And no two switches are quite alike, so on some chips the worst one stops working.'
      ],
      turn: 'At which voltage does a word cost the least? And how many chips still work there?',
      asks: [
        'What are the sheets made of?',
        'How does it work?'
      ],
      keeps: 'Which part is where, and what each of them does.',
      guess: 'The heights: the whole switch is pressed flat to fit its plate. And which chips stop working when: that is known from an older transistor only, and carried over.'
    },
    real: {
      name: 'One switch',
      lead: "One of IBM's: a gate every {pitch}, wrapped round three sheets of silicon.",
      body: [
        'This is not a switch of the chip above. Nobody has published one of those in such detail, so here stands the one IBM built for its 2 nm test chip: a newer kind, and the same idea. The [[gate]] reaches only {glen} along the current.',
        "A switch should be on or off. A real one is never quite off: the one we can measure freely, SkyWater's, passes {on} for each micrometre of its width when on, and still leaks {off} when off."
      ],
      asks: [
        'What holds the current back?'
      ],
      keeps: 'True size, among its neighbours. The wires above and the glass between are taken off, as for a microscope.',
      guess: 'How far the parts go on out of sight.'
    },
    cutaway: {
      name: 'What it is made of',
      lead: 'Three sheets of silicon, {thick} thick, held by the gate all round.',
      body: [
        'Between the [[gate]] and each [[sheet|nanosheet]] lies an insulating skin a few atoms thick. At true size you can hardly see it, and it is the whole wall between on and off.',
        'The [[source]] and the [[drain]] are silicon with other atoms mixed in, so they always have charge to give.'
      ],
      asks: [
        'What if the wall were only one atom thick?'
      ],
      keeps: 'True size, cut through the middle. One plain colour for each material.',
      guess: 'The skin around each sheet: it has no published figure.'
    },
    larger: {
      name: 'How it works',
      lead: 'Click to open the gate, and electrons cross from source to drain.',
      body: [
        'Open, it carries {ratio} the current it leaks when shut. That gap is what makes it a switch.',
        'The orange glow is [[heat]]. Each flip leaves a little behind, and it falls with the square of the voltage: at {supply}, {heat} of what it was at the start.',
        'We spend all this to make electrons behave exactly. They never asked to.'
      ],
      turn: 'Shut the gate and wait. Does anything still get through?',
      asks: [
        'Which chips can stand a lower voltage?',
        'Why can the voltage not fall for ever?'
      ],
      keeps: 'How it works. Bent to be seen: the skin is drawn {skin} times too thick, the sheets {sheets} times, and time is slowed about a trillion times.',
      guess: 'How many electrons: a few dozen stand for billions.'
    },
    idea: {
      name: 'Why it must be so',
      lead: 'The gate only lowers a hill. Heat decides who gets over it.',
      body: [
        'Electrons share out heat unevenly, so a few always have enough to cross. At room temperature, every {floor} the hill comes down lets ten times more across. No switch that works this way can do better, however small it is made.',
        'That is why the voltage stopped falling, and with it the easy gains. For decades, smaller also meant cooler. Something else has to take its place.',
        '{room}'
      ],
      turn: 'This is the bottom of the machine as it is built today. What would you put here instead of a hill?',
      asks: [
        'What would fail first at a lower voltage?',
        'Where else could a machine save?'
      ],
      keeps: 'The reason, as height: more height, more energy needed. Nothing here has a size.',
      guess: 'The shape of the hill. The step it comes down by is an exact law, ln 10 × kT/q at 27 °C.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Heat makes more heat',
        lead: 'Shut, it still leaks a little. The hotter it is, the more.',
        body: [
          "The one we can measure freely, SkyWater's, leaks {off} for each micrometre of its width when shut at room temperature. At {hotAt} it leaks {hotter} as much.",
          'So heat feeds itself. A hot spot leaks more, and the leaking makes it hotter. A chip has to be cooled well enough to win that race, or be told to slow down.'
        ],
        asks: [
          'Why does heat let electrons through?',
          'Which chips need the most heat to work?'
        ],
        keeps: 'Heat is made where the current leaves each switch, at its drain.',
        guess: 'Which of these switches are busy just now.'
      },
      idea: {
        name: 'Heat is what jumps the hill',
        lead: 'Electrons share out heat, and the lucky few go over the top.',
        body: [
          'The warmer it is, the more of them have enough. At room temperature, making the hill {floor} higher keeps out nine of every ten that would have crossed. At {hotAt} it takes {floorHot} to do the same.',
          'So a switch that is a hill will always leak, and always leak more as it warms. To do better you can cool it, or find a switch that does not ask heat for permission.'
        ],
        turn: 'What else could open and shut, if not a hill?',
        asks: [
          'How far down can the voltage go?',
          'What does this do to a whole chip?'
        ],
        keeps: 'The reason, as height: more height, more energy needed. Nothing here has a size.',
        guess: 'The shape of the hill. The step for each ten times is an exact law, ln 10 × kT/q.'
      }
    }
  },
  labels: {
    gate: 'gate',
    copper: 'copper wire',
    contact: 'contact',
    fed: 'the supply comes in here',
    source: 'source',
    drain: 'drain',
    nanosheet: 'nanosheet',
    silicon: 'silicon',
    electrons: 'electrons',
    oxide: 'oxide',
    heat: 'heat',
    pitch: '{size} nm, gate to gate',
    length: '{size} nm gate',
    sheets: 'sheets',
    from: 'one end',
    to: 'the other'
  },
  /* name and line: pointed at. is, size, now, without, try, guess: its story, when it is looked at closely. A tie in a
     story names another part */
  parts: {
    gate: {
      name: 'gate', line: 'The push here opens or shuts the switch. Click it.',
      is: 'Metal, wrapped all the way round each [[sheet]]. The [[oxide]] lies between, so it never touches what it rules.',
      size: 'It reaches {glen} along the current. Your fingernail grows that far in about {nailGate}.',
      now: 'On means {supply}. That takes the charge of about {toOpen} electrons.',
      without: 'Nobody could tell the electrons when to cross.',
      try: 'Lower the voltage and watch that charge. What else gets weaker?',
      guess: "The charge, worked out from ordinary switches."
    },
    sheet: {
      name: 'nanosheet', line: 'Silicon, {thick} thick. The current runs through it.',
      is: 'A strip of silicon, hung between the [[source]] and the drain. The [[gate]] holds it from all four sides.',
      size: 'It is about {layers} layers of atoms thick, and {flat} times as wide: flat, like a ruler.',
      now: 'While the gate is on, electrons stream through. While it is off, only a rare one does.',
      without: "With one thick block in its place, electrons would slip through the middle, out of the gate's reach."
    },
    electrons: {
      name: 'electrons', line: 'They are the current. The gate decides whether they cross.',
      is: 'What a current is made of. Atoms mixed into the [[source]] brought these along.',
      size: 'Nobody has ever found a size for one. They are balls only so that you can see them.',
      now: 'Heat keeps them restless. Those with enough energy get past the [[gate]].',
      without: 'There would be nothing to switch. Nothing else in a chip ever goes anywhere.',
      try: 'Lower the voltage and open the gate. Do as many get across?',
      guess: 'How many: a few dozen stand for billions.'
    },
    heat: {
      name: 'heat', line: 'What the electrons lose on the way down ends up here.',
      is: 'Energy that nobody can use any more. Electrons give it up on their way into the [[drain]], and the atoms there tremble a little harder.',
      size: 'One flip is far too little to feel. All those of a chip together need a cooler.',
      now: 'At {supply}, each flip of the [[gate]] leaves {heat} of what it left at {start}.',
      without: 'Chips could be piled up like bricks, and no machine would need a fan.'
    },
    oxide: {
      name: 'oxide', line: 'The wall. It lets the push through and keeps the electrons in.',
      is: 'A skin round each [[sheet]] that carries no current: glass, and in new switches another oxide over it, of the metal hafnium.',
      size: 'A few atoms thick. Any thinner, and electrons begin to pass as if it were not there.',
      now: 'The pull of the [[gate]] goes through. The electrons do not.',
      without: 'Metal and silicon would touch, and the current would run off into the gate.',
      guess: 'How thick it is.'
    },
    source: {
      name: 'source', line: 'Electrons wait here for the gate to open.',
      is: 'Silicon with other atoms mixed in. Each brought an electron it does not need, so here there are always some to spare.',
      size: 'It has to fit between two gates that stand {pitch} apart, from middle to middle.',
      now: 'Its [[electrons]] crowd up to the [[gate]]. A few always have enough heat to cross, even while it is shut.',
      without: 'The gate could open, and nobody would come through.'
    },
    drain: {
      name: 'drain', line: 'Where they end up, giving off heat.',
      is: 'The same stuff as the [[source]], made in the same step. Only the voltage makes one of them the drain: turn it round, and they change places.',
      now: 'Electrons arrive here with energy to lose, and it ends as [[heat]].',
      without: 'They would have no way on. After a moment, no more would come.'
    },
    ends: {
      name: 'source or drain', line: 'The two ends of a neighbour switch.',
      is: 'Silicon with other atoms mixed in, so that it always carries. Two switches share it, the one on its left and the one on its right.',
      size: 'From one to the next it is {pitch}. Your fingernail grows that far in about {nailPitch}.',
      now: 'What the [[gate]] lets through arrives here, and leaves by the [[contact]] on top.',
      without: 'The sheets inside the gate would have nothing to hold them up.'
    },
    spacer: {
      name: 'spacer', line: 'Keeps the gate and the ends from touching.',
      is: 'A wall that carries no current, between the [[gate]] and the silicon at either end.',
      size: 'It is about as thick as one [[sheet]].',
      now: 'With the gate at {supply}, it keeps that voltage from leaking out sideways.',
      without: 'The gate would touch the ends, and its voltage would run off into them.',
      guess: 'Its thickness: read off a picture of the cut, never published.'
    },
    contact: {
      name: 'contact', line: 'A plug that joins the switch to the wires above.',
      is: 'A plug of metal, standing on the end of a switch and leading up to the first [[copper wire|copper]].',
      size: 'It stands between two gates, {pitch} apart from middle to middle, and must touch neither [[gate]].',
      now: 'All the current of a switch goes in by one of these and out by another.',
      without: 'The switch would open and shut, and nobody would ever notice.',
      guess: 'Its shape, drawn to fit.'
    },
    copper: {
      name: 'copper wire', line: 'The lowest wires, {m0} from one to the next.',
      is: 'The first of many layers of wire. It joins switches to their neighbours, through a [[contact]] or down to a [[gate]].',
      size: '{m0} from one to the next. Your fingernail grows that far in about {nailWire}.',
      now: 'Each change of a signal fills or empties a whole wire, now with {supply}.',
      without: 'There would be billions of switches, and none would know of another.',
      guess: "Where they run. How close they lie is Intel's figure, not IBM's."
    },
    silicon: {
      name: 'silicon', line: 'The ground everything stands on.',
      is: 'A slice of one great crystal. The [[sheets|sheet]] above were grown on it, layer by layer, and carry its order on.',
      size: 'It goes on far below the picture. The switches lie on it like frost on a road.',
      now: 'It carries hardly any current. It holds everything up, and leads the [[heat]] away.',
      without: 'There would be nothing to grow a switch on, and the heat would have no way out.'
    },
    pull: {
      name: 'the gate', line: 'Blue while it pulls. Then the sheets let electrons through.',
      is: 'Metal, wrapped round three [[sheets|atoms]] of silicon. No part of it moves. Only its voltage changes.',
      size: 'It reaches {glen} along the current. Your fingernail grows that far in about {nailGate}.',
      now: 'On means {supply}. With that, a switch takes {slowness}.',
      without: 'Electrons at [[one end|from]] would never be told when to cross.',
      try: 'Lower the voltage and watch its blue. How weak a pull would you still trust?'
    },
    from: {
      name: 'one end', line: 'Electrons wait here.',
      is: 'Silicon with other atoms mixed in. Each brought an electron it does not need, so there are always some waiting.',
      now: 'As soon as the [[gate|pull]] pulls, they cross through the [[sheets|atoms]].',
      without: 'The gate could open, and nobody would come through.'
    },
    to: {
      name: 'the other end', line: 'And here they arrive.',
      is: 'Made just like [[the first end|from]]. A voltage lies between the two, and that is why electrons run this way and not back.',
      now: 'What they lose on the way ends here as heat. At {supply}, a flip leaves {heat} of what it did at {start}.',
      without: 'Electrons would get past the [[gate|pull]] and have nowhere to go. Soon no more would come.'
    },
    atoms: {
      name: 'a sheet', line: 'Silicon, only {thick} thick, and the whole current has to get through.',
      is: 'One of three strips of silicon that run through the [[gate|pull]], from [[one end|from]] to the other.',
      size: 'It is about {layers} layers of atoms thick. The piece inside the gate has only {sheetAtoms} atoms or so.',
      now: 'While the gate pulls, electrons stream through it. The atoms stay where they are.',
      without: "In one thick block, electrons would find a way through the middle, out of the gate's reach."
    },
    hill: {
      name: 'the gate', line: 'Click to press the hill down, or let it go.',
      is: 'What [[electrons]] have to get over. It is energy, drawn as height: nothing you could touch.',
      size: 'Each {floor} it comes down lets ten times as many over, at room temperature.',
      now: 'The [[gate]] presses with {supply}. A few get over even when it does not press.',
      without: 'Off would mean nothing.',
      try: 'Lower the voltage, then press. How far does the hill still come down?',
      guess: 'Its shape, and how high it is drawn.'
    }
  }
};
