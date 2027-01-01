/* The cards of the big questions, in English (kit/worlds.js, cards/). For each: do, what the hand does with its thing, and does, what it does in the three other pictures; low, mid, high, what is said of it as the hand goes on;
   chip, ai, beyond, the name of the same question's picture in a chip, in AI and far from chips; reads, what the numbers under a picture are that is worked out, against, what they are compared with, and still, what is said of one that has not changed, and guess, what in it is ours; what is told under these three stands with the question itself, words/en/questions.js. No answer stands here. */

export default {
  perfect: {
    do: 'Run it faster', low: 'One drawing, and no two chips alike.', mid: 'One after another, they come too late.', high: 'Most of them are too late, and the drawing was perfect.',
    chip: 'All wait for the slowest', ai: 'Work that keeps breaking off', beyond: 'A bridge that sways',
    does: { chip: 'Run it faster', ai: 'Let more of them fail', beyond: 'Let it sway' },
    reads: { clock: 'as fast', late: 'as many late', energy: 'as much energy' }, against: { hand: 'Compared with the speed they were drawn for', chip: 'So that the slowest is in time too' }, guess: 'In the chip, one row from that plate stands for its parts, as if parts differed as much as whole chips do. What is pale there is time spent waiting. We give all parts just the voltage that the slowest needs, also at the start. For the machines, the misses are drawn far larger than they are, and which column is red is ours. Near the edge of the glass, a miss is drawn clear of it. Only whole bars are drawn. How much is off was measured on another kind of memory, and what comes of it was simulated. Nobody has counted it on this machine.',
    sides: { there: 'Go to this machine', do: 'Times each sum is made: {again}', all: 'A column should end in the glass. Gold is energy burnt.', joules: '≈ {joules} J',
      hand: { name: 'On paper', side: 'Every sum is right', now: '≈ {joules} J for {per} words · {wrong} in 100 wrong', says: 'Currents that meet are their sum.' },
      chip: { name: 'On its first day', side: 'Every sum is a little off', now: '≈ {joules} J for {per} words · {wrong} in 100 wrong', says: 'Real currents tremble. A mind bears that, up to an edge.' },
      ai: { name: 'A month later', side: 'What was written has faded', now: '≈ {joules} J for {per} words · {wrong} in 100 wrong', says: 'Right or wrong, it sounds just as sure. How would you know how often is enough?' },
      beyond: { name: 'Today’s machine', side: 'Every sum is made of yes and no', now: '≈ {joules} J for {per} words · {wrong} in 100 wrong', says: 'A yes that trembles is still a yes. So once is enough, for {more} times the energy.' }
    }
  },
  whole: {
    do: 'Let more parts go wrong', low: 'Round the table lie a hundred tries. Red is where it fell.', mid: 'The table still stands. But look at the red.', high: 'One leg too many is broken.',
    chip: 'A few extra bits stand guard', ai: 'Nine of ten say the same', beyond: 'Cells die, and the body lives', one: '1', nought: '0', tries: '100 tries',
    does: { chip: 'Let more bits flip', ai: 'Let more of them be wrong', beyond: 'Let more cells die' },
    reads: { rarely: 'as steady', often: 'as shaky', flips: 'as many wrong bits', lost: 'as many words lost' }, against: { hand: 'Compared with one leg alone', chip: 'Compared with one wrong bit in 200' }, guess: 'In the first picture, we assume that each leg gives way one time in ten, by itself, and that the table stands as long as most of its seven legs hold. Twice as steady means that it falls half as often. In the chip, bits go wrong far more often than real ones do. The group of bits you see is an unlucky one: four in five do better. The marks round both pictures are a hundred tries, and the red ones went wrong.'
  },
  trust: {
    do: 'Add longer numbers', day: 'sums tried in a day', dark: 'not tried', low: 'Even short numbers are too much for a day.', mid: 'Far more machines try now. The dark grew faster.', high: 'Nearly all is still dark. And people lean on it.',
    chip: 'More cases than anyone can try', ai: 'Who checks the checker?', beyond: 'An aircraft: lit is what you checked', checked: 'checked', who: 'and this one?',
    does: { chip: 'Test more of it', ai: 'Add one more checker', beyond: 'Check more of it' },
    reads: { long: 'as long to try them all', tries: 'the tries' }, against: { hand: 'Even with more machines', chip: 'Compared with a day of 10,000 machines' }, guess: 'In the first picture, each step makes the numbers one bit longer, and we chose how many machines are added. The share that is lit is true, if you count the pieces inside the block too. How much the block grows is not true: it would have to grow far more. In the chip there is one adder, for numbers of 35 bits.'
  },
  nature: {
    do: 'Push the first', low: 'Eleven and five, in ones and noughts. One push.', mid: 'Each stone pushes the next, and a one is carried on.', high: 'Sixteen. No stone knows what it did.',
    chip: 'The same sum in gates', ai: 'Will they ever stop?', beyond: 'One small rule, again and again', runs: 'still runs', stopped: 'stopped at step {n}', will: 'will stop at {n}', open: 'nobody knows',
    does: { chip: 'Do more of the sum', ai: 'Let them run on', beyond: 'Add more rows' },
    reads: { long: 'as long', ticks: 'as long', cells: 'the cells' }, against: { hand: 'Compared with one stone alone', chip: 'Compared with one gate alone', ai: 'Compared with a single step', beyond: 'Compared with the one it began with' }, guess: 'In the first picture, we assume that every stone takes equally long to hit the next, though the first ones are slower, and that no time is lost at a digit. The stones only carry ones on. Where the two numbers have their ones is already seen when the stones are set up. In the chip, we assume that all gates are equally quick. We chose the five small machines. Every step of theirs is really worked out.'
  },
  body: {
    do: 'Pull the string', low: 'One string runs through fifteen joints.', mid: 'Each joint bends until it meets the stone.', high: 'It holds the stone. Where was that worked out?',
    chip: 'A chip touches nothing', ai: 'To tie a knot, feel how it pulls', beyond: 'A bag of coffee lifts an egg', fetch: 'to fetch them', work: 'to work with them',
    does: { chip: 'Send in more numbers', ai: 'Draw it tight', beyond: 'Lower the bag, and lift' },
    reads: { carries: 'the weight of the stone', fetch: 'the energy of the work' }, still: { carries: 'just the weight of the stone' }, against: { hand: 'Held by one string', chip: 'To fetch them' }, guess: 'In the first picture, we made up the hand, the stone and its weight, the springs in the joints, and how soon a finger slips. We also assume that the stone stays in the middle of the hand. In the chip, the numbers are made up. Each is fetched from the memory beside the chip, multiplied once and added once. A bead is the energy for that work, and 125 beads the lowest that was reported in 2021 for fetching one.'
  },
  emergence: {
    do: 'Let them watch each other', low: 'Each goes its own way.', mid: 'Each turns the way the ones beside it go.', high: 'All go one way, and nobody leads.',
    chip: 'Two gates in a loop remember', ai: 'One test, marked in two ways', beyond: 'Ants that find a way', gate: 'gate', one: '1', nought: '0', neither: '?',
    does: { chip: 'Let the two push each other', ai: 'Let the mind grow', beyond: 'Let more ants follow' },
    reads: { speed: 'as fast a flock', left: 'as much remembered', digits: 'the digits right', sums: 'the sums right' }, against: { hand: 'Compared with birds that watch nobody', chip: 'Compared with gates left alone', ai: 'Compared with a smaller mind' }, guess: 'In the first picture, we chose how large the mistakes of a bird are, and that all birds fly equally fast. Their flight is really worked out, by that one rule. In the chip, the loop is the simplest there is, and a real one holds far better. In the AI picture, the test and its marks are ours. The ants are only drawn.'
  },
  build: {
    do: 'Ask each for a larger one', low: 'Each builds one much like itself.', mid: 'More parts at every step. What is wrong is handed on.', high: 'Too much is wrong. Here the line breaks off.',
    chip: 'Chips draw chips', ai: 'Code that writes the next code', beyond: 'A threshold to cross',
    does: { chip: 'Let it draw on', ai: 'Let each write the next one', beyond: 'Let each build a larger one' },
    reads: { step: 'the parts each time', last: 'by the last' }, against: { hand: 'Compared with the first' }, guess: 'In the first picture, we set how often a part goes wrong, and how much more often in haste. A machine builds nothing once more than a quarter of it is wrong. What is red follows from these rules, piece by piece. No machine gets more than 110 parts. In the last picture, the blue height is a threshold that nobody has measured.'
  },
  humans: {
    do: 'Have more made', low: 'One person can look at sixty. They stand in the light.', mid: 'A better one is made. It stands in the dark.', high: 'The best one is among them. Who sees it?',
    chip: 'Blue: no other plan beats it', ai: 'Finished, and never asked for', beyond: 'Little light, much to read',
    does: { chip: 'Have more plans made', ai: 'Have more painted', beyond: 'Have more written' },
    reads: { made: 'as many', near: 'as near your wish', plans: 'the plans', left: 'as many unbeaten' }, against: { hand: 'Compared with sixty', chip: 'Compared with four' }, guess: 'In the first picture, the blue vase is the one nearest to a wish that we set for you. In the chip, we made up the blocks, how much they send each other, and how heat spreads. There, one plan beats another if its numbers travel no farther, it gets no hotter, and it is better in at least one of the two.'
  },
  compute: {
    do: 'Try, and try again', low: 'Blue goes any way at all. Amber, the idea, is far shorter.', mid: 'Change something in the blue one. Keep it if that is shorter.', high: 'Blue is shorter than the idea now, by tries alone.',
    chip: 'Parts that nobody places', ai: 'The machine that searched', beyond: 'Nobody planned these fish',
    does: { chip: 'Swap two, and look again', ai: 'Look further ahead', beyond: 'Let more be born' },
    reads: { tries: 'the tries', thread: 'as short', swaps: 'the swaps', close: 'as close' }, against: { hand: 'Compared with the first try', chip: 'Compared with the start' }, guess: 'In the first picture, amber is the idea, and blue is found by trying. We chose where the pins stand. In the chip, the small block and its wires are ours. Both searches are really run, and we show the run in the middle. The chess moves and the fish are only drawn.'
  },
  moore: {
    do: 'Go on climbing', low: 'Every two years, one step up.', mid: 'A step up is about twice as many switches.', high: 'Known up to 2021. Blue is a guess.',
    chip: 'Every step takes more people', ai: 'More computing every year', beyond: 'The track is laid just ahead',
    does: { chip: 'Lift the next step', ai: 'Let the years go by', beyond: 'Lay more track' },
    reads: { switches: 'as many switches', people: 'the researchers' }, against: { hand: 'Compared with a chip of 1971', chip: 'Compared with the early 1970s' }, guess: 'In the first picture, the height of a step says how many switches a typical chip of that time had, counted in doublings. We worked that out from all chips, and those nearest in time count most. The blue steps are a straight line through all the chips, carried on for ten years. In the chip, each figure stands for as many researchers as there were in all in the early 1970s. Only the first number and the last are known. By 2014 there were 18 times as many, or between 8 and 26, by how one counts. We assume that they grew by the same share every year. Of more than twenty steps we show five, all of one size, for each is one doubling.'
  },
  physics: {
    do: 'Shake it harder', low: 'Six yellow wheels and one cord. The pen draws their sum.', mid: 'The blue line is right. Red is more than 5% off.', high: 'It still adds. Is it still good enough?',
    chip: 'Kept far apart, at a price', ai: 'Currents add themselves', beyond: 'A wrong letter is taken out again', right: '{n}\u00a0of\u00a0100 right',
    does: { chip: 'Keep them further apart', ai: 'Shake it harder', beyond: 'Go on copying' },
    reads: { off: 'as far off', apart: 'as far apart', energy: 'the energy', shaking: 'as far off' }, against: { hand: 'Compared with hardly any shaking', chip: 'As few misread', ai: 'Compared with hardly any shaking' }, guess: 'We let each wheel shake by itself, and chose how much. In the chip, the shaking is drawn far larger than it really is. How many of the hundred answers go wrong comes from a study that was itself a simulation. Which ones go wrong is ours. The copying of the letters is only drawn, and a cell makes a mistake far less often. The shaking starts at a different size in each picture. From there it grows alike in all of them.'
  },
  digital: {
    do: 'Move the border', low: 'A wave. We only call it ones and noughts.', mid: 'Left of the border, each column is called a 0 or a 1.', high: 'Hardly a wave is left. Was it ever ones and noughts?',
    chip: 'No wire carries a 1', ai: 'How exact must each one be?', beyond: 'Somebody drew the line', one: '1', nought: '0', exact: 'as they are', rough: 'in three sizes',
    does: { chip: 'Move the border', ai: 'Round off more of them', beyond: 'Raise the line' },
    reads: { heights: 'as many heights', wrong: 'as many misread', less: 'less to store', sum: 'the sum' }, still: { sum: 'about the same sum', heights: 'no more heights', wrong: 'no more misread' }, against: { hand: 'Compared with a 0 and a 1', chip: 'Compared with a border halfway', ai: 'Compared with full numbers' }, guess: 'In the first picture, we made up the wave. In the chip, the shaking is again far larger than on a real wire. Its twenty bits are shaken by different amounts, as noise would shake very many of them. Red ones were misread. In the AI picture, we made up the 48 numbers in each pan. A rough one is none, a half or a whole. The more numbers there are, the less their sum is off.'
  },
  time: {
    do: 'Let the world turn faster', low: 'The arrow is what was learned. It nearly points at the world.', mid: 'It points at where the world was. Red is how far that is.', high: 'The world is long gone, and the lesson fades.',
    chip: 'Quick sums, slow fetches', ai: 'Taught once, and left behind', beyond: 'Two memories push back, to keep it on the mark', sums: 'sums in that time', number: 'one number', quick: 'its quick memory', slow: 'its slow memory', right: 'pushed right', left: 'pushed left', rest: 'nobody pushes', again: 'old lesson pushes it',
    does: { chip: 'Let one number come', ai: 'Let the day go by', beyond: 'Go on trying' },
    reads: { pace: 'as fast', behind: 'as far behind', ticks: 'as long', off: 'as far off' }, still: { off: 'just as far off' }, against: { hand: 'Compared with the slowest world', chip: 'Compared with one sum', beyond: 'Compared with the first try' }, guess: 'In the first picture, we chose how long a lesson lasts, and that it fades evenly. The pale world is the one that was learned, and it fades with the lesson. In the chip, the number comes from the near half of the shared memory; from the far half it takes longer. The way it goes is ours, and a real adder does other work meanwhile, if it has any. The two memories of the hand are what fits its tries: nobody has seen them. At the end its mistakes are hidden from it, so it learns nothing new.'
  },
  fluid: {
    do: 'Make more of it soft', low: 'The dark part is hard. It was made for cubes. Later the work comes as balls, and red is what it cannot take.', mid: 'The gold part is soft. It takes any shape, and needs far more energy.', high: 'Now nearly all of it is soft. It takes almost every piece of work. Is that worth the energy?',
    chip: 'Dark is fixed, gold can be set again', ai: 'Imagine a chip cast for 2016, used in 2020', idle: 'no work left', undone: 'nobody does it', power: 'power', beyond: 'A foal, and a child', kinds: ['sort', 'speak', 'look', 'read', 'other'], ages: ['first day', 'nine months', 'one year', 'three years', 'six years'],
    does: { chip: 'Leave more of it open', ai: 'Leave more of it open', beyond: 'Let them grow up' },
    reads: { done: 'as much done', energy: 'the energy', room: 'the room', power: 'the power', fits: 'as much of the work' }, against: { hand: 'Compared with a hard one', chip: 'Compared with fixed wires', ai: 'Compared with one cast for 2016' }, guess: 'The board is a model of ours. It is built once, each row is two years of work, and how fast the work changes is our guess. In the chip, nine pieces of work are alike and are left open one by one. What an average circuit then takes was measured. Nobody made a chip that is cast for the work of 2016, but the shares of that work are real. That its power grows evenly with what is left open is our guess. The word under each pile is one thing that such work does. For the machines, we guess that new chips are cast for every better mind. We also guess what a chip costs, and which better minds are still to come.',
    sides: { there: 'Go to this machine', do: 'Months gone by: {months}', all: 'The water rises with every better mind',
      hand: { name: 'Cast in metal, and kept', side: 'Nothing in it can change', now: '≈ {words} words a second · better minds that it lacks: {newer}', says: 'What it has learned is wire, so a word takes hardly any time. But the chips came {late} months after their mind was learned. A better one was there already.' },
      chip: { name: 'Cast in metal, again and again', side: 'New chips for every better mind', now: '≈ {words} words a second · better minds that it lacks: {newer}', says: 'They always come {late} months late. The old ones are thrown away: {gone} by now. All of it has cost about ${money}.' },
      ai: { name: 'Numbers that flow', side: 'The mind lies spread over {chips} chips', now: '≈ {words} words a second · always the newest mind', says: 'One mind needs all of its chips, and while they write one answer, {idle} in 100 of them wait.' },
      beyond: { name: 'Today', side: 'The mind lies in the memory beside one chip', now: '≈ {words} words a second · always the newest mind', says: 'For every word the whole mind has to cross over from the memory, and that is {waits} in 100 of its time.' }
    }
  },
  copy: {
    do: 'Copy it better', low: 'One tree grew. The other is its copy.', mid: 'The copy is closer, and every branch costs more.', high: 'The same shape, for far more energy. The same mind?',
    chip: 'To act alike, switches must be large', ai: 'Trained once, copied often', beyond: 'Nobody can copy how to ride',
    does: { chip: 'Make the switches larger', ai: 'Copy it better', beyond: 'Learn to ride' },
    reads: { alike: 'as alike', energy: 'the energy', same: 'as alike', room: 'the room' }, against: { hand: 'Compared with the thinnest', chip: 'Compared with the smallest' }, guess: 'In the first picture and in the chip, we chose how far off the thinnest copy and the smallest switches are, and drew it larger than it is. We let the rule for switches hold for branches too: to differ half as much, they must be four times as large.'
  },
  efficiency: {
    do: 'Make light cheaper', low: 'One lamp, and it was dear.', mid: 'Each is smaller: it takes less. And there are more.', high: 'Less for each, and more in all.',
    chip: 'One part becomes four, and each takes less', ai: 'Halls, planned round power', beyond: 'Better engines, more coal',
    does: { chip: 'Cut each into four', ai: 'Make computing cheaper', beyond: 'Make better engines' },
    reads: { light: 'as much light', asked: 'as many parts', total: 'as much energy in all' }, against: { hand: 'Compared with the first lamp', chip: 'Compared with one part, not yet cut' }, guess: 'We also chose how many more lamps and parts are asked for as each gets cheaper. We took it from the light one person used in Britain, from 1800 to 2000. But people also grew much richer in that time. And it did not go evenly: for a while they used more light with less energy. That chips go the same way is our guess too. Every lamp and every glowing part is drawn as large as the energy it takes. For the machines, we chose to show the words of a quarter of a second, and how closely the grains lie. What each machine takes is worked out, and not measured.',
    sides: {
      there: 'Go to this machine', do: 'Answers at once: {answers}', all: 'A fuller jar draws more power',
      hand: { name: 'Today', side: 'It reads once for all answers', now: '≈ {joules} J for {per} words · {watts} W in all', says: 'The more answers there are, the less each word takes, and the machine draws a little more.' },
      chip: { name: 'Memory that adds', side: 'The way to the memory is short', now: '≈ {joules} J for {per} words · {watts} W in all', says: 'It saves even with a single answer. With more it waits less, and draws more.' },
      ai: { name: 'Adders beneath', side: 'A short way, and one reading for all answers', now: '≈ {joules} J for {per} words · {watts} W in all', says: 'So it writes far more words, and draws up to {more} times as much.' },
      beyond: { name: 'A mind cast in metal', side: 'It reads nothing', now: '≈ {joules} J for {per} words · {watts} W in all', says: 'A word takes little, always. But it is fully on, whether one asks or many. It writes {room} answers at a time, and the others wait in line.' }
    }
  },
  geometry: {
    do: 'Pull the parts apart', low: 'Close enough to think together. But hot.', mid: 'Cooler. But every trip is longer.', high: 'Cool, and far from each other.',
    chip: 'Memory and logic, close or apart', ai: 'A building laid round its pipes', beyond: 'A city, pulled the same two ways',
    does: { chip: 'Pull the parts apart', ai: 'Pull the racks apart', beyond: 'Spread the city out' },
    reads: { trip: 'as long a trip', cool: 'as cool' }, against: { hand: 'Compared with all of them close together', chip: 'Compared with its parts at their closest' }, guess: 'In the first picture, we chose how easily heat gets through the ball, compared with how easily it gets out. In the chip, we chose how far heat spreads. The parts are made up, and all alike. How warm each of the four machines gets is a guess too. The short trips of two of them come from two studies, so nobody knows which is shorter.',
    sides: { there: 'Go to this machine', do: 'Answers at once: {answers}', all: 'Four of the machines, from close to far apart',
      hand: { name: 'Memory that adds', side: 'The adders lie in the memory', now: '≈ {warmest} °C · {words} words a second each', says: 'A trip to the memory takes {less} times less energy than today. The switches there are slow, and the work warms the whole pile.' },
      chip: { name: 'Adders beneath', side: 'The adders lie under the memory', now: '≈ {warmest} °C · {words} words a second each', says: 'A trip takes {less} times less energy than today, straight down. All the heat leaves by one roof.' },
      ai: { name: 'Today', side: 'The memory lies beside the chip', now: '≈ {warmest} °C · {words} words a second each', says: 'Spread out, it never gets hot. But every number has to cross over, and that takes {waits} in 100 parts of its time.' },
      beyond: { name: 'Numbers that flow', side: 'A little of the mind on each of {chips} chips', now: '≈ {warmest} °C · {words} words a second each', says: 'Nothing is fetched, and nothing gets hot. But {idle} in 100 chips stand and wait, and there is room for only {room} answers.' }
    }
  }
};
