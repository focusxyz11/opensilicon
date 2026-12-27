/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. Cut open: machine-cut.js. */
import cut from './machine-cut.js';

export default {
  rail: 'Machine',
  line: 'many packages, power and cooling',
  takes: { much: '{wordSums} sums', of: 'for one word' },
  changed: { much: '{wordSums} sums', of: 'shared by {share}' },
  down: 'What lies under one of its eight coolers',
  levels: {
    stack: {
      name: 'Eight packages, one machine',
      lead: 'Most of it is there to feed, cool and connect.',
      body: [
        'A factory lives on its deliveries: let one be late, and all of it stands still. Here eight [[packages|package]] do the work, and nearly all the rest serves them. [[Power|supply]] comes in, heat goes out by [[the coolers|cooler]].',
        'Each package could write alone, but it waits long for its memory. So several may share a word: each holds a part of every layer, with less to read. With {share}, a word comes {sooner}.',
        'Why not eight times as soon with eight? In every layer, each needs what the others found. So they meet twice, through [[four junctions|between]], and all wait for the last. With {share}, that takes {talks} of 100 moments. Eight that work alone write more words in all.'
      ],
      turn: 'A word is shared by {share} now. Try one, then eight. How much sooner does it come, and where did the rest go?',
      asks: [
        'How large is it?',
        'What is under a cooler?',
        'Where does all that heat begin?'
      ],
      keeps: 'What joins what, and how long the packages work between two meetings.',
      guess: 'Where things lie, that two take as long to meet as eight, and that a package’s other work stays the same.'
    },
    real: {
      name: 'The box, opened',
      lead: 'Most of this box is there to move air.',
      body: [
        'It is {boxWide} wide, {boxLong} long, and weighs {boxWeight}. Here its lid, one side and one cooler are off. The work is done in eight [[packages|package]], each on silicon no larger than a stamp.',
        'Why so much box? All the power that goes in comes out as heat, and here only air carries it off: [[the fans|fans]] push {boxAir} a second through [[the coolers|cooler]].'
      ],
      turn: 'Click [[a cooler|cooler]]. How long would the chip under it last without it?',
      asks: [
        'What is under a cooler?',
        'Where does the heat go?'
      ],
      keeps: 'Every published size: the box, the board, the coolers’ height. The fans would move too fast to be seen.',
      guess: 'Where each part stands, how large a package’s own board is, how its coolers are cut, and how strongly they colour.'
    },
    cutaway: cut.level
  },
  follow: {
    heat: {
      real: {
        name: 'All of it ends as heat',
        lead: 'What goes in as power comes out as warm air.',
        body: [
          'With {answers} at once in each package the machine draws {allPower}: {chipShare} for the packages, the rest for [[the fans|fans]] and all else.',
          'Follow one word outward. Here it takes {wallTakes}, {packTakes} of it for the packages. The hall that cools it and brings the power takes {hallMore} more. A whole nuclear reactor could then run {plantRuns} such machines, which together write {plantWrites} words a second.',
          'All the halls of the world, whatever they do, took as much in {hallsYear} as {plants} such reactors give without a pause. For {hallsThen}, about {hallsMore} that is projected. Yet one task takes far less each year than the year before.'
        ],
        turn: 'Ask for more than {answers}, and each word takes less. What would you do with what is saved?',
        asks: ['Where on the chip is it made?', 'What is all that power for?'],
        keeps: 'How much heat each part makes, and how warm it makes the air.',
        guess: 'What the rest of the box draws, always the same, and how hot the bare package is. The hall is an average one; the best take less.'
      }
    }
  },
  does: { off: 'Take it off', on: 'Put it back' },
  telling: 'Each package draws {eachPower}. Air out {airWarmer} warmer',
  apart: 'nothing: it was taken off one package, so that you can look at the chip', ...cut.play,
  nothing: 'nothing, and its chip is too hot after {lasts}',
  labels: { cooler: 'cooler', loose: 'taken off', between: 'four junctions', supply: 'power', fans: 'fans', computer: 'computer', ...cut.labels },
  parts: {
    ...cut.parts,
    cooler: { name: 'a cooler', line: 'Thin metal fins. Air blown through them takes the heat away.' },
    loose: { name: 'a cooler', line: 'It lay on the bare package, and was taken off so that you can look at the chip.' },
    supply: { name: 'power', line: 'Turns what comes from the wall into what a chip can use.' },
    between: { name: 'four junctions', line: 'Packages that share a word meet here, and hand on what each found.' },
    package: { name: 'a package', line: 'One chip and its memory. The cooler is taken off this one.' },
    fans: { name: 'fans', line: '{fans} of them, two deep, draw air in at the front and push it out at the back.' },
    board: { name: 'the board', line: 'One sheet that joins eight packages and four junctions.' },
    computer: { name: 'an ordinary computer', line: 'Two processors and their memory. They hand out the work.' }
  }
};
