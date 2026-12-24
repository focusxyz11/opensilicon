/* What can be looked at closely where things are made, by its room and its key: the step that brings it (`by`: time can be run
   through it once more; `when`: how far into that step it is seen best, if not at its end), and where else it is met (`ways`): an address of the lab, or one of this page. Its words are in
   words/en/stories/fab.js, where it lies is said by its picture (places/fab/, things()), and what can be done to a thing of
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
    seed: { by: 'dip', ways: ['atom/real.silicon'] }, edge: { by: 'pull', ways: ['atom/real.silicon'] }, crystal: { by: 'pull', ways: ['atom/real.silicon', '#films.sheet'] }, wafer: { by: 'saw', ways: ['#wafer-blank', '#bare'] }
  },
  wafer: {
    chip: { by: 'print', ways: ['chip/real.chip', '#join-chip.chip'] }, bad: { by: 'try', ways: ['#line-fans', '#line'] }, mask: { by: 'print', when: 0.6, ways: ['#line-masks', '#rowsPrint.mask'] }, light: { by: 'print', when: 0.6, ways: ['#line-print', '#rowsPrint.lit'] }, rim: { ways: ['#crystal-wafer.wafer'] }
  },
  box: {
    board: { ways: ['machine/real.board'] }, package: { by: 'packages', ways: ['#join-chip', 'package/real'] }, cooler: { by: 'coolers', ways: ['machine/real.cooler'] }, between: { by: 'between', ways: ['machine/real.between'] },
    supply: { by: 'power', ways: ['machine/real.supply'] }, port: { by: 'power', ways: ['#mind-many'] }, road: { ways: ['machine/real.between'] }
  },
  join: {
    silicon: { by: 'sheet', ways: ['package/cutaway.silicon'] }, chip: { by: 'chip', ways: ['chip/real.chip', '#wafer-pick.chip'] }, memory: { by: 'memory', ways: ['package/cutaway.memory', '#order-switches-wires-film'] }, blank: { by: 'memory', ways: ['package/real.blank'] },
    road: { by: 'sheet', ways: ['package/cutaway.road'] }, board: { by: 'board', ways: ['package/cutaway.board', '#box-packages'] }
  },
  mind: { number: { by: 'read', ways: ['mind/larger.chances'] }, others: { by: 'many', ways: ['mind/larger.looks', '#line-hall'] } },
  spot: {
    silicon: { ways: ['switch/cutaway.silicon', '#crystal-pull.crystal'] }, sige: { by: 'films', ways: ['#free'] }, sheet: { by: 'films', ways: ['switch/cutaway.sheet'] }, standin: { by: 'standCover', ways: ['#pull'] },
    spacer: { by: 'sides', ways: ['switch/cutaway.spacer'] }, doped: { by: 'endsGrow', ways: ['switch/cutaway.source'] }, glass: { by: 'glass', ways: ['#line-cover'] }, oxide: { by: 'wrap', ways: ['switch/cutaway.oxide'] },
    gate: { by: 'wrap', ways: ['switch/cutaway.gate'] }, contact: { by: 'plugs', ways: ['switch/cutaway.contact'] }, copper: { by: 'wire-fill-1', ways: ['#line-fill', 'switch/cutaway.copper'] },
    resist: { by: 'rowsPrint', ways: ['#line-print', '#rowsCarve'] }, lit: { by: 'rowsPrint', when: 0.72, ways: ['#wafer-print.light'] }, mask: { by: 'rowsPrint', when: 0.6, ways: ['#line-masks', '#wafer-print.mask'] }
  }
};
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
