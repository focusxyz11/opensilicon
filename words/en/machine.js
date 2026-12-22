/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Machine',
  line: 'many packages, power and cooling',
  takes: { much: '{wordSums}', of: 'small sums, for that one word' },
  down: 'What lies under one of its eight coolers',
  levels: {
    stack: {
      name: 'Eight packages, one machine',
      lead: 'Most of what you see feeds it, cools it, or joins it up.',
      body: [
        'Under every [[cooler]] lies a package like the one left open. Together they draw up to {boxPower}, and nearly all of it ends as heat that has to be carried out of the room.',
        'They are joined through [[four switches|between]], so any one of them can ask any other for its numbers. That takes longer than asking its own memory. A mind too big for one package pays for every trip.'
      ],
      asks: [
        'What is under a cooler?',
        'Where does all that heat begin?'
      ],
      keeps: 'What is in the machine, and what joins what.',
      guess: 'Where things lie. In the real one some of them stand one above the other.'
    }
  },
  labels: { cooler: 'cooler', between: 'four switches', supply: 'power' },
  parts: {
    cooler: { name: 'a cooler', line: 'Thin metal fins. Air blown through them takes the heat away.' },
    supply: { name: 'power', line: 'Turns what comes from the wall into what a chip can use.' },
    between: { name: 'four switches', line: 'Every package can reach every other through these.' },
    package: { name: 'a package', line: 'Its cooler is off. Click to go in.' }
  }
};
