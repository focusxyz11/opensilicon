/* The words of the Machine, cut open (places/cooled/), in English: a part of words/en/machine.js, by itself so that it can be read by itself */
export default {
  level: {
    name: 'Power in, warm air out',
    lead: 'A package under its cooler, cut through. As many balls leave as come.',
    body: [
      'One package and its cooler, cut through between two fins. Blue is power. It comes along [[the board|board]], past [[the coils beside the chip|feed]], and up into [[the chip|chip]], that thin line in the middle. There it does its work, and all of it turns to heat: orange. A ball is {ballIs}, and as many leave as come.',
      'Why so much metal on so thin a thing? The heat is made on a piece of silicon no larger than a stamp, and [[air|air]] takes heat off slowly. So [[the cooler|cooler]] first spreads it, then gives it to the air over many fins at once.',
      'With {answers} the package draws {eachPower}: {balls} balls. Ask for {mostAsked} at once, and it is {mostPower}, not {mostAsked} times as much. Most of it goes into fetching what the mind has learned, and one fetching serves them all.'
    ],
    turn: 'Take [[the cooler|cooler]] off, and watch where the balls go. Put it back, and ask for more than {answers}. How many balls are there then?',
    asks: ['What is inside the package?', 'Where on the chip is it made?'],
    keeps: 'True size, and as many balls as there is power. Their pace is ours.',
    guess: 'Which way the power takes through the boards, how thick the fins are and how the heat spreads in them, and where each coil stands.'
  },
  labels: { air: 'air', chip: 'the chip', feed: 'coils that feed it' },
  play: { flow: '{balls} balls of {ballIs}: power in blue, heat in orange', stuck: 'The heat stays. Too hot after {lasts}' },
  parts: {
    air: { name: 'the air', line: 'White as it comes in, warm as it leaves.' },
    chip: { name: 'the chip', line: 'This thin line. Here power turns into heat.' },
    feed: { name: 'coils beside the chip', line: 'They help to turn the power into what a chip can bear.' }
  }
};
