/* The words of one machine, in English: a net that teaches itself. As in words/en/adds.js: `says` holds what the whole of it and each layer says; the rest only what is other than today's. `takes`, read from the
   top, is one chain of reasons. `job`: what it is judged by, for it writes no words. `turns`: the lead
   while no hand teaches it, `fresh`: before anybody has. Strings only. */
export default {
  rail: 'A net that teaches itself',
  line: 'it is only shown, and learns in what it is made of',
  anew: 'Take a new net',
  whatIf: 'What if it kept learning?',
  wanders: 'It cannot stop learning, so it forgets.',
  lost: 'It has forgotten {n} that it knew.',
  small: 'It knows one thing only: which lamp is brighter.',
  job: { of: 'things it says rightly', said: '{n} of 8', name: 'The net now' },
  lines: {
    mind: 'one small job: which lamp is brighter',
    machine: 'nothing: there is one net, and no other',
    package: 'nothing: no memory stands beside it',
    chip: 'nothing: the net is all of it',
    blocks: 'a net that is taught by being shown',
    gate: 'nothing: no yes or no is decided here',
    switch: 'a piece of the net, more or less open'
  },
  takes: {
    mind: { much: '8 things', of: 'to tell apart' },
    machine: { much: 'no other', of: 'it would have to wait for' },
    package: { much: 'no memory', of: 'stands beside it' },
    chip: { much: 'no fields', of: 'only one net' },
    blocks: { much: '{tnPieces} pieces', of: 'learn, and also answer' },
    gate: { much: 'no gate', of: 'is needed to learn' },
    switch: { much: 'how far open', of: 'is what it knows' },
    atom: { much: 'a charge', of: 'holds it open, and fades' }
  },
  down: {
    mind: 'The net, as large as it is here',
    machine: 'The same speck, nearer',
    package: 'And nearer',
    chip: 'The net, at last',
    blocks: 'One piece of it',
    gate: 'The same piece, cut open',
    switch: 'What it is made of'
  },
  says: {
    whole: {
      name: 'A net that teaches itself',
      lead: 'It is only shown, never told.',
      body: [
        'In every machine before this one the learning is done elsewhere: thousands of chips work for months, and what comes out is written in. This one learns by itself, in what it is made of, in seconds.',
        'It is a net of {tnPieces} small switches that stand more or less open. A current finds its way through, and where it comes out is the answer. To teach it, one pulls the answer to where it should be, and holds it there. Every piece feels only that something pulls at its own two ends, and gives way a little. No piece knows what is being learned, and no chip works it out for them.',
        'So four layers are not needed. Look down the stack: at the Machine, the Package, the Chip and the Gate there is nothing.',
        'It has a price. It writes no words, for so small a net can do one thing only: say which of two lamps is brighter. And it cannot stop. As long as it is taught every piece goes on moving, also those that were right. Shown one thing for too long, it loses the other.',
        'It was built and measured in Pennsylvania, as a board full of parts.'
      ],
      turn: 'Go to the Block and teach it, with your own hand. How long should a lesson be?',
      asks: ['How is it taught?', 'What does it know now?', 'What changes in it?'],
      keeps: 'How a piece learns, how fast, how unfairly each compares, and that the net learned with no processor: all measured.',
      guess: 'Where the lamps are joined to the net, and how unfair each of the {tnPieces} pieces is. We chose both so that it does what was measured.'
    },
    mind: {
      name: 'Which lamp is brighter?',
      lead: 'Pull the knob to the four you show it.',
      turns: 'It is shown the left four, then the right four.',
      body: [
        'Here lies all that this mind can be asked. On every tile are two lamps, and a needle that points to the one the net takes for brighter. On one side are the four where it is [[the left one|left]], on the other the four where it is [[the right one|right]]. A tile in the colour of the problem is one that it gets wrong.',
        'A net that nobody has taught says nothing: all needles stand in the middle.',
        'Show it four, and the other four move along, for they all share the same {tnPieces} pieces. That is why it learns so fast. And that is why it can lose so much at once.',
        'It is very little for a mind. Today’s has {wordNumbers} numbers, and this one has {tnPieces}. But the large one was taught by others, once, and since then it has learned nothing.'
      ],
      turn: 'Show it the one four, then the other. Can you bring it to eight, and how long may you stay?',
      asks: ['Where does it learn?', 'What does it run on?', 'And a mind that can never change?'],
      keeps: 'That the net is asked two readings and says which is larger, and that each lesson moves all of its answers.',
      guess: 'That the readings are lamps. In the laboratory they were two voltages.'
    },
    machine: {
      name: 'No machine',
      lead: 'There is one net, and none it waits for.',
      body: [
        'In today’s machine eight packages stand [[here|empty]], and the largest minds need thousands. They all wait for each other, again and again, until everybody has the same numbers.',
        'Here there is only [[the net|speck]]. At this size you would hardly find it.'
      ],
      asks: ['What is that speck?', 'What stands here today?'],
      keeps: 'That one net does all of it.',
      guess: 'How large it is. The one that was built fills a board, for it was made by hand from parts that can be bought. We draw it as small as its switches could be.'
    },
    package: {
      name: 'No memory beside it',
      lead: 'What it knows lies in what does the work.',
      body: [
        'In today’s machine the chip stands in the middle [[here|empty]], the memory at its sides, and most of the time goes by on the road between them.',
        'This one has no road. What it has learned is how far each of its pieces stands open, and the same pieces give the answer. There is nothing to fetch, not even while it learns. [[The net|speck]] is a little nearer now.'
      ],
      asks: ['Where is the net?', 'How wide is the road today?'],
      keeps: 'That nothing is fetched, neither to answer nor to learn.',
      guess: 'How large it would be here.'
    },
    chip: {
      name: 'No fields of adders',
      lead: 'The net is all there is.',
      body: [
        'Today’s chip has rows and rows of fields [[here|empty]], all alike, each with adders and a memory of its own, and wires that keep them in step.',
        'In this one nothing keeps step. When the lamps change, the current looks for another way, everywhere at once, and stands still again after a millionth of a second. [[That|speck]] is the answer. Go on into it.'
      ],
      asks: ['What is in it?', 'What do the fields do today?'],
      keeps: 'That the answer is there as soon as the current stands still, in about a millionth of a second.',
      guess: 'How large it would be here.'
    },
    blocks: {
      name: 'Teach it',
      lead: 'Hold the needle at each lamp. Can it learn both?',
      turns: 'The needle is pulled for it, to the one lamp, then the other.',
      body: [
        'Two [[lamps|lamps]] send a voltage into [[the net|net]], the brighter the more. The current finds its way through all pieces, more of it where they stand wide open. Between the two dark crossings one reads the answer, and [[the needle|needle]] shows it.',
        'To teach it, pull the needle to a lamp and hold it there. That lamp becomes the brighter one, and the net is shown the four things where it is. Each piece compares its own two ends, before and now, and opens or shuts a little. When you let go, it stays.',
        'Then pull it to the other. After two short lessons it knows nearly all of [[the eight things|asked]] it can be asked.',
        'But hold it for some seconds. No piece compares quite fairly: each goes on moving, also when all is right. What you show keeps its place, and the other four slip, until it calls everything by the one name. That was measured, and its makers looked long for the reason.',
        'There are ways out. One is to show it everything by turns, quickly, so that nothing has time to slip. Another was built as well: always to pull equally hard, and for a shorter time the nearer it is. Then it comes to rest.'
      ],
      turn: 'Bring it to eight with your own hand. Then let both be shown by turns: how quick is quick enough?',
      asks: ['What moves in a piece?', 'What does it know now?', 'And where are the gates?'],
      keeps: 'The law of a piece, how fast it learns, and how the net moves on when it is right: all from nets that were built. You see it at least {tnSlower} times slower than it is.',
      guess: 'At which crossings the lamps are joined, and how unfair each piece is. That a hand pulls at it: in the laboratory another circuit did.'
    },
    gate: {
      name: 'No yes or no',
      lead: 'A piece lets through more, or less.',
      body: [
        'In today’s machine gates stand [[here|empty]], and every one decides: yes or no.',
        'Here nothing is decided on the way. [[A piece|speck]] lets through a little more or a little less, and that is enough to answer, and to learn. But as in every machine without gates no mistake is wiped away. Here that is even what goes wrong: each piece is a little unfair, and nobody corrects it.'
      ],
      asks: ['What is in a piece?', 'Which other machine has no gates?', 'What does a gate do?'],
      keeps: 'That neither the answer nor the lesson needs a gate.',
      guess: 'What we left out: around the net there are gates that say when to learn and what to show.'
    },
    switch: {
      name: 'One piece of the net',
      lead: 'Pull its charge up and down. What does the net still know?',
      turns: 'It is being taught. Hold its charge: does the net find another way?',
      fresh: 'It knows nothing yet. Show it both lamps, by turns.',
      pulled: {
        none: 'That costs no answer: the others make up for it.',
        costs: 'That costs {n} of 8 answers. Show both lamps again, by turns.',
        holds: 'That costs {n} of 8 answers. Now hold it still.',
        goesOn: 'That cost {n} of 8 answers. Now it is taught on.',
        found: 'It found another way: {n} of 8 right again, with this piece held.',
        without: 'The others make up for it: {n} of 8 right, with this piece held.',
        yet: 'No other way yet: {n} of 8 right, with this piece held.',
        slips: 'It found another way, then lost it: {n} of 8, with this piece held.',
        slow: 'So slowly it forgets by itself, too. Show both quicker.',
        back: 'Right again: {n} of 8. It has set this piece to {p}%.',
        notBack: 'Not right again yet: {n} of 8.'
      },
      body: [
        'This is one of the {tnPieces} pieces, and the net leans on it. Under [[the metal|pull]] runs [[the current|way]]. How deep it may go depends on how much [[charge|charge]] lies in the store behind it. At the right stand [[the eight answers|asked]] of the whole net.',
        'A lesson puts a little charge in, or takes a little out. That is all that learning is here. Do it with your own hand, and the net says other things, though nobody has taught it.',
        'In truth there are two of each piece, side by side: one feels the net as it is, the other as it should be. What lies between them moves the charge.',
        'The store is not quite tight, and what it knows runs out. How fast, nobody has said. In today’s machine the same is true of every bit of memory, and there it is written anew all the time.'
      ],
      turn: 'Teach it all eight, then empty this one piece. Show it both by turns again: does it find another way?',
      asks: ['What is the charge?', 'And one that keeps it for years?', 'How does today’s switch work?'],
      keeps: 'That a piece is a switch, held open by a charge on a store of its own, and that a lesson changes only this.',
      guess: 'How the parts lie, how much charge is drawn, and which of the {tnPieces} pieces it is: we took the one that costs answers most surely when it is emptied.'
    },
    atom: {
      name: 'The same silicon',
      lead: 'What is new about it is not the matter.',
      body: [
        'You see today’s silicon, with today’s electrons. All of this machine could be bought in a shop.',
        'What is new is only how it is joined: so that each part feels something of what the whole gets wrong. Others look for matter that does this by itself, without any switch: threads, gels, sheets that give way where one pulls. Then there would be nothing left between the atom and the mind.'
      ],
      asks: ['How is it taught?', 'What do the electrons do in there?'],
      keeps: 'That it is made of ordinary switches.',
      guess: 'That such matter will ever learn as well as the net.'
    }
  },
  labels: {
    mind: { left: 'left is brighter', right: 'right is brighter' },
    machine: { empty: 'no packages', speck: 'the net' },
    package: { empty: 'no chip', speck: 'the net' },
    chip: { empty: 'no fields', speck: 'the net' },
    blocks: { net: 'the net', lamps: 'two lamps', asked: 'its eight answers' },
    gate: { empty: 'no gate', speck: 'a piece' },
    switch: { charge: 'its charge', way: 'the current', asked: 'the net’s eight answers', pull: 'the metal' }
  },
  parts: {
    mind: {
      left: { name: 'four things', line: 'In each the left lamp is brighter.' },
      right: { name: 'four other things', line: 'In each the right lamp is brighter.' },
      net: { name: 'the net', line: '{tnPieces} pieces, and all it knows is in them.' }
    },
    machine: { empty: { name: 'an empty place', line: 'Eight packages stand here in today’s machine.' }, speck: { name: 'the net', line: 'All of this machine.' } },
    package: { empty: { name: 'an empty place', line: 'A chip and its memory, in today’s machine.' }, speck: { name: 'the net', line: 'It learns and answers, and fetches nothing.' } },
    chip: { empty: { name: 'an empty place', line: 'Fields of adders, in today’s machine.' }, speck: { name: 'the net', line: 'Go on into it.' } },
    blocks: {
      net: { name: 'the net', line: 'The wider a piece, the further it stands open.' },
      lamps: { name: 'two lamps', line: 'The one you pull the needle to becomes the brighter.' },
      needle: { name: 'the needle', line: 'What the net says. Pull it, and you teach.' },
      asked: { name: 'its eight answers', line: 'What it says to each just now.' },
      piece: { name: 'one piece', line: 'The net leans on this one.' }
    },
    gate: { empty: { name: 'an empty place', line: 'Gates stand here in other machines.' }, speck: { name: 'one piece', line: 'A switch that is never only on or off.' } },
    switch: {
      charge: { name: 'its charge', line: 'What it has learned: the more, the further open.' },
      way: { name: 'the current', line: 'The deeper the blue, the more gets through.' },
      pull: { name: 'the metal over the way', line: 'It pulls as hard as the charge tells it.' },
      asked: { name: 'the net’s eight answers', line: 'They change with every piece, and with this one too.' },
      atoms: { name: 'the silicon', line: 'As in every switch.' }
    }
  }
};
