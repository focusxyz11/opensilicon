/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Atom',
  line: 'silicon, carrying a current',
  takes: { much: 'thousands of electrons', of: 'for one switch' },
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
    },
    larger: {
      name: 'What is free to move',
      lead: 'Click an atom to make it a guest. Drag the heat.',
      body: [
        'Pure [[silicon]] has nothing to carry a current with, for every electron is busy between two atoms. [[A guest|other]] changes that. One with five electrons needs only four of them here, and lets [[the fifth|electron]] go. [[One with three|three]] is an electron short, and leaves [[a hole|hole]].',
        'A hole is a place, and still it travels. An electron from the next bond falls in, and now the hole is there. So a chip has two ways to carry a current: with electrons one way, or with holes the other. Its switches come in two kinds, one for each.',
        '[[Heat|warmth]] needs no guest. Now and then it shakes an electron out of its bond, and that makes both at once, an electron and a hole. At {warmRoom} that is one electron in {oneIn} atoms, next to nothing. At {warmHot} it is {hotPairs} in the one sheet under a gate, more than its few guests bring. Then nobody decides any more what this crystal is, and a switch made of it stays on.',
        'Cold is no way out. At {warmCold} most guests hold on to what they brought.'
      ],
      turn: 'Make a crystal in which only holes move. Then one with guests in it, and nothing free at all.',
      asks: [
        'Why is it silicon, and not a metal or glass?',
        'What keeps a whole machine cool enough?',
        'Where do the guests sit in a switch?'
      ],
      keeps: 'How the atoms are joined, and how many electrons and holes are free: worked out for one whole sheet of the switch.',
      guess: 'That they are all gathered here: the sheet has {sheetAtoms} atoms. How an electron wanders, and that it looks like a ball. The fourth bond of each atom, up or down, is left out.'
    },
    idea: {
      name: 'The step to being free',
      lead: 'Drag the floor: glass, silicon, metal.',
      body: [
        'In every solid an electron can be in one of two ways: [[held|held]], where it joins atoms, or free, on [[a floor|road]] over them where it can run. Between the two is [[a step|gap]]. How high it is decides what the stuff can do.',
        'In a metal there is none, and the electrons run whether you want it or not. In glass it is so high that you would have to look through a piece {pieceGlass} wide to find one electron up there. That is why the skin round a gate is made of glass or something like it, and a wire of metal.',
        'Silicon is neither. Its step is too high for [[heat|warmth]] at {warmRoom} and low enough for a guest, or for the pull of a gate. It does not carry a current, but it can be made to, and unmade again. That is all a switch needs.',
        'The electrons here tremble as the law says, and none is thrown up for show. When the floor is empty, it really is that rare. The sentence under the picture says how rare.'
      ],
      turn: 'Find a step that is empty when it is cold, and busy when it is hot. What could you build with it?',
      asks: [
        'How else can an electron come free?',
        'How does a gate lift one over the hill?'
      ],
      keeps: 'All heights are to one scale, and each throw is drawn by the law of heat.',
      guess: 'How far the two floors overlap in a metal, and that there are as many places up there in every solid as in silicon. Here every seat has a place above it. A real solid has far fewer, so fewer run than you see. Real diamonds and glasses hold more free electrons, for they are never pure. And that heat lowers every step as it does silicon’s.'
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
  labels: { silicon: 'silicon', other: 'a guest', skin: 'the skin', cell: '{size} nm, one cell', three: 'with three', electron: 'a free electron', hole: 'a hole', held: 'held', road: 'free' },
  solids: { metal: 'metal', silicon: 'silicon', diamond: 'diamond', glass: 'glass' },
  warm: '{n} °C',
  sizes: { nm: '{n} nm', um: '{n} µm', mm: '{n} mm', m: '{n} m', km: '{n} km', ly: '{n} light years', all: 'the whole universe' },
  telling: {
    pure: 'Heat alone frees one electron for {atoms} atoms', cold: 'Too cold: the guests keep what they brought', even: 'The guests cancel each other: nothing is free',
    free: '{what} free in {atoms} atoms', both: '{electrons} and {holes} free in {atoms} atoms',
    electronOne: '{n} electron', electronMany: '{n} electrons', holeOne: '{n} hole', holeMany: '{n} holes',
    metal: 'No step at all: they run, hot or cold', rare: 'One is free in a piece {wide} wide'
  },
  does: { guest: 'Make it a guest', another: 'Put in another', warmer: '100 degrees warmer', cooler: 'Cool it down', lower: 'Halve the step', lift: 'Lift it again' },
  /* name and line: pointed at. is, size, now, without, try, guess: its story, when it is looked at closely. A tie in a
     story names another part */
  parts: {
    skin: { name: 'the skin', line: 'Glass. The gate pulls through it, and nothing should pass.' },
    silicon: { name: 'silicon', line: 'Four hands, and all four of them held.' },
    other: { name: 'a guest', line: 'An atom with five. One of its electrons is free to go.' },
    three: { name: 'a guest with three', line: 'One electron short: a neighbour has to lend one.' },
    electron: { name: 'a free electron', line: 'It belongs to no atom, and the voltage pushes it along.' },
    hole: { name: 'a hole', line: 'An electron is missing here. The next one falls in.' },
    warmth: { name: 'heat', line: 'Drag it, from very cold to glowing.' },
    held: { name: 'held electrons', line: 'Each has its seat between two atoms.' },
    road: { name: 'free', line: 'Here an electron can run. Drag it up or down.' },
    gap: { name: 'the step', line: 'What an electron needs to come free, all at once.' }
  }
};
