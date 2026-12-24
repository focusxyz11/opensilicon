/* What can be looked at closely where things are made, by its room and its key: the step that brings it (`by`: time can be run
   through it once more; `when`: how far into that step it is seen best, if not at its end), and where else it is met (`ways`): an address of the lab, or one of this page. Its words are in
   words/en/stories/fab.js; `lab`: which things of the lab are the same thing at work, so that each leads to where it is made. Where it lies is said by its picture (places/fab/, things()), and what can be done to a thing of
   the factory by fab/line.js. Address: `#crystal-pull.seed`, `#rowsPrint.mask`, `#line-track`. */
export const THINGS = {
  line: {
    cover: { ways: ['#wire-cover-1', '#line-carve'] }, print: { ways: ['#wire-print-1', '#wafer-print.light'] }, carve: { ways: ['#wire-carve-1', '#line-fill'] }, fill: { ways: ['#wire-fill-1', '#line-polish'] }, polish: { ways: ['#wire-polish-1', '#line-cover'] },
    shower: { of: 'cover', ways: ['#glass.glass'] }, film: { of: 'cover', ways: ['#films.sheet'] },
    drawing: { of: 'print', ways: ['#line-masks', '#rowsPrint.mask'] }, lens: { of: 'print', ways: ['#wafer-print.light'] }, stage: { of: 'print', ways: ['#wafer-print.chip'] },
    glow: { of: 'carve', ways: ['#line-pumps'] }, trench: { of: 'carve', ways: ['#wire-carve-1'] }, bath: { of: 'fill', ways: ['#wire-fill-1.copper', 'wiring/real'] },
    pad: { of: 'polish', ways: ['#wire-polish-1'] }, head: { of: 'polish', ways: ['#wafer-again'] },
    masks: { ways: ['#line-drawing', '#wafer-print.mask'] }, pack: { ways: ['#join-chip', '#wafer-try'] }, crystal: { ways: ['#crystal-melt', 'atom/real'] }, hall: { ways: ['#box-board', 'machine/real'] }, chip: { ways: ['#order-switches-wires-film', 'package/real'] },
    track: { ways: ['#line-waits'] }, waits: { ways: ['#line-print', '#wafer-again'] }, pumps: { ways: ['#line-glow'] }, fans: { ways: ['#wafer-try.bad'] }, people: { ways: ['#line-fans'] }
  },
  crystal: {
    lumps: { by: 'melt', when: 0.1, ways: ['atom/real.silicon'] }, melt: { by: 'melt', ways: ['#line-crystal'] }, pot: { ways: ['#line-crystal'] }, heater: { ways: ['#line-crystal'] },
    seed: { by: 'dip', ways: ['atom/real.silicon'] }, edge: { by: 'pull', ways: ['atom/real.silicon'] }, crystal: { lab: 'atom.silicon', by: 'pull', ways: ['atom/real.silicon', '#films.sheet'] }, wafer: { lab: 'chip.silicon', by: 'saw', ways: ['#wafer-blank', '#bare'] }
  },
  wafer: {
    chip: { lab: 'chip.chip', by: 'print', ways: ['chip/real.chip', '#join-chip.chip'] }, bad: { by: 'try', ways: ['#line-fans', '#line'] }, mask: { by: 'print', when: 0.6, ways: ['#line-masks', '#rowsPrint.mask'] }, light: { by: 'print', when: 0.6, ways: ['#line-print', '#rowsPrint.lit'] }, rim: { ways: ['#crystal-wafer.wafer'] }
  },
  box: {
    board: { lab: 'machine.board', ways: ['machine/real.board'] }, package: { lab: 'machine.package', by: 'packages', ways: ['#join-chip', 'package/real'] }, cooler: { lab: 'machine.cooler', by: 'coolers', ways: ['machine/real.cooler'] }, between: { lab: 'machine.between', by: 'between', ways: ['machine/real.between'] },
    supply: { lab: 'machine.supply', by: 'power', ways: ['machine/real.supply'] }, port: { by: 'power', ways: ['#mind-many'] }, road: { ways: ['machine/real.between'] }
  },
  join: {
    silicon: { lab: 'package.silicon', by: 'sheet', ways: ['package/cutaway.silicon'] }, chip: { lab: 'package.chip package.smallBumps', by: 'chip', ways: ['chip/real.chip', '#wafer-pick.chip'] }, memory: { lab: 'package.memory package.through', by: 'memory', ways: ['package/cutaway.memory', '#order-switches-wires-film'] }, blank: { lab: 'package.blank', by: 'memory', ways: ['package/real.blank'] },
    road: { lab: 'package.road', by: 'sheet', ways: ['package/cutaway.road'] }, board: { lab: 'package.board', by: 'board', ways: ['package/cutaway.board', '#box-packages'] }
  },
  mind: { number: { lab: 'mind.chances', by: 'read', ways: ['mind/larger.chances'] }, others: { lab: 'mind.layers mind.looks', by: 'many', ways: ['mind/larger.looks', '#line-hall'] } },
  spot: {
    silicon: { lab: 'switch.silicon', ways: ['switch/cutaway.silicon', '#crystal-pull.crystal'] }, sige: { by: 'films', ways: ['#free'] }, sheet: { lab: 'switch.sheet switch.atoms', by: 'films', ways: ['switch/cutaway.sheet'] }, standin: { by: 'standCover', ways: ['#pull'] },
    spacer: { lab: 'switch.spacer', by: 'sides', ways: ['switch/cutaway.spacer'] }, doped: { lab: 'switch.ends switch.source switch.drain switch.from switch.to atom.other', by: 'endsGrow', ways: ['switch/cutaway.source'] }, glass: { by: 'glass', ways: ['#line-cover'] }, oxide: { lab: 'switch.oxide atom.skin', by: 'wrap', ways: ['switch/cutaway.oxide'] },
    gate: { lab: 'switch.gate switch.pull gate.switch gate.n gate.p chip.switches blocks.gate', by: 'wrap', ways: ['switch/cutaway.gate'] }, contact: { lab: 'switch.contact', by: 'plugs', ways: ['switch/cutaway.contact'] }, copper: { lab: 'switch.copper gate.out gate.rails gate.output gate.groundRail gate.supplyRail chip.layer topwires.power topwires.signal wiring.supply wiring.published wiring.guessed lowwires.supply lowwires.published', by: 'wire-fill-1', ways: ['#line-fill', 'switch/cutaway.copper'] },
    resist: { by: 'rowsPrint', ways: ['#line-print', '#rowsCarve'] }, lit: { by: 'rowsPrint', when: 0.72, ways: ['#wafer-print.light'] }, mask: { by: 'rowsPrint', when: 0.6, ways: ['#line-masks', '#wafer-print.mask'] }
  }
};
/* where a thing of the lab is made, by its place and key: an address of this page, or null */
const MADE = Object.fromEntries(Object.entries(THINGS).flatMap(([room, all]) => Object.entries(all).flatMap(([id, { lab = '', by }]) => lab.split(' ').filter(Boolean).map(k => [k, `#${room === 'spot' ? '' : `${room}-`}${by ?? { spot: 'bare', box: 'on' }[room]}.${id}`]))));
export const madeAt = (place, id) => MADE[`${place}.${id}`] ?? null;
/* an address of this page in its parts: { room, step, id } */
export function partsOf(to) {
  const [at, id = null] = to.replace('#', '').split('.'), m = at.match(/^(line|crystal|wafer|box|join|mind|order)(?:-(.+))?$/);
  if (m?.[1] === 'line') return { room: 'line', step: null, id: m[2] ?? null };
  return m ? { room: m[1], step: m[2] ?? null, id } : { room: 'spot', step: at, id };
}
/* what lies under a ray: the nearest thing; one that can be looked through only where nothing else is met. things: { id, boxes,
   grip: where it can be taken, if that is not its boxes, soft: how far it can be looked through } each */
export function meet(o, d, things, first) {
  let best = null;
  for (const s of things) { const list = s.grip ?? s.boxes, hit = first(o, d, list), soft = s.soft ?? 0; if (hit && (!best || soft < best.soft || (soft === best.soft && hit.t < best.t))) best = { ...s, t: hit.t, soft, at: o.map((v, k) => v + d[k] * hit.t) }; }
  return best;
}
