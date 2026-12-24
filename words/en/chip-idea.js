/* The words of the Chip as an idea (places/dark/), in English: a part of words/en/chip.js, by itself so that it can be read by itself */
export default {
  level: {
    name: 'More chip than it can cool',
    lead: 'Push a block down: slower, cooler. Which ones stay dark?',
    body: [
      'Every switch that flips leaves a little heat, and [[the cooler|cooler]] can only carry so much away. If all [[eight blocks|cluster]] ran as fast as their maker says they can, they would give off almost twice what it carries. So the chip slows itself down until it fits.',
      'It was not always like this. For a long time a smaller switch also needed a lower voltage, and a chip with twice as many gave off no more heat than before. Then the voltage could not fall much further, because a switch needs some of it to turn on and off clearly. Since then a chip has more in it than it can use at once.',
      'A block that may go a little slower needs a lower voltage as well, and so its heat falls much faster than its speed. That speaks for many slow ones. But a block also costs something just for being on. That speaks for a few fast ones, and for leaving the rest dark.',
      'Which is better depends on [[the work|work]]. Some of it waits for one block, and there only the fastest counts, while all others are warm for nothing. The rest is shared, and there every one of them helps. And it depends on the cooler: a chip in a data center and one in a phone have to choose differently.'
    ],
    turn: 'Get close to [[the best|best]] with the cooler you have. Then take a much smaller one, as in a phone, and do it again. Are the same ones dark?',
    asks: ['Where does all the heat go?', 'Why can the voltage not go lower?', 'And if the numbers have to travel?'],
    keeps: 'How heat goes with speed and voltage, what this chip takes awake and at work, and how work is shared.',
    guess: 'That each block can have a voltage of its own, that a dark one takes nothing at all, and that it is heat that keeps the real chip below the speed its maker names.'
  },
  labels: { work: 'the work', waits: 'waits for one', shares: 'all can share', best: 'the best', cooler: 'the cooler ends here' },
  play: {
    on: 'At {speed}% of its speed. Push it up or down; a click turns it off.',
    off: 'Dark: no work and no heat. A click turns it on.',
    none: 'All dark. Nothing gets done.',
    slows: '{asks} W is too much. All slow down: {near}% of the best.',
    more: '{heat} of {limit} W: {near}% of the best.',
    enough: '{heat} of {limit} W: {near}% of the best. Well chosen.'
  },
  parts: {
    cluster: { name: 'a block of the chip', line: 'The higher it stands, the faster it goes.' },
    work: { name: 'the work', line: 'Left of the line it waits for one block. Move the line.' },
    cooler: { name: 'the cooler', line: 'The heat of every block, end to end. Past the edge nothing fits.' },
    best: { name: 'the best', line: 'As fast as anyone could be with this cooler.' }
  }
};
