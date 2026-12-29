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
    is: 'One atom of a crystal, joined to four neighbours, and each of them to four. From above one sees only three: the fourth lies over it or under it.',
    size: 'About {inLine} of them in a line, each touching the next, reach across a millimetre.',
    now: 'It trembles and stays where it is. What moves are electrons, past one atom after another.',
    without: 'Other crystals could compute too. Few of them grow so good a [[skin]] when they meet oxygen.'
  },
  other: {
    is: 'An atom of another kind, phosphorus perhaps, where [[silicon]] should be. It has five electrons to join with, and only four are asked for.',
    size: 'It is about as large as its neighbours, so it fits in, and is hard to find. Where each one lands is chance, in every switch another.',
    now: 'The fifth electron has wandered off, and carries current wherever it goes.',
    without: 'By itself, silicon hardly carries a current.',
    guess: 'Which kind it is, and where it sits.'
  },
  cell: {
    is: 'The smallest cube that shows how a crystal of [[silicon]] is built: an atom at each corner, one in the middle of each side, four more inside. What lies on a side or a corner is shared with the cubes beside it, so eight atoms are its own.',
    size: '{cell} along each edge. The sheet in the switch is {cells} of them thick.',
    without: 'It is only a way to count. No box is there.'
  },
  three: {
    is: 'An atom with only three electrons to join with, boron perhaps. One of its bonds is short of an electron, and that is [[a hole|hole]].',
    without: 'Chips would have only one kind of switch, and every gate would waste current while it waits.',
    guess: 'Where it sits.'
  },
  electron: {
    is: 'One that no bond needs: left over by [[a guest|other]], or shaken loose by [[heat|warmth]].',
    now: '{freeNow} in this sheet, and what each of them does is carry current.',
    try: 'Lower the voltage and watch for a while. It still wanders, but hardly gets along.',
    without: 'No current, however hard it is pushed.'
  },
  hole: {
    is: 'A bond with one electron where two should be. When a neighbour falls in, the hole has moved over. Seen from far off it is a thing of its own, and runs the other way.',
    now: '{holesNow} in this sheet. A guest with three makes one, and so does [[heat|warmth]].',
    without: 'There would be no second kind of switch.'
  },
  warmth: {
    is: 'The trembling of all atoms together. Now and then it is enough to throw [[an electron|electron]] out of its place.',
    now: '{warmNow}. One electron for {oneInNow} atoms comes free by it.',
    without: 'Even guests would keep their electrons, and nothing would run.'
  },
  held: {
    is: 'The electrons between the atoms, two for each bond. All seats are taken, so none can move on: a full row carries nothing.',
    now: 'They tremble at {warmNow}. One that is thrown over [[the step|gap]] leaves its seat empty, and that is a hole.',
    without: 'Nothing would hold the atoms together.'
  },
  road: {
    is: 'All the ways an electron can move through the solid, once it is over [[the step|gap]]. There are plenty, and mostly nobody is on them.',
    now: 'One free electron in a piece {pieceNow} wide.',
    without: 'No solid would carry a current.'
  },
  gap: {
    is: 'Between [[held|held]] and [[free|road]] there is nothing: an electron has to make it in one go, or stay. It comes from how the atoms lie, so every solid has its own.',
    now: 'As it stands, one makes it in a piece {pieceNow} wide.',
    without: 'It would be a metal. A metal cannot be turned off.'
  }
};
