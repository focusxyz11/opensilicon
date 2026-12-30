/* The cards of the big questions, in English (kit/worlds.js, cards/). For each: do, what the hand does with its thing, and does, what it does in the three other pictures; low, mid, high, what is said of it as the hand goes on;
   chip, ai, beyond, the name of the same question's picture in a chip, in AI and far from chips; reads, what the numbers under a picture are that is worked out, against, what they are measured by, and guess, what in it is ours; what is told under these three stands with the question itself, words/en/questions.js. No answer stands here. */

export default {
  perfect: {
    do: 'Run it faster', low: 'One drawing, and no two chips alike.', mid: 'One after another, they are late.', high: 'Most of them fail, and the drawing was perfect.',
    chip: 'All wait for the slowest', ai: 'A hall that keeps breaking off', beyond: 'A bridge that sways',
    does: { chip: 'Run it faster', ai: 'Let more of them fail', beyond: 'Let it sway' },
    reads: { clock: 'as fast', late: 'as many late', energy: 'as much energy' }, against: { hand: 'against the speed they were drawn for', chip: 'so that the slowest is in time too' }, guess: 'Every chip on the wafer, and how fast it came out, is ours. In the chip, one row of them stands for its parts, as if parts differed as whole chips do. What is pale there waits. All get just the voltage that the slowest needs, at the start too.'
  },
  whole: {
    do: 'Let more parts go wrong', low: 'Round it lie a hundred tries. Red is where it fell.', mid: 'It still stands. But look at the red.', high: 'One too many.',
    chip: 'A few extra bits stand guard', ai: 'Nine of ten say the same', beyond: 'Cells die, and the body lives',
    does: { chip: 'Let more bits flip', ai: 'Let more of them be wrong', beyond: 'Let more cells die' },
    reads: { rarely: 'as steady', often: 'as shaky', flips: 'as many wrong bits', lost: 'as many words lost' }, against: { hand: 'against one leg alone', chip: 'against one wrong bit in 200' }, guess: 'That a leg gives way one time in ten, each by itself, and that the table stands as long as most of its seven legs hold. Twice as steady is: it falls half as often. A real bit goes wrong far more seldom than here, and the word that is drawn is an unlucky one: four in five do better. The marks round it are a hundred tries, and the red ones went wrong.'
  },
  trust: {
    do: 'Test more of it', low: 'The lit corner is what was tried.', mid: 'You tried far more. There is even more to try.', high: 'Still dark. And people lean on it.',
    chip: 'More cases than anyone can try', ai: 'Who checks the checker?', beyond: 'An aircraft nobody can see into',
    does: { chip: 'Test more of it', ai: 'Let one more check', beyond: 'Light more of it up' },
    reads: { tries: 'as many tried', all: 'as many to try' }, against: { hand: 'against one machine and a small adder', chip: 'against a day of 10,000 machines' }, guess: 'A billion tries a second for each machine, and how many more of them come as the adder gets wider, one bit at a time; the chip is one adder, for numbers of 35 bits. How much of it all is lit is true, counting the pieces within. How much it grows is not: that could not be drawn.'
  },
  nature: {
    do: 'Push the first', low: 'Eleven and five, in ones and noughts. One push.', mid: 'Each stone hands a one on to the next.', high: 'Sixteen. No stone knows what it did.',
    chip: 'The same sum in gates', ai: 'Will it ever stop?', beyond: 'One small rule, followed on',
    does: { chip: 'Do more of the sum', ai: 'Go round again', beyond: 'Add more rows' },
    reads: { long: 'as long', ticks: 'as long', cells: 'the cells' }, against: { hand: 'against one stone alone', chip: 'against one gate alone', beyond: 'against the one it began with' }, guess: 'That a stone takes as long from the first push on, and that a digit holds nothing up. Where both numbers have a one, or one of them, is seen as the stones are set up; the stones do the carrying. All gates are taken to be equally quick.'
  },
  body: {
    do: 'Pull the string', low: 'One string runs through fifteen joints.', mid: 'Each joint bends until it meets the stone.', high: 'It holds. Where was that worked out?',
    chip: 'It touches nothing', ai: 'To tie it, feel it give', beyond: 'A bag of coffee lifts an egg',
    does: { chip: 'Send in more numbers', ai: 'Draw it tight', beyond: 'Lower the bag, and lift' },
    reads: { carries: 'the weight of the stone' }, against: { hand: 'held by one string' }, guess: 'The hand, the stone and its weight, the springs in the joints, and how soon a finger slips. And that the stone stays in the middle of the hand.'
  },
  emergence: {
    do: 'Let them watch each other', low: 'Each goes its own way.', mid: 'Each turns the way the ones beside it go.', high: 'All go one way, and nobody leads.',
    chip: 'Two gates in a loop remember', ai: 'One test, marked in two ways', beyond: 'Ants that find a way',
    does: { chip: 'Let the two hear each other', ai: 'Let the mind grow', beyond: 'Let more ants follow' },
    reads: { speed: 'as fast a flock', left: 'as much remembered', digits: 'the digits right', sums: 'the sums right' }, against: { hand: 'against birds that watch nobody', chip: 'against gates left alone', ai: 'against a smaller mind' }, guess: 'How much a bird errs, and that they fly all equally fast. The birds are really flown, by that one rule. The loop is the simplest there is, and a real one holds far better. The test and its marks are ours. The ants are drawn.'
  },
  build: {
    do: 'Ask each for a larger one', low: 'Each builds one much like itself.', mid: 'More parts at every step. What is wrong is handed on.', high: 'Too much is wrong. Here the line breaks off.',
    chip: 'Chips draw chips', ai: 'Code that writes the next', beyond: 'A threshold to cross',
    does: { chip: 'Let it draw on', ai: 'Let each write the next', beyond: 'Let each build a larger one' },
    reads: { step: 'the parts each time', last: 'by the last' }, against: { hand: 'against the first' }, guess: 'How often a part goes wrong, how much more often in haste, and that a machine builds nothing once more than a quarter of it is wrong. What is red is what the rules make wrong, piece for piece. No machine gets more than 110 parts. In the last picture the blue height is a threshold nobody has measured.'
  },
  humans: {
    do: 'Have more made', low: 'One person can look at sixty. They stand in the light.', mid: 'A better one is made. It stands in the dark.', high: 'The best one is among them. Who sees it?',
    chip: 'Blue: no other plan beats it', ai: 'Finished, and never asked for', beyond: 'Little light, much to read',
    does: { chip: 'Have more plans made', ai: 'Have more painted', beyond: 'Have more written' },
    reads: { made: 'as many', near: 'as near your wish', plans: 'the plans', left: 'as many unbeaten' }, against: { hand: 'against sixty', chip: 'against four' }, guess: 'That one person has sixty looks, and that the vase you would choose, the blue one, is the one nearest to a wish that we set. In the chip we made up the blocks, what they say to each other and how warmth spreads. One plan beats another if its numbers travel no farther, it gets no hotter, and it is better in one of the two.'
  },
  compute: {
    do: 'Try, and try again', low: 'Any way at all. The idea’s thread is far shorter.', mid: 'Change something. Keep it if it is shorter.', high: 'Shorter than the idea’s, by tries alone.',
    chip: 'Parts that nobody places', ai: 'The machine that searched', beyond: 'Nobody planned these fish',
    does: { chip: 'Swap two, and look again', ai: 'Look further ahead', beyond: 'Let more be born' },
    reads: { tries: 'the tries', thread: 'as short', swaps: 'the swaps', close: 'as close' }, against: { hand: 'against the first try', chip: 'against the start' }, guess: 'The amber thread is the idea’s, the blue one is found by trying. Where the pins stand, and the small block with its wires, is ours. Both searches are really run, and the run in the middle is shown. The chess moves and the fish are drawn.'
  },
  moore: {
    do: 'Go on climbing', low: 'Every two years, one step up.', mid: 'A step up is about twice as many.', high: 'Known up to 2021. Blue is a guess.',
    chip: 'The pieces are switches, the height is the clock', ai: 'More computing every year', beyond: 'The track is laid just ahead',
    does: { chip: 'Let the years go by', ai: 'Let the years go by', beyond: 'Lay more track' },
    reads: { switches: 'as many switches', ticks: 'as quick a clock' }, against: { hand: 'against a chip of 1971', chip: 'against a chip of 2005' }, guess: 'What the middle of all chips is in a year: the nearest in time count most. A step is as high as that middle, counted in doublings. The blue ones are a straight line through all the chips, carried on for ten years. In the chip, a plate for every four years, from 2005 to 2021. It has as many pieces as there are switches for each one of 2005. They stand as high as its clock is quick.'
  },
  physics: {
    do: 'Shake it harder', low: 'Six yellow wheels and one cord. The pen draws their sum.', mid: 'The blue line is right. Red is more than 5% off.', high: 'It still adds. Is it still good enough?',
    chip: 'Kept far apart, at a price', ai: 'Currents add themselves', beyond: 'A wrong letter is taken out again',
    does: { chip: 'Keep them further apart', ai: 'Shake it harder', beyond: 'Go on copying' },
    reads: { off: 'as far off', apart: 'as far', energy: 'the energy', shaking: 'as far off', fewer: 'fewer right' }, against: { hand: 'against hardly shaken', chip: 'as few misread', ai: 'against hardly shaken' }, guess: 'That each wheel brings a shake of its own, and how large it is. In the chip, the shaking is far larger than a real one. The hundred answers are worked out from a study that was itself a simulation, and which of them go wrong is ours. How the letters are copied is drawn, with a mistake far sooner than a cell makes one. How hard it shakes begins at another size in each picture; from there it grows alike.'
  },
  digital: {
    do: 'Move the border', low: 'A wave. We only call it ones and noughts.', mid: 'On this side, each is called one or the other.', high: 'Hardly a wave is left. Was it ever ones and noughts?',
    chip: 'No wire carries a 1', ai: 'How exact must each one be?', beyond: 'Somebody drew the line',
    does: { chip: 'Move the border', ai: 'Round more of them off', beyond: 'Raise the line' },
    reads: { heights: 'as many heights', wrong: 'as many misread', less: 'less to store', sum: 'the sum' }, against: { hand: 'against a 0 and a 1', chip: 'against a border halfway', ai: 'against full numbers' }, guess: 'The wave, and the numbers in the pile. Under the wire, the shaking is far larger than on a real one; its twenty bits are spread as noise is spread, and what is red was misread. In the pile a rough number is none, a half or a whole. The more numbers there are, the less their sum is off.'
  },
  time: {
    do: 'Let the world turn faster', low: 'The arrow is what was learned. It nearly points at the world.', mid: 'It points at where the world was. Red is how far that is.', high: 'The world is long gone, and the lesson fades.',
    chip: 'Quick sums, slow fetches', ai: 'Taught once, and left behind', beyond: 'A wing, a flower, a tree: many speeds at once',
    does: { chip: 'Make only the sums quicker', ai: 'Let the day go by', beyond: 'Let time go by' },
    reads: { pace: 'as fast', behind: 'as far behind', sums: 'as quick at sums', words: 'as many words a second' }, against: { hand: 'against the slowest world', chip: 'against today’s machine' }, guess: 'How long a lesson lasts, and that the old fades evenly. The pale world is the one that was learned, and it fades as the lesson does. The chip writes as many answers at once as find room, and nothing in it gets quicker but the sums. The three swing in their order, but far too close to each other: a new chip takes years, and no eye could follow a sum.'
  },
  fluid: {
    do: 'Make more of it soft', low: 'The dark part is hard. It was made for cubes. Later the work comes as balls, and red is what it cannot take.', mid: 'The gold part is soft. It takes any shape, and needs far more energy.', high: 'Now nearly all of it is soft. It takes almost every piece of work. Is that worth the energy?',
    chip: 'Dark is fixed, gold can be set again', ai: 'The work has moved on', beyond: 'A foal, and a child',
    does: { chip: 'Leave more of it open', ai: 'Leave more of it open', beyond: 'Let them grow up' },
    reads: { done: 'as much done', energy: 'the energy', room: 'the room', power: 'the power', fits: 'as much of the work' }, against: { hand: 'against a hard one', chip: 'against fixed wires', ai: 'against one cast for 2016' }, guess: 'The board is a model of ours. It is built once, each row is two years of work, and how fast the work changes is our guess. In the chip, nine pieces of work are alike and are left open one by one. What an average circuit then takes was measured. Nobody made a chip that is cast for the work of 2016, but the shares of that work are real. For the machines, we guess that new chips are cast for every better mind. We also guess what a chip costs, and which better minds are still to come.',
    sides: {
      way: 'Which side did the machines take?', back: 'Back to the four worlds', there: 'Go to this machine', do: 'Months gone by: {months}', all: 'The water rises with every better mind',
      hand: { name: 'Cast in metal, and kept', side: 'Nothing in it can change', now: '≈ {words} words a second · better minds it does not have: {newer}', says: 'What it has learned is laid as wire, so a word takes hardly any time. But it stays what it was on the first day, and the water closes over it.' },
      chip: { name: 'Cast in metal, again and again', side: 'New chips for every better mind', now: '≈ {words} words a second · better minds it does not have: {newer}', says: 'New chips come {late} months after their mind was learned, so every time it is late for a while. The old ones are thrown away: {gone} chips by now. All of it has cost about ${money}.' },
      ai: { name: 'Numbers that flow', side: 'The mind lies spread over {chips} chips', now: '≈ {words} words a second · always the newest mind', says: 'It reads a new mind in within minutes. But one mind needs all of its chips, and while they write one answer, {idle} in 100 of them wait.' },
      beyond: { name: 'Today', side: 'The mind lies in the memory beside one chip', now: '≈ {words} words a second · always the newest mind', says: 'It reads a new mind in within minutes. But for every word the whole mind has to cross over from the memory, and that is {waits} in 100 of its time.' }
    }
  },
  copy: {
    do: 'Copy it better', low: 'One grew. The other is its copy.', mid: 'Closer, and dearer with every branch.', high: 'The same shape, and far heavier. The same mind?',
    chip: 'To act alike, they must be large', ai: 'Trained once, copied often', beyond: 'Nobody can hand on how to ride',
    does: { chip: 'Make the switches larger', ai: 'Copy it better', beyond: 'Learn to ride' },
    reads: { alike: 'as alike', energy: 'the energy', same: 'as alike', room: 'the room' }, against: { hand: 'against the thinnest', chip: 'against the smallest' }, guess: 'How far the thinnest copy and the smallest switches are off, which is drawn larger than it is. That what differs half as much must be four times as large is a rule for real switches, and here it is held to go for branches too.'
  },
  efficiency: {
    do: 'Make light cheaper', low: 'One lamp, and it was dear.', mid: 'Each is smaller: it takes less. And there are more.', high: 'Less for each, and more in all.',
    chip: 'One part becomes four, and each takes less', ai: 'Halls, planned round power', beyond: 'Better engines, more coal',
    does: { chip: 'Cut each into four', ai: 'Make computing cheaper', beyond: 'Make better engines' },
    reads: { light: 'as much light', asked: 'as many parts', total: 'as much energy in all' }, against: { hand: 'against the first lamp', chip: 'against a single part' }, guess: 'We also chose how many more lamps and parts are asked for as each gets cheaper. We took it from the light one person used in Britain, from 1800 to 2000. But people also grew much richer in that time. And it did not go evenly: for a while they used more light with less energy. That chips go the same way is our guess too. Every lamp and every glowing part is drawn as large as the energy it takes. For the machines, we chose to show the words of a quarter of a second, and how closely the grains lie. What each machine takes is worked out, and not measured.',
    sides: {
      there: 'Go to this machine', do: 'Answers at once: {answers}', way: 'What does a word take in each machine?', back: 'Back to the four worlds', all: 'Every grain is a word, as large as its energy',
      hand: { name: 'Today', side: 'It reads once for all answers', now: '≈ {joules} J for {per} words · {watts} W in all', says: 'What it reads from the memory serves every answer at once. The more there are, the less each word takes, and the machine draws a little more.' },
      chip: { name: 'Memory that adds', side: 'The way to the memory is short', now: '≈ {joules} J for {per} words · {watts} W in all', says: 'It saves on the way, even for a single answer. With more answers it waits less, and draws more.' },
      ai: { name: 'Adders beneath', side: 'It saves on both', now: '≈ {joules} J for {per} words · {watts} W in all', says: 'The way is short, and one reading serves every answer. So it writes far more words, and draws up to {more} times as much.' },
      beyond: { name: 'A mind cast in metal', side: 'It reads nothing', now: '≈ {joules} J for {per} words · {watts} W in all', says: 'A word takes little, always. But it is fully on, whether one asks or many. It writes {room} answers at a time, and the others wait in line.' }
    }
  },
  geometry: {
    do: 'Pull the parts apart', low: 'Close enough to think. And hot.', mid: 'Cooler. And every trip is longer.', high: 'Cool, and far from each other.',
    chip: 'Memory, right beside logic', ai: 'A building laid round its pipes', beyond: 'A city, pulled the same two ways',
    does: { chip: 'Pull the parts apart', ai: 'Pull the racks apart', beyond: 'Spread the city out' },
    reads: { trip: 'as long a trip', cool: 'as cool' }, against: { hand: 'against all of them close together', chip: 'against its parts at their closest' }, guess: 'How easily the heat gets through the ball, against how easily it gets out; and in the chip how far it spreads. The parts are ours, and all alike. And for the machines, how warm each of them gets; and since their two short trips come from two studies, which is the shorter is not known.',
    sides: {
      way: 'Which side did the machines take?', back: 'Back to the four worlds', there: 'Go to this machine', do: 'Answers at once: {answers}', all: 'Four of the machines, from close to far apart',
      hand: { name: 'Memory that adds', side: 'The adders lie in the memory', now: '≈ {warmest} °C · {words} words a second each', says: 'A trip to the memory takes {less} times less energy than today. The switches there are slow, and the work warms the whole pile.' },
      chip: { name: 'Adders beneath', side: 'The adders lie under the memory', now: '≈ {warmest} °C · {words} words a second each', says: 'A trip takes {less} times less energy than today, straight down. All the heat leaves by one roof.' },
      ai: { name: 'Today', side: 'The memory lies beside the chip', now: '≈ {warmest} °C · {words} words a second each', says: 'Spread out, it never gets hot. Every number has to cross over, and that is {waits} in 100 of its time.' },
      beyond: { name: 'Numbers that flow', side: 'A little of the mind on each of {chips} chips', now: '≈ {warmest} °C · {words} words a second each', says: 'Nothing is fetched, and nothing gets hot. {idle} in 100 chips stand and wait, and there is room for {room} answers.' }
    }
  }
};
