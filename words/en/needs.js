/* The people who need a machine (lab/needs.js), in English. Of each: is, how they are called; comes, the invitation; take, to take it up; then what
   they ask for, one line a kind; has and thanks, once they have it; but, in the place of thanks, what that costs them. now: how the machine does, beside each of them. */
export default {
  for: 'For {is}', sent: 'Built for {is}, and sent to you.', all: '{n} at once', but: 'But ≈\u00a0{n} in 100 words are changed.', stays: 'But nothing it knows will ever change.', dear: 'But a million words cost ≈\u00a0{costs}.', leave: 'Not now', next: 'Who else?',
  now: { answer: '{v} s', changed: '{v} in 100', same: 'none', warm: '{v} °C', power: '{v} W', cost: '{v} {unit}', cents: 'cents', dollars: 'dollars', all: '{v} now', none: 'no words', dies: 'its chips fail', unknown: 'nobody knows' },
  who: {
    nurse: { is: 'the night nurse', comes: 'A night nurse needs a machine for her 14 patients.', take: 'Build it for her', answer: 'an answer in 3.5 seconds', changed: 'hardly a word changed', has: 'The night nurse has her machine.', thanks: 'Fourteen patients, and none of them waits in the dark.' },
    voice: { is: 'the boy without a voice', comes: 'A boy without a voice needs a machine to talk with friends.', take: 'Build it for him', answer: 'an answer in 3 seconds', cost: '2 dollars for a million words', has: 'The boy has his voice.', thanks: 'For the first time he is quick enough for a joke.' },
    /* the same boy, once what was wrong with his machine is right again (lab/cases.js) */
    again: { is: 'the boy without a voice', comes: 'The boy without a voice wants to be quick again, with the right words.', take: 'Build it for him', answer: 'an answer in 3.5 seconds', changed: 'hardly a strange word', has: 'The boy is quick again, in his own words.', thanks: 'Nobody has to wait for him, and nobody has to guess.' },
    library: { is: 'the old library', comes: 'An old library needs a machine for 14 readers, beside its books.', take: 'Build it for them', warm: 'nothing over 40 °C', answer: 'an answer in 8 seconds', has: 'The old library has its machine.', thanks: 'The books stay cool, and somebody has read them all.' },
    rescue: { is: 'the helpline', comes: 'A town is flooded. Its helpline needs a machine for 95 calls at once.', take: 'Build it for them', answer: 'an answer in 6 seconds', changed: 'fewer than 4 words in 100 changed', has: 'The helpline has its machine.', thanks: 'All 95 were heard, and nobody was put on hold.' },
    school: { is: 'the village school', comes: 'A village school needs a machine for 64 pupils.', take: 'Build it for them', cost: '7 cents for a million words', power: 'no more than 400 watts', has: 'The village school has its machine.', thanks: 'Sixty-four pupils, and each has a teacher who has time.' },
    farm: { is: 'the farmer', comes: 'A farmer needs a machine, far from any power line.', take: 'Build it for her', power: '200 watts from the sun', answer: 'an answer in 12 seconds', has: 'The farmer has her machine.', thanks: 'It runs on what falls on the roof.' }
  }
};
