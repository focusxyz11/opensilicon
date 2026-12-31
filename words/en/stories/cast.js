/* The stories of the things of one machine, layer by layer, in English: a mind cast in metal. As in words/en/stories/adds.js. */
export default {
  mind: {
    ours: { is: 'The mind that all the machines here speak with, cast on the day it came out.', now: 'Now {castSince}. What it knows is {castAge} old.', without: 'The chips would be like all others in the factory, and know nothing.', try: 'Move [[the day|now]] on. What changes in it?', guess: 'That it turns green. Real metal in a chip stays bright: what gets old is what the mind knows.' },
    later: { is: 'Minds of the same size that did better in the tests than all before them, each on the day it came. The blue one is the newest.', now: '{castNewer} come. Every other machine reads the blue one in within minutes.', without: 'If none came, [[a mind in metal|ours]] would be the best machine there is, for good.', try: 'How long until the next one comes?', guess: 'The grey ones, which nobody knows yet, and how high all of them stand.' },
    now: { is: 'Today, wherever you put it: up to two years after the chips were made.', now: 'Now {castSince}. A million words have cost {castCost} so far.', without: 'Without time, [[a mind in metal|ours]] would have no trouble at all.', try: 'Move it on. When would you have a new one made, and what has a word cost by then?' },
    chips: { is: 'The layer below, seen from here: the chips [[this mind|ours]] lies in.', now: 'They came {castMakes} after the mind did.', without: 'The mind would be a long list of numbers, and could not say a word.' }
  },
  machine: {
    chips: { is: 'Everything there is of this machine. None stands for others: count them.', now: 'Each holds {castHolds} numbers. In today’s machine they lie in memory beside the chip.', without: 'Take one away, and a quarter of the mind is gone. [[A word|answer]] could not get through.', guess: 'That a mind can be cut into four without losing time. The one that was built lies on a single chip.' },
    answer: { is: 'A word that is being worked out. It has to go through [[all the chips|chips]] once.', now: 'It takes {castMs}. Here it is slowed down more than ten thousand times.', without: 'Nothing would [[come out|out]].', try: 'Ask for more. Does a word go faster then, or only wait longer?' },
    out: { is: 'Words, one after another, for all who asked.', now: '{castWhole} a second in all, so {castEach} for each. The ones of one reader are darker.', without: 'All that work in [[the chips|chips]] would have been for nobody.', try: 'Ask for more answers. How much of this is still yours?', guess: 'That they get their words in turn, one each.' },
    chip: { is: 'One of [[the four|chips]], on a card of its own.', now: 'It takes about {castPower}, whether it writes or waits.', without: 'A piece of the mind would be missing.', guess: 'That it takes as much while it waits.' }
  },
  package: {
    chip: { is: 'A single chip, and the mind is in it. Nothing has to be read into it when it is switched on.', size: '815 mm², as large as today’s.', now: 'It takes about {castPower}, and gets about {castWarm} warm, by our sum.', without: 'Only a card would be left, and [[a way in and out|links]].', guess: 'How warm it gets: with as good a cooler as today’s.' },
    empty: { is: 'The place where a stack of memory stands in today’s package.', now: 'Nothing has to stand here, for [[the chip|chip]] fetches nothing.', without: 'With memory here it could take in a new mind. And it would have to fetch it, number by number.' },
    links: { is: 'The way in, and the way out to the next chip.', now: 'What passes is little: only what has been worked out of a word so far.', without: 'Each [[chip]] would know a quarter of a mind, and could tell nobody.', guess: 'How they run. The chip that was built needs none.' },
    die: { is: '[[The chip|chip]] under its lid.', now: 'About a hundred layers lie on each other in it.', without: 'There would be no mind here.' }
  },
  chip: {
    metal: { is: 'Two of the layers of wire. How they run is what the mind has learned.', now: 'Nobody can change them. Their mind is {castAge} old.', without: '[[The rest of the chip|same]] would work, and know nothing. That is how it waits in the factory.', try: 'Move the months on. What happens to it?', guess: 'Which two layers it is, and how the wires run.' },
    same: { is: 'Switches, and all the other layers of wire. They are the same, whatever mind comes over them.', now: 'It lights up as a word runs through. Everything works, and nothing is fetched.', without: '[[The two layers|metal]] would be a pattern in metal, and could not add two numbers.', guess: 'How it is divided.' },
    writes: { is: 'Ordinary memory, a little of it. What an answer has said so far lies here.', now: 'There is room for {castRoom}, and {castNow} here now.', without: '[[The mind|metal]] would know all it ever learned, and not the word it has just said.', try: 'Ask for more answers until it is full.', guess: 'How much of it there is. Its makers do not say.' },
    part: { is: 'A piece of [[the two layers|metal]].', now: 'A few numbers out of {castHolds} that lie on this chip.', without: 'A few numbers would be zero, and hardly anybody would notice.' }
  },
  blocks: {
    number: { is: 'Something the mind has learned: four digits, each a wire that was laid, or left out.', now: 'It answers whenever [[something comes by|comes]]. It cannot be read, and need not be.', without: 'It would let nothing through, as if it were zero.', try: 'Move the months on. Does any of these numbers change?', guess: 'One wire for each digit. How it is really done is a secret of its makers.' },
    comes: { is: 'What has been worked out of a word so far. It comes past all the numbers of its row.', now: 'It meets eight of them in each row here, one after another.', without: '[[The numbers|number]] would stand there and never be asked.', guess: 'That it passes one after another. It may well meet many at once.' },
    sum: { is: 'Here what all [[the numbers|number]] gave comes together.', now: 'It grows with every number that is passed, and goes on to the next layer of the mind.', without: 'There would be a thousand small answers and no large one.', guess: 'How large it is drawn.' },
    gate: { is: 'A few gates under [[one of the numbers|number]].', now: 'One of the two things they compare never changes.', without: 'This number could not be asked.', guess: 'That gates of this kind stand here.' }
  }
};
