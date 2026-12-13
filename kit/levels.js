/* The levels of visualization, in order from the real look to the idea (docs/LEVELS.md). The ids, names and
   questions are working names: what each level keeps and gives up is open on #32, so the list is data, kept here
   and only here. The level is a dial (kit/dials.js) that eases between neighbours, so moving between levels is
   one continuous change, never a cut. */

export const LEVELS = [
  { id: 'real', name: 'Real', question: 'What is it, really?' },
  { id: 'cutaway', name: 'Cutaway', question: 'What is it made of?' },
  { id: 'larger', name: 'Larger than life', question: 'How does it work?' },
  { id: 'idea', name: 'Idea', question: 'Why must it be so?' }
];

export const LEVEL_IDS = LEVELS.map(l => l.id);

export const levelIndex = id => {
  const i = LEVEL_IDS.indexOf(id);
  if (i < 0) throw new RangeError(`unknown level "${id}"`);
  return i;
};

/* how much of each level a dial value holds: 1.25 is a quarter of the way from Cutaway to Larger than life */
export function weightsAt(value) {
  const v = Math.max(0, Math.min(LEVELS.length - 1, value));
  const i = Math.floor(v), t = v - i;
  return Object.fromEntries(LEVEL_IDS.map((id, k) => [id, k === i ? 1 - t : k === i + 1 ? t : 0]));
}
