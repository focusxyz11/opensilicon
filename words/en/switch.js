/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. */
export default {
  rail: 'Switch',
  line: 'a transistor, on or off',
  takes: { much: 'four switches', of: 'for each decision' },
  changed: { much: 'four switches', of: 'for each decision, at {supply}' },
  down: 'A corner of one of its sheets',
  levels: {
    stack: {
      name: 'On, or off',
      lead: 'The gate pulls, and electrons cross. It lets go, and they stop.',
      body: [
        'Squeeze a garden hose, and the water stops. But the shorter the piece you hold, the more it drips, unless you grip it from all sides.',
        'A switch does that with electrons. Three thin [[sheets|atoms]] of silicon run from [[one end|from]] to [[the other|to]], and metal is wrapped right round them: [[the gate|pull]]. It only shares its name with the layer above. The voltage on it decides whether anything gets through.',
        'And it wears. Between [[the gate|pull]] and [[the sheets|atoms]] lies a skin a few atoms thick. Over the years charge gets caught in it, sooner in heat and at high voltage, and the gate has to pull harder before the switch opens. Switched off, it heals in part. Makers usually allow {wear} more after ten years. How charge gets caught is still argued over. When a real chip begins to err, age is a suspect, seldom proven.',
        'How high should that voltage be? Lower it from {start}, and a flip takes less: at half of it, a quarter. Just now it takes {heat} of the most. But the gate then pulls more weakly, and everything gets slower. While the chip waits for its memory anyway, that hardly shows. And no two switches are alike: too low, and on some chips the worst one stops working.'
      ],
      turn: 'Pull the voltage, {supply}. Writing a word takes {packTakes}, and {alive} of 240 chips still work. Where would you stop?',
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
        'Nobody has published the switches of the chip above like this. So here stands one from IBM’s 2 nm test chip, newer, and the same idea.',
        'Why sheets? In one thick block, electrons would slip through the middle, out of reach of the [[gate]]. In three thin ones no place is far from it.'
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
        'Between the [[gate]] and each [[sheet|sheet]] lies [[the skin|oxide]], which carries no current. At true size you can hardly see it.',
        '[[One end|source]] and [[the other|drain]] are silicon with other atoms mixed in, so they always have charge to give.',
        'Why this thick, and this long? A thinner skin gives the gate a firmer hold, until electrons go straight through it. A shorter way opens with less charge, until electrons get by whatever the gate does. Try both, on the [[skin|oxide]] and on a [[sheet]].'
      ],
      asks: [
        'What if the wall were thinner?'
      ],
      keeps: 'True size, cut through the middle. One plain colour for each material.',
      guess: 'The skin around each sheet: it has no published figure.'
    },
    larger: {
      name: 'How it works',
      lead: 'Click the gate. Open, electrons cross; shut, they wait.',
      body: [
        'Between the two ends lies silicon that electrons do not enter by themselves. The pull of the [[gate]] reaches through [[the skin|oxide]] and draws them in, and there is a way across.',
        'Open, one that anybody can measure, SkyWater’s, carries {ratio} the current it leaks when shut. That gap is what makes it a switch.',
        'The orange glow is [[heat]]. Each flip leaves a little behind, less the lower the voltage: just now {heat} of the most.'
      ],
      turn: 'Shut the gate and wait. Does anything still get through?',
      asks: [
        'Which chips can stand a lower voltage?',
        'Why can the voltage not fall for ever?'
      ],
      keeps: 'How it works. Bent to be seen: the skin is drawn {skin} times too thick, the sheets {sheets} times, and time is slowed about a trillion times.',
      guess: 'How many electrons: a few dozen stand for the real number.'
    },
    idea: {
      name: 'Why it must be so',
      lead: 'Click the gate. Heat decides who crosses.',
      body: [
        'Electrons would need energy to get into a shut switch. Drawn as height, that is [[a hill|hill]], and the [[gate]] presses it down.',
        'Heat is shared out unevenly, and a few always have enough. At room temperature, each time the hill comes down by {floor}, a few hundredths of a volt, ten times more get over. No switch that works this way can do better.',
        'That is why the voltage stopped falling. Until then, each smaller switch had needed less of it.',
        '{room}'
      ],
      turn: 'What would you put here instead of a hill?',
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
        lead: 'Each flip leaves heat. Shut, it still leaks, the more the hotter it is.',
        body: [
          "At {hotAt}, the switch we can measure freely, SkyWater's, leaks {hotter} as much as at room temperature.",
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
          'The warmer it is, the more of them have enough. To keep out nine of every ten that would have crossed, the hill has to be {floor} higher at room temperature, and {floorHot} at {hotAt}.',
          'So such a switch will always leak, and leak more as it warms. To do better you can cool it, or find one that does not ask heat for permission.'
        ],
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
  /* what the hand can do to a thing (places/hold), and what its name says then */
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
  /* name and line: pointed at. Their stories: words/en/stories/switch.js */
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
