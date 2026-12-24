/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Atom',
  line: 'silicon, carrying a current',
  takes: { much: 'thousands', of: 'of electrons, to turn it on' },
  levels: {
    stack: {
      name: 'One guest in the silicon',
      lead: 'Every atom holds four others. One guest sets an electron free.',
      body: [
        'Pure [[silicon]] hardly carries a current: its electrons are busy holding the atoms together. Put in [[a guest|other]] with one electron too many, and that one wanders off. Out of stuff that neither carries nor blocks, you can now make both.',
        'The sheet that carries the current in the switch above is only about {cells} cells of this crystal thick. A few atoms more or less, and that switch turns on at another voltage.',
        'The lab ends here. What an atom is would take other pictures.'
      ],
      asks: [
        'How do you make a switch of it?',
        'How many of them are there, really?',
        'What is up there that is not down here?'
      ],
      keeps: 'How the atoms are joined: each one to four others.',
      guess: 'How many guests there are: in a real crystal they are far rarer. And an electron is not a ball.'
    },
    real: {
      name: 'The edge of a sheet',
      lead: 'The sheet in the switch is only {cells} of these cells thick.',
      body: [
        'This is the middle sheet of the switch above, cut open, at its upper edge. Over it lies [[the skin|skin]] that keeps the electrons in. Under it stands [[silicon]], row behind row, and the current runs through between.',
        'So little is there that one atom counts. [[A guest|other]] that strayed in, a bump along the edge, and this switch turns on at another voltage than the one beside it. That is why no two chips made from one drawing are the same.',
        'An atom has no edge. Each is drawn as a ball that reaches halfway to its neighbours.'
      ],
      turn: 'Find the guest. How would you know, from up there, that it is here?',
      asks: [
        'What does one odd switch do to a chip?',
        'What is this a piece of?'
      ],
      keeps: 'True size and true order: silicon as it stands in a crystal, {cell} from one cell to the next.',
      guess: 'Which way the crystal is turned, how even its edge is, and where the guest sits.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Heat is only trembling',
        lead: 'Nothing flows, nothing burns. Atoms shake, and shake their neighbours.',
        body: [
          'An electron that is pushed along bumps into the crystal and leaves it shaking a little more. That is all that becomes of the energy a machine is given.',
          'The shaking is passed on from atom to atom, out through the whole chip, until something cooler takes it. No one can collect it again and send it back in step.',
          'And it is never still down here. The same trembling lifts a few electrons over the hill that should hold them, in every switch that is off.'
        ],
        asks: [
          'How does trembling open a switch?',
          'And how does all of it get out?'
        ],
        keeps: 'Every atom in its place, and true size.',
        guess: 'The shaking: real atoms shake far less, and far faster. And how much warmer it is on one side.'
      }
    }
  },
  labels: { silicon: 'silicon', other: 'a guest', skin: 'the skin', cell: '{size} nm, one cell' },
  /* name and line: pointed at. is, size, now, without, try, guess: its story, when it is looked at closely. A tie in a
     story names another part */
  parts: {
    skin: {
      name: 'the skin', line: 'Glass. The gate pulls through it, and nothing should pass.',
      is: 'What lies between the gate and the [[silicon]]. Right against the crystal it is glass: silicon too, but with oxygen, and in no order at all.',
      size: 'It is a few atoms thick. A bump of one atom is a hill in it.',
      now: 'The gate pulls through it with {supply}, and electrons gather underneath.',
      without: 'The current would run off into the gate.',
      guess: 'How thick it is. Its own atoms are left out.'
    },
    silicon: {
      name: 'silicon', line: 'Four hands, and all four of them held.',
      is: 'One atom of a crystal, joined to four neighbours, and each of them to four. Most sand is made of the same kind, with oxygen.',
      size: 'About {inLine} of them in a line, each touching the next, reach across a millimetre.',
      now: 'It trembles and stays where it is. What moves are electrons, past one atom after another.',
      without: 'Other crystals can carry a current too. Few of them grow so good a [[skin]] when they meet oxygen.'
    },
    other: {
      name: 'a guest', line: 'An atom with five. One of its electrons is free to go.',
      is: 'An atom of another kind, phosphorus perhaps, where [[silicon]] should be. It has five electrons to join with, and only four are asked for.',
      size: 'It is about as large as its neighbours, so it fits in, and is hard to find.',
      now: 'The fifth electron has wandered off, and carries current wherever it goes.',
      without: 'By itself, silicon hardly carries a current.',
      guess: 'Which kind it is, and where it sits.'
    }
  }
};
