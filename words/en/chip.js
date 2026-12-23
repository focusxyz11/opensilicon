/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Chip',
  line: 'many blocks on one piece of silicon',
  takes: { much: '{busy}', of: 'of its calculators have a number to work on' },
  down: 'One of its thousands of blocks',
  levels: {
    stack: {
      name: 'A city that waits',
      lead: 'Grey calculates, when it gets numbers. Cream remembers, a little. Most of it waits.',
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
      lead: 'The same chip at true size, face up, as it was made. Lower the voltage and see which of them live.',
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
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Heat has no way out but through',
        lead: 'The coat turns to glass, so the heat inside shows. It is never spread evenly.',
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
    logic: 'calculators',
    memory: 'memory',
    io: 'the edge'
  },
  parts: {
    chip: { name: 'Chip {n}', line: 'Works down to {volts}. Click to go in.' },
    needs: { name: 'Chip {n}', line: 'Lives down to {volts}. There a flip leaves {need} of the heat it leaves at {start}. Click to go in.' },
    dead: { name: 'Chip {n}', line: 'Fails even at the highest voltage. Click to go in.' },
    logic: { name: 'calculators', line: 'Blue while they work. {busy} are at work now.' },
    memory: { name: 'memory', line: 'Close by, quick, and small.' },
    io: { name: 'the edge', line: 'Where numbers come in, and answers go out.' },
    blocks: { name: 'a block', line: 'One of many. Click to go in.' }
  }
};
