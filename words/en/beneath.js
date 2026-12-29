/* The words of one machine, in English: memory with its adders beneath, on a chip of their own. As in words/en/adds.js: `says`
   holds what the whole of it and each layer says; the rest only what is other than today's. `takes`, read from the top, is one
   chain of reasons. It is the machine that a visitor makes in the fab, and its numbers are the visitor's. Strings only.
   What is built inside it: words/en/beneath-inside.js. */
import inside from './beneath-inside.js';

export default {
  rail: 'Adders beneath',
  line: 'adders on a chip of their own, right under the memory',
  whatIf: 'What if the adders moved out?',
  rest: "Its big chip's other work takes longest.",
  road: 'Reading still takes longest.',
  sums: 'There is too little room for adders.',
  full: 'The memory is full.',
  hot: 'It is too warm to go any faster.',
  lines: {
    package: 'memory, and under each piece the chip that adds',
    chip: 'a memory chip lying on its adders',
    blocks: 'what lies under one bank'
  },
  takes: {
    package: { much: 'only answers', of: 'cross the road' },
    chip: { much: 'so {piecesBeneath} pieces', of: 'on chips that add' },
    blocks: { much: '{waysBeneath} ways', of: 'from each bank' },
    switch: { much: 'and fast switches', of: 'from a fast line' }
  },
  /* the same where a layer is looked at by itself, for whoever has not read the one above it */
  alone: {
    chip: { much: '{piecesBeneath} pieces', of: 'on chips that add' },
    switch: { much: 'fast switches', of: 'from a fast line' }
  },
  down: {
    package: 'One of its pieces',
    chip: 'What lies under one of its banks',
    blocks: 'A few gates out of one of its adders'
  },
  says: {
    whole: {
      name: 'Adders beneath',
      lead: 'The adders lie right under the memory.',
      body: [
        'Memory that adds was held up by its own switches: a memory factory makes them to keep, not to hurry. So let another factory make the adders, on a chip of their own, and lay the memory on top. Numbers fall straight down, by {waysBeneath} ways from every bank.',
        'It reads everything once, as today\'s machine does, and then every answer uses it. With {answers} at once it writes {eachBeneath} words a second for each, where memory that adds writes {eachAdds} and today\'s machine {eachToday}.',
        'For a single answer, memory that adds stays ahead. Its numbers have no way to go at all, and it reads faster than anything can fall.',
        'And somebody has to make those chips. They come on top of the big chip, on wafers, round slices of silicon. Of the finest line, where wafers are scarce, they take {timesArea} times what the big chip takes: one of its wafers is enough for {wafersBeneath} such packages, and for {wafersToday} of today\'s. What an old line makes is not counted here.'
      ],
      turn: 'Ask for one answer, then for more and more, now {answers}. Where do the two new machines change places?',
      asks: ['What lies in the package now?', 'What does one piece look like?', 'What held up the machine before it?'],
      keeps: 'Which layers change, and that one law judges every machine.',
      guess: 'That it can be as large as this. Machines like it have been made small, and studied as large ones by calculation. That your line fits as many adders on a square millimeter as today\'s big chip has. And how warm it gets, which is worked out simply: its package tells how.'
    },
    mind: {
      name: 'Read once, for everybody',
      lead: 'Nothing changes here. It does not know what lies under it.',
      body: [
        'The same [[layers of sums|layers]], the same [[looking back|looks]], number for number.',
        'But something about it matters more than before: many answers can be written from one reading. What the mind has learned is the same for everyone who asks, so it is worth reading once and using often.'
      ],
      asks: ['Where are the sums done now?', 'How was it before?'],
      keeps: 'That the mind is the same one, number for number.',
      guess: 'That all of its sums can move under the memory.'
    },
    machine: {
      name: 'A harder task for the coolers',
      lead: 'Other packages, in the same machine.',
      body: [
        'Boards, [[power|supply]], [[coolers|cooler]]: all as before.',
        'The coolers have the harder task now. What calculates lies under what remembers, so its heat has to go up through the memory, and memory forgets sooner when it is warm. The more answers, the warmer: with {answers} at once it is {hottest} on the lowest chip. This is what people who build such machines worry about most, and in the package you can see why.'
      ],
      asks: ['What is in the package now?', 'What is this machine made of?'],
      keeps: 'What stays when a layer in the middle changes.',
      guess: 'That the coolers do as well here as on a package of today.'
    },
    package: {
      name: 'Six towers, built of pairs',
      lead: 'Under each memory lies a chip that adds.',
      body: [
        'Around the big chip stand six towers now, each {high}. Every [[piece|memory]] of them is two chips: cream remembers, blue adds. They come from two factories, one that knows how to keep and one that knows how to hurry. They were joined face to face, copper on copper, so close that nobody can take them apart.',
        'The [[road]] is quiet here. Only questions and answers cross it, and [[the big chip|rest]] does what is left.',
        'The memory gives up no room, for the adders lie beneath it. And a higher tower holds more, and can be read faster.',
        'But where does the heat go? A cooler can only be pressed on the top. So the heat of [[the lowest piece|lowest]] has to climb through all the others, and twice as many pieces send twice as much through the same roof. With {answers} at once it is {hottest} warm down there, and each answer gets {eachBeneath} words a second.',
        'Memory minds that. It keeps each bit as a little charge, and the charge leaks away, the sooner the warmer it is. So everything is read and written back, again and again. From {warmOften} on this has to be done twice as often, and less time is left for work. Above {warmMost} we let nothing go on: it waits until it has cooled.'
      ],
      turn: 'Ask for one answer and pile them as high as they go. Then ask for as many as fit. Which height is best now?',
      asks: ['What does one piece look like?', 'Where were the adders before?', 'And with no memory beside the chip at all?'],
      keeps: 'How many pieces there are, that each lies on its own adders, and that heat can only leave by the roof.',
      guess: 'How warm it really gets. The heat is taken as even over the whole pile, and the cooler as good as one of today. One study, with its warmest spots, allows only about half as much heat, another nearly as much. Most piles that were built are one or two pieces high.'
    },
    chip: {
      name: 'A chip under a chip',
      lead: 'The memory lies on its adders. At the right it is taken off.',
      body: [
        'Why two chips, one on the other? One factory is good at keeping and another at calculating. Every one of the [[banks]] has its own [[ways down|ways]], and they end right above the [[adders]] that wait for its numbers.',
        "On today's chip a number travels for millimetres. Here it falls about the thickness of a hair, so it costs very little. And the ways can stand all over the chip, not only along its edge, so there is room for many.",
        'Put it beside memory that adds. Both have {banks} banks on each chip, open together, and in both the adders come to the numbers. But there they were made by the memory factory, in room that could have remembered something. Here all of the memory stays memory, and the adders have switches {slowerMade} times as fast.',
        'For that, the numbers have to leave their bank, and falling is slower than staying inside. But once they are down, every answer can use them. Memory that adds has to read everything again for each one.',
        'And somebody has to make the second chip too. One wafer of the finest kind, a round slice of silicon, is enough for {wafersBeneath} of these machines, or {wafersToday} of the other, which needs only the big one.'
      ],
      turn: 'Go to memory that adds, and look at the foot of its banks. What stands there, and where is it here?',
      asks: ['What lies under one bank?', 'What does memory that adds look like?'],
      keeps: 'How many banks there are, and how much room the controls and the adders take.',
      guess: 'How thick it all is. The copper is drawn far too long and far too thick, one for every {waysDrawn}.'
    },
    blocks: {
      name: 'Read once, used by all',
      lead: 'Each number runs past every row. Each row writes another answer.',
      body: [
        'Numbers fall by [[the ways|ways]] at the back. Every way has [[a control|controls]] that opens it at the right moment. Then each number runs forward, and every row of [[adders]] takes it with it, one after the other.',
        'That is the whole difference. In memory that adds, a second answer has to read everything again. Here it only needs another row.',
        'But look at the room. The controls take {controlsBeneath} of it. With fewer ways there would be room for more adders, and they would wait longer for their numbers. Inside you can move that line yourself.'
      ],
      turn: 'Go where it is made, and halve the ways. What happens to one answer, and what to many?',
      asks: ['What is one of these adders made of?', 'What happens to one number on its way?'],
      keeps: 'How much of the room the controls take, and that each number read serves every answer.',
      guess: 'How the adders are laid out, how many rows there are, and the time: slowed down very far.'
    },
    gate: {
      name: 'A gate, quick again',
      lead: 'Still on, unless both wires are. And as quick as in today\'s machine.',
      body: [
        'It decides as before, by the same [[two wires|inputs]] and with the same [[answer|out]]. In memory that adds it had to be made of slow switches, with hardly any wires over them. Here it comes from a line that makes nothing else but gates.'
      ],
      asks: ['Why is it quick again?', 'How does a gate work?'],
      keeps: 'What the gate decides.',
      guess: 'That it is no different from a gate in today\'s big chip.'
    },
    switch: {
      name: 'Made to hurry again',
      lead: 'It is today\'s switch, with its gate all the way round.',
      body: [
        'In the machine before, this layer was the trouble. The adders had to be made in a memory factory, and its switches are {slowerMade} times slower.',
        'Nobody made that switch better. The problem went away because the adders moved to another factory. Sometimes that is what inventing is: not a better part, but the same part made elsewhere.'
      ],
      turn: 'Change to memory that adds and look at its switch. What did it have to be good at?',
      asks: ['Is it other silicon?', 'What did the slow switch look like?', 'How does a fast one work?'],
      keeps: 'That this is the switch of today\'s machine, and no other.',
      guess: 'That your line makes it as well as the line of today\'s chip.'
    },
    atom: {
      name: 'The same silicon, twice',
      lead: 'Two recipes, on two chips, in one machine.',
      body: [
        'Memory and adders both begin with the same [[silicon]] and a few [[guests|other]]. One factory cooks it to keep, the other to hurry.',
        'For a long time a chip had to choose one recipe. Now two chips can be joined so closely that they work as one, and each keeps its own.'
      ],
      asks: ['And what is all this for?', 'What did a single recipe do?'],
      keeps: 'That both chips are made of the same thing.',
      guess: 'That there are only two recipes. There are many.'
    }
  },
  labels: {
    package: { memory: 'memory on its adders', lowest: 'the warmest: {hottest}', road: 'a quiet road', rest: 'the big chip' },
    chip: { banks: 'the memory', ways: 'the ways down', adders: 'its adders' },
    blocks: { ways: 'the ways down', controls: 'their controls', adders: 'a row for each answer', answer: 'the answers', ...inside.labels }
  },
  inside: { blocks: { larger: inside.larger } },
  under: inside.under,
  parts: {
    package: {
      memory: { name: 'memory on its adders', line: 'Cream remembers. The blue under it adds.' },
      lowest: { name: 'the lowest piece', line: 'Its heat has to climb through all the others. It is {hottest} warm.' },
      road: { name: 'the road', line: 'Questions go in, answers come out. Nothing else.' },
      rest: { name: 'the big chip', line: 'It hands out the work and does what is left.' },
      piece: { name: 'one piece', line: 'A memory chip and the chip it lies on. There are {piecesBeneath}.' }
    },
    chip: {
      banks: { name: 'the memory', line: 'Banks of cells, with no adders among them.' },
      ways: { name: 'the ways down', line: 'Copper, joined to copper. A number falls through.' },
      adders: { name: 'its adders', line: 'Made by a factory that is good at it.' },
      bank: { name: 'under one bank', line: 'Ways, controls and adders of its own.' }
    },
    blocks: {
      ways: { name: 'the ways down', line: '{waysBeneath} from this bank. One is drawn for many.' },
      controls: { name: 'their controls', line: 'They take {controlsBeneath} of the room.' },
      adders: { name: 'rows of adders', line: 'Each row writes another answer from the same numbers.' },
      answer: { name: 'the answers', line: 'One leaves each row.' },
      gate: { name: 'a few gates', line: 'An adder here is made of the same gates as anywhere.' },
      ...inside.parts
    }
  }
};
