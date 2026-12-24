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
        'The picture stands still where it shows about the width of a human hair.',
        'A wire is like a pipe: a thin one resists. So the supply comes in on the widest wires there are, and narrows only near the end of its way.',
        'The thinner ones come in pieces, because each has somewhere to go.'
      ],
      turn: 'Point at a wire to see how wide it is.',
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
        lead: 'Long signal wires glow. The wide power wires stay pale.',
        body: [
          'A signal wire is filled and emptied every time its bit changes, and that ends as heat. The wide wires hold the supply, which hardly moves, so there is little to fill.',
          'They lose a little in another way: a current rubs against the metal it runs through. That is why they are made so thick.'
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
    signal: { name: 'a signal wire, layer {n}', line: '{width} wide. It carries numbers.' }
  }
};
