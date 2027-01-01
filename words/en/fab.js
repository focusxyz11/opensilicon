/* The words of the fab, in English. Strings only: numbers in braces are filled in by the page (fab/app.js), from the facts and the engines. The fab is a track of its own, on a page
   of its own (fab/index.html), until it joins the lab; then words/index.js takes this file in. */
export default {
  title: 'The fab',
  about: 'The same eight layers, from the ground up: how a computer is made.',
  whole: {
    name: 'How it is made',
    lead: 'The same eight layers, read from the ground up.',
    act: 'Build it from the ground up',
    way: 'From the ground to a finished machine',
    first: 'The ground', last: 'The mind',
    at: 'Layer {n} of {all}, from the ground'
  },
  /* the line itself, redesigned by the visitor. The engine says which of the three stands under the picture */
  line: {
    door: 'Go into the factory',
    name: 'One lap takes {days} days',
    lead: 'Only {work} are work. The longest wait is before {longest}: {wait} days.',
    missing: 'Without {missing} no wafer comes out.',
    light: { name: 'Light for each place', says: '{hour} wafers an hour. Edges stray by ≈ {strays} nm.', why: 'Less light is quicker. But light comes in grains: too few, and the [[lines|spot]] get ragged.' },
    volts: { name: 'How hard the wafer pulls', says: '{volts} volts. Dug in {time}, {widest} nm wide where {open} were drawn.', why: 'A weak pull is slow, and the atoms come askew and hollow out the walls.' },
    clockCarve: 'Atoms {slower} million times slower, digging {quicker} times quicker.', seconds: '{n} seconds', minutes: '{n} minutes',
    clockDrop: 'Shown {slower} times slower.', clock: 'Shown {slower} times slower. Place {place} of {places}.',
    kind: 'Each of the {many} is busy {busy}% of the time. In one lap a wafer waits {here} days before them.',
    mine: 'Your wafer is in it, and the other {others} wait in their box. In one lap it waits {here} days before this kind, and is worked on for {work}.', mineAlone: 'Your wafer is in it. In one lap it waits {here} days before this kind, and is worked on for {work}.',
    /* one wafer is followed through the floor, by a hand on the two years */
    follow: {
      hand: 'Move time, and follow one wafer', days: 'day {into} of {long}', into: 'Look into {kind}',
      masks: { mine: 'Your masks', road: 'On the road', queue: 'They wait to be drawn', work: 'They are drawn' },
      line: { mine: 'Your wafer', road: 'On its way to {kind}', queue: 'It waits before {kind}', box: 'In {kind}, it waits for the other {others}', work: '{kind} works on it' },
      pack: { mine: 'Your chip', road: 'On the road', queue: 'It waits to be packed', work: 'It is packed and tried' },
      one: 'One day', many: '{n} days',
      lead: '{long}, of {days} in a lap. Its {layers} rounds are drawn as one.', leadHouse: '{long}, of {days} in a lap.'
    },
    beside: 'Beside {next}, a wafer goes straight on, without its box.', joined: 'Joined. The wafer goes straight on, without its box. When one stops, both stop.',
    longest: '{wait} days of waiting', machine: 'Busy {busy}% of the time. {here} days of waiting before them. After it comes {next}: drag it beside one.', held: '{kind} can take no more. Whatever you add only waits.',
    exchange: 'Make it', back: 'The machine that does it',
    kinds: {
      cover: { name: 'Cover' },
      print: { name: 'Print' },
      carve: { name: 'Carve' },
      fill: { name: 'Fill' },
      polish: { name: 'Polish' }
    },
    slow: 'After two years {good} in a hundred are good. Good enough takes {years} years.',
    few: 'After two years {good} in a hundred are good, but with only {share}% of the wafers.',
    works: 'After two years {good} in a hundred are good, with {share}% of the wafers.',
    lit: 'With less light Print takes {hour} wafers an hour, not {usual}, and the wait before it falls from {before} days to {here}. What its rougher edges spoil is not counted.',
    litMore: 'With more light Print takes {hour} wafers an hour, not {usual}, and the wait before it grows from {before} days to {here}.',
    ragged: 'With so little light some lines break, and no chip works.',
    leadOn: 'A chip now takes {layers} layers, not {drawings}, and one fault in any of them spoils it.',
    slowOn: 'A word comes {faster} times as fast. But after two years only {good} in a hundred are good.',
    fewOn: 'A word comes {faster} times as fast, and {good} in a hundred are good after two years. But there are too few wafers.',
    worksOn: 'A word comes {faster} times as fast. After two years {good} in a hundred are good, with {share}% of the wafers.',
    films: 'Memory on the chip', none: 'none', holds: '{held} of {mind} GB', make: 'Make it in your factory',
    dare: 'Can a new line go from {first} good chips in a hundred to {good} in two years, and still do half the work of today?',
    more: 'That is one way. Is there another?',
    moreToo: 'Another way. What does each one give up?',
    start: 'Wafers begun', others: 'More to change', together: 'Wafers in one box',
    wafers: '{share}% of the wafers of today', alone: '{share}% of the wafers. Rapidus promises this line in {promised} days, not {usual}.', aloneShort: 'Rapidus promises this: {promised} days, not {usual}.',
    parts: { work: 'work', box: 'waits for its box', queue: 'waits for a machine', road: 'on the road' },
    houses: { masks: 'Masks', pack: 'Package and test', packShort: 'Package', crystal: 'Crystals', hall: 'Machines', chip: 'One chip' },
    takes: '{days} days', far: '{days} days. Drag it closer',
    reset: 'The factory of today',
    keeps: 'The law of queues, and how much is learned in each lap. The strip shows two years, every lap as long as it takes.',
    guess: 'How long masks, packages and roads take, how uneven a line runs, what handling a box costs, how often a machine stops, how many layers a film of memory takes, that it could be read as fast as other memory on top, and how busy each kind is today. A real floor has hundreds of machines of many more kinds. One box stands for many, and one round for a hundred.'
  },
  /* each layer as it is made: how much, and of what, in the column; and the same told in the caption */
  layers: {
    mind: { much: 'nothing is built', of: 'it is taught', name: 'A mind is not built', lead: 'It is numbers, learned by reading. In today’s machine they are written into the memory below.' },
    machine: { much: 'one box', of: 'with power and cooling', name: 'Put together', lead: 'Packages, wires, power and cooling go into one box. After this nothing more is built.' },
    package: { much: '{pieces} pieces', of: 'from different factories', name: 'Made apart, then joined', lead: 'The chip and its stacks of memory come from different factories. They meet only here.' },
    chip: { much: 'about {drawings} drawings', of: 'one on another, over months', name: 'The whole chip at once', lead: 'Every block is made at the same time, layer by layer, with many chips side by side.' },
    blocks: { much: 'more wires', of: 'layer over layer', name: 'Blocks are wiring too', lead: 'More layers of wire join the gates. Each is made just like the one before.' },
    gate: { much: 'the first wires', of: 'join a few switches', name: 'A gate is only wiring', lead: 'No new switch is made here. The lowest wires decide what the switches under them do.' },
    switch: { much: '{hot} and more', of: 'its hottest moment', name: 'Billions at once', lead: 'Cover, print, carve, fill. All the really hot steps are here.' },
    atom: { much: 'one crystal', of: 'pulled out of melted silicon', name: 'It starts with one crystal', lead: 'A seed dips into melted silicon and is slowly pulled up. The atoms line up under it.' }
  },
  doors: { mind: 'Watch a mind being taught', machine: 'Watch it being put together', atom: 'Watch the crystal grow', switch: 'Watch a switch being made', gate: 'Watch the first wires go on', blocks: 'Watch more wires go on', chip: 'Watch a wafer being printed', package: 'Watch a package being joined' },
  /* two pictures of one moment: the chip, and the factory */
  beside: {
    chip: 'What is made', chipAct: 'Only this', factory: 'Where it is made', factoryAct: 'Go in', show: 'Show it too', oven: 'An oven',
    houses: { crystal: 'Where crystals are pulled', pack: 'Where chips are packed and tested', hall: 'Where machines are put together', taught: 'Where a mind is taught' }
  },
  join: {
    way: 'From a sheet of silicon to a package', first: 'A sheet of silicon', last: 'A package',
    keeps: 'What goes in, and how many of each. Finished, it is the package of the lab.',
    guess: 'The order, which differs from factory to factory, and what glue and solder look like. The sheet and the wires in it are really far thinner.',
    steps: {
      sheet: { name: 'A sheet that only carries wires', lead: 'It is [[silicon]] too, but nothing on it calculates. No board can carry [[wires|road]] so fine.' },
      chip: { name: 'The chip is set down', lead: '[[Face first|chip]], on tiny bumps. Why can one bad piece throw away six good ones?' },
      memory: { name: 'Its memory comes from elsewhere', lead: 'Six [[stacks of thin chips|memory]], made in another factory, are set down close beside it.' },
      board: { name: 'A board under it all', lead: '[[It|board]] carries every wire on to the outside, where they may be coarse.' },
      joined: { name: 'Now it can remember', lead: 'The [[road]] between chip and memory is only millimeters long. It is still the slowest part.' }
    }
  },
  /* a machine from the lab, made here: memory that adds (engines/made.js) */
  adds: {
    way: 'Where the adders are made',
    first: 'In the lines',
    last: 'At work',
    answers: 'Answers at once',
    ways: 'Ways down',
    high: 'Pile it higher', piled: '{n} high',
    each: '{ways} a bank',
    by: { memory: 'With the memory', old: 'An old line', own: 'Your line' },
    count: { words: 'words a second', wafer: 'from one wafer' },
    race: { today: "Today's machine", memory: 'Adders in the memory', this: 'Adders beneath' },
    drag: 'Pull them down, out of the memory',
    dragUp: 'Push them back up into the memory',
    down: 'Give them a chip of their own',
    up: 'Back into the memory',
    try: 'Try each piece before it is joined',
    blind: 'Join whole wafers again',
    fewer: 'Half as many ways',
    more: 'Twice as many ways',
    redesign: 'Redesign your line',
    watch: 'Watch it being made',
    where: 'Where the adders are made',
    memory: { name: 'Adders made with the memory', lead: "Its factory makes slow [[adders]], and for every answer they read the [[memory]] again." },
    old: { name: 'Adders from an old line', lead: 'On a [[chip of their own|silicon]] they are quicker, and share its room with the [[controls|doors]].' },
    own: { name: 'Adders from your line', lead: 'The finest [[adders]], right under the [[memory]]. What is read once serves every answer.' },
    works: '{words} words a second for {answers} answers together, not {today}. And more from one wafer too.',
    slow: "Only {words} words a second for {answers} answers together. Today's machine writes {today}.",
    dear: "{words} words a second, not {today}. But a wafer gives only {machines} such machines, not {before}, and fewer words in all.",
    back: 'Change the adders, and {days} days later the new ones are there.',
    backYours: 'Change the adders, and with the line you built the new ones are there after {days} days.',
    backShort: 'A change takes {days} days.',
    dare: "Today's machine writes faster than memory that adds when {answers} answers are asked at once. Can another way of making it turn that round?",
    few: "With {answers} at once, memory that adds is already faster than today's machine. Can another way of making it be faster still, and worth its wafers?",
    cheaper: 'It is fast, and it eats up your wafers. What would make it worth them?',
    older: 'That took your finest line. For how many answers would an old one do?',
    learning: 'More than one way wins. Now make your line better, and look again: which one would you build then?',
    farther: 'That wins. Does it still win when many more ask at once?',
    keeps: 'Which part is made where, how much room each takes, and that one law judges all three machines. One way down is drawn for sixty-four.',
    guess: "How many layers a memory's line has, how long joining takes, how many pieces of memory are good, that your line fits as many adders on a square millimeter as today's big chip has, and that the big chip beside it stays the same. How warm the memory gets is counted too, and in the lab its package tells how.",
    steps: {
      lines: { name: 'Two lines at the same time', lead: 'The [[memory]] grows in one factory, the [[adders]] in another. They meet when both are done.' },
      meet: { name: 'Face to face', lead: 'Both wafers are polished flat. Then the [[memory]] is lowered onto the [[ways]] that wait for it.' },
      join: { name: 'Copper grows into copper', lead: 'No solder. The [[ways]] touch, are warmed, and two wafers are one.' },
      cut: { name: 'Cut out of the wafer', lead: 'A good piece of [[memory]] may sit on a bad one. Whole wafers are joined blind.' }
    },
    alone: {
      lines: { name: 'One line makes it all', lead: 'The [[adders]] go on together with the [[memory]], layer by layer, at the foot of every bank.' },
      cut: { name: 'Cut out of the wafer', lead: 'Nothing has to be joined. A quarter of the [[memory]] is given up for [[adders]].' }
    }
  },
  crystal: {
    way: 'From melted silicon to a wafer', first: 'Lumps of silicon', last: 'A wafer',
    keeps: 'The order, and how wide it is.',
    guess: 'How long the crystal is, how many slices it gives, and what the oven looks like. A real one is turned as it is pulled, then ground round and polished.',
    steps: {
      melt: { name: 'Melted', lead: 'Very clean silicon, in [[lumps]], is melted at {melts}.' },
      dip: { name: 'A seed touches it', lead: 'One [[small crystal|seed]], just into the [[surface|melt]].' },
      pull: { name: 'Pulled up, slowly', lead: 'What it touches [[turns solid|edge]], and every atom lines up with the [[seed]].' },
      saw: { name: 'Sawn into slices', lead: 'One crystal, now many thin round slices: [[wafers|wafer]].' },
      wafer: { name: 'One wafer', lead: '[[Polished|wafer]] until it is a mirror. Every chip begins on one of these.' }
    }
  },
  box: {
    way: 'From an empty board to a machine at work', first: 'An empty board', last: 'A machine at work',
    keeps: 'What goes in, and how many of each. Finished, it is the machine of the lab.',
    guess: 'The order, and that everything lies on one board. A real one is built in trays, and tried after each.',
    steps: {
      board: { name: 'An empty board', lead: 'Only the [[roads|road]] are there, in copper.' },
      packages: { name: '{packages} packages', lead: 'Each is a [[chip with its memory|package]], brought from another factory.' },
      coolers: { name: 'The coolers', lead: '[[They|cooler]] are taller than all the rest. One is left off, so that you can look in.' },
      between: { name: 'Switches between them', lead: 'Now every [[package]] can [[reach|between]] the memory of every other.' },
      power: { name: 'Power, and the way out', lead: '{supplies} [[supplies|supply]] at one side, the [[plugs|port]] to other machines at the other.' },
      on: { name: 'Switched on', lead: 'It draws up to {draws} and weighs {weighs}. It works, and knows nothing yet.' }
    }
  },
  mind: {
    way: 'From chance to a mind', first: 'Chance', last: 'A mind of today',
    keeps: 'Every bar, every guess and every sentence. They are worked out while you watch, by the rule that large minds learn by.',
    guess: 'It knows eight words and looks only one word back. A real one looks back at everything, and people train it further. Of all its good sentences we picked the dice that say this one. The ground at the end should be {tiles} tiles.',
    words: ['the', 'chip', 'memory', 'waits', 'for', 'adds', 'numbers', 'end'],
    says: 'It says: {said}.',
    steps: {
      chance: { name: 'It begins with chance', lead: 'Each bar is a [[number]]: how well the word in front follows the word at the left.' },
      read: { name: 'It guesses, and is corrected', lead: 'Blue is its guess. Orange is the word that came: that bar grows, the others shrink.' },
      again: { name: '{k} words read', lead: 'The word that comes now gets {right} of its belief. Nobody told it a rule.' },
      says: { name: 'Now it speaks', lead: 'It is still only {count} numbers. Click a word at the left, and it goes on from there.' },
      many: { name: 'A mind of today', lead: 'One with {numbers} [[numbers|others]] read {read} pieces of words. On one chip: about {years} years.' }
    }
  },
  wafer: {
    way: 'From a bare wafer to one chip', first: 'A bare wafer', last: 'One chip',
    keeps: 'The size of the wafer, and how many chips this large fit on it, by our own count.',
    guess: 'Which chips fail, and how many. Everything is drawn thicker than it is, and the mask is really four times as large, with mirrors between.',
    steps: {
      blank: { name: 'A bare wafer', lead: 'A little larger than a dinner plate. {dice} chips like the one in the lab fit on [[it|rim]].' },
      print: { name: 'One chip after another', lead: 'The [[light]] draws the same [[drawing|mask]] on every [[chip]], one by one.' },
      again: { name: 'And again, layer {k}', lead: 'Cover, print, carve, fill, polish, about {drawings} times.' },
      try: { name: 'Each one is tried', lead: 'Some [[do not work|bad]]. A speck of dust is enough.' },
      cut: { name: 'Cut apart', lead: 'Only now is a [[chip]] a thing of its own.' },
      pick: { name: 'One chip', lead: 'It has taken months, and it still cannot remember much. It goes to the package.' }
    }
  },
  next: 'Next step', see: 'Watch this step',
  way: 'From bare silicon to a finished chip',
  first: 'Bare silicon',
  last: 'Finished chip',
  drag: 'Drag through time',
  step: 'Step {n} of {all}',
  kinds: { start: 'nothing yet', cover: 'cover', print: 'print', carve: 'carve', fill: 'fill', polish: 'polish', heat: 'heat', end: 'done' },
  opening: { name: 'How did this get here?', lead: 'One spot of a finished chip: switches at the bottom, wires on top.', act: 'Turn back time', running: 'Time runs back', back: 'Layer after layer comes off, down to the bare crystal.' },
  back: 'Step back',
  whatIf: 'What if memory stood right on top?',
  play: 'Let time run', stay: 'Stop here',
  toSpot: 'Back to one spot',
  onward: 'Next: {layer}', works: 'See it at work',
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
    bare: { name: 'Bare silicon', lead: '[[One perfect crystal|silicon]]. Nothing has been drawn on it yet.' },
    films: { name: 'Films, one on another', lead: '[[Two|sige]] [[kinds|sheet]] of crystal, grown in turn. Only one of them will stay.' },
    rowsPrint: { name: 'Light draws', lead: 'A [[mask]] throws light back down. [[Where it lands|lit]] the [[film|resist]] stays, the rest is washed off.' },
    rowsCarve: { name: 'Carve the rows', lead: 'What the [[film|lit]] does not cover is eaten away.' },
    standCover: { name: 'A gate that will not stay', lead: 'A [[stand-in|standin]] is poured over everything. It only keeps the place.' },
    standPrint: { name: 'Light draws again', lead: 'Lines this time: one for every gate.' },
    standCarve: { name: 'Carve the stand-in', lead: 'Five thin walls are left, across all the rows.' },
    sides: { name: 'A wall on each side', lead: 'A thin [[wall|spacer]] grows along both sides of every line.' },
    endsCarve: { name: 'Cut away the ends', lead: 'Between the lines the films go, down to the ground.' },
    tuck: { name: 'Tuck in small walls', lead: 'The film that will go is eaten back a little, and walls fill the gaps.' },
    endsGrow: { name: 'The two ends grow', lead: '[[New crystal|doped]] grows out of the [[sheets|sheet]]: where current will come in and go out.' },
    flash: { name: 'The hottest moment', lead: 'One flash of heat wakes the ends up. Everything here must bear it.' },
    glass: { name: 'Glass, ground flat', lead: 'Every gap is [[filled|glass]], and the top is polished until it is flat.' },
    pull: { name: 'Out with the stand-in', lead: 'It has kept the place through the heat. Now it goes.' },
    free: { name: 'Three sheets hang free', lead: 'Every [[second film|sige]] is eaten away. The [[rest|sheet]] is held only at its ends.' },
    wrap: { name: 'The gate goes in', lead: 'A [[skin|oxide]] a few atoms thick, then [[metal|gate]], all the way round each [[sheet]].' },
    holes: { name: 'Holes down to the ends', lead: 'Glass over everything. Light lands on all of it, but not where the holes go.' },
    plugs: { name: 'The switches are done', lead: '[[Metal|contact]] fills the holes. From here on, nothing may be really hot again.' },
    done: { name: 'One finished spot', lead: 'Three layers of wire here. A real chip has fifteen and more.' }
  },
  loops: {
    cover: { name: 'Cover', lead: '[[Glass]] over everything, for wire layer {k}.' },
    print: { name: 'Print', lead: 'Light draws the wires of layer {k}.' },
    carve: { name: 'Carve', lead: 'The drawing becomes trenches, with holes down to the wires below.' },
    fill: { name: 'Fill', lead: '[[Copper]] goes in, and too much of it.' },
    polish: { name: 'Polish', lead: 'Ground flat, and the wires of layer {k} are there.' }
  },
  all: 'A real chip takes a thousand steps or more, over months. These are the kinds of them.',
  marks: {
    films: 'will stay', filmsOut: 'will go', mask: 'the mask', resist: 'the film light changes', standin: 'the stand-in', sides: 'a wall', ends: 'one end', sheets: 'a sheet of silicon', gate: 'the gate', plugs: 'metal', wire: 'copper', glass: 'glass'
  },
  /* looking closely at a thing; the stories themselves are in words/en/stories/fab.js */
  closer: {
    back: 'Back to where it is made',
    hint: 'Click to look closer', ways: 'Also met here', absent: 'It is not in the picture at this moment.', whole: 'All of it again', factory: 'The whole factory', machine: 'The whole machine',
    source: 'Source: {who}', watch: 'Watch it happen', works: 'as it works',
    rooms: { line: 'in the factory', spot: 'at one spot of a chip', crystal: 'the crystal', wafer: 'a whole wafer', join: 'the package', adds: 'memory that adds', box: 'the machine', mind: 'a small mind', order: 'the floors of a chip' }, order: 'Put its floors in another order',
    nearer: 'Bring it next door', away: 'Move it away again', few: 'One wafer in a box', many: 'Full boxes again', fewer: 'Begin fewer wafers', all: 'Begin as many again', films: 'Make memory on the chip', none: 'Take the memory off'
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
    whole: 'What comes first and what comes after.',
    spot: 'The order of the steps and the sizes: the switch is the one in the lab, cut through its middle.',
    pile: 'The heat each floor needs, and the heat it can stand.'
  },
  guesses: {
    whole: 'That each layer is made after the one under it is finished. Up to the chip that is so. The memory is made at the same time, elsewhere, and a mind is taught on other machines.',
    spot: 'How each step looks while it happens. The mask is really far away and four times as large, with more mirrors between. In older machines the light falls through it instead, and other films are washed off just where it lands. Washing, measuring and a great many steps are left out.',
    pile: 'What a floor looks like, and what heat does to it. The floors are not to scale, and joining a new crystal on top is left out. Memory in pits really lies in the same crystal as the switches.'
  },
  sources: {
    'straighter-with-volts': 'How straight charged atoms fall: McVittie, Stanford.',
    'glass-by-volts': 'How much glass each takes away: TU Wien.',
    'glass-a-minute': 'How quickly glass goes: Materials, 2022.',
    'film-lasts': 'How long the film lasts: Journal of Vacuum Science and Technology.',
    'print-speed': 'How fast one machine prints at two amounts of light: ASML.',
    'places-tried': 'How many places a wafer has: ASML.',
    'eleven-mirrors': 'How often the light is thrown: a book of the Institute of Physics.',
    'third-is-lost': 'What a mirror gives back: Zeiss.',
    'tin-drops': 'The drops of tin: NIST.',
    'two-blows': 'Two blows for each drop: ASML.',
    'two-tables': 'Two tables, and what moves against what: ASML.',
    'few-grains': 'What a film takes up: Journal of Applied Physics.',
    'who-makes-what': 'Who makes what: BCG and the Semiconductor Industry Association.',
    'sheets-in-order': 'The order: Mukesh and Zhang, 2022.',
    'grown-crystal': 'Growing crystal at {growFrom} to {growTo}: CEA-Leti.',
    'hot-switches': 'Switches at more than {hot}, and at {cold}: CEA-Leti, about its own work.',
    'switches-stand': 'What finished switches stand: CEA-Leti.',
    'one-chip-many-floors': 'Many floors on one chip: Carnegie Mellon University.',
    'memory-in-pits': 'Memory in pits: two US patents, and Barth and others, {pitsYear}.',
    'melted-silicon': 'Melted silicon: PVA TePla, who make the machines.',
    'layers-in-all': 'About {drawings} layers: ECIA.',
    'seven-pieces': 'The {pieces} pieces: SemiAnalysis.',
    'one-box': 'What is in the box, its power and weight: NVIDIA.',
    'small-boxes': 'Days a layer: a simulated factory (Schmidt and others).',
    'one-at-a-time': 'One wafer at a time, {promised} days: a promise of Rapidus, not yet measured.',
    'laps-to-learn': 'What a lap teaches: the industry roadmap (ITRS).',
    'half-the-time': 'A factory that halved its time lost half as many chips: Mandracchia.',
    'one-roof': 'Everything under one roof: the plan of Terafab, which has made no chip yet.',
    'one-mind-taught': 'The {numbers} numbers, the {read} pieces and the time: Meta (Touvron and others).',
    'film-masks': 'Masks for each film of memory: SemiWiki, about the one of Weebit.',
    'film-holds': 'How much a film holds: TechInsights, on a chip by TSMC.',
    'road-on-top': 'How fast memory on top is read: a study by NVIDIA Research, calculated.',
    'adders-in-memory': 'Adders in and under memory, compared: Li and others, ISCA.',
    'doors-or-adders': 'Room for ways and for adders under a bank, simulated: Li and others, ISCA.',
    'layers-before': 'Layers of older lines: Semiconductor Engineering.',
    'whole-or-tried': 'What goes wrong in joining: Chen and Gupta, arXiv.',
    'steps-in-all': 'A thousand steps: Semiconductor Engineering.',
    sizes: "Sizes: IBM's 2 nm test chip, and Intel 4's wiring."
  }
};
