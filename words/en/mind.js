/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Mind',
  line: 'the AI it runs',
  takes: { much: 'one word', of: 'and this is what it takes, all the way down' },
  down: 'The machine that does its sums',
  levels: {
    stack: {
      name: 'The next word',
      lead: 'It writes one word at a time, and for each one it looks back at every word before.',
      body: [
        'Every word so far has gone up through the same [[layers of sums|layers]]. Now the last one goes up, and on its way it [[looks back|looks]] at the others, at some much more than at others. Out comes [[the next word|next]]. Then it all begins again.',
        'What it has learned is in the numbers it multiplies by. Each word needs all of them, read from memory once. That is why a mind can be held up by a road.',
        'No layer under this one knows what a word is.'
      ],
      asks: [
        'What has to be read for one word?',
        'What does it run on?'
      ],
      keeps: 'What happens, and in what order. Nothing here has a size.',
      guess: 'The words, and how much each of them is looked at. A real one has many more layers.'
    }
  },
  words: { a: 'The', b: 'road', c: 'from', d: 'memory', e: 'is', f: 'far', g: 'too', h: 'narrow' },
  labels: { layers: 'layers of sums', looks: 'looks back', next: 'the next word' },
  parts: {
    words: { name: 'the words so far', line: 'Yours, and the ones it has written.' },
    layers: { name: 'layers of sums', line: 'Every word goes up through all of them.' },
    looks: { name: 'looking back', line: 'The thicker, the more that word counts for the next one.' },
    next: { name: 'the next word', line: 'It joins the row, and the next one is worked out.' },
    machine: { name: 'the machine', line: 'All of these sums are done here. Click to go down.' }
  }
};
