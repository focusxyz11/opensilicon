/* The levels of visualization, in order from the real look to the idea (docs/LEVELS.md). The four names, their
   questions and what each keeps and gives up were decided by the owner on 14 December 2026 (docs/LEVELS.md,
   Standard, #32). The list is data, kept here and only here, and so is the levels contract: `keeps` is the precision
   map's rows for size and time, the same for every place (exact, bent on purpose and shown on screen, or given up).
   The level is a dial (kit/dials.js) that eases between neighbours, so moving between levels is one continuous
   change, never a cut. */

export const LEVELS = [
  { id: 'real', name: 'Real', question: 'What is it, really?', keeps: { size: 'exact', time: 'exact' } },
  { id: 'cutaway', name: 'Cutaway', question: 'What is it made of?', keeps: { size: 'exact', time: 'given up' } },
  { id: 'larger', name: 'Larger than life', question: 'How does it work?', keeps: { size: 'bent', time: 'bent' } },
  { id: 'idea', name: 'Idea', question: 'Why must it be so?', keeps: { size: 'given up', time: 'bent' } }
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
