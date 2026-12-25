/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'The stack',
  machine: "Today's machine",
  line: 'all eight layers, pulled apart',
  levels: {
    stack: {
      name: "Today's machine",
      lead: 'One computer, eight layers.',
      body: [
        'At the top is what a machine does: it writes the next word. At the bottom is what it is made of: atoms. Follow one word down. It becomes {wordSums} small sums; each sum becomes {addGates} gates and more; each gate, four switches; each switch, thousands of electrons that have to move.',
        'These are the numbers of one of its eight packages. It writes {answers} at once, and {busy} of its calculators are at work. The rest wait. Each word takes {takesToday}; one joule lifts an apple by about a metre.',
        'Is that a good machine? It depends on what you count. A million words cost {costToday}, and only {costPower} of that is for power. And about every {slipsToday} years, by our guess, a number in a package turns wrong, and nobody notices. Beside the picture the machines are judged by one of these at a time: click the words over their numbers for the next.',
        'And it depends on who asks. A night nurse has fourteen patients and cannot wait. A village school has hardly any money, a farmer only the sun on her roof. The same machine is good for one of them and useless for another. When somebody needs a machine here, the same law judges it, and there is always more than one way. We count {thinks} words of thinking for an answer; that is our guess.',
        'Nobody drew these eight layers in one go. Each was an answer to a problem of its time, and nothing says that the next computer must have the same ones.'
      ],
      turn: 'Go to a layer and change it by hand. Move the problem. Where does it go?',
      asks: [
        'Why do the calculators wait?',
        'What is it doing up there?',
        'How can atoms do that?'
      ],
      keeps: 'The order. Every layer is made of the one below it.',
      guess: 'That there are eight, and where one ends and the next begins. Every plate is drawn at a scale of its own. How often a number turns wrong is borrowed from an older memory; what the other machines cost, and which of them would notice, nobody has said.'
    }
  }
};
