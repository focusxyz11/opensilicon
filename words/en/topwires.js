/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Top wires',
  levels: {
    real: {
      name: 'The top wires',
      lead: 'The view is now about as wide as a human hair. The widest wires bring power.',
      body: [
        'A wire is like a pipe: a thin one resists. So the supply comes in on the widest wires there are, and narrows only near the end of its way.',
        'The thinner ones come in bundles and pieces, because each has somewhere to go.'
      ],
      turn: 'Point at a wire to see how wide it is.',
      asks: [
        'Could power come in from the other side, out of the way?'
      ],
      keeps: 'The kind of wires a chip has at the top.',
      guess: 'The widths up here. The blue light is ours too.'
    }
  },
  parts: {
    power: { name: 'Layer {n} of {of}', line: 'A power wire, {width} wide.' },
    signal: { name: 'Layer {n} of {of}', line: '{width} wide, carrying signals.' }
  }
};
