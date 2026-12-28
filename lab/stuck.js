/* What people were once stuck on: a small question that lives at one thing of a plate, in the words of somebody who could not go on without it.
   It is met first, over its layer, with its thing lit; the big question behind it comes once the small one was taken up (kit/app.js). On the page
   with all the big ones they stand in the stack, each at its thing.

   By place and thing. id: its words, words/en/stuck.js. q: the big questions it belongs to; the first is the one it leads to. src: where to read
   it in the asker's own words, or closest to them. do: the one thing to try, which the lab itself answers:
     pull   a slider that stands under the story     to     another place or thing, where it can be seen or changed
     ask    the picture of a big question            wrong  a machine with something wrong in it (lab/cases.js)
     page   one of the other two pages, from its own start
   To add one: a line here, its words, and a source in which somebody was really stuck on it. tests/stuck.test.js holds the rest. */
export const STUCK = {
  'mind.looks': { id: 'fits', q: ['compute', 'fluid'], do: { to: 'chip/stack~flows' }, src: 'https://arxiv.org/abs/2009.06489' },
  'mind.next': { id: 'busy', q: ['efficiency', 'fluid'], do: { pull: 'answers' }, src: 'https://arxiv.org/abs/2309.06180' },
  'mind.words': { id: 'world', q: ['body', 'emergence'], do: { ask: 'body' }, src: 'https://doi.org/10.1016/0004-3702(91)90053-M' },
  'mind.layers': { id: 'watch', q: ['humans', 'trust'], do: { wrong: 'coarse' }, src: 'https://gwern.net/doc/sociology/technology/1983-bainbridge.pdf' },
  'machine.cooler': { id: 'phone', q: ['geometry', 'efficiency'], do: { to: 'machine/real.cooler' }, src: 'https://www.qualcomm.com/news/onq/2013/10/thermal-efficiency-snapdragon-processors-under-screen-and-behind-trends' },
  'machine.supply': { id: 'station', q: ['efficiency'], do: { pull: 'answers' }, src: 'https://www.iea.org/reports/energy-and-ai/executive-summary' },
  'machine.package': { id: 'oxen', q: ['compute', 'geometry'], do: { pull: 'share' }, src: 'https://todayinsci.com/C/Cray_Seymour/CraySeymour-Quotations.htm' },
  'package.road': { id: 'wait', q: ['geometry', 'time'], do: { pull: 'road' }, src: 'https://libraopen.lib.virginia.edu/public_view/k35694375' },
  'package.chip': { id: 'short', q: ['moore'], do: { to: 'package/cutaway.silicon' }, src: 'https://www.tomshardware.com/news/tsmc-shortage-of-nvidias-ai-gpus-to-persist-for-15-years' },
  'package.memory': { id: 'rays', q: ['whole', 'perfect'], do: { ask: 'whole' }, src: 'https://doi.org/10.1109/T-ED.1979.19370' },
  'chip.logic': { id: 'dark', q: ['efficiency', 'geometry'], do: { to: 'chip/idea.cooler' }, src: 'https://doi.org/10.1145/2000064.2000108' },
  'chip.memory': { id: 'keep', q: ['time', 'geometry'], do: { pull: 'keeps' }, src: 'https://doi.org/10.1145/38713.38755' },
  'chip.io': { id: 'pins', q: ['trust'], do: { to: 'package/cutaway.smallBumps' }, src: 'http://dl.acm.org/citation.cfm?id=809170' },
  'chip.blocks': { id: 'simpler', q: ['build'], do: { ask: 'build' }, src: 'https://www.dna.caltech.edu/courses/cs191/paperscs191/vonneumann1951.pdf' },
  'blocks.road': { id: 'fetch', q: ['geometry', 'efficiency'], do: { to: 'blocks/stack~adds' }, src: 'https://doi.org/10.1109/ISSCC.2014.6757323' },
  'blocks.adder': { id: 'later', q: ['trust', 'whole'], do: { wrong: 'late' }, src: 'https://research.google/pubs/cores-that-dont-count/' },
  'blocks.gate': { id: 'prove', q: ['trust'], do: { ask: 'trust' }, src: 'https://en.wikipedia.org/wiki/Pentium_FDIV_bug' },
  'blocks.memory': { id: 'weather', q: ['nature'], do: { ask: 'nature' }, src: 'https://physicstoday.aip.org/features/chaos-at-fifty' },
  'gate.out': { id: 'slow', q: ['physics', 'time'], do: { pull: 'supply' }, src: 'https://doi.org/10.1147/rd.176.0525' },
  'gate.switch': { id: 'brain', q: ['copy', 'physics'], do: { page: 'brain' }, src: 'https://doi.org/10.1109/5.58356' },
  'gate.inputs': { id: 'between', q: ['digital', 'time'], do: { ask: 'digital' }, src: 'https://www.arl.wustl.edu/~jon.turner/cse/260/glitchChaney.pdf' },
  'gate.rails': { id: 'wires', q: ['geometry', 'moore'], do: { to: 'wiring/real.published' }, src: 'https://en.wikipedia.org/wiki/Tyranny_of_numbers' },
  'switch.pull': { id: 'wear', q: ['time', 'perfect'], do: { pull: 'supply' }, src: 'https://en.wikipedia.org/wiki/Black%27s_equation' },
  'switch.from': { id: 'heat', q: ['physics', 'efficiency'], do: { to: 'switch/larger.heat' }, src: 'https://doi.org/10.1147/rd.53.0183' },
  'switch.atoms': { id: 'top', q: ['moore', 'compute'], do: { to: 'package/stack~beneath' }, src: 'https://doi.org/10.1126/science.aam9744' },
  'atom.other': { id: 'pure', q: ['perfect', 'physics'], do: { pull: 'guests' }, src: 'https://www.computerhistory.org/siliconengine/development-of-zone-refining/' },
  'atom.silicon': { id: 'parts', q: ['emergence'], do: { ask: 'emergence' }, src: 'https://doi.org/10.1126/science.177.4047.393' }
};
const FIRST = ['looks', 'cooler', 'road', 'logic', 'out', 'pull', 'other'];   // where a layer has several, it begins with this one
export const stuckAt = (place, id) => STUCK[`${place}.${id}`] ?? null;
/* the one of a layer that nobody here has taken up yet, or null: [its thing, it]. had: the ids of those that were (kit/visit.js) */
export function openAt(place, had) {
  const all = Object.entries(STUCK).filter(([k, s]) => k.startsWith(`${place}.`) && !had.includes(s.id)).map(([k, s]) => [k.split('.')[1], s]);
  return all.find(([k]) => FIRST.includes(k)) ?? all[0] ?? null;
}
/* the one that was taken up last at a layer, or null */
export const lastAt = (place, had) => { const here = Object.entries(STUCK).filter(([k]) => k.startsWith(`${place}.`)).map(([, s]) => s); return had.map(id => here.find(s => s.id === id)).findLast(Boolean) ?? null; };
