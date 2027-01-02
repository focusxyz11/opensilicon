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
      lead: 'It writes one word at a time, looking back at all before it.',
      body: [
        'When somebody stops in the middle of a sentence, you can often finish it. This mind does nothing else: the next word, and then the next.',
        '[[Every word so far|words]] went up through the same [[layers of sums|layers]]. Now the last one goes up, and [[looks back|looks]] at the others. Out comes [[the next word|next]]. It joins the row, and all of it begins again.',
        'Why is that so much work? What it has learned is {wordNumbers} numbers, and each has its say in every word: two small sums. So [[the machine|machine]] has to fetch them all.',
        'Each is kept in {bits}, every bit a 0 or a 1, {mindSize} in all. Shorter numbers are quicker to fetch. But they are rounded for good, and some words come out different, underlined here: now {others} in a hundred.'
      ],
      turn: 'Round its numbers off step by step, now {bits}. When would you say that it is another mind?',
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
      lead: 'Click words to change them, lines to cover them.',
      body: [
        'This is a whole mind, only a very small one: {tinyNumbers} numbers of {bits}, and {tinyWords} words. It read sentences we made for it until it could go on by itself.',
        'A word alone says little: after “the” almost anything could come. So the last word [[looks back|looks]] at [[the others|words]], most at those that fit it. Cover one, and you see what it gave.',
        'Out of that comes not one word but a chance for each it knows: [[all it could say|chances]], the likelier the wider. Then a ball falls on the strip, and where it lands is [[what it says|next]]. That is all the luck there is in it. Just now it chooses {daring}. More daring, and the pieces grow more alike.',
        'A real one works like this too, but looks back {realLooks} times for each word.'
      ],
      turn: 'Make it say something that fits the sentence, and is still a surprise.',
      asks: [
        'What is this a piece of?',
        'What must be read to choose one?',
        'What does a real one run on?'
      ],
      keeps: 'Every chance and every look, worked out by a mind that really learned. A real one makes its choice in a moment.',
      guess: 'The sentences it learned from are ours. A real one looks back in many ways at once, and what each is for is mostly not known.'
    }
  },
  /* what the mind on the stack writes, over and over (places/plates/mind.js), and for each word the other it may say with rounded numbers: some worse, some as good */
  words: { a: 'The', b: 'road', c: 'from', d: 'memory', e: 'is', f: 'far', g: 'too', h: 'narrow,', i: 'so', j: 'the', k: 'adders', l: 'wait', m: 'and', n: 'wait.' },
  others: { a: 'Our', b: 'way', c: 'to', d: 'Rome', e: 'was', f: 'still', g: 'more', h: 'short,', i: 'and', j: 'all', k: 'trains', l: 'sleep', m: 'or', n: 'see.' },
  /* the words the small mind knows (engines/next.js), by their keys */
  knows: { the: 'the', hungry: 'hungry', tired: 'tired', cold: 'cold', dog: 'dog', cat: 'cat', child: 'child', runs: 'runs', walks: 'walks', home: 'home', away: 'away', and: 'and', eats: 'eats', sleeps: 'sleeps', finds: 'finds', bone: 'bone', fish: 'fish', bread: 'bread', fire: 'fire', stop: '.' },
  telling: {
    waits: 'Likeliest: {likely}, {chance} in 100',
    coarse: 'With numbers of {bits}, likeliest: {likely}, {chance} in 100',
    said: 'It said {word}, which had a chance of {chance} in 100',
    turned: 'You made it {word}. Likeliest: {likely}, {chance} in 100',
    chose: 'You chose {word}. Its own chance: {chance} in 100',
    without: 'Without {gone}, likeliest: {likely}, {chance} in 100',
    withoutTwo: 'Without {gone} and {too}: {likely}, {chance} in 100',
    withoutMore: 'Without {n} words, likeliest: {likely}, {chance} in 100',
    blind: 'All it has is {last}. Likeliest: {likely}, {chance} in 100'
  },
  /* the name of what the pointer is on, where it can say more than its part does */
  tips: { look: '{word} gets {n} in 100 of its look', covered: 'Show {word} again', turns: 'Make it {word}', piece: '{word}: {n} in 100' },
  quoted: '“{word}”', stop: 'the full stop',
  labels: { caller: 'somebody who needs it', layers: 'layers of sums', looks: 'looks back', next: 'next word', words: 'what was said', chances: 'all it could say', drop: 'let it choose', finer: 'with finer numbers: {word}' },
  parts: {
    words: { name: 'the words so far', line: 'Click one, and it becomes another.' },
    layers: { name: 'layers of sums', line: 'Every word goes up through all of them.' },
    looks: { name: 'looking back', line: 'The thicker, the more that word counts for the next one.' },
    next: { name: 'the next word', line: 'It joins the row, and the next one is worked out.' },
    chances: { name: 'all it could say', line: 'One piece for each word it knows. Click one, and it says that.' },
    ball: { name: 'let it choose', line: 'The ball falls anywhere on the strip, and where it lands is what it says.' },
    machine: { name: 'the machine', line: 'All of these sums are done here.' },
    /* whoever needs a machine (lab/needs.js): one of these stands beside the plate */
    caller: { name: 'somebody who needs it', line: 'The words go to them.' },
    nurse: { name: 'the night nurse', line: 'She needs a machine for her 14 patients.' },
    voice: { name: 'the boy without a voice', line: 'He needs a machine to talk with friends.' },
    library: { name: 'the old library', line: 'It needs a machine beside its books.' },
    rescue: { name: 'the helpline', line: 'It needs a machine for 95 calls at once.' },
    school: { name: 'the village school', line: 'It needs a machine for 64 pupils.' },
    farm: { name: 'the farmer', line: 'She needs a machine, far from any power line.' }
  }
};
