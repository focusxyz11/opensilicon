/* The words of what is built inside physics that adds, in English: its Block, one wire on which currents meet, Larger than life and as an idea (places/meet/index.js).
   They are a part of words/en/analog.js and of words/en/stories/analog.js. Strings only. */
export default {
  larger: {
    name: 'How many can meet?',
    lead: 'Click a number away. A red bead is off by more than one.',
    body: [
      'Here is one wire. [[Every cream piece|piece]] at it is a number of the mind, and lets through a current as large as itself. All the currents run together into [[the same wire|wire]], and what comes out in front is their sum. The blue bar shows the end of it, seen close.',
      'Then the door has to say how much that is. [[A bead|reads]] falls on the mark the door takes it for. Every bead is the same sum, read once more. [[The line|meant]] is where all of them should lie. A red one is too far off: by more than one number.',
      'No number lets through exactly as much as it should. Each trembles, by itself. With {meets} on the wire a reading is off by {meetsOff}. Some of the trembling cancels, but not all: with four times as many a reading is off by twice as much. Against the whole sum that is less and less. Against one number it is more and more.',
      'Why not let only a few meet? Because the door takes as much for a sum of four as for a sum of hundreds. In this machine {anMeet} share one. Here it is {meets}, and a number costs {meetsTakes} of what it costs with [[an adder of today|price]]. With four it would be {meetsDear}.',
      'So a wire on which few meet is dear, and on one where many meet a number can be missing, and nothing tells you. A mind bears neither: it needs every sum made {meetsAgain} times.'
    ],
    turn: 'Let 4 meet, click a number away, and look where the beads fall. Then do the same with 512.',
    asks: ['And as an idea?', 'How does an adder do it?', 'How much of that can a mind bear?'],
    keeps: 'Each sum: all its numbers are really added up, and every one trembles by itself. How the trembling grows, and what the door and an adder take.',
    guess: 'That the numbers are whole ones from 1 to 9 and none takes away; in a real mind about half of them do. That the same comes in for all. How the wire branches. That the door’s marks reach to the largest sum there could be. That these numbers tremble as those in another kind of memory do. And that too far begins at one number of usual size.'
  },
  idea: {
    name: 'A sum laid end to end',
    lead: 'Each piece trembles a little. Where does the last one end?',
    body: [
      'Take [[the numbers|piece]] off their wire and lay them end to end. Where the last one ends is the sum. That is all the wire does.',
      'But each is a little longer or shorter every time, and pushes all that come after it. So the end is never twice in the same place, and [[the beads|reads]] fall beside [[the line|meant]].',
      'With few pieces they fall within the length of one. With {meets} they are off by {meetsOff}. Where that is far more than one, you can take a piece out, and the beads fall where they fell before.',
      '[[The marks|scale]] below belong to the door. There are always {meetsSteps} of them, from nothing to the largest sum. The longer the row can get, the further apart they stand.'
    ],
    turn: 'Find out with how many numbers on the wire you can still see that one is missing.',
    asks: ['What does the wire look like?', 'What does an adder do instead?', 'What makes a current tremble?'],
    keeps: 'How long each piece is, how much it trembles, and so where every bead falls.',
    guess: 'That no number takes away, so that the row only ever goes forward. That the marks reach to the largest sum there could be. And how much each piece trembles: carried over from another kind of memory, a month after it was written. Where red begins is our choice too.'
  },
  labels: { piece: 'a number', reads: 'what was read', meant: 'the right sum', one: '{off} off', price: 'what one costs', adder: 'an adder' },
  parts: {
    piece: { name: 'a number of the mind: {k}', line: 'Click it, and it is missing from the sum.' },
    wire: { name: 'the wire', line: 'All {meetsLeft} currents run together in it.' },
    reads: { name: 'the same sum, read again and again', line: 'Off by {meetsOff}. Red: too far, by more than one number.' },
    meant: { name: 'the right sum', line: '{meetsMeant}, if none is missing.' },
    scale: { name: 'the door’s marks', line: '{meetsSteps} of them, however many numbers meet.' },
    one: { name: 'how far the beads are off', line: 'Each piece is as long as one number of usual size.' },
    adder: { name: 'an adder of today', line: 'What it takes for one number.' },
    price: { name: 'what one number costs', line: 'Here {meetsTakes} of what it costs with an adder of today.' }
  },
  stories: {
    piece: { is: 'One number the mind has learned. The longer it is, the more current it lets through.', now: 'This is one of {meets}, and it never lets through quite the same.', without: 'Its share would be missing. With few on the wire [[the beads|reads]] show it.', try: 'Take it out, with 4 on the wire and with 512.', guess: 'How much it trembles: carried over from another kind of memory.' },
    wire: { is: 'One piece of metal with many branches. What flows in anywhere comes out at its end.', now: '{meetsLeft} currents meet in it, one from each [[number|piece]], and nobody adds them.', without: 'There would be many small currents, and no sum.', guess: 'How it branches. A real one is straight and very long.' },
    reads: { is: 'The last sixteen readings of the same sum. A bead lies on the mark that the door took it for, and is red if that is more than one number off.', now: 'They are off by {meetsOff} from [[the line|meant]].', without: 'You would have one reading, and would believe it.', try: 'Let fewer meet, and more. When is a reading off by more than one number?' },
    meant: { is: 'The sum as an adder would make it: {meetsMeant}, every time.', now: 'It stands here for you. In the machine nobody knows where it is. Take a number out, and a second line shows what is left.', without: '[[The beads|reads]] would look just as good.', guess: 'That it is known at all. Only a machine that adds with gates could tell.' },
    scale: { is: 'What the door can say. [[A bead|reads]] never lies between two marks.', now: 'From one mark to the next is {meetsStep}.', without: 'The sum would stay a current, and no chip could use it.', try: 'Let more meet, and the same marks have to reach further.', guess: 'That they reach to the largest sum there could be. A real door is set to reach less far, and is finer.' },
    one: { is: 'A measure, to hold beside [[the beads|reads]]. Each piece of it is as long as one number of usual size.', now: 'It is as long as the beads are off: {meetsOff}.', without: 'You would see that the beads are scattered, and not whether it is much.' },
    adder: { is: 'The energy an adder of today takes to multiply and add one number, once that lies beside it.', now: 'It is the same however many there are, and nothing trembles.', without: 'You could not tell whether [[the wire|wire]] is cheap.' },
    price: { is: 'The energy to use one number once. The blue bar is [[this wire|wire]] with its door, the grey one an adder of today.', now: 'Here it is {meetsTakes} of the adder’s, and {meetsDoor} of that goes to the door.', without: 'Nobody would see why so many have to meet.', try: 'Let fewer meet, or more.', guess: 'That what was measured on one chip and worked out for another can be added up.' }
  },
  /* what the picture says just now, and what a hand can do */
  meets: {
    all: '{meets} meet: {wrong} of {beads} beads too far off',
    out: '{meetsLeft} of {meets} meet: {wrong} of {beads} beads too far off',
    left: '{meetsLeft} of {meets}',
    with: 'with all {meets}',
    without: 'without {s}',
    withoutIt: 'without it',
    less: 'less than one number',
    single: '≈ one number',
    about: '≈ {n} numbers',
    part: 'a small part of a number',
    take: 'Take it out',
    back: 'Put it back',
    backAll: 'Put all back'
  }
};
