/* Many options, made for nothing, and people who have to look at them. Making one more costs nothing here; looking at one
   costs a look, and in the time there is a person has only so many. Together people see more, for each looks at others;
   but they have to tell each other what they saw, and to listen to one other person takes as long as a look.

   Counting, nothing else. The best one is as likely to be any of them, so the chance that somebody has seen it is the
   share that was looked at. What is left out: that people do not agree which one is the best. */

export const LOOKS = 60;   // looks a person has in the time there is
export const seenBy = people => people * Math.max(0, LOOKS - (people - 1));

export default {
  id: 'looking',
  about: 'How likely it is that anybody sees the best of many options, against how many are made and how many people look',
  source: 'counting: a share of the options is seen; nobody measured how long it takes to tell another',
  inputs: { made: { unit: 'options made', range: [6, 20000], default: 400 }, people: { unit: 'people', range: [1, 60], default: 1 } },
  outputs: { seen: { unit: 'options somebody looked at', kind: 'modeled' }, found: { unit: 'the chance that the best one is among them', kind: 'modeled' } },
  run({ made, people }) {
    const n = Math.round(made), seen = Math.min(n, seenBy(Math.round(people))), found = seen / n, passes = found >= 0.5;
    return { values: { seen, found }, verdict: passes ? 'The best one was probably seen.' : 'The best one is there, and probably nobody saw it.', tradeoffs: ['More to choose from is more to look at.', 'More people see more, and have more to tell each other.'], passes };
  }
};
