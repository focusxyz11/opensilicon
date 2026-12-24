/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Chip',
  line: 'many blocks on one piece of silicon',
  takes: { much: '{busy}', of: 'of its calculators at work' },
  down: 'One of its thousands of blocks',
  levels: {
    stack: {
      name: 'A city that waits',
      lead: 'Grey calculates. Cream remembers, a little. Most of it waits.',
      body: [
        "One of today's largest chips holds {transistors} switches on {die}. They make {cores} cores, in {clusters} clusters, and each core is full of [[calculators|logic]]. Beside them there is room for only a little [[memory]]. So most numbers come in over [[the edge|io]].",
        'What looks like one thing is a few kinds of block, copied and put side by side. Without that nobody could design it at all.'
      ],
      asks: [
        'What does one block do?',
        'What does a real one look like?'
      ],
      keeps: 'The kinds of block a chip has, and how few of them work at once.',
      guess: 'Where each thing lies, for no floor plan is published. The plate is a strip of the one you find inside.'
    },
    real: {
      name: 'One chip, and its neighbours',
      lead: 'The same chip, face up, at true size. Lower the voltage: which live?',
      body: [
        'It is one of the largest chips there are: {die}, with {transistors} switches. You can see its {clusters} clusters, and the cores in them. About one in twelve of its cores is switched off when it is sold, so that a chip with a fault in it can still be used.',
        'In its package it lies face down on its bumps. Through them come its data and its power, and nothing else. One bump is lit: it brings the supply, the {supply} you set, and one blue wire carries it from here to a single gate. Follow it down.',
        'All these chips were made from the same drawing, and no two came out the same. A switch is so small that a few atoms more or less change the voltage it turns on at. A chip works only if its worst switch works: with {copies} switches each, at {supply}, {alive} of 240 still work after {years}.',
        'Pull the number of switches down and the unlucky ones get rare. Push it up, and on every chip somebody is unlucky. The drawing never changed.'
      ],
      turn: 'Find the coolest chip you can: the lowest voltage at which 99 of 100 still last ten years. You are at {heat} of the heat.',
      asks: [
        'What does it lie on?',
        'What is under the lid?',
        'Where does the heat come from?'
      ],
      keeps: "True size, and as many clusters and cores as its makers say. How a switch fails is measured on SkyWater's: this chip's are not published.",
      guess: 'Where each part lies, and that the chip is square. Its bumps are drawn far too large and too few.'
    },
    cutaway: {
      name: 'What thinks is the skin',
      lead: 'Most of a chip only carries it. Pull the skin apart.',
      body: [
        'A piece is cut out of the middle of the chip. The pale block is [[silicon]]. On top lies a line, and that line is everything: eighteen layers of wire, and under them, thinner still, [[the switches|switches]].',
        'True to size, you cannot see them. They are about {switchLayers} layers of atoms high. The silicon under them is about {switchUnder} times as thick, and does no thinking at all: it holds them up, and lets their heat out.',
        'So take hold of the skin and pull. Every layer grows by its own measure, the finest most, and beside it stands how many times too large it is drawn. Push it down again, and see it go.',
        'The blue wire is the way the supply comes in: from one of the bumps, down through every layer, to the end of a single switch.'
      ],
      turn: 'Pull very slowly from the bottom. What do you see first, and how large is it by then?',
      asks: [
        'What is the wiring like from close by?',
        'What is one of those switches made of?',
        'What does the chip lie on?'
      ],
      keeps: 'The silicon, the coat and the bumps at true size, and each layer in its own proportions. Layers are drawn too large, each by a number of its own that is always shown.',
      guess: 'How thick this chip was left, how its bumps lie, and every layer of wire above the five lowest. What lies between the wires is drawn as plain glass.'
    },
    larger: {
      name: 'One number on its way',
      lead: 'Click any place, and the number goes there. Adding is the cheap part.',
      body: [
        'A number in this machine is {tripBits} bits, and each has a wire of its own. Switches at the start push charge into the wires, and on a long way they have to push again and again. In one tick of the clock it gets {stretch} far, and there [[a station|station]] takes it over.',
        'What a wire takes goes with its length, however little is done at its end. A millimetre costs as much energy as {perMm} adds. So from one side of the chip to the other a number costs more than {acrossAdds}, and one add is all that is waiting for it there.',
        'A real one waits longer still. A core that asks [[the memory they share|shared]] for a number was measured: it has it after {askedNear} ticks if it lies in the near half, after {askedFar} if in the far one. The wire takes only a small part of that. The rest is crossings and queues.',
        'Lower the voltage, and all of it gets cheaper and slower together: the way, and the add at its end. Between the two, nothing changes.'
      ],
      turn: 'Fetch a number from the edge, have it added, and bring it out again. How little can that take? Then have three calculators add it before it goes out. How little more is that?',
      asks: [
        'What happens to it when it gets there?',
        'What if it came from outside the chip?',
        'Why does a wire take energy at all?'
      ],
      keeps: 'How far a number goes, in how many ticks, and for how much energy. Energy is counted in adds at the highest voltage. Time is slowed down very far; the number, its wires and the lanes are drawn far too large.',
      guess: 'The floor plan, where the lanes run and where the stations stand. And that a wire slows down with the voltage as much as the clock does.'
    },
    idea: {
      name: 'More chip than it can cool',
      lead: 'Push a block down: slower, cooler. Which stay dark?',
      body: [
        'If all [[eight|cluster]] ran as fast as their maker says, they would give off almost twice what the cooler carries. So all slow down.',
        'Smaller switches once needed less voltage: twice as many gave off no more heat. That ended.',
        'A slower block needs less voltage, so its heat falls faster than its speed. But being on costs too. A few in a hurry, or many slow ones?',
        'That depends on [[the work|work]]. Where it waits for one, the others are warm for nothing. Where it is shared, all help.'
      ],
      turn: 'Get close to the best. Then with a small cooler.',
      asks: ['Where does it go?', 'Why not less voltage?', 'And moving numbers?'],
      keeps: 'How heat goes with speed, and how work is shared.',
      guess: 'That each has its own voltage, a dark one takes nothing, and heat slows the real chip.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Heat has no way out but through',
        lead: 'The coat turns to glass. Heat is never spread evenly.',
        body: [
          'Power comes in through the bumps, does its work, and nearly all of it ends as heat. No wire carries that away. It has to soak through the silicon to the back of the chip, where a cooler waits.',
          'So one busy spot can hold back a whole chip. Everything round it may be cool, and still have to wait.',
          'And no two chips need the same. The luckiest of these 240 could run on {least} of the heat a flip leaves at {start}, the unluckiest needs {most}. Give them all one voltage and it has to suit the weakest. They are batch {batch}, drawn for this visit; come back and you get others.'
        ],
        turn: 'Go in, and find out what the hot spots have in common.',
        asks: [
          'Which blocks are the hot ones?',
          'What happens to a switch that gets hot?',
          'And if all of it worked?'
        ],
        keeps: 'Where the heat of one plain job is made. The deeper, the more.',
        guess: 'The floor plan, and so where each hot spot lies.'
      },
      larger: {
        name: 'What a way leaves behind',
        lead: 'Every way the number has gone stays warm. The adding hardly shows.',
        body: [
          'All the energy a wire takes ends as heat, spread along the whole of its length. So a number that goes far warms a strip right across the chip, and the add it went there for warms one small spot.',
          'This is one number. Now think of a chip where all {cores} cores ask for new ones, all the time.'
        ],
        turn: 'Send the number about, and look at what stays. Which places would you put side by side?',
        asks: ['Which wires get warm?', 'And where one job is done?'],
        keeps: 'How much heat a way leaves goes with its length.',
        guess: 'The floor plan and the lanes. And the warmth: here it stays for good, in a real chip it is gone at once.'
      }
    }
  },
  labels: {
    size: 'about {side} mm',
    skin: 'wires and switches: {high} mm',
    thick: '{thick} mm',
    silicon: 'silicon, true size',
    switches: 'switches, {times} times too large',
    fine: 'fine wires, {times} times',
    thickest: 'thick wires, {times} times',
    siliconShort: 'silicon',
    switchesShort: 'switches × {times}',
    fineShort: 'fine wires × {times}',
    thickestShort: 'thick wires × {times}',
    logic: 'calculators',
    memory: 'memory',
    io: 'the edge',
    shared: 'memory they share',
    trip: 'this trip',
    work: 'the work',
    best: 'the best',
    waits: 'waits for one',
    shares: 'all can share',
    cooler: 'the cooler ends here'
  },
  pull: { apart: 'Pull the skin apart', shut: 'Let it shut' },
  trip: {
    took: '{mm} mm · {ticks} · the energy of {adds}',
    tick: '1 tick',
    ticks: '{n} ticks',
    add: '1 add',
    adds: '{n} adds',
    none: 'Nothing spent yet',
    sofar: 'Energy so far: {way} adds for the way, {adding} for adding',
    go: '{mm} mm from the number: {ticks}, and as much energy as {adds}. Click, and it goes there.',
    off: 'Click, and the number turns off at the next station.',
    here: 'The number is here.',
    again: 'The number is here. Click to add it once more: no way, one add.'
  },
  dark: {
    on: 'At {speed}%. Push it, or click to turn it off.',
    off: 'Dark: no heat, no work. A click turns it on.',
    none: 'All dark. Nothing gets done.',
    slows: '{asks} W is too much. All slow down: {near}% of the best.',
    more: '{heat} of {limit} W: {near}% of the best.',
    enough: '{heat} of {limit} W: {near}% of the best. Well done.'
  },
  parts: {
    cluster: { name: 'a block', line: 'The higher, the faster.' },
    work: { name: 'the work', line: 'Left of the line it waits for one. Move it.' },
    cooler: { name: 'the cooler', line: 'The heat of every block, end to end.' },
    best: { name: 'the runner', line: 'As fast as this cooler allows.' },
    chip: { name: 'Chip {n}', line: 'Works down to {volts}.' },
    needs: { name: 'Chip {n}', line: 'Lives down to {volts}. There a flip leaves {need} of the heat it leaves at {start}.' },
    dead: { name: 'Chip {n}', line: 'Fails even at the highest voltage.' },
    skin: { name: 'the skin', line: '{high} mm: every wire and every switch. Pull it up.' },
    silicon: { name: 'silicon', line: '{thick} mm thick, and it only carries the rest.' },
    switches: { name: 'the switches', line: 'All the thinking is done here, {high} nm high. Drawn {times} times too large now.' },
    layer: { name: 'Layer {n} of {of}', line: 'Wires {pitch} apart, drawn {times} times too large now.' },
    layerGuess: { name: 'Layer {n} of {of}', line: 'Wires {pitch} apart, ≈ our guess. Drawn {times} times too large now.' },
    coat: { name: 'the coat', line: 'Keeps air and water out.' },
    bumps: { name: 'the bumps', line: 'Power and numbers come in here.' },
    logic: { name: 'calculators', line: 'Blue while they work. {busy} are at work now.' },
    memory: { name: 'memory', line: 'Close by, quick, and small.' },
    io: { name: 'the edge', line: 'Where numbers come in, and answers go out.' },
    blocks: { name: 'a block', line: 'One of many. Adders here, memory there.' },
    number: { name: 'the number', line: '{tripBits} bits, each on a wire of its own.' },
    station: { name: 'a station', line: 'Takes the number over at every tick, and pushes it on.' },
    shared: { name: 'memory they share', line: 'Any core can ask it for a number.' }
  }
};
