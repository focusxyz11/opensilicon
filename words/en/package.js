/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Package',
  line: 'a chip and its memory, side by side',
  takes: { much: '{wordNumbers}', of: 'numbers cross the road' },
  changed: { much: '{wordNumbers}', of: 'numbers cross a road of {road}' },
  down: 'The large chip in its middle',
  levels: {
    stack: {
      name: 'The road between',
      lead: 'One chip, its memory beside it, and one road between.',
      body: [
        'For every word, all that the mind has learned has to cross [[the road|road]] once. Out of every hundred moments a word takes, that is {wait}. The sums themselves are soon done: {busy} of the calculators are at work. Blue ones work, grey ones wait.',
        'One way out is used every day. Write many answers at once, and what crosses serves them all: with {answers} at once, all of them together get {allNow} words a second. But every answer has to be kept in the [[memory]] too, beside the mind, and after {fits} there is no room left.',
        'The other way out is a wider road. This one carries {road}. Widen it, and see how far that helps: a chip has more to do for a word than to read. In ten years the sums such a chip can do grew {sumsGrew} times, and the road {roadGrew} times.'
      ],
      turn: 'Widen the road until the problem is somewhere else. How much faster is the machine by then?',
      asks: [
        'Why not add the numbers where they lie?',
        'What does the chip do with them?',
        'Why does one word need so many numbers?'
      ],
      keeps: 'What has to cross, and how much of the chip waits for it.',
      guess: 'How long an answer is, and that all the other work of the chip takes as long however wide the road. Today\'s speeds come close to measured ones. Nobody has measured the widest roads like this.'
    }
  },
  labels: { memory: 'memory', road: 'the road' },
  parts: {
    memory: { name: 'memory', line: 'Chips stacked on chips. All that the mind has learned lies here.' },
    road: { name: 'the road', line: 'Thousands of fine wires. Every number for every word comes this way.' },
    chip: { name: 'the chip', line: 'It does the sums. {busy} of its calculators are at work.' }
  }
};
