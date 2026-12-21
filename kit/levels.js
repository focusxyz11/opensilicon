/* The levels of visualization, in order from the real look to the idea, decided by the owner on 14 December 2026. The
   list is kept here and only here: `keeps` is what a level is exact about, the same for every place (exact, bent on
   purpose and said on screen, or given up). Their names and questions are words: words/en/lab.js. The level is a dial
   (kit/dials.js) that eases between neighbours, so moving between levels is one continuous change, never a cut. */

export const LEVELS = [
  { id: 'real', keeps: { size: 'exact', time: 'exact' } },
  { id: 'cutaway', keeps: { size: 'exact', time: 'given up' } },
  { id: 'larger', keeps: { size: 'bent', time: 'bent' } },
  { id: 'idea', keeps: { size: 'given up', time: 'bent' } }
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

/* how much of the picture keeps one kind of truth one way: shareOf(weights, 'size', 'exact') is 1 at Real and
   Cutaway, 0 at Larger than life and Idea, and eases between them with the level dial */
export function shareOf(weights, kind, value) {
  return LEVELS.reduce((s, l) => s + (l.keeps[kind] === value ? weights[l.id] ?? 0 : 0), 0);
}
