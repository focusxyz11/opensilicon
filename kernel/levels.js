/* The five levels: the columns of the grid. Each level is drawn by exactly one visual system, the same for every
   place, and each switches on one judge an idea must pass. Moving up a level keeps the same object on the stage and
   sharpens it. The rule: README.md. */

export const LEVELS = [
  { id: 'principle',   name: 'Principle',   system: 'sketch',   judge: 'Does physics allow it?',
    gives: 'The concept and its closed form, no chip shape.' },
  { id: 'intuition',   name: 'Intuition',   system: 'dive',     judge: 'Can you see how?',
    gives: 'The thing larger than life; rough figures, marked ~.' },
  { id: 'engineering', name: 'Engineering', system: 'stack',    judge: 'Does it beat today?',
    gives: 'Right in direction and ratio; dials, the carry, the verdict beside today\'s bar.' },
  { id: 'exact',       name: 'Exact',       system: 'real',     judge: 'Does a real tool agree?',
    gives: 'Real tools and sourced figures, exact.' },
  { id: 'ensemble',    name: 'Ensemble',    system: 'together', judge: 'Does it survive many over years?',
    gives: 'Many at once and over time.' }
];

export const LEVEL_IDS = LEVELS.map(l => l.id);

/* The five visual systems, one per level. A renderer lives in columns/<system>/ and nowhere else. */
export const SYSTEMS = {
  sketch:   { name: 'Sketch',              level: 'principle' },
  dive:     { name: 'Dive',                level: 'intuition' },
  stack:    { name: 'Stack and challenge', level: 'engineering' },
  real:     { name: 'Real tool',           level: 'exact' },
  together: { name: 'Together',            level: 'ensemble' }
};

export const SYSTEM_IDS = Object.keys(SYSTEMS);
