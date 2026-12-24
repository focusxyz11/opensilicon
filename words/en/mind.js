/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Mind',
  line: 'the AI it runs',
  takes: { much: 'one word', of: 'and what it takes' },
  down: 'The machine that does its sums',
  levels: {
    stack: {
      name: 'The next word',
      lead: 'It writes one word at a time, looking back at every other.',
      body: [
        'Every word so far has gone up through the same [[layers of sums|layers]]. Now the last one goes up, and on its way it [[looks back|looks]] at the others, at some much more than at others. Out comes [[the next word|next]]. Then it all begins again.',
        'What it has learned is in the numbers it multiplies by. Each word needs all of them, read from memory once. That is why a mind can be held up by a road.',
        'No layer under this one knows what a word is.'
      ],
      asks: [
        'How does it choose the word?',
        'What has to be read for one word?',
        'What does it run on?'
      ],
      keeps: 'What happens, and in what order. Nothing here has a size.',
      guess: 'The words, and how much each of them is looked at. A real one has many more layers.'
    },
    larger: {
      name: 'One word being chosen',
      lead: 'Click a word to change it. What it looks at changes with it.',
      body: [
        'This is a whole mind, only a very small one: {tinyNumbers} numbers, and it knows {tinyWords} words. It read sentences we made for it until it could go on with them by itself. Nothing on this picture is drawn by hand; every width is worked out while you look.',
        'The last word looks back at [[the others|looks]], each as much as the two fit together, and mixes what it finds. Out of that comes not one word but a chance for each it knows: [[everything it could say|chances]], side by side, the likelier the wider.',
        'Then a word is drawn. A ball falls on the strip, anywhere, and where it lands is [[what it says|next]]. That is all the luck there is in it. More daring, and the pieces grow more alike; at nothing at all, the widest one takes the whole strip.',
        'A real one works like this too. The one this lab follows has {realNumbers} numbers and looks back {realLooks} times for each word, in ways nobody chose.'
      ],
      turn: 'Make it say something that is true of the sentence, and still a surprise.',
      asks: [
        'What is this a piece of?',
        'What must be read to choose one?',
        'What does a mind this size run on?'
      ],
      keeps: 'Every chance and every look, worked out by a mind that really learned. How long a choice takes is not kept: a real one makes it in a moment.',
      guess: 'The sentences it learned from are ours. A real one looks back in many ways at once, and what each of them is for is mostly not known.'
    }
  },
  words: { a: 'The', b: 'road', c: 'from', d: 'memory', e: 'is', f: 'far', g: 'too', h: 'narrow' },
  /* the words the small mind knows (engines/next.js), by their keys */
  knows: { the: 'the', hungry: 'hungry', tired: 'tired', cold: 'cold', dog: 'dog', cat: 'cat', child: 'child', runs: 'runs', walks: 'walks', home: 'home', away: 'away', and: 'and', eats: 'eats', sleeps: 'sleeps', finds: 'finds', bone: 'bone', fish: 'fish', bread: 'bread', fire: 'fire', stop: '.' },
  telling: {
    waits: 'It looks most at “{most}”. Likeliest: {likely}, {chance} in 100',
    said: 'It said “{word}”, which had a chance of {chance} in 100',
    blind: 'All it has is “{last}”. Likeliest: {likely}, {chance} in 100'
  },
  /* the name of what the pointer is on, where it can say more than its part does */
  tips: { look: '“{word}” gets {n} in 100 of its look', covered: '“{word}” is covered up', piece: '“{word}”: {n} in 100', ball: 'let it choose' },
  labels: { layers: 'layers of sums', looks: 'looks back', next: 'the next word', words: 'what was said', chances: 'all it could say', drop: 'let it choose' },
  parts: {
    words: {
      name: 'the words so far', line: 'Yours, and the ones it has written.',
      is: 'All it has to go on. It remembers nothing else of you: what is not in this row was never said.',
      size: 'A real one can look back over {realBack} pieces of words, a few long books.',
      without: 'With no word before it, it could only say how sentences begin.',
      try: 'Click one, and it becomes another of its kind.'
    },
    layers: {
      name: 'layers of sums', line: 'Every word goes up through all of them.',
      is: 'Each layer lets a word look at the others, then changes it a little by what it found.',
      size: 'The mind this lab follows has {realLayers}, one after the other.',
      now: 'For one word: {wordSums} small sums, all of them in here.',
      without: 'With one layer it still finds which word counts. It cannot find why.'
    },
    looks: {
      name: 'looking back', line: 'The thicker, the more that word counts for the next one.',
      is: 'The last word is held against each one before it. How well the two fit is how much it looks, and all its looks together make one.',
      size: 'Here there is one look. The mind this lab follows takes {realLooks} for every word.',
      without: 'Without it, only the last word would count, and after “the” anything could come.',
      try: 'Click one to cover that word up, and see what changes. Click again to give it back.'
    },
    next: {
      name: 'the next word', line: 'It joins the row, and the next one is worked out.',
      is: 'Once said, it is a word like all the others. It cannot be taken back, and the next one has to go on from it.',
      now: 'The machine under this one writes {words} of them a second, for one answer.',
      without: 'A mind that could not read what it has just said would say the same word forever.'
    },
    chances: {
      name: 'everything it could say', line: 'One piece for each word it knows. The wider, the likelier.',
      is: 'This is what comes out of a mind: never a word, always a chance for every word it knows.',
      size: 'Here {tinyWords} pieces. A real one has {realPieces}, and nearly all are too thin to see.',
      without: 'Always taking the widest is possible too. It is safe, and it soon goes round in circles.',
      try: 'Click it, and a ball falls. Make it more daring first, and see the thin pieces grow.'
    },
    machine: {
      name: 'the machine', line: 'All of these sums are done here. Click to go down.',
      is: 'A mind is only numbers. This is what does something with them.',
      without: 'The numbers can be copied to any other machine, and it is the same mind there.'
    }
  }
};
