/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'The stack',
  machine: "Today's machine",
  line: 'all eight layers, pulled apart',
  /* why a change at one layer did so little to the whole (lab/why.js) */
  vain: {
    only: 'This only shortens {part}, and that is {now} of {all} ms a word.',
    little: '{part} is only {by} ms shorter, of {was}.',
    keeps: 'One reading is {all} GB, and what the chip keeps now saves {kept} of them.',
    room: 'What the chip keeps need not be read, but it lies where adders were: it comes to about the same.',
    even: '{less} is {by} ms shorter, and {more} as much longer.',
    back: '{less} gets shorter and {more} longer: it comes to about the same.',
    none: 'No part of a word\'s time gets shorter by this.'
  },
  /* and what can be asked after the first sentence, where there is more to say */
  asked: { slower: 'What got slower?', same: 'Why no faster?', beside: 'And beside {by}?' },
  levels: {
    stack: {
      name: "Today's machine",
      lead: 'One computer, eight layers.',
      body: [
        'Ask an AI something, and somewhere a computer writes the answer, word by word. Here it is taken apart. At the top is what it does, at the bottom what it is made of: atoms. Follow one word down. It becomes {wordSums} small sums; each sum becomes {addGates} gates and more; each gate, four switches; each switch, thousands of electrons that have to move.',
        'The sums are done in eight packages, each a chip with memory beside it. One of them writes {answers} at once, and {busy} of its adders are at work. The rest wait. Each word takes it {takesToday}; one joule lifts an apple by about a metre.',
        'Is that a good machine? A million words cost {costToday}, and only {costPower} of that is for power, with all the cooling. And about every {slipsToday} years, by our guess, a number in a package turns wrong, and nobody notices. Back at the picture, a race beside it judges the machines by one of these at a time. Click the word over the numbers for the next.',
        'And good for whom? A night nurse has fourteen patients and cannot wait. A village school has hardly any money, a farmer only the sun on her roof. The same machine is good for one of them and useless for another. When somebody needs a machine here, it is measured in the same way, and more than one will do. Before each answer we count {thinks} words of thinking, by our guess.',
        'Nobody drew these eight layers in one go. Each was an answer to a problem of its time, and nothing says that the next computer must have the same ones.'
      ],
      turn: 'Go to a layer and change it by hand. Move the problem. Where does it go?',
      asks: [
        'Why do the adders wait?',
        'What should better mean for a machine?',
        'How can atoms do that?'
      ],
      keeps: 'The order. Every layer is made of the one below it.',
      guess: 'That there are eight, and where one ends and the next begins. Every plate is drawn at a scale of its own. How often a number turns wrong is borrowed from an older memory; what the other machines cost, and which of them would notice, nobody has said.'
    }
  }
};
