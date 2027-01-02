/* The stories of the things of one place, in English: what stands beside a thing when it is looked at closely, and in the
   document under the sentence that names it. By its key, as in the parts of words/en/mind.js. Every line may be left out:
     is       what it is, and what it is made of
     size     how large it really is
     now      what it does at this moment, with a number in braces from an engine
     without  what would happen without it
     try      what to do to it and what to watch, where lab/things.js says what can be done (tries)
     guess    what of this is our guess
   [[words|key]] ties words to another thing of this place, and leads there. Under 80 words in all. */
export default {
  words: {
    is: 'All it has to go on. What does not stand in this row was, for it, never said, and it never saw or touched any of it.',
    size: 'A real one can look back over {realBack} pieces of words, a few whole books.',
    without: 'With nothing before it, it could only say how sentences begin. Each [[next word|next]] is made from these.'
  },
  layers: {
    is: 'Each layer lets a word [[look at the others|looks]], and changes it a little by what it found there.',
    size: 'The mind this lab follows has {realLayers} of them, one after the other.',
    now: 'What they have learned takes {mindSize}. For one word they do {wordSums} small sums.',
    without: 'One layer alone can find the word that counts, but not go on from there to what follows.',
    try: 'Round its numbers off, and watch the layers. What stays?'
  },
  looks: {
    is: 'The last word is held against each [[one before it|words]]. How well the two fit is how much it looks. Nobody told it where to look: it learned that by reading.',
    size: 'The mind this lab follows takes {realLooks} such looks for every word, each in a way of its own.',
    without: 'Only the last word would count, and after “the” almost anything could follow.',
    guess: 'What each look of a real one is for. It is mostly not known.'
  },
  chances: {
    is: 'What comes out of a mind is never a word. It is a chance for every word it knows. [[One of them|next]] is drawn, and joins [[the row|words]].',
    size: 'Here {tinyWords} pieces. A real one has {realPieces}, nearly all of them too thin to see.',
    without: 'It could always take the widest. Safe, but soon it says the same again and again.',
    try: 'Make it more daring, and watch the thin pieces grow. Then click the ball a few times.'
  },
  next: {
    is: 'Once it is said it is a word like [[all the others|words]]. Never checked, never taken back: everything after goes on from it.',
    now: 'The machine underneath writes {wordsNow} of them a second, for one answer.',
    without: 'A mind that could not read what it has just said would say the same word forever.'
  },
  machine: {
    is: 'A mind is only numbers. This is what does something with them, and every one of [[its layers|layers]] is worked out here.',
    without: 'The numbers would lie there and do nothing. Copy them to another machine, and it is the same mind there.'
  },
  /* whoever needs a machine; {wants}: what they ask for, as it is judged (lab/needs.js) */
  caller: {
    is: 'A machine writes its [[words|next]] for somebody. Who that is decides what a good machine is.'
  },
  nurse: {
    is: 'She is alone with fourteen sleepers, and looks after them by lamplight. At any moment one of them wakes and asks. If [[a word|next]] comes out wrong, she is the one who has to notice. “I need {wants}.”',
    guess: 'Who she is, and how much she needs.'
  },
  voice: {
    is: 'He types, and [[the machine|machine]] says it for him. His friends talk on while it looks for [[the next word|next]]. When it is slow, they are already somewhere else. “I need {wants}.”',
    guess: 'Who he is, and how much he needs.'
  },
  library: {
    is: 'Fourteen readers ask it about what they read. There is no cellar to put [[the machine|machine]] in: it stands between the shelves, and old paper does not bear warmth. “We need {wants}.”',
    guess: 'The library, and how much it needs.'
  },
  rescue: {
    is: 'The river stands in the streets. All call at the same time, and nobody can be told to call again. Each of them needs [[the next word|next]] now. “We need {wants}.”',
    guess: 'The town, and how much its helpline needs.'
  },
  school: {
    is: 'One room, sixty-four pupils, and hardly any money. All of them ask at once, and for every [[word|next]] that [[the machine|machine]] writes, the village pays. “We need {wants}.”',
    guess: 'The school, and how much it can pay.'
  },
  farm: {
    is: 'Her fields lie where no power line goes. She asks it what ails the beans, and whether to sow before the rain. All that [[the machine|machine]] has to run on is the sun on her roof. “I need {wants}.”',
    guess: 'Who she is, and how much she needs.'
  }
};
