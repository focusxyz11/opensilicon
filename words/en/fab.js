/* The words of the fab, in English. Strings only: numbers in braces are filled in by the page (fab/app.js), from the facts and the engines. The fab is a track of its own, on a page
   of its own (fab/index.html), until it joins the lab; then words/index.js takes this file in. */
export default {
  title: 'The fab',
  lab: 'The lab',
  about: 'Watch one spot of a chip being made, and change the order it is made in.',
  way: 'From bare silicon to a finished chip',
  first: 'Bare silicon',
  last: 'Finished chip',
  drag: 'Drag through time',
  step: 'Step {n} of {all}',
  kinds: { start: 'nothing yet', cover: 'cover', print: 'print', carve: 'carve', fill: 'fill', polish: 'polish', heat: 'heat', end: 'done' },
  opening: { name: 'How did this get here?', lead: 'One spot of a finished chip: switches at the bottom, wires on top.', act: 'Turn back time', running: 'Time runs back', back: 'Layer after layer comes off, down to the bare crystal.' },
  next: 'Next step',
  back: 'Step back',
  whatIf: 'What if memory stood right on top?',
  toSpot: 'Back to one spot',
  again: 'Make it again',
  partly: '≈ partly our guess',
  guess: '≈ Our guess. {what}',
  can: 'It can stand',
  any: 'any heat we use',
  takes: 'This step takes',
  degrees: '{n}\u00a0°C',
  about: 'about {n}\u00a0°C',
  hotter: 'more than {n}\u00a0°C',
  range: '{growFrom} to {growTo}',
  steps: {
    bare: { name: 'Bare silicon', lead: 'One perfect crystal. Nothing has been drawn on it yet.' },
    films: { name: 'Films, one on another', lead: 'Two kinds of crystal, grown in turn. Only one of them will stay.' },
    rowsPrint: { name: 'Light draws', lead: 'Light falls through a mask, and the film under it changes where it lands.' },
    rowsCarve: { name: 'Carve the rows', lead: 'What the film does not cover is eaten away.' },
    standCover: { name: 'A gate that will not stay', lead: 'A stand-in is poured over everything. It only keeps the place.' },
    standPrint: { name: 'Light draws again', lead: 'Lines this time: one for every gate.' },
    standCarve: { name: 'Carve the stand-in', lead: 'Five thin walls are left, across all the rows.' },
    sides: { name: 'A wall on each side', lead: 'A thin wall grows along both sides of every line.' },
    endsCarve: { name: 'Cut away the ends', lead: 'Between the lines the films go, down to the ground.' },
    tuck: { name: 'Tuck in small walls', lead: 'The film that will go is eaten back a little, and walls fill the gaps.' },
    endsGrow: { name: 'The two ends grow', lead: 'New crystal grows out of the sheets: where current will come in and go out.' },
    flash: { name: 'The hottest moment', lead: 'One flash of heat wakes the ends up. Everything here must bear it.' },
    glass: { name: 'Glass, ground flat', lead: 'Every gap is filled, and the top is polished until it is flat.' },
    pull: { name: 'Out with the stand-in', lead: 'It has kept the place through the heat. Now it goes.' },
    free: { name: 'Three sheets hang free', lead: 'Every second film is eaten away. The rest is held only at its ends.' },
    wrap: { name: 'The gate goes in', lead: 'A skin a few atoms thick, then metal, all the way round each sheet.' },
    holes: { name: 'Holes down to the ends', lead: 'Glass over everything, and light draws where the holes go.' },
    plugs: { name: 'The switches are done', lead: 'Metal fills the holes. From here on, nothing may be really hot again.' },
    done: { name: 'One finished spot', lead: 'Three layers of wire here. A real chip has fifteen and more.' }
  },
  loops: {
    cover: { name: 'Cover', lead: 'Glass over everything, for wire layer {k}.' },
    print: { name: 'Print', lead: 'Light draws the wires of layer {k}.' },
    carve: { name: 'Carve', lead: 'The drawing becomes trenches, with holes down to the wires below.' },
    fill: { name: 'Fill', lead: 'Copper goes in, and too much of it.' },
    polish: { name: 'Polish', lead: 'Ground flat, and the wires of layer {k} are there.' }
  },
  all: 'A real chip takes a thousand steps or more, over months. These are the kinds of them.',
  marks: {
    films: 'will stay', filmsOut: 'will go', mask: 'the mask', resist: 'the film light changes', standin: 'the stand-in', sides: 'a wall', ends: 'one end', sheets: 'a sheet of silicon', gate: 'the gate', plugs: 'metal', wire: 'copper', glass: 'glass'
  },
  matter: {
    silicon: { name: 'Silicon', line: 'The crystal everything is made on.' },
    sige: { name: 'Silicon with germanium', line: 'A crystal that fits on silicon, and can be eaten away without hurting it.' },
    sheet: { name: 'A sheet of silicon', line: 'Current will run through it, {thick} thick.' },
    standin: { name: 'The stand-in', line: 'It keeps the place of the gate while everything is hot.' },
    spacer: { name: 'A wall', line: 'It keeps the gate away from the ends.' },
    doped: { name: 'One end', line: 'Silicon with other atoms mixed in, so it always has charge to give.' },
    glass: { name: 'Glass', line: 'It holds everything, and carries no current.' },
    oxide: { name: 'The skin', line: 'A few atoms thick: the whole wall between the gate and the sheet.' },
    gate: { name: 'The gate', line: 'Its voltage decides whether anything gets through.' },
    contact: { name: 'A plug', line: 'Metal that joins an end to the wires.' },
    copper: { name: 'Copper', line: 'A wire, made by filling a trench.' },
    resist: { name: 'The film', line: 'Light changes it. What it covers is not eaten away.' },
    lit: { name: 'Where the light fell', line: 'This part will be washed off.' },
    mask: { name: 'The mask', line: 'The drawing of this one layer. Every layer has its own.' }
  },
  floors: {
    tray: 'Floors to build with',
    how: 'Click one, or drag it in',
    switches: { name: 'Switches', line: 'made at {hot} and more', tells: 'The switches you just saw being made. Finished, they stand {done}.' },
    wires: { name: 'Wires', line: 'made at about {cold}', tells: 'Copper in glass. It stands about {cold}.' },
    pits: { name: 'Memory in pits', line: 'made at {pitsFrom} to {pitsTo}', tells: 'Charge kept in deep pits. It bears the making of switches.' },
    film: { name: 'Memory in a film', line: 'made at {safe} or less', tells: 'A thin film between crossing wires. It remembers by how well it conducts.' },
    cold: { name: 'Switches made cold', line: 'made at about {cold}', tells: 'So far they are made far larger than the others.' },
    ruined: 'ruined by what came on top',
    hint: 'Drag a floor up or down. Pull it aside to take it out.',
    up: 'Move up', down: 'Move down', out: 'Take it out'
  },
  pile: {
    dare: 'Can you put memory and switches on one chip, and ruin neither?',
    more: 'That is one way. Is there another?',
    moreToo: 'That works too. Is there still another?',
    again: 'Another way to put memory and switches on one chip?',
    making: { name: 'Being made', lead: 'One floor after another, from the ground up.' },
    today: { name: "Today's chip", lead: 'Switches, and wires over them. The memory is another chip, beside it.' },
    noMemory: { name: 'No memory yet', lead: 'It can be made, and it has nowhere to keep a number.' },
    noSwitches: { name: 'Nothing here decides', lead: 'A chip needs switches somewhere.' },
    noWires: { name: 'Nothing is joined', lead: 'A chip needs wires somewhere.' },
    empty: { name: 'Bare ground', lead: 'What do you build first?' },
    far: { name: 'Too far apart', lead: 'The memory has too much between itself and the switches.' },
    ruined: { name: '{who} did not survive', lead: 'Too hot: what came on top takes {hot}, and this stands {stood}.' },
    ruinedMany: { name: '{n} floors did not survive', lead: 'Too hot: what came on top takes {hot}, and the wires or switches under it stand far less.' },
    works: { name: 'It can be made', lead: 'Every floor stands the heat of all that comes after it.' }
  },
  made: {
    pits: 'This has been done: IBM put {held} of it into a processor in {pitsYear}. The memory was made first.',
    floors: 'This has been done: Stanford, CMU, MIT, Penn and SkyWater made one in {floorsYear}, with switches of {small} and {large}.',
    none: 'We know of nobody who has made it in this order.'
  },
  keeps: {
    spot: 'The order of the steps and the sizes: the switch is the one in the lab, cut through its middle.',
    pile: 'The heat each floor needs, and the heat it can stand.'
  },
  guesses: {
    spot: 'How each step looks while it happens. The mask is really far away and four times as large, light bounces off it, and washing, measuring and a great many steps are left out.',
    pile: 'What a floor looks like, and what heat does to it. The floors are not to scale, and joining a new crystal on top is left out. Memory in pits really lies in the same crystal as the switches.'
  },
  sources: {
    'sheets-in-order': 'The order: Mukesh and Zhang, 2022.',
    'grown-crystal': 'Growing crystal at {growFrom} to {growTo}: CEA-Leti.',
    'hot-switches': 'Switches at more than {hot}, and at {cold}: CEA-Leti, about its own work.',
    'switches-stand': 'What finished switches stand: CEA-Leti.',
    'one-chip-many-floors': 'Many floors on one chip: Carnegie Mellon University.',
    'memory-in-pits': 'Memory in pits: two US patents, and Barth and others, {pitsYear}.',
    'steps-in-all': 'A thousand steps: Semiconductor Engineering.',
    sizes: "Sizes: IBM's 2 nm test chip, and Intel 4's wiring."
  }
};
