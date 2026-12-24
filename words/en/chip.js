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
      lead: 'Nearly all of a chip only carries it. Pull the skin apart.',
      body: [
        'A piece is cut out of the middle of the chip. The pale block is [[silicon]]. On top lies a line, and that line is everything: eighteen layers of wire, and under them, thinner still, [[the switches|switches]].',
        'True to size, you cannot see them. The switches are a few hundred atoms high. The silicon under them is ten thousand times as thick, and does no thinking at all: it holds them up, and lets their heat out.',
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
          'What happens to a switch that gets hot?'
        ],
        keeps: 'Where the heat of one plain job is made. The deeper, the more.',
        guess: 'The floor plan, and so where each hot spot lies.'
      }
    }
  },
  labels: {
    size: 'about {side} mm',
    skin: 'all its wires and switches: {high} mm',
    thick: '{thick} mm',
    silicon: 'silicon, true size',
    switches: 'switches, {times} times too large',
    fine: 'fine wires, {times} times',
    thickest: 'thick wires, {times} times',
    siliconShort: 'true size',
    switchesShort: '× {times}',
    fineShort: '× {times}',
    thickestShort: '× {times}',
    logic: 'calculators',
    memory: 'memory',
    io: 'the edge'
  },
  parts: {
    chip: { name: 'Chip {n}', line: 'Works down to {volts}. Click to go in.' },
    needs: { name: 'Chip {n}', line: 'Lives down to {volts}. There a flip leaves {need} of the heat it leaves at {start}. Click to go in.' },
    dead: { name: 'Chip {n}', line: 'Fails even at the highest voltage. Click to go in.' },
    skin: { name: 'the skin', line: '{high} mm: every wire and every switch. Pull it up, or click.' },
    silicon: { name: 'silicon', line: '{thick} mm thick, and it only carries the rest.' },
    switches: { name: 'the switches', line: 'All the thinking is done here, {high} nm high. Drawn {times} times too large now.' },
    layer: { name: 'Layer {n} of {of}', line: 'Wires {pitch} apart, drawn {times} times too large now.' },
    layerGuess: { name: 'Layer {n} of {of}', line: 'Wires {pitch} apart, ≈ our guess. Drawn {times} times too large now.' },
    coat: { name: 'the coat', line: 'Keeps air and water out. Click to let the skin shut.' },
    bumps: { name: 'the bumps', line: 'Power and numbers come in here. Click to let the skin shut.' },
    logic: { name: 'calculators', line: 'Blue while they work. {busy} are at work now.' },
    memory: { name: 'memory', line: 'Close by, quick, and small.' },
    io: { name: 'the edge', line: 'Where numbers come in, and answers go out.' },
    blocks: { name: 'a block', line: 'One of many. Click to go in.' }
  }
};
