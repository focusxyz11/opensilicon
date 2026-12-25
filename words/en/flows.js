/* The words of one machine, in English: numbers that flow. As in words/en/adds.js: `says` holds what the whole of it and each
   layer says; the rest only what is other than today's. `takes`, read from the top, is one chain of reasons. Strings only.
   What is built inside it: words/en/flows-inside.js. */
import inside from './flows-inside.js';

export default {
  rail: 'Numbers that flow',
  line: 'a mind laid over hundreds of chips, and nothing is fetched',
  whatIf: 'And if nothing were fetched?',
  idle: 'Most chips wait: a word is in one place.',
  full: 'No room for the others: each chip holds so little.',
  rest: 'Too much other work.',
  talk: 'Handing on takes longest.',
  road: 'Even right among the adders, reading takes longest.',
  lines: {
    machine: 'a long row of chips, a few for each layer of the mind',
    package: 'one chip, and nothing beside it',
    chip: 'memory and adders in strips, crossed by numbers',
    blocks: 'adders in a row, handing on'
  },
  takes: {
    mind: { much: '{realLayers} layers', of: 'each on chips of its own' },
    machine: { much: '{flowChips}', of: 'for each holds so little' },
    package: { much: 'no road', of: 'to any memory' },
    chip: { much: 'only {flowHolds}', of: 'fit beside the adders' },
    blocks: { much: 'handed on', of: 'and never fetched' }
  },
  down: {
    machine: 'One of its chips, on a card',
    package: 'The chip, for there is nothing else',
    chip: 'A few of its lanes, from close',
    blocks: 'A few gates out of one of its adders'
  },
  says: {
    whole: {
      name: 'Numbers that flow',
      lead: 'Nothing is fetched. A word goes from chip to chip.',
      body: [
        'Every machine before this one does the same thing over and over: it fetches a number from the memory, uses it, and fetches the next. But why fetch at all? What the mind has learned does not change while it speaks. So let it lie still, right among the adders, and let what is being worked out pass by.',
        'That is this machine. The mind lies on the chips themselves, each of its layers in a group of its own, and a word goes from group to group until it is written. With {answers} asked for, whoever finds room gets {eachFlows} words a second. In today\'s machine it would be {eachToday}.',
        'Now the price. A chip holds only {flowHolds}, so one mind takes {flowLeast} at the least. A word is only ever in one place, so most of them wait while few people ask: just now {flowWaits}, on average. They are switched on all the same, and all of them have to be paid for. A word takes {takesFlows} here, and {takesToday} in today\'s machine. A million words cost {costFlows}, and there {costToday}.',
        'The more people ask, the better it gets, for then there is a word at every step of the way. But what each answer has said has to lie on the chips as well, and beside the mind there is hardly any room. No road and no slow switch ends this machine. It ends when there is too little to do, or no place to put it.',
        'Machines like this are built, and used every day. One wrote about {rowWords} words a second for a single reader, with a mind twice as large as ours. From that one we worked out how fast ours would be. The next of its kind was measured with a mind of just our size, and wrote far more, {nextWords}. Its chips hold twice as much, and packages of another kind help it. How much each of that does, nobody has said.'
      ],
      turn: 'Pull {answers} up and down. When does it stop writing more, and what would you give it then?',
      asks: ['Where are all these chips?', 'What lies on one of them?', 'Which machine still fetches, and does it well?'],
      keeps: 'Which layers change, and that one law judges every machine.',
      guess: 'How fast it is: that comes from one that was measured, with another mind. That a chip takes as much while it waits as at work. And its price: what a shop once asked for a single one.'
    },
    mind: {
      name: 'The same mind, laid out',
      lead: 'Its layers no longer take turns. Each has chips of its own.',
      body: [
        'The same [[layers of sums|layers]], the same [[looking back|looks]], number for number. But for the first time the machine has the shape of the mind.',
        'In every other machine all {realLayers} layers take turns on the same adders, and before each turn its numbers have to be brought. Here a layer has its place and stays there. When a word comes by, everything it needs is already lying around it.',
        'That makes it quick, and it makes it stiff. A larger mind needs the chips laid out anew. And a mind nobody talks to just now keeps all its chips, though somebody else could use them.'
      ],
      asks: ['Where do these layers lie?', 'What does a word meet on its way?'],
      keeps: 'That the mind is the same one, and how many layers it has.',
      guess: 'That its layers can be shared out evenly. Real ones are not all alike.'
    },
    machine: {
      name: 'A long row of chips',
      lead: 'A word goes from group to group.',
      body: [
        'Where eight large packages stood there are {chips} now, and every one of them is drawn. [[A group|group]] of {flowEach} holds one layer of the mind. [[A light|answer]] is a word on its way: its group works, hands on what it has found, and waits for the next.',
        'Is the way not too long? From one chip to the next takes {flowHop}, and each layer needs only a few such steps. All the handing on together, from the first group to the last, is {flowWay} of the time a word takes. That does not hold this machine up.',
        'The waiting does, while few people ask. In the other machines, adders wait because their numbers have not arrived. Here the numbers have been lying there all along, and it is the work that is missing. With {flowNow} in it, {flowWaits} have nothing to do, on average.',
        'So ask for more, and a new light enters for every answer. That goes on until there is no room for what they have said: beside the mind, these chips can keep {flowRoom}. Whoever else asks stands in line at the edge. More chips bring more room, and more chips that wait when it gets quiet.'
      ],
      turn: 'Lay it over {chips}, and pull {answers} up until no more find room. Then let all but one reader go home. What does it look like now?',
      asks: ['What is one of these chips like?', 'Why is it laid out like this?', 'What about eight packages that share a word?'],
      keeps: 'How many chips there are, that each layer has its own, and how many words are on their way at once.',
      guess: 'Where each chip stands, and how often a group hands on. The lights are slowed down very far: a real word is through in {flowMs}.'
    },
    package: {
      name: 'One chip, and nothing beside it',
      lead: 'Where the memory stood there is nothing now.',
      body: [
        'In every package before this one, stacks of memory stood around the chip, and a road led to them. Both are gone. What is left is [[the chip|chip]], and a few [[ways to its neighbours|links]].',
        'See what was given up. Today\'s package keeps {holds} in its stacks. This one keeps {flowHolds}, all on the chip. Less than one hundredth, and nowhere to put more. That is why it takes {flowLeast}, at the least, to hold one mind.',
        'Something came back for it, too. No thin chips have to be piled up, and no silicon has to be laid under them. And the heat, which had one roof over a whole mind before, has {chips} now, a roof for each: at work such a chip gets about {flowWarm} warm, by our sum.'
      ],
      asks: ['Where does the memory lie now?', 'How many of these does it take?', 'What stood here before?'],
      keeps: 'That there is no memory beside the chip, and how much it holds.',
      guess: 'How the ways to its neighbours run, and that it has as good a cooler as today\'s package.'
    },
    chip: {
      name: 'Memory in strips',
      lead: 'Numbers cross the whole chip, and every strip does its part.',
      body: [
        'On today\'s chip many small blocks stand side by side, and each fetches for itself. Here the whole chip is one single block. Its parts stand in strips: [[adders]], [[memory]], adders, memory, adders. Numbers run [[straight across|lanes]] from edge to edge, and each strip does its part as they pass.',
        'So no number has to be called for. What passes where, and at which beat, was all worked out before.',
        'And because the memory lies all over the chip, all of it can be read at once: {flowInside} TB a second, where the road of today\'s package brings {flowRoad}. But memory made of a chip\'s own switches is large. {flowHolds} is all that fits beside the adders.',
        'These chips came from an older line than today\'s, of {flowLine}. A newer one of the kind holds {nextHolds}, still nowhere near a mind.'
      ],
      turn: 'Follow one number from edge to edge. How often is it used on its way, and how often is it fetched?',
      asks: ['What happens in one lane?', 'Where does a number go from here?', 'How is today\'s chip laid out?'],
      keeps: 'That memory and adders stand in strips, that numbers cross all of them, and how large the chip is.',
      guess: 'How many strips there are, how wide each is, and so how much of the chip is memory. Nobody publishes that.'
    },
    blocks: {
      name: 'Handed on, never fetched',
      lead: 'What was learned lies still. What is being worked out passes by.',
      body: [
        'Behind every [[adder]] lies [[something the mind has learned|learned]], and it never leaves. From the left comes [[what has been worked out so far|passes]]. The adder takes both, adds its share, and hands the result to its neighbour.',
        'In today\'s machine a learned number crosses the road, is used, and is forgotten. For the next word it crosses again. Here only the sum moves, and only as far as the next adder.',
        'Think of people in a row, handing buckets to a fire. Nobody runs. But if no bucket comes in at the front, the whole row stands with empty hands, and so does every row after it.'
      ],
      turn: 'Pull {answers} up. What happens to the pauses, in which nobody here has anything to do?',
      asks: ['What is one of these adders made of?', 'And if one of them stops?', 'How does today\'s block do it?'],
      keeps: 'That what was learned stays where it is, and that each adder hands on only to its neighbour.',
      guess: 'How the lanes lie, how many adders stand in one, and the time: slowed down very far. A real adder has many learned numbers in reach, not one.'
    },
    gate: {
      name: 'The same gate',
      lead: 'Still on, unless both. It does not know where its numbers come from.',
      body: [
        'A gate looks at its [[two wires|inputs]] and decides, [[one way or the other|out]]. Whether a number came from far away or from right beside it is all the same to it.',
        'It is not the gates that make this machine quick. It is that they never have to be waited for with empty hands, as long as there is something to work out.'
      ],
      asks: ['What does a switch have to be like here?', 'How does a gate work?'],
      keeps: 'What the gate decides.',
      guess: 'That it is no different from a gate in today\'s big chip.'
    },
    switch: {
      name: 'An older switch will do',
      lead: 'You see today\'s switch. The chips we count with had older ones.',
      body: [
        'The figures of this machine come from chips made in a line of {flowLine}. Their switches are years older than those of today\'s machine, and larger. For a single reader they write {timesFlows} times as fast all the same.',
        'So a new machine need not begin down here. This one changed the way through all its layers, and left the switch as it was. A finer one would help it too, but by making room: more memory would fit on every chip.'
      ],
      asks: ['Is anything different in the silicon?', 'Which machine did have trouble here?'],
      keeps: 'That the figures come from an older line than today\'s.',
      guess: 'That the switch of a newer line would do the same work here.'
    },
    atom: {
      name: 'One recipe again',
      lead: 'Here the same silicon remembers and adds.',
      body: [
        'In the two machines that brought them together, memory and adders came from two recipes, one made to keep and one made to hurry. Here both are cooked in the same [[silicon]], with the same few [[guests|other]].',
        'Memory of this kind is made of ordinary switches that hold each other in place. It answers at once and need not be written anew all the time. But several of them have to stand together for a single digit, and that is why so little fits.'
      ],
      asks: ['And what is all this for?', 'What did two recipes do?'],
      keeps: 'That memory and adders are made of the same thing.',
      guess: 'That both come from exactly one recipe. A real line mixes a few.'
    }
  },
  labels: {
    machine: { chips: 'every chip', group: 'one layer', answer: 'a word' },
    package: { chip: 'the chip', empty: 'no memory here', links: 'to the next chip' },
    chip: { memory: 'memory', adders: 'adders', lanes: 'straight across', ...inside.labels.chip },
    blocks: { learned: 'learned, and stays', adder: 'an adder', passes: 'passed on', out: 'to the next group', ...inside.labels.blocks }
  },
  inside: { chip: { larger: inside.chip }, blocks: { larger: inside.blocks } },
  field: inside.field,
  chain: inside.chain,
  parts: {
    machine: {
      chips: { name: 'every chip', line: 'There are {flowChips}, all switched on. Blue ones work, pale ones wait.' },
      group: { name: 'the chips for one layer', line: '{flowEach} of them hold one layer of the mind.' },
      answer: { name: 'a word on its way', line: 'It is only ever in one group. There are {realLayers} to go through.' },
      chip: { name: 'one chip', line: 'It holds {flowHolds} of the mind, and nothing else.' }
    },
    package: {
      chip: { name: 'the chip', line: 'All there is. It remembers and adds.' },
      empty: { name: 'no memory here', line: 'In today\'s package a stack of memory stands here.' },
      links: { name: 'the ways to its neighbours', line: 'From one chip to the next in {flowHop}.' },
      die: { name: 'inside the chip', line: 'Memory and adders, in strips.' }
    },
    chip: {
      memory: { name: 'the memory', line: 'A small piece of the mind, spread over the whole chip.' },
      adders: { name: 'the adders', line: 'A number is used here as it passes.' },
      lanes: { name: 'the lanes', line: 'Numbers run from edge to edge, and never turn back.' },
      part: { name: 'a few lanes', line: 'Adders in a row, and what they know behind them.' },
      ...inside.parts.chip
    },
    blocks: {
      learned: { name: 'what was learned', line: 'It lies behind its adder and never leaves.' },
      adder: { name: 'an adder', line: 'It takes what comes, adds its share, and hands it on.' },
      passes: { name: 'what is passed on', line: 'The sum so far. It goes one step at a time.' },
      out: { name: 'the way out', line: 'From here to the next group of adders.' },
      gate: { name: 'a few gates', line: 'An adder here is made of the same gates as anywhere.' },
      ...inside.parts.blocks
    }
  }
};
