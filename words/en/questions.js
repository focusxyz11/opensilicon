/* The big questions, in English. Who says what is told under them: engines/data/facts.js, topic questions. For each:
   short, the question in a line, for lists; ask, the question itself, in the owner's words; stands, why it is one; drag, what the hand does on its picture; dare, the challenge its engine judges, and won, what is said when it is met; reads, what the measures under the picture
   are; labels, words on the picture; chip, ai, beyond, where else it bites; open, what is still open; guess, what in the
   picture is ours. No answer stands here. {score} is what the visitor reached. */

export default {
  perfect: {
    short: 'Why does a perfect design fail?', ask: 'Why does a perfect design fail in the real world?',
    stands: 'A design is an idea. A chip is a thing. What goes wrong lives in between.',
    drag: 'Pull the tick, the chips or the cut. Click a chip.',
    dare: 'Run the chips 1.15 times as fast, with 99 of 100 in time.',
    won: 'In time. It took {score}. Was it worth that?',
    lost: 'Not yet: the number in red is not good enough.',
    reads: { late: 'of {n} are late', clock: 'the clock', energy: "of today's energy" },
    labels: { wafer: 'one drawing, no two alike', same: 'the same chips', cut: 'the cut', early: 'early', late: 'late', tick: 'the tick', goal: '{n}×', gave: '{energy} of the energy, and leaves {copies} chips' },
    chip: 'On paper every switch is the same. The factory makes billions that each differ a little, and all must wait for the slowest.',
    ai: 'While Meta trained an AI on 16,384 chips, the work broke off without warning 419 times in 54 days. What is rare for one chip is daily for so many.',
    beyond: 'A bridge that sways, a medicine that fails, a law that backfires: each was right on paper.',
    open: 'How small can a part be made and still come out as a copy, and not as a one-off?',
    more: {
      hard: 'All the chips in the picture come from one drawing. A chip is late when its slowest part is not done by the next tick of the clock. At the speed they were drawn for, {drawn} of {all} are late. Run them a tenth faster, and it is {tenth}. None of them was drawn wrong.',
      chip: 'How different do they come out? One test chip had {cores} cores, small computers that were all drawn alike. The fastest core was {high}% faster than the slowest. At a low voltage, where a chip needs least energy, it was {low}%.\nSo makers plan for parts that come out wrong. Today’s chip has {made} cores on it, and only {on} of them are switched on when it is sold. That way a chip with a fault in one of its cores can still be used. Go down to the Atom, and you see how small a difference is enough: one foreign atom more or less.',
      ai: 'That is once every {hours} hours. In {machines} of a hundred breaks the machines were blamed, and not the programs that ran on them. Nobody could plan the breaks away, so the work itself was built to break off and begin again. In all that time people had to step in only {helped} times.',
      beyond: 'The bridge over the Tacoma Narrows stood for four months in 1940. It fell in a wind of {wind} miles an hour, though it was made for far stronger ones. Its makers had counted on a wind that pushes steadily from the side. They had not counted on the bridge twisting, and on the wind twisting it further and further.\nLiving things do not keep to a drawing. In 2004, {versions} million versions of one small nerve circuit of a lobster were worked out, with some parts stronger and others weaker in each. One in {rhythm} still kept about the right rhythm. And in living animals, the same part can be {least} to {most} times as strong in one as in another. What would it take to draw a chip like that?'
    },
    guess: 'We made up how much the chips differ, where on the round plate the slow ones lie, and how much a higher voltage helps. Factories do not publish that.'
  },
  digital: {
    short: 'Where do 0 and 1 end?', ask: 'Where does the digital world end and the physical begin?',
    stands: 'A 0 and a 1 are an agreement about a messy, moving world.',
    drag: 'Pull the blue grips.',
    dare: 'Fewer than 1 bit in 500 misread, on 80% of the energy.',
    won: 'Clean, on {score}. Would you trust your bank account to it?',
    lost: 'Not yet. Is it the errors or the energy?',
    reads: { wrong: 'misread', energy: 'of the energy', pace: 'of the speed' },
    labels: { one: 'read as 1', zero: 'read as 0', wire: 'the wire, as it is', bits: 'the bits', beside: 'a neighbour wire', swing: 'strength', time: 'time for each', gave: '{energy} energy at {pace} speed' },
    chip: 'No wire carries a 1. It carries a voltage, shaken by heat, that a circuit agrees to call a 1. To keep it clear of the shaking takes energy.',
    ai: 'An AI adds up thousands of numbers. One that is a little off hardly shows. How exact must each one be?',
    beyond: 'A medical test, a speed limit, a pass mark: wherever something smooth becomes a yes or a no, somebody has drawn a line.',
    open: 'If a bit may be a little wrong, who decides how wrong?',
    more: {
      hard: 'Heat shakes the voltage on every wire. So a 0 and a 1 are kept apart, with a line halfway between. On the wire that you can try below, at full strength, one bit in {plain} is still read wrong. With half the energy it is one in {half}, with twice as much one in {twice}. Mistakes get rarer, but they never end.',
      chip: 'Look at the Gate. A voltage that comes in a little low goes out at full strength again. So at every step it is made a clear 0 or 1 anew, and small shakes do not add up.\nBut the world finds other ways in. On a mountain in the Alps, {high} m up, bits in a memory turned from 0 to 1 or back about {more} times as often as under {rock} m of rock, where rays from space hardly reach. Even under the rock some did: a few atoms in the chips themselves fall apart.\nThere are memories that add by letting electric currents flow together. They give up the line. There the current itself is the number, and every shake is in the sum.',
      ai: 'In 2024 a language model was trained in which nearly every number was −1, 0 or 1. With {size} billion of them it guessed the next word about as well as a twin that had {full} bits for each number.\nOthers took a finished model of {whole} billion numbers and set a single one of them to nought. It wrote nonsense. Setting {others} other large ones to nought hardly showed.',
      beyond: 'In England, a grade C in English at sixteen was such a line. Pupils who came out just below it knew about as much as those just above. Yet at least {fewer} fewer in a hundred of them went on to a higher course.\nPut the question to a brain. A nerve cell fires or it does not, which sounds like a 1 and a 0. But when a cell of a ferret was already close to firing, the same pulse often worked about {stronger}% more strongly on the next cell. And in a rat, the contacts between nerve cells come in at least {steps} sizes that can be told apart. Where in there would you draw the line?'
    },
    guess: 'Where you try it, the shaking is drawn far larger than on a real wire, so that you can see it. So is the pull of the wire beside it.'
  },
  whole: {
    short: 'Can a whole be more reliable than its parts?', ask: 'How can a whole be more reliable than its parts?',
    stands: 'Nothing reliable is made of reliable parts.',
    drag: 'Pull the blue dots. Click a part to break it.',
    dare: 'Break a part for good. Let the whole be wrong once in a hundred, or less.',
    won: '{score}. And who checks the counters?',
    lost: 'Not yet: the whole is wrong too often.',
    reads: { whole: 'the whole is wrong', part: 'one part is wrong', price: 'the price, in plain parts' },
    labels: { better: 'better parts', more: 'more parts', tries: '{n} tries', wrong: 'the whole was wrong', counter: 'vote counter: pull for more', count: 'votes: pull for more', counters: 'vote counters', eight: 'a machine of eight chips', carry: "an adder's carry", break: 'Good enough, as long as every part works.', tied: 'Not yet: {n} of {all} parts fail with one supply.', tiedAll: 'Not yet: all {all} parts fail with one supply.', worse: 'Worse: {supplies} supplies fail more often. One took {n} of {all} parts.', worseMore: 'Worse: {supplies} supplies fail more often. {n} fell with one, and {more} alone.', miscount: 'Not yet: the vote counter is wrong too often.', drag: 'Pull the dots. Break a part, or cut the supply.', one: 'one supply', supplies: '{n} supplies', gave: 'It took {n} parts, for the price of {price} plain ones' },
    chip: 'Memory keeps a few extra bits as a check. When one bit goes wrong, they show which one, and it is put right.',
    ai: 'A language model is sometimes wrong. If it says the same nine times in ten, is it right?',
    beyond: 'Cells die and the body lives. People make mistakes, and together they can decide well, or badly.',
    open: 'What if all the parts are wrong in the same way?',
    more: {
      hard: 'One thing to try is to let parts vote. Say each is wrong one time in {part}. With three of them the whole is wrong about {three} times in a hundred. With nine it is wrong once in some {nine}. But that holds only while each goes wrong by itself. Let all nine hang on one power supply that fails {fails} times in a hundred, and the whole is wrong {tied} times in a hundred again, however many parts there are.\nThe mathematician John von Neumann also found a limit. If parts are wrong more often than about one time in {sixth}, votes of three no longer help. For the one who counts the votes is such a part, too.',
      chip: 'How often is a bit put right? Google watched its machines for two and a half years. In a year about a third of them had a wrong bit that the check put right. In {left}% two or more bits were wrong at once, and the check could only say so.\nIn the picture, eight bits stand in a row, and four extra ones guard them. A bit that went wrong is red. One that was put right is gold. When two are wrong, the guards turn grey, for they cannot say which. Round them lie a hundred tries, and the red ones were lost.\nIn this lab, look at the Machine: many parts there hang on one power supply. And look at the Block, where numbers are added: one wrong carry from one digit to the next spoils the whole sum.',
      ai: 'In 2022 one model was given sums from school. When it answered once, {once} in a hundred were right. When it answered {times} times and the most common answer counted, it was {often}. But all {times} answers come from one mind. What it learned wrongly, it has learned wrongly for all of them.',
      beyond: 'Put the same question to a brain. In the outer layer of a rat’s brain, one contact between two nerve cells lets a pulse through only {contact} times in a hundred. But two cells are joined by several contacts, and a pulse gets lost only {missed} times in a hundred.\nAnd put it to people. In 1986 a group had {programs} programs written for one task, each by somebody alone. In a million tests, two or more of them failed in the same test {together} times. If each had failed by itself, it would have been {chance}. Still, three of them voting did about {less} times better than one alone. So how does one find parts that are wrong in different ways?'
    },
    guess: 'Where you try it, we set what better parts and supplies cost, and how often a counter or a supply fails. We also assume that nothing goes wrong when the counters themselves are read.'
  },
  physics: {
    short: 'Fight physics, or let it compute?', ask: 'Fight physics to keep logic exact, or let physical law compute?',
    stands: 'We force matter to behave like logic. It could also just settle the sum itself.',
    drag: 'Open or close the six small gates. The big handle shakes everything.',
    dare: 'Shake it by 10% or more, and keep the sum within 5% on average.',
    won: 'It took {score}. Close enough?',
    lost: 'Not yet: the sum is too far off.',
    reads: { matter: 'off, on average', noise: 'of shaking', current: 'of all the current' },
    labels: { gates: 'drag each gate', shaking: 'shake it all', matter: 'their sum, {n} tries', good: 'within 5%', mean: 'on average', bits: 'the same in 0 and 1', together: 'some shaking is shared', calm: 'Not yet: shake it by 10% or more.', gave: '{n} of the current' },
    chip: '0 and 1 are kept far apart in voltage, so that shaking hardly ever mixes them up. Every flip pays for that.',
    ai: 'Currents that meet in a wire add themselves up. AI can live with small errors, so an old idea is back.',
    beyond: 'Cells decide with jostling chemistry, and copy their DNA almost without error.',
    open: 'Which answers must be exact, and which only have to be good?',
    more: {
      hard: 'The cord in the picture runs over six yellow wheels, and its pen draws their sum. Shake each wheel by {little}% of its reach, and the sum is about {off}% off. Shake them three times as hard, and it is {far}%. Now shake a single bit in the same two ways. At first a 0 is taken for a 1, or a 1 for a 0, once in {rare} times. Shaken three times as hard, it is once in {often}.',
      chip: 'At the Switch a crowd of electrons is made to say only yes or no. IBM built a chip of 64 blocks. In each, matter does the sum itself, with no gate. Each of its {holds} million numbers is how well four specks of glass conduct, and currents that meet add up. It uses all of them at once, in {step} billionths of a second. Shown small pictures, it named {right}% rightly. Exact sums reach {exact}%.',
      ai: 'How far off may a sum be? In a simulation, with every sum {nine} thousandths off, a mind kept nine tenths of what it could do. With {sound} thousandths, hardly an answer was right. Yet not one of them was gibberish.',
      beyond: 'From {from} to {to}, the tide tables of the United States came from a machine like the one that this page begins with. It added {waves} waves on a chain.\nMatter does not always find the best answer, though. One scientist dipped glass plates with pegs between them into soapy water. The film should span the pegs by the shortest net. With three or four pegs it usually did, though not always. With more it was less sure.\nA living cell builds its proteins in a jostling crowd. In a bacterium about one link in {link} is wrong. When the builders are more exact than usual, the bacterium grows more slowly. How good is good enough, and who decides it in a cell?'
    },
    guess: 'We gave the sum eight bits, and let the same shaking act on both ways. How much of it the currents share on your second visit is ours too. The 48 tries stand for very many.'
  },
  geometry: {
    short: 'Can parts be close, and stay cool?', ask: 'Is the ceiling of intelligence fundamentally a geometry problem: packing parts close to communicate, while spreading them apart to stay cool?',
    stands: 'To think together, parts must be close. To stay cool, apart.',
    bets: { today: 'This machine puts memory beside the chip.', adds: 'It went closest of all, and its switches are slow.', beneath: 'It went close, and now it is too warm.' },
    drag: 'Pull it wide, lift it into layers, push coolant in.',
    dare: 'Twice the parts, and trips and heat at most a tenth above today.',
    won: '{score}. What does each of those cost to build?',
    lost: 'Not yet.',
    reads: { trip: 'as long a trip', heat: 'as hot at worst', room: 'as much room' },
    labels: { coolant: 'coolant', trip: 'trips between parts', twice: 'twice today\'s parts', busy: 'some work harder', drag: 'Pull it wide, lift it, cool it, move the hard work.', far: 'Cool enough. The trips are too long.', hot: 'Close enough. It is too hot.', farHot: 'Trips too long, and too hot.', took: 'Layers: {sheets}, streams: {streams}, room: {room}' },
    chip: 'Moving a number across a chip costs far more than computing with it. So memory and logic are packed closer, and packed parts trap heat.',
    ai: 'AI machines are held back less by their switches than by moving data and removing heat. Whole buildings are laid out around both.',
    beyond: 'A brain is a folded sheet with its wiring inside. A city is pulled the same two ways.',
    open: 'Is there a shape that is close and cool at once, or does every shape only move the problem?',
    more: {
      hard: 'Push the parts together, and they get hot. Pull them apart, and every trip between them gets longer. So every way out of the one problem leads into the other.',
      chip: 'Three layers of this machine show the problem. At the Package, it is the road between chip and memory. At the Machine, it is the coolers, which take more room than everything that calculates. At the Block, it is the way from the memory to the adders.',
      beyond: 'Put the same question to a brain. Whatever energy it spends on calculating, it spends {brain} times as much on moving signals. In today’s machine it is {machine} times as much. A brain keeps its memory where the work is, and its cooling runs through every part of it, and still it pays mostly for moving.\nIn 2010 a group measured how many wires lead out of a piece of a brain, a worm or a chip. Take a piece with twice the parts. In people {people} times as many wires lead out of it, by two kinds of scan. In the worm it is {worm} times, and in the chip {chip}. So what they have in common is a law, and not a part that looks like another.',
      machines: 'Each of these machines takes another side. Pull, and ask them for more answers at once.'
    },
    guess: 'Where you try it, the sheet is a model of the problem, not of a real chip. Its layers are drawn far apart, so that you can see them. The heat is worked out, but we chose how far it spreads, how cold a stream is and how much room it takes.'
  },
  fluid: {
    short: 'What should be fixed, and what may change?', ask: 'Where should the line fall between fixed structure and fluid adaptation?',
    stands: 'What is fixed is cheap, and stays where it was built. The work moves on.',
    drag: 'Pull the blue line. Click the machine to build it again.',
    dare: 'Do 19 jobs in 20, on half the energy.',
    won: '{score}. Would it last another twelve years?',
    lost: 'Not yet.',
    reads: { away: 'of the work turned away', energy: 'of the energy', once: 'time built', builds: 'times built' },
    labels: { lost: 'turned away', drag: 'Pull the blue lines. Slide the jump: it may come in any year. Red years fail.', now: 'today', then: 'in {n} years', fixed: 'fixed', fluid: 'fluid', any: 'built for any job', one: 'built for one job', jump: 'the jump', away: 'Not yet: too much work is turned away.', much: 'Not yet: too much energy.', both: 'Not yet: too much work turned away, and too much energy.', years: 'Good so far. But the jump could still come in a red year.', gave: 'It was built {n} times, and took {energy} of the energy' },
    chip: 'A chip for any job spends more energy on being told what to do than on doing it. Built for one, it saves that, but does little else.',
    ai: 'Methods change in months, a chip takes years: built for today\'s AI, it may be late.',
    beyond: 'A foal walks within hours. A child takes a year, and learns far more.',
    open: 'Could a machine move its own line while it works?',
    more: {
      hard: 'Say a machine has to last {years} years, while its work slowly turns into other work. Cast in one piece it needs only {cast}% of the energy of one that can do anything, and gets {done}% of the work done. Left half open, it gets {half}% done, on {energy}% of the energy. Cast anew every year and a half, it gets {often}% done, for {dearer} times the energy of casting it once.\nBut the line has to be drawn on the first day, when nobody knows which way the work will go.\nIn the picture, each row is two years of work, from the top down. The dark part was made for cubes, and a ball does not fit. The gold part is soft and takes both. Red is work that is turned away.',
      chip: 'There are chips whose wiring can be set again and again. Two people in Toronto measured the same circuits made both ways. Those that could be set again took {room} times the room, {slow} times as long and {power} times the power. In the picture, each dark block does the same work as a whole field of gold ones.\nLook at the Block, and you see where today’s chip draws its line. The adders keep one shape for good. The memory beside them can hold another program tomorrow.',
      ai: 'Google makes AI chips of its own. In 2016, {plainThen} in 100 parts of their work for people went to the simplest kind of net: numbers pass through layer after layer, and in each layer every number is linked to every number of the next. In 2020 that was only {plain} in 100. By then {whole} in 100 went to a kind that was first published in {since}.\nIn the picture, a chip is cast for the work of 2016. Each pile is one kind of work, and the word under it says one thing that it does. The dark blocks still have work to do. The pale ones have lost theirs. Red is work that the chip cannot do. Gold is what was left open, and it takes over the red work.\nThe real chips could take new programs, and so they could follow.',
      beyond: 'But does a child learn to walk, or does it wait until it can? In 2009 a group counted from conception, and not from birth. Then the weight of the grown brain nearly tells when each of {kinds} kinds of mammal starts to walk, the child among them.\nA contact between nerve cells is changed by what passes through it. Some matter does that too, and one can try to build a machine that learns in what it is made of. Who draws the line there?',
      machines: 'The water stands as high as the best mind of its size that there is. With every better one it rises by a step. Dark is cast in metal and cannot change. Gold can take in any new mind. Pull, and let the months go by.'
    },
    guess: 'We guess how the work changes. We guess that a fixed part needs a fiftieth of the energy of a fluid one. And we guess that building a fixed machine takes as much energy as half a year of fluid work. All energy is compared with a machine that is all fluid.'
  },
  efficiency: {
    short: 'Why does saving energy use more of it?', ask: 'Why does efficiency fuel consumption?',
    stands: 'The same answer takes less energy each year. All answers together take more.',
    drag: 'Every dot is an answer. Pull the line, or the ring.',
    dare: 'Make an answer four times cheaper, and use less energy in all.',
    won: '{score} Whose hand is on that?',
    lost: 'Not yet.',
    reads: { each: 'energy for each', asked: 'as many answers', total: 'energy in all' },
    labels: { today: 'dashed: all of today\'s energy', more: 'more than today', less: 'less than today', cheaper: 'answers get cheaper', away: 'turned away', limit: 'a limit', appetite: 'our appetite', dear: 'Less in all. An answer is not cheap enough yet.', much: 'Four times cheaper, but not less in all.', neither: 'Not four times cheaper yet, and not less in all.', price: 'the price of an answer', floor: 'the price is its energy', gaveNone: '{energy} of the energy, because the world asks for less.', gaveAway: '{energy} of the energy, and {away} of those who ask are turned away.', gavePrice: '{energy} of the energy, at {price} of the old price.', both: '{energy} of the energy, at {price} of the old price, with {away} turned away.' },
    chip: 'Each new chip has smaller parts. Each part takes less energy, and there are more of them.',
    ai: 'AI data centres are planned around the power they can get. With better chips, will they ask for less, or do more?',
    beyond: 'In 1865 the economist Jevons wrote this about coal: the better the steam engines, the more coal was burnt.',
    open: 'Is there anything people stop wanting more of once it is nearly free?',
    more: {
      hard: 'Light in Britain has been followed for two hundred years. In 2000 the same light took {cheaper} times less energy than in 1800, and each person used {more} times as much of it. So the light of one person took {total} times the energy.\nIt did not go evenly. Between 1900 and 1950 lamps got better faster than people asked for more light, and the energy for it fell. Later it rose again. And the lower price is not the only reason: people had also grown much richer.',
      chip: 'From 1946 to 2009, computers came to do twice as many sums for the same energy every {doubles} years.\nYou can see the same thing at the Machine. Let it write {answers} answers at once instead of one. Each word then takes {less} times less energy, and {words} times as many words are written. So it does more with its energy, and still draws more: {after} watts, not {before}.',
      ai: 'Both have happened. From 2010 to 2018 the data centres of the world came to do {ran} times as much work, with only {sixth}% more energy. Since then AI has come. In recent years the energy for one of its tasks fell to a tenth or less, year after year. In 2025 alone, data centres took {year}% more.',
      beyond: 'Put the same question to cities. In Germany the larger a city was, the less cable it had for each person: twice the people, and only {cable}% more cable. But twice the people used {used}% more electricity. So a large city saves cable, and does not save power.\nPut it to brains. From mouse to human, a nerve cell takes about the same energy, however large the brain. So having many cells does not make each one cheaper. A brain with twice the cells needs twice the food, and somebody has to find it.',
      machines: 'Each jar holds the words that one machine writes in a quarter of a second. A grain is one word, and it is as large as the energy that word takes. So the fuller the jar, the more the machine draws. J is energy, and W is how much of it goes in each second. Pull, and ask for more answers.\nOne machine has no jar here: Numbers that flow. It draws {higher} times as much as the fullest one, however many ask.'
    },
    guess: 'We chose how much more people ask for when an answer gets cheaper, and it is the same at every price. Nobody knows the real number.'
  },
  trust: {
    short: 'What can we trust, if nobody can check it?', ask: 'What can trust rest on when a system is too complex to inspect or test?',
    stands: 'Every day we lean on machines that nobody can fully check.',
    drag: 'Widen the adder. Click to cut it. Rub the square, or pull its dot.',
    dare: 'Add numbers of 64 bits, with every case tried within a day.',
    won: 'All tried, by {score}',
    lost: 'Not yet.',
    reads: { all: 'to try them all', years: 'years to try them all', machine: 'machine', machines: 'machines', join: 'join on trust', joins: 'joins on trust', fails: 'join fails', failsOf: 'join fails, {n} on trust' },
    labels: { all: 'every sum an adder could be given', tried: 'tried in one day', days: 'tried in {n} days', small: 'too small to see', bits: 'adds numbers of {n} bits', short: '{n} bits', wrong: 'a fault, found', day: 'a fault, on day {n}', join: 'send a 0 and a 1 across', gone: 'the fault? Send a 0 and a 1 across', arrive: 'both arrive: the join is proved', lost: 'the 1 is lost: no proof', narrow: 'All tried within a day. But it is too narrow.', long: 'Wide enough. Trying it all takes too long.', both: 'Too narrow yet, and too long to try.', gaveOne: 'one machine', gave: '{n} machines', uncut: '{by}.', cut: '{by}. Joins nobody tried: {n}.', hides: '{by}. And the fault? It is in what nobody tried.', proved: '{by}. The joins are proved, as they are drawn.', noproof: '{by}. And yet one join fails.', found: '{by}. And one of the pieces has a fault.' },
    chip: 'A chip has far more cases than anyone could try, and is made with tools, in factories, by people its user never meets.',
    ai: 'Now AI writes designs and AI checks them, and both are too large to look inside.',
    beyond: 'Almost nobody can inspect a medicine, a bank or an aircraft. Someone answers for it, or nobody does.',
    open: 'Proof, open records, a good name: what do they rest on?',
    more: {
      hard: 'The first idea is to try everything, and it does not go far. Take an adder, the small part of a chip that adds two numbers. If each number has {bits} bits, there are so many sums to try that one machine, at a billion a second, would need {years} years. With one bit more in each number it takes four times as long.\nAnd with an adder, everybody at least agrees which answer is right.',
      chip: 'In 1994 Thomas Nicely, who taught mathematics, found that the main chip of his new computer divided wrongly. In a table on that chip, {places} places that mattered were empty. By its maker’s count that spoiled one division in {once} billion. Nobody had tried such a division in time.\nLater the same maker checked the part that calculates by a proof, as in mathematics, and no longer by trying it out. Still {through} mistakes got through, fewer than in any other part. And a chip that was right can go wrong later: in several thousand machines, Google found a few cores that now and then get a sum wrong.',
      ai: 'Both have been tested, with models that are old by now. {people} people wrote programs. Those with an AI to help wrote less safe ones in four tasks of five, and yet thought them safer. And when an AI had to judge summaries of news, it could tell its own from others {knows} times in a hundred, and gave its own the better marks.',
      beyond: 'How long must one try the computer of an aircraft, to see that it fails only once in a billion flights of {hours} hours? In 1993 two people at NASA worked it out. With one computer it takes {one} years until it fails for the first time. With {copies} side by side it still takes {many} years. So whoever boards an aircraft trusts something else.\nA cell cannot try all its copies either. It copies its DNA letter by letter and gets one in {first} wrong. It checks each letter right away, and mends again later. In the end one letter in {last} is wrong. It can do that because the old DNA is still there to compare with. What does one compare with when a thing is made for the first time?'
    },
    guess: 'We assume that each machine tries a billion sums a second. Where you try it, we chose where the fault lies, if there is one. Everything else there is counted.'
  },
  nature: {
    short: 'What can’t be computed?', ask: 'If almost anything in nature can compute, what if anything remains beyond computation?',
    stands: 'Dominoes, water and light can all compute. So what can computing not do?',
    drag: 'Press a blue square to change the rule. Or turn one square over, or go down the rows.',
    dare: 'Find a rule that does not repeat in 3,000 rows.',
    won: 'You found one. No row came twice in 3,000. How long would you wait?',
    lost: 'With this rule the rows repeat.',
    reads: { rows: 'of 3,000 rows are new', one: 'square changed', apart: 'squares changed' },
    labels: { rule: 'The rule: three above give the one below', turn: 'turn one over', row: 'row', all: '{n} rows', again: 'With this rule the rows repeat after {n}.' },
    chip: 'A chip is one way to make matter compute: small, fast and easily copied.',
    ai: 'In 1936 Alan Turing showed that there are questions about programs that no program can always answer. Could an AI? Could you?',
    beyond: 'Does a cell, a brain or the universe do anything that a simple rule, followed long enough, could not?',
    open: 'If the only way to know is to run it, is it still a mystery?',
    more: {
      hard: 'The picture adds {a} and {b}, written in ones and noughts, as in a chip. One push runs through {stones} stones, and in the end {sum} stands there. In 2012, {many} dominoes in Manchester were set up to add any two numbers up to {largest}, which take up to {digits} digits in ones and noughts. They could do it only once.\nSo very plain things can compute. What is hard is to know beforehand what will come of it, or whether it ever ends.',
      chip: 'A chip adds with gates, small parts that take in ones and noughts and give out a one or a nought. You can see one at the Gate. The same sum takes {gates} of them. A chip adds far larger numbers, {quicker} times as quickly as the stones.\nMatter can also do a sum by itself, with no gate. Could one always work out what matter will do? In some materials there is a gap in energy between the calmest state and the next. In 2015 it was proved that no program can tell, for every imaginable material, whether it has such a gap.',
      ai: 'In 2026 AI was shown {programs} small programs and asked which of them come to an end. The best AI did about as well as the best tools made for this. But when it rightly said that a program never ends, it could prove it only {proof} times in a hundred.\nTuring thought of a very simple machine. It writes signs on a long tape, and at every step it is in one of a few states. Of all such machines with five states and two signs, the one that runs longest and still stops takes {steps} steps. That was proved only in {proved}. With six states there are machines of which nobody can say whether they ever stop.',
      beyond: 'In the picture, each square comes from the three above it, by one small rule. In 2004 it was proved that this rule can compute whatever a computer can.\nOne of the simplest living cells divides after {minutes} minutes. In 2026 one such life was followed in a computer. That took two graphics chips {from} to {to} days, with much left out. Some hope to build computers from cells, which grow and mend themselves. Could one know what such a computer will do, other than by letting it live?'
    },
    guess: 'Where you try it, the rule is really followed, row by row. But we chose that there are 201 cells in a ring and three thousand rows, and we draw pale what we count as a repeat.'
  },
  emergence: {
    short: 'When do many become something new?', ask: 'Under what conditions do interacting parts give rise to capabilities that none of them has alone, and what do scale, organization, information exchange and feedback each contribute?',
    stands: 'Each hands the light on.',
    drag: 'Pull the ring. Move parts, or let more in.',
    dare: 'Make a way across that no single part can break. At most 3 links each.',
    won: '{score}',
    lost: 'The light has not reached the other side.',
    reads: { lit: 'of {n} are lit', links: 'links per part', weak: 'parts can break it', one: 'part can break it', over: 'ways across' },
    labels: { gates: 'gates: an adder', sums: 'sums: the next word', two: 'A part lights up only when two lit ones touch it.', all: 'All are lit, but none touches the other side.', only: 'It gets across, but not without the red part.', each: 'It gets across, but not if any red part goes out.', more: '{n} more parts', last: '1 more part', dear: 'It holds, but with too many links.', byChance: '{parts} parts, all by chance. Which part does it?', byHand: '{parts} parts, {n} set by hand. Which part does it?' },
    chip: 'Two gates in a loop can remember a 0 or a 1. Billions of gates make a processor. Nothing in a single gate tells you so.',
    ai: 'Some of what large models do seems to appear only past a certain size. That makes it hard to foresee what the next size will bring.',
    beyond: 'Ant colonies, markets and weather all do what no single part does.',
    open: 'Which sudden jumps are real, and which only look sudden because of how we measure?',
    more: {
      hard: 'These {birds} birds are all alike. Each turns the way its nearest neighbours go, and makes small mistakes. While no bird watches another, each goes its own way, and the crowd as a whole moves at {none}% of the speed of one bird. When each watches {few} others, it is {little}%. With {more} it is {much}%. One neighbour more, and there is a flock. Nobody leads, and no bird’s rule says anything of a flock. Starlings over Rome seem to watch six or seven.',
      chip: 'Look at the Block: its quick memory is made of such loops, one for every bit. A single core of one chip holds some {loops}. In the picture, a gate that stands above the glass says 1, and one below it says 0. Cut the loop open, and two gates are left that forget at once. So where was the memory?',
      ai: 'In 2022 researchers listed what language models could do only above some size. One family of models began to add numbers of three digits at a size of {size} billion numbers. A year later others looked at how the tests behind such jumps were marked. Of every hundred jumps, more than {two} came from tests with strict marks: an answer is right or wrong, and nearly right counts as wrong. In the picture, too, a sum counts only if all five digits are right. When six digits in ten are right, that is {six} sums in 100. When nine in ten are, it is {nine}. Did the mind jump, or only the marks?',
      beyond: 'In 1989 ants were given two ways to their food, one twice as long as the other. No ant compared them, yet in all {all} tests the colony took the short one. But when the short way was opened half an hour late, they took it in only {late} of {of} tests. They were held by their own trail on the long one.\nLiving cells can have a loop like that of the two gates. In 2000 two genes were put into bacteria, and each of them held the other back. The cells were pushed one way for {push} hours, and {hours} hours after that they were still that way. Could a computer grow from such cells, and mend itself?'
    },
    guess: 'Where you try it, chance puts the parts in their places. We chose that all of them reach equally far, and that links are the price. Which parts touch, and whose loss breaks the way, is worked out.'
  },
  moore: {
    short: 'What comes after Moore’s law?', ask: "What will be the next Moore's law?",
    stands: 'Every two years, twice as many switches on a chip. For fifty years one could plan on it.',
    drag: 'Drag the year you stand in, and the one you look back to. Click the other dots.',
    dare: 'See twenty years ahead, never more than three times off.',
    won: '{score}',
    lost: 'Not twenty years yet.',
    reads: { held: 'it stays right', doubles: 'to double', never: 'doubles again', few: 'from so few chips', stands: 'the year you stand in', seen: 'chips you know', transistors: 'on one chip in {y}', clock: 'ticks a second in {y}' },
    labels: { transistors: 'switches on a chip', clock: 'clock ticks a second', future: 'to come', here: 'our chip', year: '{n} year', years: '{n} years', none: 'no line', never: 'never', parted: 'From {year} on it is wrong.', ends: 'Right so far. Then the chips end.', bare: 'A line needs three chips. You see {n}.', right: 'Right for {years} years, from {seen} chips. Did you know, or were you lucky?', yours: 'Your own line. Nobody can judge it yet.', late: 'The chips known here end in {year}, too soon to judge that.', draw: 'where will it be in 2040?', come: 'now let the years come', after: 'Right for {years} years. But {n} of them you had seen already.', drag: 'Pull the end of the line, then the year you stand in. Click the other dots.' },
    chip: "Moore's law was never physics. It was a shared plan: toolmakers, factories and designers all aimed at the same next step.",
    ai: "AI's progress has leaned on more computing every year. The next gains must come from somewhere.",
    beyond: 'A shared belief that things get better on schedule is rare, and powerful.',
    open: 'What will be doubled next, and who decides what counts?',
    more: {
      hard: 'In 1965 Gordon Moore had only {points} points to go by. He laid a line through them, and said that by 1975 there would be {parts} parts on a chip. Ten years later he made the line less steep.\nWhich lines hold? Say it is {now}, and you draw two lines through the years since 1985. One is for the number of switches on a chip. It is still right {switches} years later, where our figures end. The other is for how fast the clock of a chip ticks. It is wrong after {clock} years. On the day the lines were drawn, both numbers had been going up for years.',
      chip: 'For a time the plan was even printed. From the 1990s on, the makers wrote down together what the next steps would need, and when. The last such plan came out in 2016.\nEach step also takes more people. By 2014 it took {researchers} times as many researchers to go on doubling as in the early 1970s.',
      ai: 'Since 2020 the computing that goes into the largest language models has doubled about every {months} months, as the research group Epoch AI estimates. Better chips alone do not do that: what they give for a dollar doubles in about {dollar} years. The rest is more chips, longer runs and more money. Every year it has cost {cost} times as much as the year before. Which of these can go on?',
      beyond: 'In 2013 a group asked which rule would have foretold best how {things} things got cheaper. Two came out ahead. One is Moore’s: cheaper with every year. The other did a little better: cheaper each time that all that was ever made has doubled.\nThings can also get better faster than the line. The price of reading a genome, all the DNA of a living thing, kept near Moore’s line until 2008. Then another way of reading came, and within a year it was {genome} times cheaper.\nLiving things have such lines too. After the dinosaurs the largest animals on land grew and grew, for some {grew} million years. In the {flat} million years since, they have hardly grown at all.'
    },
    guess: 'Where you try it, we chose that one looks ahead by a straight line, that up to three times off still counts as right, and how we find a typical chip of a year. Every line past 2021 is a guess.'
  },
  compute: {
    short: 'Why does more computing beat better ideas?', ask: 'Why does more computing keep beating cleverer ideas of human design, and will it always?',
    stands: 'An idea knows where to look. Blind trying does not.',
    drag: 'Pull for more tries. Move a pin, or set one.',
    dare: 'Let blind trying beat the idea by a tenth, in 1,000 tries.',
    won: '{score}',
    lost: 'More tries still make it shorter.',
    reads: { tries: 'blind tries', wire: "as long as the idea's wire" },
    labels: { idea: 'an idea', rule: 'an idea: nearest pin next', run: 'all the way back', dear: 'Short enough, but with too many tries.', over: 'Too many tries, and still not a tenth shorter.', spent: 'The tries are used up. Which pin would the idea pass by?', good: 'The idea is still close. More tries hardly help.', blind: 'blind trying', paid: '{n} tries', wires: "a chip's lowest wires", learned: 'a mind that learns', ran: 'The idea had to go all the way back. What did it not see?', took: '{tries} tries did it. What did the idea not see?' },
    chip: 'Almost nobody draws the wires of a large chip by hand now. Programs try, measure and try again.',
    ai: 'In 1997 a machine that searched beat the world chess champion. The game of Go went the same way, and so did understanding speech and pictures. The researcher Rich Sutton called it the bitter lesson.',
    beyond: 'Evolution has no ideas, only time and copies. People have ideas, and little time.',
    open: 'All that blind trying knew was that shorter is better. Who told it that?',
    more: {
      hard: 'There are {ways} ways to lead a thread past the {pins} pins on the board. At a billion a second, a machine would need {years} years to see them all. The amber thread follows an idea: always go on to the nearest pin. That takes one go. The blue thread comes from blind trying. It begins {first} times as long as the amber one, and keeps every change that helps. After some {even} tries it has caught up with the idea, and in the end it is {better}% shorter.',
      chip: 'Look at the Block: each part in it had to be given a place. A paper of 1985 tells of a team that did this by hand, for a chip with {parts} parts. After about {months} months they gave up. Their chip would have come out {larger}% larger than one that a program had made in {hours} hours, by moving parts about by chance.\nThe program did hold one idea, borrowed from hot metal that cools slowly. At first it also kept some changes for the worse, later fewer and fewer. In such metal the atoms find good places by themselves. Could matter do our searching too, with no gate at all?',
      ai: 'The chess machine looked at {blue} million positions a second. A person, its makers said, manages one or two. In 2017 another program, AlphaZero, was told only the rules, and beat one of the best chess programs. It looked at {zero} thousand positions a second, and the other at {fish} million. It knew where to look, after {games} million games against itself. Was that an idea, or more computing?\nPeople’s ideas count too. By 2019 it took {ideas} times less computing than in 2012 to teach a machine to name pictures equally well.',
      beyond: 'In 1993 two chemists wanted an enzyme, a tool of living cells, to work in a strong solvent. They put together four changes that were known to help. Then they changed it by chance, kept the best, and changed that again. After three rounds it worked {enzyme} times better there than the natural one.\nNow ask a child and a machine the same thing: how many words does it take to learn to talk? By the age of {age}, a child has met fewer than {child} million. One model of 2023 had read {model} trillion. Does the child have better ideas? Or was most of the trying done long before it was born?'
    },
    guess: 'Where you try it, we chose the pins, the 1,000 tries and the tenth. Both wires are really worked out, and we show a middle run of trying, never the luckiest. But one idea stands here for all clever ideas, and one way of trying for all of computing.'
  },
  time: {
    short: 'Who can keep up with a changing world?', ask: 'How do the timescales of computation, memory, learning, and environmental change shape what a system can do, adapt to, and become?',
    stands: 'What you learned fits a world that has moved.',
    drag: 'Pull the blue tail, the looks, or the road. Each look takes time.',
    dare: 'Be off the road at most 5% of the way, and leave the road winding.',
    won: '{score}',
    lost: 'Not yet.',
    reads: { lost: 'of the way off the road', long: 'as long as the straight way' },
    labels: { remembers: 'what it still remembers', follower: 'the follower', stands: 'pull the follower', look: '1 look at a time', looks: '{n} looks at a time', torn: 'one day the world jumped', cuts: 'It still cuts the bends.', shakes: 'It shakes itself off the road.', wide: 'It swings out too far.', late: 'It comes to the bends too late.', straight: 'The road is too straight: 1.1 is the least.', waits: 'It looks longer, and the road goes on.', gave: 'It remembers {memory} steps. What did it have to forget?', calmed: 'It remembers {memory} steps, on a calmer road. And on the first road?', two: '{quick} and {slow}' },
    chip: 'Adding two numbers is quick, fetching them is slow, and drawing a new chip takes years. One machine lives with all three.',
    ai: 'Most models learn once, then answer for months, in a world that goes on without them.',
    beyond: 'A reflex, a habit, a language, a species: living things remember at many speeds at once.',
    open: 'Could one mind keep a quick memory and a slow one, and know which to believe?',
    more: {
      hard: 'Whoever learns has to choose how long to remember. Take an arrow that has to point at the world, and remembers about {long} steps. The world goes round it, once in {round} steps. Then the arrow points at where the world was a while ago: it is {late}° behind, about a sixth of a round. Let it remember only {short} steps, and it is {soon}° behind. But then one wrong look is enough to mislead it. And nobody tells it beforehand how fast the world will move.',
      chip: 'On one chip all these speeds meet. A sum begins at every tick of its clock. A number from the memory that all its cores share comes after {near} to {far} ticks. The memory beside the chip forgets by itself, so it is written anew every {keeps} thousandths of a second.\nThe chip itself never changes. Google’s first one for AI was made in a hurry, and still took {months} months until it was at work. The next ones took years.',
      ai: 'In 2021 a group measured how fast a language model ages. One that had stopped reading a year or two before was up to {stale}% more surprised by new texts than one that had read on. A larger one aged just as fast.\nSo let it go on learning? In another test, models were taught five new tasks one after the other. On the way they scored {least} to {most}% lower, on average, in what they had known before.',
      beyond: 'Put the same question to a hand. In 2006 people reached for a point while a machine pushed their hand aside. They learned to push back, as if they had two memories at once. A quick one keeps {quick}% from one try to the next. A slow one keeps {slow}%, and learns {slower} times less from each mistake. Then the machine pushed the other way, and soon the first lesson seemed gone. Later it came back by itself.\nPut it to bacteria. Since 1988 twelve families of them have lived in a world that never changes. After {generations} generations they still got better at living in it, but more and more slowly. So even a world that stands still is not learned to the end.'
    },
    guess: 'Where you try it, we made up the road, how far off a look can be, how long a look takes, and how a memory fades.'
  },
  build: {
    short: 'Can a machine build one more complex than itself?', ask: 'Can a machine build a machine more complex than itself?',
    stands: 'A factory makes things simpler than itself. And a seed?',
    drag: 'Each machine builds the next. Pull it up for more parts, down for more care. Click what is red to mend it, in a machine that works.',
    dare: 'Make the sixth machine work, with 80 parts or more. Mend three parts at most.',
    won: '{score} Is the last one only finer, or is it more?',
    lost: 'Not yet.',
    reads: { works: 'of 6 work', parts: 'parts in the last that works', mended: 'mended' },
    labels: { first: '{n} parts', goal: '80 parts', broken: 'over a quarter is wrong:', nothing: 'it builds nothing', better: 'better than planned', wrong: 'a wrong gate', plan: 'one plan, many times', stops: 'Too much of machine {n} is wrong.', handed: 'Most of what is wrong in machine {n} was handed down.', few: 'All six work. The sixth has {n} parts.', much: 'All six work, but you mended {n} parts.', gave: 'From 8 parts to {n}, and {mended} mended by hand.', alone: 'From 8 parts to {n}, and none mended by hand.' },
    chip: 'Chips are drawn by programs that run on chips, and made by machines that are full of chips.',
    ai: 'AI now writes code, and some of that code goes into the next AI.',
    beyond: 'In 1949 the mathematician John von Neumann gave lectures on this. He looked for the threshold: how much a machine must have in it before it can build one that is not simpler than itself. He died before his book was finished.',
    open: 'Where does the plan for something new come from?',
    more: {
      hard: 'The first machine in the picture has {first} parts. Let each build one with {more} times as many, and all {works} work. The last has {last} parts. Ask for twice as many each time, and machine {stops} builds nothing any more. The more parts are made in one step, the less care each of them gets. And what is wrong in the builder is wrong again in all that come after it.',
      chip: 'Look at the Block, at the part that adds. In 2021 a program that runs on chips looked for a better one, and was told only what counts: small and quick. For numbers of {bits} bits it found one that takes up to {room}% less room than the known ones, and is as fast.\nFor a whole chip it is not so clear. Google reported a program that lays out the large blocks as well as people or better. Others tried it on two large designs, and people came out ahead in {people} comparisons of {all}. The two sides still disagree.',
      ai: 'In 2025 a program was set to rewrite its own code. In each of {rounds} rounds, one of the versions so far was rewritten again. The first could mend {before} in a hundred faults in real programs, the best {after}. The language model it asks stayed the same all the while.\nIn another run it was to stop making things up. One version got full marks, but it had not solved the problem. It had only stopped writing down when it used a tool.',
      beyond: 'With too few parts, he said, a machine can only build simpler ones. He guessed that it takes millions.\nCount the parts of a living thing. In 2016 a cell was cut down to {genes} genes, and still divides by itself. What {unknown} of them do, nobody could say exactly. Such a cell grew less than half as well as the one it came from. After {generations} generations it kept up again, thanks to copying mistakes that happened to help.\nOr count how often a thing can build the next. Clumps of frog cells push loose cells together into new clumps, smaller each time. After {few} rounds at most it was over. With a shape that a program had found, it went on for up to {shaped}. Could a computer be grown like that, from molecules, and mend itself? And who would write its plan?'
    },
    guess: 'All the rules by which these machines build each other are ours. We also assume that a machine with more parts is more complex.'
  },
  copy: {
    short: 'Can a mind as thrifty as a brain be copied?', ask: 'To think efficiently as a brain, must a machine give up the power to copy its mind?',
    stands: 'What a brain has learned fits that one brain.',
    drag: 'Draw. Pull the arms together. Give lessons.',
    dare: 'Let all five copies draw the line, on 2% of the energy.',
    won: 'They draw it, for {score}. Who gives the lessons?',
    lost: 'Where it is red, they leave the line.',
    reads: { write: 'of 5 draw it', energy: 'of the energy of exact copies', lessons: 'lessons' },
    labels: { draw: 'one mind learns this', all: 'lessons', copies: 'five copies of that mind, in five bodies', row: 'taught by the one before', part: 'one arm, made five times', dear: 'They draw it, but it takes too much.', gave: '{lessons} lessons and {energy} of the energy' },
    chip: 'We make a billion switches act alike, so that a program runs the same on every one. Acting alike is paid for in size, voltage and heat.',
    ai: 'Today one mind is trained once and copied a million times. The researcher Geoffrey Hinton has asked what happens if a machine may use its own body as it is, with all its small differences. It could take far less energy, and what it knows would die with it.',
    beyond: 'How to ride a bicycle cannot be copied from one head into another. We have teachers and schools instead.',
    open: 'If a mind cannot be copied, what would it take to teach it?',
    more: {
      hard: 'Below, five copies of one mind have to draw a line. In exact bodies they do it at once. In bodies whose parts differ {differ} times as much they take {less} times less energy, and none of them can do it. After {lessons} lessons each, all five can, for {still} times less. But a sixth copy would have to begin from nothing.',
      chip: 'In 2017 a small mind that can tell five digits from each other was moved from a program onto a chip that calculates with currents. In the program {before} in a hundred were right, on the chip {moved}. Then it went on learning there, and came to {after}. It had learned to live with the faults of that one chip.\nLook at the Atom in this lab: a few atoms more or less make two switches unlike. Where matter itself learns, as in living cells, there is no file to send.',
      ai: 'Copies share more than one can see. In 2025 a model was told to love owls, and then wrote nothing but rows of numbers. A copy that had not been told learned from these rows. Before, it had named the owl as its favourite animal {owls} times in a hundred. Now it was over {then}. Models that had begun differently mostly did not take this over.',
      beyond: 'Can a brain be copied from its wiring? In worms with the same genes, {unlike} in a hundred links between nerve cells were not the same in each. A program mapped the brain of one fly, and people spent {years} years of work putting the map right. Is what that fly had learned in the map?\nAnd what does a teacher hand on? Finches that grow up alone sing wrongly. Young finches learned from them, and still younger ones from those. After three or four generations they sang nearly like finches in the wild. Who had taught them that?'
    },
    guess: 'Where you try it, we chose how much the bodies differ, and drew it larger than it is. We also chose how fast a copy learns, and how near to the line it must stay. One rule comes from real switches: a part that may differ twice as much can be a quarter as large.'
  },
  body: {
    short: 'How much of a mind is in the body?', ask: 'How much of intelligence comes from computation inside, and how much from the body, its materials, its senses and its interaction with the world?',
    stands: 'Pick something up. Did you plan each finger?',
    drag: 'Feel the edge. Pull a hand. Soften the fingers.',
    dare: 'Lift the thing, and feel at most a third of its edge.',
    won: '{score} Where was the rest of what it needed to know?',
    lost: 'It is too heavy for this grip.',
    reads: { carried: 'of its weight carried', hard: 'pressing too hard', knows: 'of its edge felt' },
    labels: { words: 'a mind that has only words', expect: 'what the hands expect', edge: 'feel along its edge', soften: 'soften the fingers', toosoft: 'The fingers are too soft for so light a grip.', shape: 'It is not as round as the hands expect.', crushed: 'It is pressed too hard.', reach: 'Not every finger reaches it.', toomuch: 'It rises, but more than a third was felt.', toofar: 'More than a third was felt. Go back a little.', gave: 'It rises, with {knows} of its edge felt.' },
    chip: 'A chip touches nothing. The world reaches it as numbers, and fetching one costs more energy than working with it.',
    ai: 'A model can describe a knot. To tie one, a robot has to feel how the string pulls.',
    beyond: 'In 2010 a soft bag of ground coffee was pressed onto a raw egg. With its air sucked out it went stiff, and lifted the egg.',
    more: {
      hard: 'Below you can try two hands. Their ten fingers are told to close round an uneven stone as if it were round. If they are stiff, {hard} press too hard and {misses} does not reach the stone. Together they carry {stiff}% of its weight. If they are soft, every finger touches and none presses too hard. Then they can carry {soft}%, so the stone rises. The plan was the same, and just as wrong. So who made up for it?',
      chip: 'Count the lines that come in from outside. The palm side of one hand has about {touch} nerve fibres for touch alone. Look at the edge of the Chip: {wires} wires come in there, from its memory. Whatever a chip knows of a stone, somebody else has felt.',
      ai: 'In 2026 a robot arm was taught to get a pen out of a bag that one cannot see into. With cameras alone it managed {seen} times in {tries}. With a simple sense of touch in its fingers as well, it managed {felt} times. When it only had to put something in a box, and had one more camera on its wrist, touch made no clear difference.',
      beyond: 'The bag does not know what an egg is. It takes on the shape, and keeps it. Could a whole machine be built of matter that itself feels, remembers and learns?\nPut the question to walking. In 2005 there was a machine whose legs swing by themselves. Only its ankles push. For its weight and the way it went, it needed as much energy as a person. Its makers reckoned that a robot that steers every joint needed about {times} times as much, but that one could also climb stairs.\nPut it to an octopus. Of its {cells} million nerve cells, about {arms} million are in the arms. An arm cut off from the brain still stretches out almost as usual. Where does its mind end?'
    },
    open: 'If a soft hand needs less thought, did the thought go away, or did it move into the hand?',
    guess: 'Where you try it, we made up the stone, the fruit, the fingers, how hard they may press, and how much one of them can carry.'
  },
  humans: {
    short: 'What can only people bring?', ask: 'When AI makes generating options free and tools spread to everyone, what can only humans bring, alone and together?',
    stands: 'The blue one is the one you would choose. It cost nothing to make.',
    drag: 'Pull the edge to make more. Then find the blue one again.',
    dare: 'Have 3,000 made, and have the blue one seen.',
    won: '{score} Who knew what to look for?',
    lost: 'The blue one is in there. Who can find it?',
    reads: { made: 'made', left: 'fit your wish', found: 'of those were seen' },
    labels: { shelf: 'all it could make', more: 'make more', eye: 'look', you: 'you', bring: 'bring people', crew: '{n} people', strict: 'stricter', bend: 'bend', like: 'your wish: a vase like this', wish: 'your wish', theirs: "somebody else's", fast: 'That was too fast to see anything.', help: 'Move the ring calmly over them. Or make your wish stricter and bring people to look with you.', unmade: 'The blue one is not made yet.', among: 'There it is, among {n}.', shut: 'Your wish shuts the blue one out.', other: 'The other wish shuts the blue one out.', mend: 'Bend the wish along the red arrows, or pull “stricter” back to the right.', loosen: 'Pull “stricter” back to the right, until it fits both wishes.', done: 'There are other ways to find it. Loosen your wish, and try another.', few: 'Seen. But 3,000 are not made yet.', met: 'You found it yourself. {n} were never seen.', all: 'Somebody saw it. {n} others were never seen.' },
    chip: 'Programs can lay out a chip in a thousand ways in a night. Somebody still says what it is for.',
    ai: 'AI makes pictures, plans and programs by the thousand. Each of them is finished, and nobody asked for it.',
    beyond: 'In 1971 Herbert Simon wrote that a wealth of information creates a poverty of attention.',
    open: 'Which one is the best, and who decides that?',
    more: {
      hard: 'Say you have time for {looks} looks. Of {made} vases you then see {seen} in a hundred. The best of them all comes {near} times as near to your wish as the best that you saw.\nSo you say what you want. Say it strictly, and {left} vases are left. Say it a little more strictly, and {few} are left, but the one you would have chosen is gone. How does one ask for something one has never seen?',
      chip: 'In 2023 a program at Nvidia tried {plans} plans for a circuit of {cells} million small parts, in {hours} hours. It dropped every plan that another one beat. Of the rest it handed on {kept} for a closer look.\nLook at the Chip in this lab: its blocks could lie in many other ways. In a small model of our own, {all} plans leave {unbeaten} that no other beats. Some stay cooler, in others the numbers have less far to go.\nThe next machine, too, can be looked for like this, through all eight layers from Atom to Mind. One law in this lab says what each machine costs. Who says what it should be for?',
      ai: 'A study had {writers} people write very short stories, and some could ask an AI for ideas. With up to five ideas, stories were judged {newer}% newer and {useful}% more useful. But they were also more like each other. Think of a scale from the least alike to the most alike of the stories written alone. With ideas from an AI, a story stood {alike} in a hundred of that scale higher.',
      beyond: 'How poor? By one estimate our senses bring in a billion bits a second. Of these we use about {does} bits a second when we type or solve a puzzle.\nA body, too, makes many and keeps few. In the thymus, a small organ behind the breastbone, it tests the young cells that are to defend it. In mice only {least} to {most} in a hundred get through.\nAnd people together? In an experiment, listeners chose among {songs} unknown songs, in {groups} groups kept apart. Each saw what their own group had chosen so far. One song came first in one group and {last}th in another. Who had chosen it?'
    },
    guess: 'We assume that one person has time for sixty looks. Where you try it, listening to another person takes as long as one look, and people find the blue vase when they have seen half of those that fit.'
  }
};
