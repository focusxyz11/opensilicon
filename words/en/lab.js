/* The words every place shares, in English: the questions, the levels and the frame. Strings only. */
export default {
  sources: {
    sky: "Voltages and currents: SkyWater's open 130 nm transistor, modelled in ngspice. No open model exists for a 2 nm one.",
    ibm: "Sizes: IBM's 2 nm test chip, as Semiconductor Digest reported them.",
    intel: "Wiring: Intel 4's; its five lowest pitches are published.",
    energy: 'Energies: a 45 nm chip, Table I of Pedram et al.',
    wire: 'Wires and gates: typical figures, from a University of Texas course.'
  },
  facts: {
    'ibm-2nm-nanosheet': "IBM's 2 nm nanosheet transistor, in cross-section",
    'intel-4-wiring': "Intel 4's wiring: eighteen layers of metal, the lowest at a 30 nm pitch",
    'energy-moving-data': 'What it costs to add two numbers, and to fetch one',
    'wire-charge': 'How much charge a wire takes, against a gate',
    'transistor-trend': 'Fifty years of chips, one by one',
    'votes-1956': 'How unreliable parts can make a reliable whole',
    'rule-110': 'That one small rule can compute anything a computer can',
    'way-across': 'That a way across appears at half of the links'
  },
  levels: {
    real: { name: 'Real', question: 'What is it, really?' },
    cutaway: { name: 'Cutaway', question: 'What is it made of?' },
    larger: { name: 'Larger than life', question: 'How does it work?' },
    idea: { name: 'Idea', question: 'Why must it be so?' }
  },
  follow: {
    heat: { start: 'Follow the heat', stop: 'Let the heat go', now: 'following the heat', least: 'little heat', most: 'the most' }
  },
  frame: {
    elsewhere: 'Somewhere else',
    partly: '≈ partly our guess',
    guess: '≈ Our guess. {what}',
    notYet: 'Not built yet here',
    levelDial: 'Level of visualization',
    world: '240 chips on the stage. Scroll or use the arrow keys to go down into one of them, to one switch, and then through the levels of visualization; drag to turn it.',
    noWebgl: 'This page draws in 3D and needs WebGL, which this browser has switched off or does not have.',
    across: '{size} across',
    breakIt: 'Break it: lower the voltage',
    supply: 'Supply voltage, volts',
    heat: 'of the heat',
    alive: '{alive} of {all} chips alive',
    holds: 'It holds at {supply}: 99 of 100 chips of a billion live ten years.',
    fails: 'Not at {supply}: too many chips of a billion die within ten years.',
    best: 'Your coolest that holds: {heat} at {supply}',
    gateOn: 'Gate on',
    gateOff: 'Gate off',
    input: 'Input {input} · the output wire reads {reads}'
  },
  page: {
    title: 'Your page',
    grows: 'It is made of the places you go, in the order you find them.',
    read: 'Read on',
    look: 'Back to the picture',
    turn: 'Your turn.',
    asks: 'Go on from here',
    next: 'Where next?',
    before: 'From your earlier visits',
    size: 'Text size',
    big: 'Big questions here',
    sources: 'Where the numbers come from',
    checked: 'checked {date}'
  },
  question: {
    dare: 'Try this',
    why: 'Why it matters',
    best: 'Your best: {score}',
    chip: 'In a chip',
    ai: 'In the age of AI',
    beyond: 'Beyond chips',
    open: 'Still open',
    met: 'Go and feel it',
    meets: 'It runs into',
    close: 'Back to where you were',
    move: 'Move the picture'
  },
  find: { open: 'Find', placeholder: 'Find a place, a part, a question', none: 'Nothing here by that name yet.' },
  numbers: {
    trillion: '{n} trillion',
    none: 'none',
    oneIn: '1 in {n}',
    moment: 'a moment',
    seconds: '{n} seconds',
    minutes: '{n} minutes',
    hours: '{n} hours',
    days: '{n} days',
    billion: 'a billion',
    tenBillion: 'ten billion',
    billions: '{n} billion',
    millions: '{n} million',
    year: 'one year',
    years: '{n} years',
    times: 'about {n} times',
    neither: 'neither',
    bit: 'a {bit}',
    room: 'At {supply} the hill still has room for the worst switch among a billion.',
    noRoom: 'At {supply} the room has run out for too many: chips of a billion no longer last ten years.',
    copies: 'Switches on a chip',
    fromOutside: 'Numbers from outside, in every hundred',
    small: 'less than 1%',
    yearsOfUse: 'Years of use',
    voltage: 'Supply voltage'
  }
};
