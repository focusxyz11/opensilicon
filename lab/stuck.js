/* What people were once stuck on: a small question that lives at one thing, in the words of somebody who could not go on without it. It is met
   first, at the thing itself; the big question behind it (`q`, the first is the one it leads to) comes once the small one was taken up. By place and
   thing. Who asked, and what of it is still open: `stuck` in words/en/lab.js. From the old project's questions from the field, each with its source. */
export const STUCK = {
  'mind.looks': { id: 'lottery', q: ['compute', 'fluid'], src: 'https://arxiv.org/abs/2009.06489' },
  'machine.cooler': { id: 'palm', q: ['efficiency', 'geometry'], src: 'https://eprints.soton.ac.uk/439709/' },
  'package.road': { id: 'wait', q: ['geometry', 'time'], src: 'https://libraopen.lib.virginia.edu/public_view/k35694375' },
  'chip.logic': { id: 'dark', q: ['efficiency', 'geometry'], src: 'https://doi.org/10.1145/2000064.2000108' },
  'blocks.road': { id: 'fetch', q: ['geometry', 'efficiency'], src: 'https://doi.org/10.1109/ISSCC.2014.6757323' },
  'gate.out': { id: 'slow', q: ['physics', 'time', 'digital'], src: 'https://doi.org/10.1147/rd.176.0525' },
  'switch.pull': { id: 'wear', q: ['perfect', 'time'], src: 'https://en.wikipedia.org/wiki/Black%27s_equation' },
  'atom.other': { id: 'purity', q: ['perfect'], src: 'https://halbleiter.org/en/waferfabrication/rawsilicon/' },
  'atom.silicon': { id: 'parts', q: ['emergence', 'nature'], src: 'https://doi.org/10.1126/science.177.4047.393' }
};
const FIRST = { atom: 'other' };   // a layer with more than one begins with this
export const stuckAt = (place, id) => STUCK[`${place}.${id}`] ?? null;
/* the one of a layer that nobody here has taken up yet, or null: [thing, it] */
export function openAt(place, seen) { const all = Object.entries(STUCK).filter(([k]) => k.startsWith(`${place}.`) && !seen.includes(`${place}/stack.${k.split('.')[1]}`)).map(([k, s]) => [k.split('.')[1], s]); return all.find(([k]) => k === FIRST[place]) ?? all[0] ?? null; }
