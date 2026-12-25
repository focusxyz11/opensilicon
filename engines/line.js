/* A line of machines, each built by the one before it. How many times its maker each is to be is asked for from outside. A machine has one
   life to spend, as long as it has parts: on setting the parts of the next, and what is left of it on checking them. So a
   larger child is a less checked one. Hands set a part wrong now and then, and steadier hands are slower. A part that is
   wrong itself builds only wrong ones, and finds nothing. A machine bears one wrong part in ten, counted whole and
   one at least; with one more it does not work, and builds nothing. Somebody from outside may mend a machine: then all its parts are right, and the line goes on, but it was not the line that did it.

   The second law, where the plan is copied too: a machine passes on the plan it was built by, and copies it with the same
   hands. What is wrong in it is wrong in every machine after, whoever checks the parts, for they are checked against that
   plan. Only holding the plan itself against the first one helps, and that takes life as well.

   Von Neumann lectured on this in 1949: a machine that builds needs its own description, which is used once as an order and
   once more as a thing to be copied; and there must be a size below which machines dwindle and above which they can grow
   (Theory of Self-Reproducing Automata, finished by Burks in 1966). These rules are ours, a small set that has one. */

export const FIRST = 8, LINE = 6, ALIVE = 0.1, GOAL = 5, FEWEST = 4, MOST = 100, STEADY = 0.01, CLUMSY = 0.25, LEAST = 0.4, MUCH = 3;   // parts in the first; machines; the share of wrong parts one can bear; how many times the first the last should be; parts one can have; hands; how many times its maker one can be asked to be
const LIFE = 2.4, LOOK = 1 / 3, FINDS = 0.55, COPY = 0.2, READ = 0.45;   // all in parts set by middling hands: a life for each part, a look at a part; how many a look finds; plans are copied better than parts are set; reading the plan, for each part
const EACH = Array.from({ length: LINE - 1 }, (_, k) => k + 2);
export const pace = slip => 0.76 + 0.0235 / slip;            // what setting one part takes: a little, and the more the steadier
export const evenly = grows => Object.fromEntries(EACH.map(k => [`grow${k}`, Math.max(LEAST, Math.min(MUCH, grows))]));

export default {
  id: 'line',
  about: 'How large and how sound each machine is, in a line where each builds the next, against how large they are asked to be and how clumsy their hands are',
  source: 'a model of ours, after the question von Neumann asked in 1949',
  inputs: {
    slip: { unit: 'of the parts set wrong', range: [STEADY, CLUMSY], default: 0.05 }, copied: { unit: '1 if the plan is copied from machine to machine', range: [0, 1], default: 0 },
    ...Object.fromEntries(EACH.flatMap(k => [[`grow${k}`, { unit: 'times its maker', range: [LEAST, MUCH], default: 1.5 }], [`mended${k}`, { unit: '1 if somebody mended it', range: [0, 1], default: 0 }], [`read${k}`, { unit: '1 if its plan was checked', range: [0, 1], default: 0 }]]))
  },
  outputs: { grew: { unit: "times the first one's parts, in the last that works", kind: 'modeled' }, works: { unit: 'machines that work', kind: 'modeled' }, wrong: { unit: 'wrong parts left in the last one built', kind: 'modeled' }, checking: { unit: 'of all their lives spent on checking', kind: 'modeled' }, mended: { unit: 'parts set right from outside', kind: 'modeled' } },
  run(input) {
    const { slip, copied } = input, t = pace(slip), made = [{ parts: FIRST, wrong: 0, plan: 0, works: true }];
    let spent = 0, lived = 0, mended = 0;
    for (const k of EACH) {
      const by = made.at(-1), want = Math.max(FEWEST, Math.min(MOST, input[`grow${k}`] * by.parts)), reads = copied && input[`read${k}`] ? READ : 0;
      if (!by.works) { made.push({ parts: want, never: true }); continue; }
      const life = LIFE * by.parts, most = Math.min(MOST, life / (t + reads)), parts = Math.min(want, most), left = life - parts * t, looks = (left - parts * reads) / parts / LOOK * (1 - by.wrong);
      const plan = copied && !reads ? by.plan + (1 - by.plan) * slip * COPY : 0;
      const slips = (by.wrong + (1 - by.wrong) * slip) * (1 - FINDS) ** looks, was = 1 - (1 - slips) * (1 - plan), helped = !!input[`mended${k}`], bears = Math.max(1, Math.round(parts * ALIVE)), faults = Math.round(was * parts);
      Object.assign(by, { builds: parts * t / life, reads: parts * reads / life });   // its life; what is left of it goes into checking
      made.push({ parts, most, plan, was, wrong: helped ? 0 : was, works: helped || faults <= bears, helped, bears, faults });
      spent += Math.max(0, left); lived += life; if (helped) mended += Math.round(was * parts);
    }
    const built = made.filter(m => !m.never), good = built.filter(m => m.works), all = good.length === LINE, last = built.at(-1), grew = good.at(-1).parts / FIRST;
    return { values: { grew, works: good.length, wrong: Math.round(last.wrong * last.parts), checking: spent / lived, mended }, verdict: all ? `The last has ${grew.toFixed(1)} times the parts of the first.` : `Only ${good.length} of ${LINE} work.`, tradeoffs: ['What is mended from outside was not built by the line.', 'What goes into a larger child is not left for checking it.', 'Steadier hands are slower.'], passes: all && grew >= GOAL - 1e-6 && !mended, made };
  }
};
