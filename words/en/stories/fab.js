/* The stories of what can be looked at closely where things are made (fab/), in English, by the room they are met in and the
   key of the thing (fab/things.js). As in the lab's own stories: is, now, without, guess; `now` is said again whenever it
   changes, with numbers from the engines. [[words|key]] leads to another thing of the same room. Under 60 words in all: the
   picture and the hand tell the rest. The names of machines and houses are in words/en/fab.js. */
export default {
  line: {
    cover: { is: '[[Two gases|shower]], never together. A [[molecule|seat]] of the first lands on the [[hot wafer|hot]] and stays. The second turns it into [[film]]. So it grows turn by turn, over every edge alike.', guess: 'The sizes, and how quickly the pump empties the room.' },
    print: { is: 'A [[drop of tin|drop]] glows. [[Mirrors]] throw its light on the [[mask|drawing]], make the drawing small, and lay it on a [[wafer|stage]], one place after another.', guess: 'The sizes, and the trace of light between two places, when it is really off.' },
    drop: { name: 'A drop of tin', short: 'Tin', is: 'A laser hits it twice: the first blow makes it flat, the second turns it into a glow. A bowl gathers the light for the [[mirrors]]. In one second this happens {each} times.', without: 'No lamp gives light as fine as this.', guess: 'How long the glow lasts: it is over much sooner.' },
    mirrors: { name: 'Mirrors, and no glass', short: 'Mirrors', is: 'Glass would swallow this light, and so would air. So mirrors lead it, through almost empty space. Even the best give back only {back} in a hundred. The light is thrown {bounces} times, and {arrives} in a hundred reach the [[wafer|stage]].', guess: 'Where each one stands. Some books count ten.' },
    carve: { is: '[[Gas]] comes apart and [[glows|glow]]. Charged atoms fall out of the glow, [[pulled|pull]] down by volts, and dig a [[trench]] wherever no film covers the glass.', guess: 'The sizes, and how high the dark space over the wafer is.' },
    fill: { is: 'A wafer [[hangs face down|hung]] in a [[bath]] of dissolved copper. A [[current|round]] carries copper from a [[plate]] to it, atom by atom, until every [[trench|filled]] is full.', without: 'There would be trenches, and no wires in them.', guess: 'The sizes, and how quickly an atom comes over.' },
    polish: { is: 'A wet [[pad]] turns. A [[head]] presses the wafer on it with [[air]], face down. Fine [[grains|slurry]] take off what stands too high, until only [[wires|flat]] are left.', without: 'Every layer would lie on the bumps of the last, and soon no drawing would be sharp.', guess: 'How quickly copper goes, and the sizes of all but the wafer.' },
    shower: { name: 'Two gases', short: 'Two gases', is: 'The green bottle brings aluminium, the orange one oxygen. Each is let in for {lets} thousandths of a second, through many holes under a plate, so that it comes down evenly. Then one [[waits|empty]].', without: 'With only one of them nothing would grow.' },
    empty: { name: 'The wait', short: 'Pump', is: 'What has found no [[place|seat]] is only in the way now. The pump draws it off before the other [[gas|shower]] comes.', now: 'Of every hundred seconds {share} are waiting. When the other gas comes, one in {oneIn} is still there.', guess: 'How quickly the pump empties the room.' },
    hot: { name: 'A hot table', short: 'Hot table', is: 'It keeps the wafer at {heat} °C, so that the two gases become a [[film]] on it.' },
    seat: { name: 'A place for one', short: 'Molecule by molecule', is: 'The first stays, and its arms cover the places beside it. The next finds none, and flies off. So each turn stops by itself. Then the other [[gas|shower]] takes the arms away.', now: 'In one turn {taken} in a hundred places are taken: ≈ {lays} nm.', guess: 'How many come, and the way they fly.' },
    film: { name: 'A film that grows', short: 'The mouth of one trench, cut through', is: 'A [[trench]], from much closer. Every ten turns have a tone of their own. Gas gets everywhere, so it grows on the walls as on the rim. Dust stays where it falls.', now: 'After {turns} turns ≈ {top} nm on the rim, {wall} on the wall.', guess: 'How much dust falls, and how large it is. Trenches are really deeper.' },
    drawing: { name: 'The mask', short: 'Mask', is: 'The drawing of one layer, on its underside, {smaller} times larger than on the chip. It runs one way while the [[wafer|stage]] runs the other, and a thin line of light wipes over all of it. Another [[house|masks]] makes it.', without: 'Light would fall everywhere alike.' },
    stage: { name: 'The wafer on its table', short: 'Wafer', is: 'It has {places} places. Each gets {lit} seconds of light, and for that {drops} [[drops of tin|drop]] burst. Then the table carries it on.', without: 'Each layer would lie beside the last, and no wire would meet the one below.' },
    next: { name: 'The wafer after it', short: 'The next, measured', is: 'While one [[wafer|stage]] is printed, this one is measured: where it lies, and every rise and dip in it. When its turn comes, the table follows them.', without: 'The printing would have to wait for the measuring.' },
    spot: { name: 'One spot of the film', short: 'One spot of the wafer, printed', is: 'Only {wide} nm of the [[wafer|stage]]. Where enough light fell, the film stays. But light comes in grains, and only about {taken} are caught on each square nanometre. Chance decides where, so no edge is quite straight.', guess: 'How dark it is between the lines. The film adds a chance of its own, which is left out.' },
    gas: { name: 'The gas', short: 'Gas', is: 'Carbon and fluorine. As it comes in it does nothing to glass. In the [[glow]] it falls apart, and what is left of it takes glass away as gas again. [[Pumps]] draw that off.', without: 'What is dug out would fall back into the trench.' },
    glow: { name: 'The glow', short: 'Glow', is: 'A strong field tears the atoms apart, and the pieces glow. Some have lost a bit of charge. They drift out at the lower edge, and there the [[volts|pull]] take hold of them.', now: 'They reach the wafer with {fast} km a second.' },
    pull: { name: 'The volts', short: 'Volts', is: 'The wafer itself pulls. A charged atom leaves the [[glow]] with a little speed to one side and keeps it. All its speed down comes from here. So the harder the pull, the straighter it falls.', now: 'They come down {lean}° off the straight way.' },
    trench: { name: 'One spot, cut through', short: 'One spot of the wafer, cut through', is: 'Film above, glass, and a wire of copper at the bottom. Each atom takes a crumb away where it lands. Those that come askew eat into the walls. Later [[copper|fill]] fills it.', now: 'The film has {film} of its {filmAll} nm left. The trench is {widest} nm wide at most.', guess: 'What counts is calculated. How they fall here is drawn.' },
    bath: { name: 'A bath of copper', short: 'Bath', is: 'Water with copper dissolved in it, which makes it blue. Each atom has left {charges} charges behind on the [[plate]] and is drawn to the [[wafer|hung]]. There it gets {charges} back, and is metal again. One is drawn larger, to be followed.', now: '{settles} atoms settle on each square nanometre in a second.' },
    plate: { name: 'The copper plate', short: 'Copper', is: 'It dissolves, atom by atom, and so the [[bath]] never runs out of copper. What leaves it here arrives on the [[wafer|hung]].' },
    round: { name: 'The way round', short: 'Current', is: 'Charges cannot go through the water. So they take the wire, and meet their atom again on the [[wafer|hung]]: always {charges} for one. Whoever counts the charges has counted the copper.', now: '{amps} A through the whole wafer. That lays down {rate} nm in a minute.' },
    hung: { name: 'The wafer, face down', short: 'Wafer', is: 'A ring holds it at its edge and brings the [[current|round]]. It turns, so that the [[bath]] reaches all of it alike.', now: 'It turns {turns} times in a minute. A patent gives anything from {least} to {most}.' },
    filled: { name: 'One spot, filled', short: 'One spot of the wafer, turned over', is: 'A thin skin of copper comes first, to lead the [[current|round]]. Small helpers, drawn dark, cling to it, and copper grows quicker under them. At the bottom they have ever less room. They crowd, and it comes up first. But they need time.', guess: 'How thick the skin is, and how much and how soon they help.' },
    pad: { name: 'The pad', short: 'Pad', is: 'It turns {padTurns} times in a minute, and the [[wafer|head]] on it {waferTurns} times. Because both turn almost alike, the pad slides by everywhere equally fast.', now: 'The quickest point is only {nearly}% ahead of the slowest. If the wafer stood still, it would be {uneven} times as fast.', guess: 'How large the pad is.' },
    slurry: { name: 'Water with grains in it', short: 'Grains', is: '{ml} ml in a minute run onto the [[pad]]. It carries the grains round and under the [[wafer|head]]. They go in white and come out with copper on them. One is drawn larger, to be followed.', guess: 'How long a grain stays on the pad.' },
    head: { name: 'The head', short: 'Head', is: 'It holds the wafer face down and turns it. [[Air]] in it presses on the back, so that the whole wafer is pressed alike.', now: '{force} N, as if {kg} kg stood on it.' },
    air: { name: 'The air that presses', short: 'Air', is: 'A cushion over the whole wafer, in the [[head]]. The harder it presses, the quicker the [[pad]] takes copper off, and the deeper it reaches.', now: 'It presses with {force} N.' },
    flat: { name: 'One spot, polished', short: 'One spot of the wafer, turned over', is: 'The [[pad]] meets the highest places first. Glass, drawn blue, is hard: once it is bare, it holds the pad up. The soft copper goes on wearing, as far down as the pad gives way.', now: 'In the end {left}% of each wire’s height is left.', guess: 'How soft the pad is, how hard the glass, how large the grains.' },
    masks: { is: 'Here the drawings are made, one for every layer, line after line, with a beam of electrons. A mistake in one would be [[printed|print]] on every chip.', now: '{days} days of every lap go by before new drawings are there.' },
    pack: { is: 'Finished wafers are cut here. The good chips are set beside their memory, joined, and tried.', now: '{days} days of every lap go by here and on the [[way|track]].' },
    crystal: { is: 'Silicon is melted here, pulled up as one crystal, and sawn into [[wafers|waits]].', without: 'Nothing in this factory would have a ground to stand on.' },
    hall: { is: 'Packages from the [[house before it|pack]] go into boxes here, with coolers, power and the switches between them.', without: 'A chip by itself does nothing.' },
    chip: { is: 'One chip and its memory, far larger than they are. Usually the memory comes from elsewhere and is set down [[beside it|pack]].', now: 'Of the {mind} GB that a mind needs, {held} are made here, on the chip itself.' },
    track: { name: 'The track under the ceiling', is: 'Small cars carry the wafers from machine to machine, in closed boxes, so that the air of the room never touches them.', now: '{many} wafers share a box. Each [[waits]] {box} days in a lap, only for the others.' },
    waits: { name: 'Wafers that wait', is: 'Boxes on shelves beside the [[track]], before machines that are busy.', now: 'Of {lap} days, {queue} go by like this, most of them before {longest}.' },
    pumps: { name: 'Pumps, below the floor', is: 'Many machines need a space with almost no air in it, and [[one that carves|carve]] is one of them. Their pumps stand down here, with the power and the pipes.' },
    fans: { name: 'Fans over the room', is: 'They press clean air down through filters, day and night, and it leaves through the floor.', without: 'A speck of dust too small to see is wider than many wires side by side. On a [[wafer|waits]] it spoils a chip.' },
    people: { name: 'A person', is: 'Few are needed. The suit does not protect them. It protects the [[wafers|waits]], from skin and hair.' }
  },
  crystal: {
    lumps: { name: 'Lumps of silicon', is: 'Won from sand, and cleaned until almost no other atom is left. The heat turns them into a [[melt]].' },
    melt: { name: 'Melted silicon', is: 'It glows at {melts}, and gets less as the [[crystal]] takes it up.' },
    pot: { name: 'The pot', is: 'Pure glass, for almost anything else would spoil the [[melt]]. Even so a little of it dissolves, and leaves some oxygen in the crystal.' },
    heater: { name: 'The heater', is: 'It keeps the [[melt]] just hot enough.', without: 'All of it would turn solid at once, into many crystals instead of one.' },
    seed: { name: 'The seed', is: 'One small crystal. The first atoms line up with it, and all later ones with those. It is drawn up fast at first: then the crystal gets thin, and mistakes in it grow out.', without: 'The [[melt]] would still turn solid, but as many small crystals, each lying its own way.' },
    edge: { name: 'Where it turns solid', is: 'Just here the [[melt]] becomes crystal, one layer of atoms on another. Pulled slowly it gets wide, pulled fast it gets thin.' },
    crystal: { name: 'One crystal', is: 'Every atom in it keeps the same order, from end to end. It learned that order from the [[seed]].', without: 'Where two crystals meet, charge gets caught. A switch that lies across such a place works worse than its neighbour.' },
    wafer: { name: 'Wafers', is: 'Slices of the [[crystal]], thinner than a coin, and polished until they are as smooth as a mirror.' }
  },
  wafer: {
    chip: { name: 'One chip of many', is: 'It gets the same layers at the same time as all the others. Only the [[light]] goes from one to the next.', now: 'It is one of {dice} on this wafer. Some [[will fail|bad]].' },
    bad: { name: 'One that does not work', is: 'A speck of dust, or a wire that misses the one below. A small fault can be switched off with the part it is in, a large one ends the [[chip]].', guess: 'Which ones fail, and how many.' },
    mask: { name: 'The mask', short: 'Mask', is: 'The drawing of one layer. Where it is bright it throws the [[light]] down, where it is dark it swallows it. The next layer needs another one.' },
    light: { name: 'Light', is: 'It cuts nothing. It only changes a film where it lands, and the rest of the film is washed off. The [[mask]] decides where.' },
    rim: { name: 'Wafer that nobody uses', is: 'Chips are square and a wafer is round. What is left at the edge is lost, and the larger the [[chip]], the more of it.' }
  },
  box: {
    board: { name: 'The board', is: 'Everything stands on it, and the wires between all of them run in it.', without: 'Eight [[packages|package]] with nothing to say to each other.' },
    package: { name: 'A package', is: 'One chip with its memory, joined and tried in another factory. It vanishes under its [[cooler]].' },
    cooler: { name: 'A cooler', is: 'Metal fins on every [[package]]. Air blown through them carries the heat away.', without: 'The chip would soon be too hot, and slow itself down.' },
    between: { name: 'Switches between them', is: 'They join every [[package]] to every other, so that all {packages} can work on one mind.' },
    supply: { name: 'Power', is: 'It turns what comes out of the wall into what the [[board]] can use.', now: 'All {supplies} together feed a machine that draws up to {draws}.' },
    port: { name: 'The way out', is: 'Plugs for cables to other machines. A large mind is taught on very many of them together.', without: 'The [[packages|package]] here would only ever know each other.' },
    road: { name: 'Roads on the board', is: 'Copper, from the packages to the [[switches between them|between]].', guess: 'How they look. There are thousands, and they are far thinner.' }
  },
  join: {
    silicon: { name: 'The sheet', is: 'It is silicon, but it has no switches, only wires. No board can carry a [[road]] so fine.' },
    chip: { name: 'The chip', is: 'It lies face down on the [[sheet|silicon]], and thousands of tiny bumps join the two.' },
    memory: { name: 'A stack of memory', is: 'Thin chips, one on another, with copper that goes right through them. It stands as close to the [[chip]] as it can.', without: 'The chip could calculate, and would have nothing to calculate with.' },
    blank: { name: 'A blank', is: 'It remembers nothing. It only holds the place of one more [[stack|memory]] and keeps the package flat.' },
    road: { name: 'The road', is: 'Very many wires side by side, a few millimeters long. All that the chip knows comes over them from [[memory]].' },
    board: { name: 'The board under it', is: 'It takes the fine wires of the [[sheet|silicon]] and spreads them, until they are coarse enough for the outside.' }
  },
  adds: {
    memory: { name: 'The memory', is: 'Sixteen banks on one piece, and {pieces} such pieces hold as much as the memory of today\'s machine.', now: 'With the [[adders]] in it, a quarter of the room is not memory. Without them all of it is.', without: 'The adders would have nothing to add.' },
    adders: { name: 'The adders', is: "Made in the [[memory]], their switches are {slower} times slower and fit {looser} times less closely. That is the memory's recipe, not a mistake.", now: 'A change to them is a chip again after {days} days.', without: 'Every number would have to cross the long road to the big chip.' },
    doors: { name: 'The controls', is: 'Every [[way down|ways]] needs a circuit that opens it at the right moment. They stand where [[adders]] could stand.', now: '{waysNow} ways for each bank. More of them read faster, and leave less room.' },
    ways: { name: 'The ways down', is: 'Copper, joined to copper. They are so short that a number costs far less than on the road to the big chip, and there can be very many.', now: 'Of a hundred joined pieces {good} are good. One grain of dust between the two [[wafers|silicon]] can spoil a piece.' },
    silicon: { name: 'A chip of its own', is: 'It is made for calculating, in another line than the [[memory]]. Then the two are joined, face to face.', now: '{pieces} of these go into one machine. Together they are three times as large as the big chip.', without: 'The [[adders]] would have to be made by the recipe of the memory.' }
  },
  mind: {
    number: { name: 'One number', is: 'It says how well one word follows another. All that this small mind knows is in {count} of these.', now: 'After “{said}” it gives “{next}” {chance} in a hundred.', without: 'It would never expect that word there. A mind of today has many [[more of them|others]].' },
    others: { name: 'The other numbers', is: 'Each tile stands for {count} more. They are corrected by the same rule as [[each number here|number]].' }
  },
  spot: {
    silicon: { name: 'The ground', is: 'One crystal. The first [[sheets|sheet]] grow on it, and take over its order.' },
    sige: { name: 'Silicon with germanium', is: 'It fits on silicon, atom on atom, and can be eaten away without hurting the [[sheets|sheet]].', without: 'Nothing would hold the sheets apart while they are made.' },
    sheet: { name: 'A sheet of silicon', is: 'Current will run through it. It is {thick} thick, and the [[gate]] closes round it on all sides.' },
    standin: { name: 'The stand-in', is: 'It keeps the place of the [[gate]] while everything is hot. Then it goes.', without: 'The real gate would have to live through the hottest moment.' },
    spacer: { name: 'A wall', is: 'It keeps the [[gate]] away from the [[ends|doped]].', without: 'They would touch, and the switch could not switch.' },
    doped: { name: 'One end', is: 'Silicon with other atoms mixed in, so that it always has charge to give. A [[plug|contact]] joins it to the wires.' },
    glass: { name: 'Glass', is: 'It holds everything in its place, and carries no current.', without: 'Neighbouring [[wires|copper]] would touch.' },
    oxide: { name: 'The skin', is: 'A few atoms thick: the whole wall between the [[gate]] and the [[sheet]].', without: 'Charge would leak out of the gate into the sheet.' },
    gate: { name: 'The gate', is: 'Its voltage decides whether anything gets through the [[sheets|sheet]]. Only the [[skin|oxide]] lies between.' },
    contact: { name: 'A plug', is: 'Metal that joins [[one end|doped]] to the [[wires|copper]] above.' },
    copper: { name: 'Copper', is: 'A wire. Nobody carves copper: a trench is dug into the [[glass]] and filled, and what is too much is polished off.' },
    resist: { name: 'The film', is: 'It is made for [[light|lit]]. Where none falls it is washed off.' },
    lit: { name: 'Where the light fell', is: 'Here the [[film|resist]] is changed, and stays. What it covers is not eaten away.' },
    mask: { name: 'The mask', short: 'Mask', is: 'The drawing of this one layer, on its underside. Where it is bright it throws light down onto the [[film|resist]], where it is dark it swallows it. Every layer has its own.' }
  }
};
