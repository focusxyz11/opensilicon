/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Top wires',
  line: 'thick wires that carry the power in',
  levels: {
    real: {
      name: 'The top wires',
      lead: 'The thickest wires on the chip. The widest of each layer bring power.',
      body: [
        'Water reaches a town through a wide pipe, and only the last piece to each tap is thin. Power comes into a chip the same way.',
        'A thin wire resists: some of the voltage is lost on the way. Billions of [[switches below|below]] are fed from here, so the supply gets [[the widest wires there are|power]].',
        '[[The narrower ones|signal]] carry numbers from block to block. Long trips are quicker up here than on the fine wires below.'
      ],
      turn: 'Point at a few wires. Which of them bring power?',
      asks: [
        'Could power come in from the other side, out of the way?'
      ],
      keeps: 'The kind of wires a chip has at the top.',
      guess: 'The widths up here, and where the wires run: only a few are drawn. The blue light is ours too.'
    }
  },
  follow: {
    heat: {
      real: {
        name: 'Which wires get warm',
        lead: 'The narrow signal wires glow. The wide ones bring power and stay pale.',
        body: [
          'A [[signal wire|signal]] is filled or emptied every time its bit changes, and that ends as heat. The voltage of [[the wide ones|power]] hardly moves. They warm a little from the current they carry.'
        ],
        asks: [
          'Why does a long wire cost more than a short one?'
        ],
        keeps: 'Colour goes with the length of each signal wire, as drawn here.',
        guess: 'Where each wire runs, and that all of them are equally busy.'
      }
    }
  },
  parts: {
    power: { name: 'a power wire, layer {n}', line: '{width} wide. It brings the supply.' },
    signal: { name: 'a signal wire, layer {n}', line: '{width} wide. It carries numbers.' },
    below: { name: 'a block, far below', line: 'The adders and the memory of this block lie under all of these wires.' }
  }
};
