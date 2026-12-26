/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. Its Idea has a file of its own. */
import idea from './chip-idea.js';

export default {
  rail: 'Chip',
  line: 'many blocks on one piece of silicon',
  takes: { much: '{busy}', of: 'of its adders at work' },
  changed: { much: '{busy}', of: 'of the adders left, at work' },
  down: 'One of its thousands of blocks',
  levels: {
    stack: {
      name: 'A city that waits',
      lead: 'Cream remembers. Grey could add, and waits. Blue is at work.',
      body: [
        'A new town is not drawn house by house. A few plans are made, and each is built again and again. A chip is planned like that, for nobody could draw {transistors} switches one by one. Its houses are a few kinds of [[block|blocks]]. Some of them make a core, a small machine of its own, and that is copied {cores} times.',
        'Why so many? For one word of an answer {wordSums} sums have to be done, far too many for a single [[adder|logic]]. So every core of today’s chip is full of them, with only a little [[memory]] in between. Most numbers come in over [[the edge|io]]. They are [[the orange dots|coming]], and the adders wait for them. Now {busy} of them are at work.',
        'Why not keep more of the numbers here? What lies on the chip does not have to come in again for every word. But the chip is full, and memory takes the place of adders. Now it is {keeps}, and by our guess {leftNow} of the adders still have their place. So one package writes {allNow} words a second, with {answers} at once.',
        'It can never gain much, for the mind, all that the AI has learned, is {mindSize}. The rest still comes over the edge. It would take {chipsNow} such chips to hold everything. Some people do build with many chips.'
      ],
      turn: 'Fill the chip with memory, now {keeps}. Does anybody miss the adders? Then ask for more answers, now {answers}, and look again.',
      asks: [
        'What does one block do?',
        'What does a real one look like?',
        'Could chips hold the whole mind?'
      ],
      keeps: 'The kinds of block a chip has, and how few of them work at once.',
      guess: 'Where each thing lies, for no floor plan is published; that six tenths of it calculate; and that adders go from the outside in. How close memory can lie was taken from another maker’s chip.'
    },
    real: {
      name: 'One chip, and its neighbours',
      lead: 'The same chip, face up, at true size. Lower the voltage: which still work?',
      body: [
        'At {die} it is one of the largest chips there are. You can see its {clusters} clusters, and the cores in them. About one in twelve of these cores is switched off when the chip is sold. That is on purpose: a piece this large often has a fault somewhere, and with cores to spare it can still be used.',
        'In its package it lies face down on its bumps, and all its data and power come in through them. On the way down one of them is lit: it brings the supply, the voltage that pushes every current in here, now {supply}. A blue wire carries it to a single gate.',
        'For your visit the lab made 240 chips from one drawing, and no two came out the same. A switch is so small that a few atoms more or less change the voltage it turns on at. And a chip works only if its worst switch does. With {copies} switches each, at {supply}, {alive} still work after {years}.',
        'Pull the number of switches down, and very unlucky ones get rare. Push it up, and every chip has one.'
      ],
      turn: 'Find the coolest chip you can: the lowest voltage at which 99 of 100 still last ten years. It makes {heat} of its full heat now.',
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
        'A piece is cut out of the middle. The pale block is [[silicon]]. The line on top of it is everything else: eighteen layers of wire, and under them, thinner still, [[the switches|switches]].',
        'True to size, you cannot see the switches. They are about {switchLayers} layers of atoms high. The silicon under them is about {switchUnder} times as thick, and does no thinking: it holds them up, and lets their heat out.',
        'Why so much wire? The switches lie side by side, and the wires between them would cross everywhere. So in one [[layer]] all run one way, and in the next across it.',
        'Take hold of [[the skin|skin]] and pull. Beside each layer stands how many times too large it is drawn. The blue wire brings the supply from one of [[the bumps|bumps]] to the end of a single switch.'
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
      lead: 'Click any place, and the number goes there.',
      body: [
        'Two numbers have to meet before they can be added, and on a chip this large that is a journey. [[A number|number]] is {tripBits} bits here, and each has a wire of its own. Switches push charge into the wires. In one tick of the clock it gets {stretch} far, and there [[a station|station]] takes it over and pushes again.',
        'All of the wire has to be filled with charge, so twice as far costs twice as much. A millimetre takes the energy of {perMm} adds. From one side of the chip to the other that makes more than {acrossAdds}, and all that is waiting for the number there is one add.',
        'A real one waits longer still. When a core asks [[the memory that all of them share|shared]], the number comes after {askedNear} ticks from near, after {askedFar} from far. That was measured. The wire takes only a small part of it. The rest is crossings and queues.',
        'Lower the voltage, now {supply}, and the way and the add both get cheaper and slower.'
      ],
      turn: 'Fetch a number from the edge, have it added, and bring it out again, for as little energy as you can. Then have three adders add it before it goes out. How much more does that take?',
      asks: [
        'What happens to it when it gets there?',
        'What if it came from outside the chip?',
        'Why does a wire take energy at all?'
      ],
      keeps: 'How far a number goes, in how many ticks, and for how much energy. Energy is counted in adds at the highest voltage. Time is slowed down very far; the number, its wires and the lanes are drawn far too large.',
      guess: 'The floor plan, where the lanes run and where the stations stand. And that a wire slows down with the voltage as much as the clock does.'
    },
    idea: idea.level
  },
  follow: {
    heat: {
      real: {
        name: 'Heat has no way out but through',
        lead: 'Its coat turns to glass. The heat below is never spread evenly.',
        body: [
          'Power comes in through the bumps, does its work, and nearly all of it ends as heat. No wire carries that away. It has to soak through the silicon to the back of the chip, where a cooler waits.',
          'So one busy spot can hold back a whole chip. Everything round it may be cool, and still have to wait.',
          'And no two chips need the same voltage. The luckiest of these 240 gets by with {least} of the heat that {start} makes, the unluckiest needs {most}. One voltage for all of them has to suit the weakest. They are batch {batch}, drawn for this visit; come back and you get others.'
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
    logic: 'adders',
    memory: 'memory',
    io: 'the edge',
    shared: 'memory they share',
    trip: 'this trip',
    ...idea.labels
  },
  pull: { apart: 'Pull the skin apart', shut: 'Let it shut' },
  trip: {
    took: '{mm} mm · {ticks} · energy: {adds}, {all} so far',
    tick: '1 tick',
    ticks: '{n} ticks',
    add: '1 add',
    adds: '{n} adds',
    none: 'Nothing spent yet',
    sofar: 'So far: {way} adds on the way, {adding} on adding',
    go: '{mm} mm from the number: {ticks}, and as much energy as {adds}. Click, and it goes there.',
    off: 'Click, and the number turns off at the next station.',
    here: 'The number is here.',
    again: 'The number is here. Click to add it once more: no way, one add.'
  },
  dark: idea.play,
  parts: {
    ...idea.parts,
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
    logic: { name: 'adders', line: 'Blue while they work. {busy} are at work now.' },
    memory: { name: 'memory', line: 'Close by, quick, and small.' },
    io: { name: 'the edge', line: 'Where numbers come in, and answers go out.' },
    coming: { name: 'a number coming in', line: 'From memory beside the chip. The adders wait for it.' },
    blocks: { name: 'a block', line: 'One of many. Adders here, memory there.' },
    number: { name: 'the number', line: '{tripBits} bits, each on a wire of its own.' },
    station: { name: 'a station', line: 'Takes the number over at every tick, and pushes it on.' },
    shared: { name: 'memory they share', line: 'Any core can ask it for a number.' }
  }
};
