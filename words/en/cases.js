/* Machines with something wrong in them (lab/cases.js), in English. do: what is measured at a layer; fine: what is read there when all is well. Of each case:
   whose: what the machine is called meanwhile; comes, take: how somebody brings it; met: what the right repair did; why: what is still open then, until the layer that shows it was looked at (shows, lab/cases.js), and then: what is open after that; way: where one can go with it; hand: what a hand can do there, in the place of the line of that layer until it did; guess: what in it is guessed; then, at each layer where something is odd, what is read, and its note for the column at the whole stack; takes: how long it takes, in the story of the thing itself (now, words/en/stories/). */
export default {
  usual: 'as usual', looking: 'Looking …', anywhere: 'Where did it begin? Click a layer, and look.', on: 'Look on: one layer shows the cause.',
  strange: '≈ {n} in 100 are strange', right: 'as they should be', fast: 'as fast as ever', quicker: 'faster than ever', before: 'its usual pace', asEver: '≈ {v} words a second in all', slower: '≈ {v} words a second, not {had}',
  odd: 'spoon,',   // the strange word itself, where the Mind writes “too narrow,” (words/en/mind.js, places/plates/mind.js): nobody should take it for good English
  done: { none: 'Done, and nothing has changed: {n} words in 100 are still strange. Look at another layer.' },
  repair: { bits: 'Load the mind anew', air: 'Clean its filters', joint: 'New paste under the cooler', worn: 'Give its work to other adders', touch: 'Give its work to another adder' },
  keeps: 'What each layer would show, and what each repair would do, by the law that judges every machine here.',
  look: {
    mind: { do: 'Ask it the same thing twice', fine: 'The same question, and the same answer.' },
    machine: { do: 'Look at its air and its power', fine: 'All {supplies} supplies are on, and the air goes out {out} warmer, as always.' },
    package: { do: 'See what it draws', fine: '{watts}, as on any other day. And its memory holds what was learned.' },
    chip: { do: 'Feel how warm it is', fine: '{warm}, as always, and at its full pace.' },
    blocks: { do: 'Give every adder a sum you know', fine: 'All of them are right.' },
    gate: { do: 'Time the gates', fine: 'All of them are in time.' },
    switch: { do: 'See when the switches open', fine: 'All of them open together.' },
    atom: { do: 'Count the guests', fine: 'As many as there should be, and of the right kind.' }
  },
  late: {
    whose: "The nurse's machine", comes: "The night nurse's machine has begun to write strange words.", take: 'Look into it', want: 'the right words',
    has: 'The night nurse can trust her machine again.', thanks: 'For weeks nobody had noticed. She had.',
    met: 'Its work goes to other adders now, and the words are right again.', why: 'But what is wrong inside the old one?', then: 'But what is there to wear out, where nothing moves?', way: 'Somebody was once stuck on that',
    guess: 'How late the worn adder is, and how often it is wrong then. Google found a few such chips among several thousand machines (Hochschild and others, 2021). The strange word is drawn more often than it comes, and a worn switch waits far longer here, with far more caught in it.',
    mind: { says: 'Asked twice: first “too {right}”, then “too {odd}”. Nothing was changed in between.', note: 'two answers' },
    blocks: { says: 'One of them is wrong now and then, and does not say so.', note: 'one fails' },
    gate: { says: 'In one adder the gates are {later} late, and the next sum starts without them.', note: '{later} late', takes: '{later} longer here than in other adders' },
    switch: { says: 'In one adder the switches are worn: they need {behind} more push to open, and open late.', note: 'some are worn', takes: 'longer here than elsewhere: electrons are stuck in its skin' }
  },
  coarse: {
    whose: "The boy's machine", comes: 'The boy without a voice talks faster than ever, and some of his words come out strange.', take: 'Look into it', want: 'the right words',
    has: 'The boy says what he means again.', thanks: 'Slower, and every word is his own.',
    met: 'Its numbers had been cut short. They are whole again, and so are the words.', why: 'But what had made it so quick?', then: 'What could be cut short, and nobody would notice?', way: 'Now make it quick for him, with the right words', hand: 'Press its layers down, and its numbers are rounded off.',
    guess: 'That this mind goes wrong as often as another one of about its size did, when its numbers were cut to a quarter. The strange word is drawn more often than it comes.',
    mind: { says: 'The same question, and the same answer, with the same strange word in it.', note: 'same mistake twice' },
    package: { says: '{watts}, {less} less than usual. What it has learned takes only {fills} of its old room.', after: 'What it has learned fills its old room again. Cut short, it took {filled} of it, so every word had less to wait for.', note: 'holds too little' }
  },
  alarm: {
    whose: "The farmer's machine", comes: "The farmer's machine watches her river. Last night it called her out for a flood, and the river was low.", take: 'Look into it', want: 'a call only at a flood', never: 'and one at every flood',
    right: 'only then', wrong: 'also for nothing', none_: 'none was missed', none: 'Done, and it still calls for nothing. Look at another layer.',
    has: 'The farmer sleeps through the nights that are dry.', thanks: 'And wakes for the others.',
    met: 'Another adder does its work now. Whatever two numbers it is given, every sum is right.', why: 'But what is wrong inside the old one?', then: 'But how did two wires come to touch?', way: 'See the copper that once joined all its wires',
    old: 'This is the old adder. It is out of work now.',
    guess: 'That both wires read 1 as soon as one of them is; that one adder decides, that it is this small, and the two gauges are ours. What the machine is, stays as it is.',
    pad: 'Two gauges, from 0 to 7 each. Choose what they read.',
    mind: { do: 'Choose what her two gauges read. From 5 together on, it should call. Its maker tried the dark squares.', called: '{a} and {b}: it calls', still: '{a} and {b}: quiet', wolf: 'And together they are only {sum}.', calls: 'And so it should: they are {sum} together.', quiet: 'And so it should be: only {sum} together.', note: 'calls for nothing' },
    blocks: { do: 'Its maker tried eight sums, and all of them were right. Try others.', gives: '{a} + {b} = {reads}', wolf: 'No, {sum}. So it calls for nothing.', luck: 'No, {sum}. But the call is the same, so nobody would notice.', fine: 'Right.', note: 'some sums wrong' },
    gate: { do: 'Give it two numbers to add, and read the four wires of the answer.', wolf: 'The two wires in the middle touch, so both say 1. For {sum}, only one should.', luck: 'The two wires in the middle touch, so both say 1. For {sum}, only one should.', fine: 'For {sum}, all four are right.', note: 'two wires touch' }
  }
};
