/* The stories of the things of one machine, layer by layer, in English: physics that adds. As in words/en/stories/adds.js. */
import inside from '../analog-inside.js';

export default {
  mind: {
    says: { is: 'An answer of this machine to a sum told as a story. Each tile is a step, and each step leans on the one before.', now: 'Every sum is made {again}. Of a hundred like this it gets {anWrong} wrong.', without: 'You would have only [[today’s answer|holds]], and nothing to doubt.', try: 'Have the sums made again. From when on do the two rows say the same?', guess: 'The story, and at which step it goes wrong.' },
    holds: { is: 'The same steps, by the same mind, on today’s machine. There every sum is made of yes and no, and comes out the same each time.', now: 'It lies here so that you can compare.', without: 'You would read [[the row in front|says]], and find nothing wrong with it.', guess: 'That today’s machine always gets it right. A mind makes mistakes of its own too, in every machine.' },
    hundred: { is: 'Room for a hundred hard sums that this mind can do. A peg stands for each one that comes out right.', now: '{anRight} stand, with every sum made {again}. A month ago, made once, all but {anFresh} did. The numbers have faded.', without: 'You would know one [[answer|says]], and would take it for all.', try: 'Have the sums made more often. How suddenly do they stand up?', guess: 'Which of them hold, and how fast it gets worse past the edge.' },
    learned: { is: 'What the mind has learned, layer on layer: the very numbers that every machine here has.', now: 'They lie in the machine below, as how well small switches conduct.', without: 'There would be nobody to ask [[the sums|hundred]].' },
    pieces: { is: 'The layer below, seen from here: the machine [[this mind|learned]] runs on.', now: 'A word takes it {anMs}.', without: 'The mind would be a long list of numbers.' }
  },
  machine: {
    pieces: { is: 'Memory that adds with currents. The mind was written into it once, and stays.', now: 'A word asks every layer in it, four times, for {anEach} each time.', without: '[[The big chip|rest]] would have to fetch the mind for every word, as today.', guess: 'That there are eight: as many as it takes if a whole piece is as dense as the small one that was built.' },
    rest: { is: 'A package like the one in today’s machine, with a big chip and its memory.', now: 'It does what is new with every word. That takes longer than all the sums in [[the pieces|pieces]].', without: 'The pieces know what was learned, and not what was just said.', guess: 'That its other work takes as long as it does today.' },
    said: { is: 'Ordinary memory beside the big chip. In today’s machine most of it is filled with the mind.', now: 'Here only what the answers have said lies in it, for {answers} now. There is room for {anRoom}.', without: '[[The big chip|rest]] would forget each word as soon as it was said.', try: 'Ask for more answers. How long until it is full?' },
    way: { is: 'The way between [[the pieces|pieces]] and [[the big chip|rest]].', now: 'A word goes there and back for each layer of the mind, {realLayers} times.', without: 'The pieces would add, and nobody would hear of it.', guess: 'That this takes no time. It takes some, and we left it out.' },
    piece: { is: 'One of [[the eight|pieces]], as large as today’s big chip.', now: 'It holds {anHolds} numbers and needs no power to keep them.', without: 'An eighth of the mind would be missing.' }
  },
  package: {
    doors: { is: 'A thin chip made of ordinary switches. Numbers go in through it, and sums come out.', now: 'It works for one floor of each field at a time.', without: '[[The floors|floors]] would add, and nobody could read it.', guess: 'How thin it is, and how it lies.' },
    floors: { is: 'Sheets of metal and glass, one on another, with thin tubes through all of them. Where a tube goes through a sheet there is a switch, and in it a part of a number.', now: 'Each lies there as it was written a month ago, and a little less exactly.', without: '[[The chip above|doors]] would have nothing to read.', guess: 'How thick they are drawn, and that a month has passed.' },
    joint: { is: 'Small patches of copper on both chips, face to face. Pressed together and warmed, they grow into one.', now: 'What goes in and what comes out passes here.', without: '[[Two chips|floors]], one knowing everything and one able to ask.', guess: 'How many are drawn: far fewer than there are.' },
    die: { is: 'The piece from above, with [[the chip on top|doors]] opened.', now: 'All its fields work side by side.', without: 'There would be no sum here.' }
  },
  chip: {
    fields: { is: 'A block of numbers. At one side rows go in, at the other wires come out.', now: 'One of its {anFloors} floors adds. The others keep still, and take nothing.', without: 'Its part of the mind would be missing.', guess: 'How many there are. Under [[each|floor]] lie far more floors than are drawn.' },
    floor: { is: 'The one floor of this field that is asked just now.', now: '{anMeet} numbers come in, and {anOut} sums come out, all at once.', without: '[[The counters|readers]] would have nothing to count.', guess: 'Which floor it is.' },
    readers: { is: 'The way out of the world of currents. Each stands at the end of one wire and counts how much arrives.', now: 'They take most of the room and most of the energy, and every floor of [[the field|fields]] has to wait for them.', without: 'The sum would be there, and stay a current.', guess: 'How large they are drawn.' },
    part: { is: 'A few rows and wires out of [[one floor|floor]].', now: 'All of it works at once, and nothing moves in it but current.', without: 'A few sums would be missing.' }
  },
  blocks: {
    comes: { is: 'What has been worked out of a word so far, as a voltage on a row. A large number stays on for long, a small one only for a moment.', now: 'Every number in the row feels it at the same time.', without: 'No current would flow, and [[the wire|wire]] would add nothing.', guess: 'How long it is on: slowed down very far.' },
    kept: { is: 'A number the mind has learned, as how well a crossing conducts. Large ones let much through.', now: 'It was set to one of {anHeights} steps, and has faded a little since.', without: 'Its share would be missing in [[the sum|wire]], and nobody would notice.', guess: 'That it is drawn larger where it lets more through.' },
    wire: { is: 'A piece of metal. Whatever flows into it anywhere flows out at its end.', now: 'A real one adds {anMeet} numbers in {anEach}.', without: '[[Many small currents|kept]], and no sum.', guess: 'How many meet here: a few for very many.' },
    reader: { is: 'A small cup that the current fills. When it is full it is emptied, and the column beside it grows by one.', now: 'The pale columns are the last three counts, and the line is where all should be. Each is a little off.', without: '[[The sum|wire]] would be a current, and no chip could use it.', guess: 'How far off it is here: far more than in a real one, so that it can be seen.' },
    cell: { is: 'One crossing of a row and [[a wire|wire]].', now: 'A number is multiplied here, and nothing decides.', without: 'One product less.' },
    ...inside.stories
  },
  gate: {
    empty: { is: 'The place where four switches make a gate in every other machine. These are only its outlines.', now: 'Nobody has to decide anything here, for the sum is already made.', without: 'With gates here every mistake would be wiped away, and every sum would take hundreds of them. [[The way|through]] goes on without.' },
    through: { is: 'What stands here instead: nothing but a way from the wire down to one switch.', now: 'The current passes [[the empty place|empty]] as it is, with whatever is off in it.', without: 'The numbers could not be reached.' }
  },
  switch: {
    held: { is: 'Electrons that a high voltage once drove through a skin. They hardly ever get out again.', now: 'They are how a number is kept: in one of {anHeights} steps, from many to few.', without: 'The switch would stand wide open, and [[all|stream]] would get through.', guess: 'How many there are. Now and then one gets away, which is drawn far too often.' },
    stream: { is: 'The current that gets past. It is the number, multiplied by what comes in.', now: 'It never stops completely, and it is never quite even. [[The locked-in ones|held]] leave it only so much room.', without: 'The number would be there, and nobody could use it.', guess: 'How many electrons are drawn: a few for very many.' },
    pull: { is: 'One of the metal sheets of a floor. A voltage on it draws electrons into the way.', now: 'It pulls on every switch of its row alike. What lies between, [[the locked-in ones|held]], makes the difference.', without: 'No current would flow at all.' },
    atoms: { is: 'The tube that the current runs through: silicon, as in every switch.', now: 'Heat shakes [[the electrons|stream]] in it all the time.', without: 'There would be no way.', guess: 'That it is a smooth bar. A real one is made of many small crystals.' }
  },
  atom: {
    silicon: { is: 'A crystal: every atom holds four others. Warm things shake, and at room temperature a crystal is warm.', now: 'Each atom trembles about its place, and [[electrons|crowd]] that come by are knocked off their way.', without: 'There would be nothing to go through, and nothing to go wrong.', guess: 'How far they shake: drawn larger and very much slower.' },
    crowd: { is: 'A current is no smooth thing. It is one electron, and one more, and each finds its own way.', now: 'In every moment the same number comes. Which of them turn back, nobody can say beforehand.', without: 'No current, and [[nothing to count|counted]].', guess: 'How many are drawn: a few for very many.' },
    counted: { is: 'All of [[the electrons|crowd]] that got out in one moment, laid in a row. The next moment has the next row.', now: 'The bar over them is where each would end if nothing shook. In a real current the rows differ by far less, and a sum of many numbers still feels it.', without: 'You would think that a current always says the same.', guess: 'How uneven they are, and that a moment has an end.' }
  }
};
