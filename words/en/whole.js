/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'The stack',
  machine: "Today's machine",
  line: 'all eight layers, pulled apart',
  levels: {
    stack: {
      name: "Today's machine",
      lead: 'One computer in eight layers. Each is a small piece of the one above it, opened.',
      body: [
        'At the top is what a machine does: it writes the next word. At the bottom is what it is made of: atoms. Follow one word down. It becomes {wordSums} small sums; each sum becomes {addGates} gates and more; each gate, four switches; each switch, thousands of electrons that have to move.',
        'Here it writes {answers} at once, and {busy} of its calculators are at work. The rest wait. Each word takes {takesToday}; one joule lifts an apple by about a metre. Pull that number, and watch where the trouble goes.',
        'Nobody drew these eight layers in one go. Each was an answer to a problem of its time, and nothing says that the next computer must have the same ones.'
      ],
      turn: 'Pull the answers up until the problem moves. Where does it go?',
      asks: [
        'Why do the calculators wait?',
        'What is it doing up there?',
        'How can atoms do that?'
      ],
      keeps: 'The order. Every layer is made of the one below it.',
      guess: 'That there are eight, and where one ends and the next begins. Every plate is drawn at a scale of its own. And every speed is the most that the parts allow: a real machine reaches less.'
    }
  }
};
