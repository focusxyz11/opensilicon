/* What can be looked at closely where things are made, by its room and its key: the step that brings it (`by`: time can be run
   through it once more; `when`: how far into that step it is seen best, if not at its end), and where else it is met (`ways`): an address of the lab, or one of this page. Its words are in
   words/en/stories/fab.js; `asks`: the big question it raises, where it truly shows what that is about; `from`: who says so (engines/data/making.js), where it is not
   our own sum or drawing; `lab`: which things of the lab are the same thing at work, so that each leads to where it is made. Where it lies is said by its picture (places/fab/, things()), and what can be done to a thing of
   the factory by fab/line.js. Address: `#crystal-pull.seed`, `#rowsPrint.mask`, `#line-track`. */
export const THINGS = {
  line: {
    cover: { from: 'shower', ways: ['#wire-cover-1', '#line-carve'] }, print: { from: 'print-speed', asks: 'build', ways: ['#wire-print-1', '#wafer-print.light'] }, carve: { from: 'straight-down', ways: ['#wire-carve-1', '#line-fill'] }, fill: { from: 'face-down', ways: ['#wire-fill-1', '#line-polish'] }, polish: { from: 'copper-bath', ways: ['#wire-polish-1', '#line-cover'] },
    shower: { from: 'shower', of: 'cover', ways: ['#line-empty', '#glass.glass'] }, empty: { from: 'turn-of-gas', of: 'cover', ways: ['#line-seat', '#line-pumps'] }, hot: { from: 'turn-of-gas', of: 'cover', ways: ['#line-film'] }, seat: { from: 'turn-of-gas', of: 'cover', ways: ['#line-film', 'atom/real'] }, film: { from: 'turn-of-gas', of: 'cover', ways: ['#line-trench', '#line-fill', '#films.sheet'] },
    drop: { from: 'tin-drops', of: 'print', ways: ['#line-mirrors', '#line-pumps'] }, mirrors: { from: 'eleven-mirrors', of: 'print', asks: 'moore', ways: ['#line-spot', '#wafer-print.light'] }, drawing: { from: 'two-tables', of: 'print', ways: ['#line-masks', '#rowsPrint.mask'] },
    stage: { from: 'places-tried', of: 'print', ways: ['#wafer-print.chip', '#line-spot'] }, next: { from: 'two-tables', of: 'print', ways: ['#line-stage', '#line-track'] }, spot: { from: 'few-grains', of: 'print', asks: 'perfect', ways: ['#rowsPrint.lit', '#line-carve'] },
    gas: { from: 'glass-by-volts', of: 'carve', ways: ['#line-glow', '#line-pumps'] }, glow: { from: 'straight-down', of: 'carve', ways: ['#line-pull', '#line-pumps'] }, pull: { from: 'straighter-with-volts', of: 'carve', ways: ['#line-trench'] }, trench: { from: 'film-lasts', of: 'carve', ways: ['#wire-carve-1', '#line-spot', '#line-fill'] }, bath: { from: 'copper-bath', of: 'fill', ways: ['#line-plate', '#line-hung'] }, plate: { from: 'copper-bath', of: 'fill', ways: ['#line-round'] }, round: { from: 'copper-bath', of: 'fill', ways: ['#line-hung'] }, hung: { from: 'turns-in-bath', of: 'fill', ways: ['#line-filled'] }, filled: { from: 'slowly-first', of: 'fill', ways: ['#wire-fill-1.copper', '#line-trench', '#line-polish', 'wiring/real'] },
    pad: { from: 'pressed-and-turned', of: 'polish', ways: ['#line-head'] }, slurry: { from: 'turning-pad', of: 'polish', ways: ['#line-flat'] }, head: { from: 'pressed-and-turned', of: 'polish', ways: ['#line-air', '#wafer-again'] }, air: { from: 'pressed-and-turned', of: 'polish', ways: ['#line-flat'] }, flat: { from: 'copper-bath', of: 'polish', ways: ['#wire-polish-1', '#line-filled', '#line-cover'] },
    masks: { from: 'mask-drawn', asks: 'trust', ways: ['#line-drawing', '#wafer-print.mask'] }, pack: { from: 'seven-pieces', asks: 'whole', ways: ['#join-chip', '#wafer-try'] }, crystal: { from: 'crystal-pulled', ways: ['#crystal-melt', 'atom/real'] }, hall: { from: 'one-box', asks: 'build', ways: ['#box-board', 'machine/real'] }, chip: { from: 'film-holds', ways: ['#order-switches-wires-film', 'package/real'] },
    track: { from: 'closed-boxes', ways: ['#line-waits'] }, waits: { from: 'small-boxes', asks: 'time', ways: ['#line-print', '#wafer-again'] }, pumps: { from: 'four-levels', ways: ['#line-glow'] }, fans: { from: 'through-the-floor', asks: 'perfect', ways: ['#wafer-try.bad'] }, people: { from: 'four-levels', ways: ['#line-fans'] }
  },
  crystal: {
    lumps: { from: 'crystal-pulled', by: 'melt', when: 0.1, ways: ['atom/real.silicon'] }, melt: { from: 'melted-silicon', by: 'melt', ways: ['#line-crystal'] }, pot: { from: 'pot-dissolves', ways: ['#line-crystal'] }, heater: { from: 'crystal-pulled', ways: ['#line-crystal'] },
    seed: { from: 'crystal-pulled', by: 'dip', ways: ['atom/real.silicon'] }, edge: { from: 'crystal-pulled', by: 'pull', ways: ['atom/real.silicon'] }, crystal: { from: 'where-grains-meet', lab: 'atom.silicon', by: 'pull', ways: ['atom/real.silicon', '#films.sheet'] }, wafer: { from: 'crystal-pulled', lab: 'chip.silicon', by: 'saw', ways: ['#wafer-blank', '#bare'] }
  },
  wafer: {
    chip: { from: 'layers-in-all', lab: 'chip.chip', by: 'print', ways: ['chip/real.chip', '#join-chip.chip'] }, bad: { from: 'faults-switched-off', by: 'try', asks: 'perfect', ways: ['#line-fans', '#line'] }, mask: { from: 'eleven-mirrors', by: 'print', when: 0.6, ways: ['#line-masks', '#rowsPrint.mask'] }, light: { from: 'four-levels', by: 'print', when: 0.6, ways: ['#line-print', '#rowsPrint.lit'] }, rim: { ways: ['#crystal-wafer.wafer'] }
  },
  box: {
    board: { from: 'one-box', lab: 'machine.board', ways: ['machine/real.board'] }, package: { from: 'one-box', lab: 'machine.package', by: 'packages', ways: ['#join-chip', 'package/real'] }, cooler: { from: 'one-box', lab: 'machine.cooler', by: 'coolers', ways: ['machine/real.cooler'] }, between: { from: 'one-box', lab: 'machine.between', by: 'between', ways: ['machine/real.between'] },
    supply: { from: 'one-box', lab: 'machine.supply', by: 'power', ways: ['machine/real.supply'] }, port: { from: 'one-box', by: 'power', asks: 'compute', ways: ['#mind-many'] }, road: { ways: ['machine/real.between'] }
  },
  join: {
    silicon: { from: 'sheet-between', lab: 'package.silicon', by: 'sheet', ways: ['package/cutaway.silicon'] }, chip: { from: 'seven-pieces', lab: 'package.chip package.smallBumps', by: 'chip', asks: 'whole', ways: ['chip/real.chip', '#wafer-pick.chip'] }, memory: { from: 'stacked-memory', lab: 'package.memory package.through', by: 'memory', ways: ['package/cutaway.memory', '#adds-works', '#order-switches-wires-film'] }, blank: { from: 'seven-pieces', lab: 'package.blank', by: 'memory', ways: ['package/real.blank'] },
    road: { from: 'stacked-memory', lab: 'package.road', by: 'sheet', ways: ['package/cutaway.road'] }, board: { from: 'sheet-between', lab: 'package.board', by: 'board', ways: ['package/cutaway.board', '#box-packages'] }
  },
  adds: {
    memory: { from: 'adders-in-memory', by: 'works', ways: ['package/stack~adds', '#join-memory.memory'] }, adders: { from: 'adders-in-memory', by: 'works', ways: ['blocks/larger~adds', 'blocks/stack~beneath.adders'] }, doors: { from: 'doors-or-adders', by: 'works', ways: ['blocks/stack~beneath.controls', '#line'] },
    ways: { from: 'whole-or-tried', by: 'works', asks: 'whole', ways: ['#wafer-try.bad', 'chip/stack~beneath.ways'] }, silicon: { from: 'doors-or-adders', by: 'works', ways: ['chip/stack~beneath', '#line-print'] }
  },
  mind: { number: { lab: 'mind.chances', by: 'read', ways: ['mind/larger.chances'] }, others: { from: 'one-mind-taught', lab: 'mind.layers mind.looks', by: 'many', asks: 'trust', ways: ['mind/larger.looks', '#line-hall'] } },
  spot: {
    silicon: { from: 'sheets-in-order', lab: 'switch.silicon', ways: ['switch/cutaway.silicon', '#crystal-pull.crystal'] }, sige: { from: 'sheets-in-order', by: 'films', ways: ['#free'] }, sheet: { from: 'sheets-in-order', lab: 'switch.sheet switch.atoms', by: 'films', ways: ['switch/cutaway.sheet'] }, standin: { from: 'sheets-in-order', by: 'standCover', ways: ['#pull'] },
    spacer: { from: 'sheets-in-order', lab: 'switch.spacer', by: 'sides', ways: ['switch/cutaway.spacer'] }, doped: { from: 'sheets-in-order', lab: 'switch.ends switch.source switch.drain switch.from switch.to atom.other', by: 'endsGrow', ways: ['switch/cutaway.source'] }, glass: { from: 'sheets-in-order', by: 'glass', ways: ['#line-cover'] }, oxide: { from: 'sheets-in-order', lab: 'switch.oxide atom.skin', by: 'wrap', ways: ['switch/cutaway.oxide'] },
    gate: { from: 'sheets-in-order', lab: 'switch.gate switch.pull gate.switch gate.n gate.p chip.switches blocks.gate', by: 'wrap', ways: ['switch/cutaway.gate'] }, contact: { from: 'sheets-in-order', lab: 'switch.contact', by: 'plugs', ways: ['switch/cutaway.contact'] }, copper: { from: 'copper-bath', lab: 'switch.copper gate.out gate.rails gate.output gate.groundRail gate.supplyRail chip.layer topwires.power topwires.signal wiring.supply wiring.published wiring.guessed lowwires.supply lowwires.published', by: 'wire-fill-1', ways: ['#line-fill', 'switch/cutaway.copper'] },
    resist: { from: 'four-levels', by: 'rowsPrint', when: 0.5, ways: ['#line-print', '#rowsCarve'] }, lit: { from: 'four-levels', by: 'rowsPrint', when: 0.72, ways: ['#wafer-print.light'] }, mask: { from: 'eleven-mirrors', by: 'rowsPrint', when: 0.6, ways: ['#line-masks', '#wafer-print.mask'] }
  }
};
/* where a thing of the lab is made, by its place and key: an address of this page, or null. The other machines are made in one room: memory that adds, with its adders in it, or beneath it */
const MADE = Object.fromEntries(Object.entries(THINGS).flatMap(([room, all]) => Object.entries(all).flatMap(([id, { lab = '', by }]) => lab.split(' ').filter(Boolean).map(k => [k, `#${room === 'spot' ? '' : `${room}-`}${by ?? { spot: 'bare', box: 'on' }[room]}.${id}`]))));
export const madeAt = (place, id, machine = 'today') => (machine === 'today' ? MADE[`${place}.${id}`] ?? null : `#${machine}-works`);
/* the things that raise a question, by address: the first is where a question begins that is linked to, or come to from the lab: a thing by itself before one of the factory */
export const askedAt = q => Object.entries(THINGS).sort(([a], [b]) => (a === 'line') - (b === 'line')).flatMap(([room, all]) => Object.entries(all).filter(([, t]) => t.asks === q).map(([id, { by }]) => (room === 'line' ? `#line-${id}` : `#${room}-${by}.${id}`)));
/* an address of this page in its parts: { room, step, id } */
export function partsOf(to) {
  const [at, id = null] = to.replace('#', '').split('.'), m = at.match(/^(line|crystal|wafer|box|join|adds|beneath|mind|order)(?:-(.+))?$/);
  if (m?.[1] === 'beneath') m[1] = 'adds';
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
