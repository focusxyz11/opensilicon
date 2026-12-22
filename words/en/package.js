/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Package',
  line: 'a chip and its memory, side by side',
  takes: { much: '{wordNumbers}', of: 'numbers, and every one has to cross the road' },
  down: 'The large chip in its middle',
  levels: {
    stack: {
      name: 'The road between',
      lead: 'One chip, its memory on both sides, and a road between that everything has to cross.',
      body: [
        'While it writes for one reader, a byte that arrives is used for about one sum. To keep every calculator at work it would take about {could}. So with {answers} at once, {busy} are at work. Blue ones work, grey ones wait.',
        'The way out that is used today: write many answers at once, so that whatever crosses [[the road|road]] is used many times. Each answer still comes no faster than about {words} words a second, for that is how often the whole [[memory]] can be read.',
        'In ten years, the sums such a chip can do grew {sumsGrew} times. The road grew {roadGrew} times.'
      ],
      turn: 'Pull {answers} up. When does the last calculator start to work?',
      asks: [
        'Why not add the numbers where they lie?',
        'What does the chip do with them?',
        'Why does one word need so many numbers?'
      ],
      keeps: 'What has to cross, and how much of the chip waits for it.',
      guess: 'That every number crosses once a word. We leave out that each answer needs memory of its own, which runs out first.'
    }
  },
  labels: { memory: 'memory', road: 'the road' },
  parts: {
    memory: { name: 'memory', line: 'Chips stacked on chips. All that the mind has learned lies here.' },
    road: { name: 'the road', line: 'Thousands of fine wires. Every number for every word comes this way.' },
    chip: { name: 'the chip', line: '{busy} of its calculators are at work. Click to go in.' }
  }
};
