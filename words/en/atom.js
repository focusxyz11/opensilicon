/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Atom',
  line: 'silicon, carrying a current',
  takes: { much: 'thousands', of: 'of electrons, to turn one switch on' },
  levels: {
    stack: {
      name: 'One guest in the silicon',
      lead: 'Every atom holds on to four others. One is of another kind, and it sets an electron free.',
      body: [
        'Pure [[silicon]] hardly carries a current: its electrons are busy holding the atoms together. Put in [[a guest|other]] with one electron too many, and that one wanders off. Out of stuff that neither carries nor blocks, you can now make both.',
        'The sheet that carries the current in the switch above is only about {cells} cells of this crystal thick. A few atoms more or less, and that switch turns on at another voltage.',
        'The lab ends here. What an atom is would take other pictures.'
      ],
      asks: [
        'How do you make a switch of it?',
        'What is up there that is not down here?'
      ],
      keeps: 'How the atoms are joined: each one to four others.',
      guess: 'How many guests there are: in a real crystal they are far rarer. And an electron is not a ball.'
    }
  },
  labels: { silicon: 'silicon', other: 'a guest' },
  parts: {
    silicon: { name: 'silicon', line: 'Four hands, and all four of them held.' },
    other: { name: 'a guest', line: 'An atom with five. One of its electrons is free to go.' }
  }
};
