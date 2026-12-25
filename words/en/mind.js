/* The words of one place, in English. Strings only: numbers in braces are filled in by words/index.js, [[word|label]]
   ties a word to a name on the picture. Where it stands and where it leads: lab/atlas.js. */
export default {
  rail: 'Mind',
  line: 'the AI it runs',
  takes: { much: 'one word', of: 'and what it takes' },
  changed: { much: 'one word', of: 'from numbers of {bits}' },
  down: 'The machine that does its sums',
  levels: {
    stack: {
      name: 'The next word',
      lead: 'It writes one word at a time, looking back at every other.',
      body: [
        'Every word so far went up through the same [[layers of sums|layers]]. Now the last one goes up, and [[looks back|looks]] at the others. Out comes [[the next word|next]], and it all begins again.',
        'All it has learned is numbers. Each is kept in {bits}, a row of yes and no, and together they take {mindSize}. For every word all of them have to come over one road. Coarser numbers are less to bring. The sums stay as many.',
        'The price: now and then it says another word than it would have, {others} in a hundred just now. That is not always a worse one. No layer under this one knows what a word is.'
      ],
      turn: 'Press [[the layers|layers]] down by their blue knob, step by step. When would you say that it is another mind?',
      asks: [
        'How does it choose the word?',
        'What has to be read for one word?',
        'What does it run on?'
      ],
      keeps: 'What happens, in what order, and by how much the layers get thinner. Nothing else here has a size.',
      guess: 'The words, how much each of them is looked at, and that this mind goes wrong as often as the one that was measured. A real one has many more layers.'
    },
    larger: {
      name: 'One word being chosen',
      lead: 'Click a word to change it, or its line to cover it.',
      body: [
        'This is a whole mind, only a very small one: {tinyNumbers} numbers of {bits}, and it knows {tinyWords} words. It read sentences we made for it until it could go on with them by itself. Nothing on this picture is drawn by hand; every width is worked out while you look.',
        'The last word looks back at [[the others|looks]], each as much as the two fit together, and mixes what it finds. Out of that comes not one word but a chance for each it knows: [[all it could say|chances]], side by side, the likelier the wider.',
        'Then a word is drawn. A ball falls on the strip, anywhere, and where it lands is [[what it says|next]]. That is all the luck there is in it. More daring, and the pieces grow more alike; with no daring at all, the widest one takes the whole strip. Or choose for it: click a piece.',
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
    waits: 'Likeliest: {likely}, {chance} in 100',
    coarse: 'With numbers of {bits}, likeliest: {likely}, {chance} in 100',
    said: 'It said {word}, which had a chance of {chance} in 100',
    chose: 'You chose {word}. Its own chance: {chance} in 100',
    without: 'Without {gone}, likeliest: {likely}, {chance} in 100',
    blind: 'All it has is {last}. Likeliest: {likely}, {chance} in 100'
  },
  /* the name of what the pointer is on, where it can say more than its part does */
  tips: { look: '{word} gets {n} in 100 of its look', covered: '{word}, covered up', piece: '{word}: {n} in 100' },
  quoted: '“{word}”', stop: 'the full stop',
  labels: { layers: 'layers of sums', looks: 'looks back', next: 'next word', words: 'what was said', chances: 'all it could say', drop: 'let it choose', finer: 'with finer numbers: {word}' },
  parts: {
    words: { name: 'the words so far', line: 'Yours, and the ones it has written.' },
    layers: { name: 'layers of sums', line: 'Every word goes up through all of them.' },
    looks: { name: 'looking back', line: 'The thicker, the more that word counts for the next one.' },
    next: { name: 'the next word', line: 'It joins the row, and the next one is worked out.' },
    chances: { name: 'all it could say', line: 'One piece for each word it knows. Click one, and it says that.' },
    ball: { name: 'let it choose', line: 'The ball falls anywhere on the strip, and where it lands is what it says.' },
    machine: { name: 'the machine', line: 'All of these sums are done here.' }
  }
};
