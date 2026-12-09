/* The grid: every place × level is one cell. A cell never names a visual system: its level's system draws it
   (kernel/levels.js). A cell is
     filled    something exists to show it; `from` lists the old repo's routes to port it from
     gap       nothing yet; its column's system will draw it
     frontier  no real tool exists yet (Exact only): drawn as an open job, never a guess
   Starting state: the old repo's src/data/levels.js CELLS, as of 9 December 2026. */

const filled = (...from) => ({ state: 'filled', from });
const gap = () => ({ state: 'gap' });
const frontier = () => ({ state: 'frontier' });

/* a rung of the old dive and Your stack, with parts acting together */
const rung = r => ({
  principle: gap(),
  intuition: filled('#/dive/' + r),
  engineering: filled('#/stack/' + r),
  exact: gap(),
  ensemble: filled('#/together/' + r)
});

/* a thing the old level view drew at every level */
const levelView = (thing, exact = true) => ({
  principle: filled('#/level/' + thing + '/principle'),
  intuition: filled('#/level/' + thing + '/intuition'),
  engineering: filled('#/level/' + thing + '/engineering'),
  exact: exact ? filled('#/level/' + thing + '/exact') : frontier(),
  ensemble: filled('#/level/' + thing + '/ensemble')
});

export const CELL_STATES = ['filled', 'gap', 'frontier'];

export const CELLS = {
  atom: rung('atom'),
  switch: {
    principle: filled('#/level/transistor/principle'),
    intuition: filled('#/dive/switch', '#/level/transistor/intuition'),
    engineering: filled('#/do/transistor'),
    exact: filled('#/level/transistor/exact'),
    ensemble: filled('#/level/transistor/ensemble', '#/together/switch')
  },
  gate: rung('gate'),
  block: rung('block'),
  chip: rung('chip'),
  fab: levelView('fab'),
  core: levelView('core'),
  snn: levelView('snn', false),
  cim: levelView('cim', false)
};
