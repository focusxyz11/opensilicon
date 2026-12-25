/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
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
        'Under every [[cooler]] lies a package that can write by itself. But it waits long for its memory, so several may share a word: each holds a part of every layer, with less to read and add.',
        'Yet in every layer all meet twice, through [[four junctions|between]], and tell what they found: {meetings} meetings a word, {meeting} each. With {share}, {talks} of 100 moments go into that, and words come {sooner} times as soon. Eight that share nothing write more in all.'
      ],
      turn: 'Pull the blue knob over more packages, until a word comes twice as soon. Then do it again from another layer, with this one as it was. Which way costs less?',
      asks: [
        'How large is it really?',
        'What is under a cooler?',
        'Where does all that heat begin?'
      ],
      keeps: 'What is in the machine, what joins what, and how long its packages work between two meetings.',
      guess: 'Where things lie. That a meeting takes as long with two as with eight, and that a package’s other work does not get less.'
    },
    real: {
      name: 'The box, opened',
      lead: 'Most of this box is there to move air.',
      body: [
        'As it stands in a room: {boxWide} wide, {boxLong} long, {boxWeight}. Its lid and one side are off. The work is done in eight pieces of silicon, each no larger than a stamp. Everything else feeds them, joins them or keeps them cool.',
        '[[The fans|fans]] pull in {boxAir} of air a second and push it through [[the coolers|cooler]] and out at the back. With {answers} at once each package draws {eachPower}, and the air leaves {airWarmer} warmer than it came.',
        'So its size is not the size of its thinking. It is the size of what air can carry away.'
      ],
      turn: 'Take a cooler off. How long would the chip under it last?',
      asks: [
        'What is under a cooler?',
        'Where does the heat go?'
      ],
      keeps: 'Every size that is published: the box, the board, the coolers’ height. Only the fans would move, too fast to be seen, so here they stand still.',
      guess: 'Where each part stands, how large one package’s own board is, and how its coolers are cut. No plan of it is published.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'All of it ends as heat',
        lead: 'What goes in as power comes out as warm air.',
        body: [
          'Nothing here is kept. With {answers} at once in each of its packages the machine draws {allPower}, and every bit of it leaves as warm air: {airWarmer} warmer than it came.',
          'The eight packages make {chipShare} of it, nearly all on eight pieces of silicon no larger than stamps. That is why [[the coolers|cooler]] stand so tall: heat made on a stamp has to be spread until air can take it.',
          'Ask for one answer only, and the chips mostly wait. They still draw more than half of the most they can. Waiting is not free.'
        ],
        asks: ['Where on the chip is it made?', 'What is all this in the box?', 'What is all that power for?'],
        keeps: 'How much heat each part makes, and how warm the air gets by it.',
        guess: 'How the rest of the box shares what the packages leave, and that it draws the same whatever they do. The package that lies bare is drawn as hot as the others.'
      }
    }
  },
  does: { off: 'Take it off', on: 'Put it back' },
  telling: 'Each package draws {eachPower}. Air out {airWarmer} warmer',
  nothing: 'nothing, and its chip is too hot after {lasts}',
  labels: { cooler: 'cooler', between: 'four junctions', supply: 'power', fans: 'fans', computer: 'an ordinary computer' },
  parts: {
    cooler: { name: 'a cooler', line: 'Thin metal fins. Air blown through them takes the heat away.' },
    supply: { name: 'power', line: 'Turns what comes from the wall into what a chip can use.' },
    between: { name: 'four junctions', line: 'Every package can reach every other through these.' },
    package: { name: 'a package', line: 'One chip and its memory. The cooler is taken off this one.' },
    fans: { name: 'fans', line: '{fans} of them, two deep, draw air in at the front and push it out at the back.' },
    board: { name: 'the board', line: 'One sheet that joins eight packages and four junctions.' },
    computer: { name: 'an ordinary computer', line: 'Two processors and their memory. They hand out the work.' }
  }
};
