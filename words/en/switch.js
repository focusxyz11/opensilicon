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
        'Three thin [[sheets|atoms]] run from [[one end|from]] to [[the other|to]], with a [[gate|pull]] of their own wrapped round them. Its voltage alone decides whether anything gets through.',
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
      lead: "One of IBM's, {pitch} from the next.",
      body: [
        'This is not a switch of the chip above. Nobody has published one of those in such detail, so here stands the one IBM built for its 2 nm test chip: a newer kind, and the same idea. Every switch has a [[gate]] of its own, wrapped round three sheets of silicon. It reaches only {glen} along the current.',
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
      lead: 'Three sheets, {thick} thick, held all round.',
      body: [
        'Between the [[gate]] and each [[sheet|sheet]] lies [[a skin|oxide]] a few atoms thick that carries no current. At true size you can hardly see it, and it is the whole wall between on and off.',
        '[[One end|source]] and [[the other|drain]] are silicon with other atoms mixed in, so they always have charge to give.',
        'Why this thick, and this long? A thinner skin gives the gate a firmer hold, until electrons go straight through it. A shorter way opens with less charge, until the two ends feel each other past the gate. Try both, on the [[skin|oxide]] and on a [[sheet]].'
      ],
      asks: [
        'What if the wall were only one atom thick?'
      ],
      keeps: 'True size, cut through the middle. One plain colour for each material.',
      guess: 'The skin around each sheet: it has no published figure.'
    },
    larger: {
      name: 'How it works',
      lead: 'Click the gate. Open, electrons cross; shut, they wait.',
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
      lead: 'Click the gate. Heat decides who crosses.',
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
        keeps: 'Heat is made where the current leaves each switch, at one of its ends.',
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
    source: 'one end',
    drain: 'the other end',
    sheet: 'a sheet',
    electrons: 'electrons',
    oxide: 'the skin',
    hill: 'the hill',
    pitch: '{size} nm, one to the next',
    length: '{size} nm',
    sheets: 'sheets',
    from: 'one end',
    to: 'the other end'
  },
  /* what the hand can do to a thing, by the way it is now (places/hold), and what its name says once it was done */
  does: {
    skin0: 'Make it thinner',
    skin1: 'Thinner still',
    skin2: 'As it was',
    long0: 'Make the way shorter',
    long1: 'Now longer',
    long2: 'As it was',
    skinIs1: '{nm} nm: {n} times as many electrons get through',
    skinIs2: '{nm} nm: {n} times as many electrons get through',
    longIs1: '{nm} nm: shut, it leaks {n} times as much',
    longIs2: '{nm} nm: shut, it leaks {n} times less'
  },
  /* name and line: pointed at. is, size, now, without, try, guess: its story, when it is looked at closely. A tie in a
     story names another part */
  parts: {
    gate: { name: 'the gate', line: 'Its voltage opens or shuts the switch. Click to flip it.' },
    sheet: { name: 'a sheet', line: 'Silicon, {thick} thick. The current runs through it.' },
    electrons: { name: 'electrons', line: 'They are the current. The gate decides whether they cross.' },
    heat: { name: 'heat', line: 'What the electrons lose on the way down ends up here.' },
    oxide: { name: 'the skin', line: 'The wall. It lets the pull through and keeps the electrons in.' },
    source: { name: 'one end', line: 'Electrons wait here for the gate to open.' },
    drain: { name: 'the other end', line: 'Where they end up, giving off heat.' },
    ends: { name: 'an end', line: 'Two switches share it.' },
    spacer: { name: 'spacer', line: 'Keeps the gate and the ends from touching.' },
    contact: { name: 'contact', line: 'A plug that joins the switch to the wires above.' },
    copper: { name: 'copper wire', line: 'The lowest wires, {m0} from one to the next.' },
    silicon: { name: 'silicon', line: 'The ground everything stands on.' },
    pull: { name: 'the gate', line: 'Blue while it pulls. Then the sheets let electrons through.' },
    from: { name: 'one end', line: 'Electrons wait here.' },
    to: { name: 'the other end', line: 'And here they arrive.' },
    atoms: { name: 'a sheet', line: 'Silicon, only {thick} thick, and the whole current has to get through.' },
    hill: { name: 'the hill', line: 'What electrons have to get over. Click to press it down, or let it go.' }
  }
};
