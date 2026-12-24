/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Machine',
  line: 'many packages, power and cooling',
  takes: { much: '{wordSums}', of: 'small sums' },
  down: 'What lies under one of its eight coolers',
  levels: {
    stack: {
      name: 'Eight packages, one machine',
      lead: 'Most of it is there to feed, cool and connect.',
      body: [
        'Under every [[cooler]] lies a package like the one left open. Together they draw up to {boxPower}, and nearly all of it ends as heat that has to be carried out of the room.',
        'They are joined through [[four switches|between]], so any one of them can ask any other for its numbers. That takes longer than asking its own memory. A mind too big for one package pays for every trip.'
      ],
      asks: [
        'How large is it really?',
        'What is under a cooler?',
        'Where does all that heat begin?'
      ],
      keeps: 'What is in the machine, and what joins what.',
      guess: 'Where things lie. In the real one some of them stand one above the other.'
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
      keeps: 'Every size that is published: the box, the board, the coolers’ height. Nothing you could see moves in it, so nothing does here.',
      guess: 'Where each part stands, how large one package’s own board is, and how its coolers are cut. No plan of it is published.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'All of it ends as heat',
        lead: 'What goes in as power comes out as warm air.',
        body: [
          'Nothing here is kept. With {answers} at once the machine draws {allPower}, and every bit of it leaves as warm air: {airWarmer} warmer than it came.',
          'The eight packages make {chipShare} of it, nearly all on eight pieces of silicon no larger than stamps. That is why [[the coolers|cooler]] stand so tall: heat made on a stamp has to be spread until air can take it.',
          'Ask for one answer only, and the chips mostly wait. They still draw more than half of the most they can. Waiting is not free.'
        ],
        asks: ['Where on the chip is it made?', 'What is all this in the box?', 'What is all that power for?'],
        keeps: 'How much heat each part makes, and how warm the air gets by it.',
        guess: 'How the rest of the box shares what the packages leave, and that it draws the same whatever they do.'
      }
    }
  },
  telling: {
    off: 'Without its cooler this chip is too hot after {lasts}',
    on: 'Air in at the fans, out at the back {airWarmer} warmer'
  },
  labels: { cooler: 'cooler', between: 'four switches', supply: 'power', fans: 'fans', computer: 'an ordinary computer', bare: 'its cooler is off' },
  parts: {
    cooler: {
      name: 'a cooler', line: 'Thin metal fins. Air blown through them takes the heat away.',
      is: 'A block of thin fins on a plate that spreads the heat. It makes a chip the size of a stamp as large, for the air, as a table.',
      size: 'With the board under it, {boardHigh} tall.',
      now: 'It carries away {eachPower}, and in moving air the chip stays at some {atWork}.',
      without: 'The bare chip would be too hot after {lasts}. It notices, and slows itself down.',
      try: 'Click one to take it off.',
      guess: 'How the fins are cut. The time counts the bare silicon alone; what it is soldered to would give it a little longer.'
    },
    supply: {
      name: 'power', line: 'Turns what comes from the wall into what a chip can use.',
      is: '{supplies} supplies side by side, each good for {supplyEach}.',
      now: 'Together they give {allPower} just now.',
      without: 'Two may fail and nothing is lost. With a third gone, it is no longer sure to go on.'
    },
    between: {
      name: 'four switches', line: 'Every package can reach every other through these.',
      is: 'Four chips that only pass numbers on. They let any two packages talk at full speed, whatever the others do.',
      size: '{switchRoad} a second to and from each package. Its own memory gives it {roadToday}.',
      without: 'Each package could work only on what fits in its own memory: eight small machines, no longer one large one.'
    },
    package: {
      name: 'a package', line: 'Its cooler is off. Click to go in.',
      is: 'Where the work is done: one large chip and its memory on one small board.',
      now: 'It draws {eachPower}, and writes {allNow} words a second.',
      without: 'With one gone, a mind that was spread over eight no longer fits.'
    },
    fans: {
      name: 'fans', line: '{fans} of them pull air in at the front and push it out at the back.',
      is: 'Twelve pairs, one fan behind the other. If one stops, the one behind it still turns.',
      now: 'They move {boxAir} of air a second, and it goes out {airWarmer} warmer.',
      without: 'The coolers would only be warm metal. When a pair is exchanged the machine has half a minute before it gets too hot.',
      guess: 'How the pairs are stacked.'
    },
    board: {
      name: 'the board', line: 'One sheet that joins eight packages and four switches.',
      is: 'Layer on layer of copper in stiff sheets. Every number that goes from one package to another crosses it twice.',
      size: '{boardLong} by {boardWide}, and with all it carries {boardWeight}.',
      without: 'Eight packages in a box, and none that knows of another.'
    },
    computer: {
      name: 'an ordinary computer', line: 'Two processors and their memory. They hand out the work.',
      is: 'Under the packages lies a whole computer of the usual kind. It reads what you ask, sends it up, and takes the words back.',
      size: '{processors} processors and {sticks} sticks of memory.',
      without: 'The packages would have nobody to tell them what to do.'
    }
  }
};
