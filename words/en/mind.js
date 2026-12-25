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
        'When somebody stops in the middle of a sentence, you can often finish it. This mind does nothing else: the next word, and then the next.',
        '[[Every word so far|words]] went up through the same [[layers of sums|layers]]. Now the last one goes up, and [[looks back|looks]] at the others. Out comes [[the next word|next]]. It joins the row, and all of it begins again.',
        'Why is that so much work? What it has learned is {wordNumbers} numbers, and each has a small say in every word. So [[the machine|machine]] has to fetch them all.',
        'Each is kept in {bits}, and together they take {mindSize}. Coarser ones are less to fetch. The price: now and then it says another word than it would have, {others} in a hundred just now. That is not always a worse one. No layer under this one knows what a word is.'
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
        'This is a whole mind, only a very small one: {tinyNumbers} numbers of {bits}, and {tinyWords} words. It read sentences we made for it until it could go on by itself. Every width here is worked out while you look.',
        'A word alone says little: after “the” almost anything could come. So the last word [[looks back|looks]] at [[the others|words]], most at those that fit it. Cover one, and you see what it gave.',
        'Out of that comes not one word but a chance for each it knows: [[all it could say|chances]], the likelier the wider. Then a ball falls on the strip, and where it lands is [[what it says|next]]. That is all the luck there is in it. How daring is it? Just now {daring}. The more, the more alike the pieces.',
        'A real one works like this too. The one this lab follows has {realNumbers} numbers and looks back {realLooks} times for each word.'
      ],
      turn: 'Make it say something that is true of the sentence, and still a surprise.',
      asks: [
        'What is this a piece of?',
        'What must be read to choose one?',
        'What does a mind this size run on?'
      ],
      keeps: 'Every chance and every look, worked out by a mind that really learned. A real one makes its choice in a moment.',
      guess: 'The sentences it learned from are ours. A real one looks back in many ways at once, and what each is for is mostly not known.'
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
