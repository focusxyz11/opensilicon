/* The places: the rows of the grid, each a place on the island. Ordered by scale, then the making, then the
   flagship's machines (One task, many machines). `from` is the place's id in the old repo's grid
   (focusxyz11/open-silicon-lab, src/data/levels.js THINGS), for porting. */

export const PLACES = [
  { id: 'atom',   name: 'Atom',   kind: 'scale',   from: 'atom' },
  { id: 'switch', name: 'Switch', kind: 'scale',   from: 'transistor' },
  { id: 'gate',   name: 'Gate',   kind: 'scale',   from: 'gate' },
  { id: 'block',  name: 'Block',  kind: 'scale',   from: 'block' },
  { id: 'chip',   name: 'Chip',   kind: 'scale',   from: 'chip' },
  { id: 'fab',    name: 'Fab',    kind: 'making',  from: 'fab' },
  /* today's computer: the bar every machine is judged against, at every level */
  { id: 'core',   name: 'RISC-V core',       kind: 'machine', from: 'core', bar: true },
  { id: 'snn',    name: 'Spiking neurons',   kind: 'machine', from: 'snn' },
  { id: 'cim',    name: 'Compute in memory', kind: 'machine', from: 'cim' }
];

export const PLACE_IDS = PLACES.map(p => p.id);
export const PLACE_KINDS = ['scale', 'making', 'machine'];
