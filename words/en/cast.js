/* The words of one machine, in English: a mind cast in metal. As in words/en/adds.js: `says` holds what the whole of it and each
   layer says; the rest only what is other than today's. `takes`, read from the top, is one chain of reasons. Strings only. */
export default {
  rail: 'Mind in metal',
  line: 'what a mind has learned, laid as wire in a chip',
  whatIf: 'And if the mind were the chip?',
  old: 'It gets old: nothing of what it knows can change.',
  full: 'No room for the others: what they said has to lie on the chips.',
  sums: 'Even with everything in place, going through takes longest.',
  talk: 'Going from chip to chip takes longest.',
  lines: {
    mind: 'one mind that stays, and the better ones that come',
    machine: 'a few chips in a row, and nothing else',
    package: 'one chip on a card, cooled by air',
    chip: 'the same for every mind, but for two layers of wire',
    blocks: 'numbers that are wires, there or left out'
  },
  takes: {
    mind: { much: 'never changed', of: 'from the day it is cast' },
    machine: { much: '{castAll}', of: 'and the mind is on them' },
    package: { much: 'no memory', of: 'to be read, or cooled' },
    chip: { much: '{castAnew} layers', of: 'of about a hundred are the mind' },
    blocks: { much: 'a wire', of: 'for what is a number elsewhere' }
  },
  down: {
    mind: 'The machine it lies in',
    machine: 'One of its chips, on a card',
    package: 'The chip, with two layers lifted off',
    chip: 'A few numbers out of those layers',
    blocks: 'A few gates that work with one of them'
  },
  says: {
    whole: {
      name: 'A mind cast in metal',
      lead: 'All it has learned is wire.',
      body: [
        'In every machine so far the mind is something kept: in a memory, beside the adders or among them. It has to be fetched, or at least held. But what a mind has learned does not change while it speaks. So why keep it at all? Why not build it?',
        'That is this machine. A factory makes chips that are the same for every mind, and in the end lays {castAnew} layers of wire that are the numbers of one. {castAll} hold ours. Nothing is brought, and a word is through in {castMs}: {castWhole} words a second, where today\'s machine writes {allToday}.',
        'Now the price, and it is one no other machine pays. The mind can never be changed. When the chips come, what they know is already {castMakes} old, for so long does the making take. {castNewerFirst} by then. And every other machine reads the new one in within minutes.',
        'So how long does one keep it? In the first month a million words cost {castCostFirst}, for few words have paid for the chips. After a year it is {castCostYear}. Who waits, pays little and talks to an old mind. Who makes it anew at once, pays each time.',
        'One such chip was built, with a mind a quarter as large as ours, and it wrote more than 16,000 words a second for one reader. That is what its makers say, and a newspaper that tried it saw nearly as many. From that one we worked out ours.'
      ],
      turn: 'Go to the Mind and move the months on. When would you have it made anew?',
      asks: ['Which better minds have come since?', 'Where on the chip is the mind?', 'Which machine fetches nothing, and can still learn?'],
      keeps: 'That nothing is fetched, that the mind cannot be changed, and that one law judges every machine.',
      guess: 'How fast it is with a mind as large as ours. That answers take turns. And the price of a chip, worked back from what its makers say a word costs.'
    },
    mind: {
      name: 'A mind that stays as it is',
      lead: 'Better ones come. It cannot take them in.',
      body: [
        'At the left stands [[our mind|ours]], in metal. It is the same one all the other machines speak with, on the day it was cast. Along the strip the months go by, and [[every better mind|later]] of its size stands where it came. The [[frame|now]] is the day it is now. Move it.',
        'The first {castKnown} are real. Ours came out on 2 April 2026, and the first better one just {castFirst} days later, long before a chip could be made. By the end of that year there were {castKnown}. Those after them, in grey, nobody knows yet: they come as often, and get as much better, as the ones before.',
        'Now {castSince}. What it knows is {castAge} old, and {castNewer} come. The blue one is what every other machine speaks with by now.',
        'Is an old mind a bad one? For some work it does not matter: a word it could spell, it can still spell. But it will not hear of anything that happened since, and it will make the same mistakes on its last day as on its first.'
      ],
      turn: 'Move the frame until you would no longer want to ask this mind. How many months is that, and what does a word cost there?',
      asks: ['What does it lie in?', 'How is a number made of wire?', 'How does the same mind look from inside?'],
      keeps: 'On which day each of the first {castKnown} came, and that each did better than all before it.',
      guess: 'Those in grey. And how high they stand: better means more points in a row of tests, and how much that is worth, no test says. The green is drawn: it is not the metal that gets old.'
    },
    machine: {
      name: 'Four chips, and that is all',
      lead: 'A word runs through, and the next begins.',
      body: [
        'Where numbers flow, 300 chips hold one mind, for each has room for so little. Here [[four|chips]] do. A wire takes far less room than a cell of memory, so {castHolds} numbers fit on each.',
        '[[A word|answer]] goes through all of them in {castMs}, and [[comes out|out]]. Here it is slowed down very far. Faster than anybody can read, so who needs that? Another machine does, which asks and reads and asks again. And whoever has a mind think for a long time before it answers.',
        'What each answer has said has to lie on the chips too, in the small part of them that can be written. That is room for {castRoom} at once. Whoever else asks stands in line.',
        'A far larger mind, of {castLarge} numbers, would take about {castLargeChips} such chips. Nobody has built that. Its makers let a computer play it through.'
      ],
      turn: 'Ask for more answers, now {answers}. What does each reader get then, and what do all of them get together?',
      asks: ['What is one of these chips like?', 'And when a better mind comes?', 'What did it take before, with nothing fetched?'],
      keeps: 'How many chips our mind takes, and that nothing stands beside them.',
      guess: 'That answers take turns, for nobody says how many can be written at once. And how much of a chip can be written: we took half of the switches that hold no number.'
    },
    package: {
      name: 'One chip on a card',
      lead: 'No memory, no silicon under it, nothing piled.',
      body: [
        '[[The chip|chip]] is about as large as today\'s. Around it is what today\'s package is dear for, or rather, it is not: [[no memory|empty]], and so no road to it, and nothing that has to be joined.',
        'It takes about {castPower}, less than half of what today\'s package may take, and air is enough to cool it. Ten of these cards stand in one ordinary box.',
        'And when a new mind is wanted, this card is of no use to anybody. In today\'s package only what lies in the memory would change.'
      ],
      asks: ['What in the chip is the mind?', 'Who else has no memory beside the chip?', 'What stands here today?'],
      keeps: 'That there is no memory beside the chip, how large the chip is, and what it takes.',
      guess: 'How the ways to its neighbours run. The card that was built holds a whole small mind, and has no need of any.'
    },
    chip: {
      name: 'The same chip, but for two layers',
      lead: 'Lifted off it: the mind.',
      body: [
        'A chip is made in about a hundred layers, and it takes months. Here [[nearly all of them|same]] are the same, whatever mind it is to be. Such chips can lie in the factory, nearly done, and wait.',
        'Then a mind comes. Its numbers are laid in [[two layers of wire|metal]], these two, and in about {castMakes} the chips are there. It is like a book: paper, ink and binding stay the same, and only the letters are set anew.',
        'One [[part|writes]] can be written like any memory. What the answers have said lies there, and small additions to the mind. So it is not quite deaf. But what it once learned is not touched by that.'
      ],
      turn: 'Ask for more answers and look at the part that can be written. When is it full?',
      asks: ['How is a number made of wire?', 'How soon is such a mind old?', 'What does today\'s chip do with its room?'],
      keeps: 'That two layers are made for one mind, and all others for any.',
      guess: 'Where these layers lie, how the wires in them run, and where the part is that can be written.'
    },
    blocks: {
      name: 'A number made of wire',
      lead: 'There, or left out. It is never read, it only answers.',
      body: [
        'Each short row of wires is [[a number|number]] out of the mind, four digits long: where a digit is one [[a wire|number]] was laid, and where it is zero, none. That was decided in the factory.',
        '[[What is being worked out|comes]] runs along above. Where it comes by, the number answers at once: it lets through its own share. All these shares fall into [[the sum|sum]]. So a number is remembered and multiplied in one and the same place, and nobody had to ask for it.',
        'Wire needs no power to stay. Memory in today\'s machine has to be written anew many times a second, or it forgets. This one could lie in a drawer for years, and would know it all.'
      ],
      turn: 'Look for a number with no wire at all. What does it let through?',
      asks: ['What works with such a number?', 'How is it when a number lies beside its adder?', 'How does today\'s block get a number?'],
      keeps: 'That a number is laid as wire and used where it lies.',
      guess: 'Nearly all of the picture. Its makers say that one switch holds a number of four digits and multiplies by it, and will not say how. One wire for each digit is ours.'
    },
    gate: {
      name: 'A gate that knows its number',
      lead: 'One of its wires may never change again.',
      body: [
        'A gate looks at its [[two wires|inputs]] and decides, [[one way or the other|out]]. In every other machine both of them change all the time.',
        'Where a mind is cast, some gates have a wire that was fixed in the factory. Then half of their work is already done, and often a gate can be left out altogether. That is why there is so much room.'
      ],
      asks: ['What does a switch have to be like here?', 'How does a gate work?'],
      keeps: 'What the gate decides.',
      guess: 'That such gates stand here. Its makers only say that all of it is counted in ones and zeros.'
    },
    switch: {
      name: 'It needs no new switch',
      lead: 'You see today\'s. The chip that was built has older ones, of {castLine}.',
      body: [
        'You see today\'s switch. The one in that chip is some years older, and it does not matter much: what this machine wins, it wins in the wires above.',
        'A new line would make it smaller, and a larger mind would find room. But the first step would be the same: lay the wires, and never touch them again.'
      ],
      asks: ['Is the silicon another one?', 'Which machine has trouble with its switches?'],
      keeps: 'Which line the chip came from.',
      guess: 'That today\'s switch would serve as well.'
    },
    atom: {
      name: 'The same silicon',
      lead: 'Nothing is remembered down here.',
      body: [
        'In memory, a digit is a handful of electrons that must not get away. Here it is a piece of metal a few hundred atoms wide, above the [[silicon]]. It will still be there when nobody knows what it was for.',
        'So the smallest thing in this machine lasts longest. And what it was made to know is the first thing to be out of date.'
      ],
      asks: ['And what is all this for?', 'How do electrons get away?'],
      keeps: 'That a digit here is metal and not a charge.',
      guess: 'How wide such a wire is: nobody says in which layers they lie.'
    }
  },
  labels: {
    mind: { ours: 'ours, in metal', later: 'better, and come since', now: 'the day it is now' },
    machine: { chips: 'all its chips', answer: 'a word', out: 'what is written' },
    package: { chip: 'the chip', empty: 'no memory here', links: 'to the next chip' },
    chip: { metal: 'the mind', same: 'the same for every mind', writes: 'can be written' },
    blocks: { number: 'a number', comes: 'comes by', sum: 'the sum' }
  },
  parts: {
    mind: {
      ours: { name: 'our mind, in metal', line: 'What it knows is {castAge} old, and stays as it is.' },
      later: { name: 'the better ones', line: '{castNewer} come since. Each stands on its day.' },
      now: { name: 'the day it is now', line: 'Move it, and the months go by.' },
      chips: { name: 'the machine', line: '{castAll}, and this one mind on them.' }
    },
    machine: {
      chips: { name: 'its chips', line: 'The whole machine: {castAll}.' },
      answer: { name: 'a word on its way', line: 'Through all the chips in {castMs}.' },
      out: { name: 'what is written', line: '{castWhole} words a second, for all who ask.' },
      chip: { name: 'one chip', line: '{castHolds} numbers of the mind lie on it.' }
    },
    package: {
      chip: { name: 'the chip', line: 'All there is. It takes about {castPower}.' },
      empty: { name: 'no memory here', line: 'In today\'s package a stack of memory stands here.' },
      links: { name: 'the ways to its neighbours', line: 'A word comes in here, and goes on there.' },
      die: { name: 'inside the chip', line: 'Two layers of it are the mind.' }
    },
    chip: {
      metal: { name: 'the mind', line: 'Two layers of wire, laid for this one mind.' },
      same: { name: 'the same for every mind', line: 'Made beforehand. It waits for its two layers.' },
      writes: { name: 'what can be written', line: 'Room for what {castRoom} have said.' },
      part: { name: 'a few numbers', line: 'A piece of the two layers, from close.' }
    },
    blocks: {
      number: { name: 'a number', line: 'Four digits: a wire, or none.' },
      comes: { name: 'what comes by', line: 'It runs along above, and every number answers.' },
      sum: { name: 'the sum', line: 'All the answers fall into it.' },
      gate: { name: 'a few gates', line: 'They work with one number, and always the same.' }
    }
  }
};
