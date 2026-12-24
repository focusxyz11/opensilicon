/* The stories of the things of one place, in English: what stands beside a thing when it is looked at closely, and in the
   document under the sentence that names it. By its key, as in the parts of words/en/atom.js. Every line may be left out:
     is       what it is, and what it is made of
     size     how large it really is
     now      what it does at this moment, with a number in braces from an engine
     without  what would happen without it
     try      what to do to it and what to watch, where lab/things.js says what can be done (tries)
     guess    what of this is our guess
   [[words|key]] ties words to another thing of this place, and leads there. Under 80 words in all. */
export default {
  skin: {
    is: 'What lies between the gate and the [[silicon]]. Right against the crystal it is glass: silicon too, but with oxygen, and in no order at all.',
    size: 'It is a few atoms thick. A bump of one atom is a hill in it.',
    now: 'The gate pulls through it with {supply}, and electrons gather underneath.',
    without: 'The current would run off into the gate.',
    guess: 'How thick it is. Its own atoms are left out.'
  },
  silicon: {
    is: 'One atom of a crystal, joined to four neighbours, and each of them to four. Most sand is made of the same kind, with oxygen.',
    size: 'About {inLine} of them in a line, each touching the next, reach across a millimetre.',
    now: 'It trembles and stays where it is. What moves are electrons, past one atom after another.',
    without: 'Other crystals can carry a current too. Few of them grow so good a [[skin]] when they meet oxygen.'
  },
  other: {
    is: 'An atom of another kind, phosphorus perhaps, where [[silicon]] should be. It has five electrons to join with, and only four are asked for.',
    size: 'It is about as large as its neighbours, so it fits in, and is hard to find.',
    now: 'The fifth electron has wandered off, and carries current wherever it goes.',
    without: 'By itself, silicon hardly carries a current.',
    guess: 'Which kind it is, and where it sits.'
  }
};
