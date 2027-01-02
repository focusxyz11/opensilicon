/* The document of how a computer is made, in English: a chapter for each layer, from the ground up, and one for the factory. Its
   order, and which step of the making stands beside which part, is in fab/page.js; the name and the line of a chapter are those
   of its layer in words/en/fab.js. Strings only; [[words|key]] leads to a thing of that chapter's picture (fab/things.js), numbers
   in braces come from the engines and the facts. It explains, and never answers one of the big questions. */
export default {
  title: 'How a computer is made',
  about: 'From sand to a mind, a chapter for each layer, and one for the factory. The picture goes where you read.',
  read: 'Read how it is made', here: 'Read about it', sources: 'Sources:', turn: 'Your turn.',
  chapters: {
    atom: {
      open: [
        'Most sand is silicon and oxygen. Take the oxygen away, clean what is left until almost no other atom remains, and you have grey, shining lumps of pure silicon. For a chip they are still useless. In a lump the atoms stand in many small regions, and each region is turned its own way.',
        'A chip needs one order from edge to edge. So before anything can be built, the ground itself has to be grown.'
      ],
      parts: {
        melt: { name: 'Melted, in a pot of glass', body: [
          'The [[lumps]] go into a [[pot]] of pure quartz glass, and a [[heater]] around it brings them to {melts}. There they melt. Almost any other pot would give its own atoms to the [[melt]]. Even this one dissolves a little, and leaves some oxygen in the crystal.',
          'From now on everything depends on a narrow balance. A little hotter, and nothing will grow. A little cooler, and the whole pot turns solid at once.'
        ] },
        pull: { name: 'Drawn up out of the melt', body: [
          "A small [[seed]] crystal comes down until it just touches the surface. Where it touches, melted silicon cools and turns solid, and each new atom settles into the place that the seed's own order leaves open. Nobody puts the atoms there. They find their places.",
          'Then the seed is drawn upward, turning slowly. Fast at first, so that the crystal gets thin and the mistakes in it grow out. Then more slowly, and it widens to its full size.',
          'All of the crystal is made at one place, the [[line where it turns solid|edge]], one layer of atoms after another.'
        ] },
        saw: { name: 'Sawn, and polished to a mirror', body: [
          'The [[crystal]] is sawn into thin round slices, the [[wafers|wafer]], and these are polished until they are as smooth as a mirror. They have to be. The first drawing that light lays on them is far finer than any scratch you could see.',
          'A finished wafer looks like nothing at all. But every switch that will stand on it takes over its order.'
        ] }
      },
      turn: 'Drag time back and stop while the crystal grows. What would you change to get a wider one?'
    },
    switch: {
      open: [
        'A chip has billions of switches, and nobody makes one of them. They are all made at the same time, by treating the whole wafer: something is laid over everything, and part of it is taken away again.',
        'Three kinds of step come back over and over. Cover the wafer with a thin film. Print a drawing on it with light. Carve away what the drawing leaves open.'
      ],
      parts: {
        films: { name: 'Two crystals, in turn', body: [
          'First two kinds of crystal are grown on the ground, one after the other: [[silicon|sheet]], and [[silicon with germanium|sige]]. The second fits so well on the first that the order of the atoms goes on through both.',
          'Why two? Because one of them is there only to be taken away. Each film of silicon will become a sheet, {thick} thick, that hangs free. You cannot carve a gap underneath something. But you can grow a film there, and dissolve it later.'
        ] },
        rows: { name: 'Light draws, and the rest is eaten away', body: [
          'The wafer gets a film that changes under light. The light comes from a [[mask]]: where its drawing is bright it throws the light on, where it is dark it swallows it. [[Where it lands|lit]] the film stays, the rest is washed off. What remains covers what lies under it.',
          'Then charged atoms dig straight down wherever nothing covers the wafer. Print and carve: almost every shape on a chip comes from this pair. Light makes the drawing, and digging makes it deep.'
        ] },
        standin: { name: 'A gate that is not meant to stay', body: [
          'The gate will rule the switch. But the hottest steps are still to come, and the real gate would not live through them. So a [[stand-in|standin]] goes in its place, with exactly its shape.',
          'Then a thin [[wall|spacer]] grows along both sides of it. Light does not draw this one. A film is laid over everything and dug away from above, and it stays only where it stands upright, along the edges. So it is always in the right place.'
        ] },
        ends: { name: 'The ends grow, and one flash of heat', body: [
          'Between the lines the films are cut down to the ground, and new crystal grows out of the cut edges of the [[sheets|sheet]]. It has [[other atoms mixed in|doped]], so that it always has charge to give. Here the current will come in and go out.',
          'Those atoms only work once each sits properly in the crystal. A flash of heat, usually {hot} or more, puts them there. It is the hottest moment in the life of a chip, and whatever cannot stand it has to come later.'
        ] },
        gate: { name: 'Out with the stand-in, in with the gate', body: [
          '[[Glass]] fills every gap, and is ground flat. Now the stand-in can go, and after it every second film. The [[sheets|sheet]] hang free, held only at their ends.',
          'Into the empty space goes a [[skin|oxide]] a few atoms thick, and then the metal of the [[gate]], all the way round each sheet. This is what the whole detour was for. A gate that reaches round a sheet from all sides can shut it far better than one that only lies on top.'
        ] },
        plugs: { name: 'Down to the ends', body: [
          'Last, holes are dug through the glass and filled with metal. These [[plugs|contact]] are the only way into a switch and out of it.',
          'From here on nothing should get hotter than {done} for long, or what is done already would suffer. This one limit decides the order of everything above it. It is also why a second floor of switches, or memory right on top, is so hard to make.'
        ] }
      },
      turn: 'Suppose you want a second floor of switches over this one. Which of these steps is the trouble?'
    },
    gate: {
      open: [
        'Up to here all the switches are alike, and none of them does anything. What turns a few of them into a gate, or a cell of memory, is how they are joined. No new switch is made on this layer, or on any layer above it.',
        'The wires are copper, and copper has a habit that decides everything: it can hardly be carved. So nobody cuts a wire out of metal. A trench is dug in glass, and the metal goes into the trench.'
      ],
      parts: {
        trench: { name: 'A trench in glass', body: [
          '[[Glass]] is laid over everything. Light draws where the wires will run, and the trenches are carved, with deeper holes where a wire has to reach down to a [[plug|contact]].',
          'How the trenches run is all that tells one gate from another. Change this drawing, and the very same switches would do something else.'
        ] },
        fill: { name: 'Too much copper, then flat again', body: [
          'In a bath [[copper]] grows out of every trench until it stands over the edge. It has to be too much, for too little would leave holes in the wires.',
          'Then the wafer is pressed on a turning pad until there is copper only in the trenches, and the top is flat. Flat matters more than it seems. The next drawing is sharp only at one height, so a bump that is left here blurs what comes above it.'
        ] }
      },
      turn: 'Five machines did this, one after another. Go into the factory: at which of them do wafers wait the longest?'
    },
    blocks: {
      open: [
        'The five steps that made the first wires come again for every layer above them. In the factory three layers stand; a real chip has fifteen and more.',
        'That is how a few gates become an adder, and many adders become the part of a chip that calculates.'
      ],
      parts: {
        layers: { name: 'Layer over layer', body: [
          'Each layer stands on the one below, and touches it only through a few holes. If the holes miss their wires by a little, thousands of joints are gone at once. So every new drawing is first lined up with what lies there already.',
          'It is slow. Each layer takes about a day, and most of that day the wafer only waits for its turn. Under the [[copper]] nothing moves any more: what is once covered can never be reached again.'
        ] }
      },
      turn: 'Every layer of wire costs another day, and another chance of a fault. How many would you give up, and what would then have no room?'
    },
    chip: {
      open: [
        'Step back, and you see that every step is done to a whole wafer, a round slice a little larger than a dinner plate.',
        'That is the real art of it. A step takes about as long whether it makes one switch or many billions. So everything is made at once, side by side.'
      ],
      parts: {
        print: { name: 'One after another, for once', body: [
          'Covering, carving and polishing treat the wafer as a whole. Only the [[light]] cannot. It draws one [[chip]], moves on, and draws the next, until all {dice} are done.',
          'That is why the machine that prints is so often the one that all the others wait for.'
        ] },
        again: { name: 'A hundred drawings, one on another', body: [
          'Every layer needs a [[mask]] of its own. There are about {drawings} of them, and each drawing has to land almost exactly on the last. In all it takes {steps} steps or more, over months.',
          'For most of that time nobody can tell whether it is going well. A mistake in an early layer may show only when the last one is finished.'
        ] },
        tried: { name: 'Some of them do not work', body: [
          'A speck of dust too small to see is wide enough to cut a wire. So on almost every wafer [[some chips fail|bad]], and nobody knows which until each has been tried.',
          'The larger a chip, the more likely it is to catch such a speck. Large chips are therefore made with parts to spare. A faulty part is switched off, and the rest still works.'
        ] },
        picked: { name: 'Cut apart', body: [
          'Now the [[chip]] is a thing of its own for the first time. It can calculate faster than anything on the layers below it. And it can remember almost nothing.'
        ] }
      },
      turn: 'From one wafer: would you rather have many small chips, or a few large ones? What decides it?'
    },
    package: {
      open: [
        'Chip and memory are both made of silicon, but in different factories. Each has its own steps, its own heat and its own makers. So they are made apart, and meet only here.',
        'It looks like mere packing. But every number the chip works with has to cross from the memory, so what is built here decides how fast the whole machine can be.'
      ],
      parts: {
        sheet: { name: 'A sheet that only carries wires', body: [
          'An ordinary board cannot carry wires that are fine enough to join two chips. So the chips are set on a [[sheet of silicon|silicon]] first. It has no switches, only wires, made with the same steps as those on the chip.',
          'These wires are the [[road]].'
        ] },
        join: { name: 'Face down, side by side', body: [
          'The [[chip]] is turned over and set down on thousands of tiny bumps. Beside it come the [[stacks of memory|memory]]: thin chips, one on another, joined by copper that goes right through them.'
        ] },
        board: { name: 'Coarse enough for the world', body: [
          'Under it all goes a [[board]]. It spreads the fine wires until they are coarse enough for the outside. {pieces} pieces from different factories are now one thing.'
        ] },
        apart: { name: 'What if the memory could add?', body: [
          'If the road is too slow, do the sums where the numbers are. That is the other machine of this lab, memory that adds. It is easy to draw. But who makes it?',
          "[[Memory]] is made to keep. Its switches must hardly leak, so they are slow, {slower} times slower than those made for calculating, and they fit {looser} times less closely. [[Adders]] made in the same factory have to be made of the same switches.",
          'The other way is to give the adders [[a chip of their own|silicon]], from a factory that makes fast ones, and to join the two. Both wafers are polished flat and laid face to face. The copper of the one touches the copper of the other, they are warmed, and it grows together. No solder is needed, so the [[ways]] between them can be very short and very many.',
          'It has a price. When whole wafers are joined, nobody can pick: a good piece may land on a bad one, and a grain of dust between them spoils what lies around it.'
        ] },
        count: { name: 'Where it is made decides what it is', body: [
          'With its adders inside, the [[memory]] can do about one sum for each byte it reads. For one answer that is just right, and nothing is faster. But a second answer has to read everything again, and so does the thirty-second.',
          'With its adders beneath, what is read once serves all the answers. Yet every way down needs [[controls|doors]], and they stand where [[adders]] could stand. With the most ways they take two fifths of that chip. So it is a choice: read faster, or add more.',
          'And the finest adders come from the same wafers as the big chip. One such machine takes about three times as much of them. It writes faster, but there are fewer of it. Whether it is worth it depends on how many ask at once, and on how good your line is.',
          'Here is a surprise from the sums. While a line is still learning, small pieces are the better use of a wafer, for a fault spoils only a small one. Once the line is good, large chips come out whole too, and the big chip catches up. So the best machine changes while the factory that makes it is learning.'
        ] }
      },
      turn: 'Draw the adders out of the memory, and ask for more and more answers. When does each way of making them win?'
    },
    machine: {
      open: [
        'One package is not enough for a large mind. So several go into one box, and now everything has to be solved that a single chip could ignore: how they talk to each other, where the power comes from, and where the heat goes.',
        'This is the last layer on which something is built.'
      ],
      parts: {
        heat: { name: 'Packages, and their heat', body: [
          '{packages} [[packages|package]] go on one [[board]], and each gets a [[cooler]]. Look at how much of the box those take: more than all that calculates.'
        ] },
        joined: { name: 'Many that work as one', body: [
          '[[Four junctions|between]] join every package to every other.',
          'At one side stand {supplies} [[power supplies|supply]]. At the other are the [[plugs|port]] that lead to more machines like this one, for a large mind is taught on very many of them.'
        ] },
        on: { name: 'Switched on', body: [
          'It draws up to {draws} and weighs {weighs}. Every part of it works. And there is nothing yet that it could say: it has never read a word.'
        ] }
      },
      turn: 'What would you make smaller first: the coolers, or the way between the packages?'
    },
    mind: {
      open: [
        'In today’s machine nothing is built on this layer. All that is added is numbers, written into the memory below. But finding the right ones is the longest work of all.',
        'How they are found is simple enough to watch. Here it happens with {count} numbers, instead of {numbers}.'
      ],
      parts: {
        guess: { name: 'Guess, and be corrected', body: [
          'It begins with [[numbers|number]] drawn by chance. Each says how well one word follows another. Then it reads. At every word it first guesses what will come, and then it sees what really came.',
          'The number for the word that came is raised a little, and the others in its row are lowered. Nothing else ever happens. Nobody tells it what a chip is, or what a sentence is.'
        ] },
        speaks: { name: 'Out of many small corrections', body: [
          'After a few words it still guesses badly. After many, its rows have taken on the shape of the text. Let it speak now, and it puts one likely word after another.',
          'It has only ever learned what tends to follow what. Whether that can be called understanding, this lab leaves to you.'
        ] },
        large: { name: 'The same, and much larger', body: [
          'Another mind of today, not the one this lab follows, has {numbers} [[numbers|others]], and looks back at all that was said, not only at one word. It read {read} pieces of words. A single chip would have needed about {years} years for it, so very many shared the work.'
        ] }
      },
      turn: 'Click a word at the left of the bars, and let it go on from there. Where does it go wrong, and why there?'
    },
    line: {
      name: 'The factory', lead: 'Where all of it is done, and how it could be done otherwise.',
      open: [
        'All of this happens in one building. The wafers ride from machine to machine in closed boxes, and come back to the same five kinds again and again, once for every layer.',
        'What stands here is our own model of such a line. You can take it apart, and put it together in another way.'
      ],
      parts: {
        five: { name: 'Five kinds of machine', body: [
          '[[Cover]], [[print]], [[carve]], [[fill]] and [[polish]]. Each does one thing to a wafer and hands it on. A real factory has hundreds of machines, of many more kinds, but nearly all of them do one of these.'
        ] },
        print: { name: 'Print, cut open', body: [
          'How much light a place gets is for you to choose. With less of it the machine is quicker, and fewer wafers wait before it. But light comes in grains, and with few of them the [[lines|spot]] get ragged.'
        ] },
        carve: { name: 'Carve, cut open', body: [
          'How hard the wafer pulls is for you to choose. A weak pull lets the atoms come askew, and they hollow out the walls. A hard one is quick and straight, and wears the film on top.'
        ] },
        fill: { name: 'Fill, cut open', body: [
          'How much current runs is for you to choose. With more of it copper grows quicker. But then a [[trench|filled]] shuts at its mouth before its bottom has come up, and a hole is left in the wire.'
        ] },
        polish: { name: 'Polish, cut open', body: [
          'How hard the wafer is pressed is for you to choose. Pressed hard it is flat sooner. But the [[pad]] gives way, reaches down between the glass, and hollows out the soft copper.'
        ] },
        cover: { name: 'Cover, cut open', body: [
          'How long the machine waits between the two gases is for you to choose. Nearly all of its time is waiting. Cut it short, and the two meet in the air and fall as dust on the [[film]].'
        ] },
        waiting: { name: 'Most of the time is waiting', body: [
          'From new drawings to a tried chip it takes {lapDays} days in this model, and only {lapWork} of them are work. The rest is waiting: in a box for the other wafers, and [[on a shelf|waits]] before a machine that is busy.',
          'There is a reason. A machine that costs so much should never stand still. But the nearer it comes to that, the longer the queue before it gets, and faster and faster. A line can be busy, or it can be quick.'
        ] },
        lap: { name: 'What a quick lap is good for', body: [
          'No new chip is right at the first try. You make it, find out what is wrong, and make it again. So what counts is not how fast one machine works. It is how soon you can try once more.',
          'Put the [[house that makes the drawings|masks]] next door. Let every wafer go by itself. Begin fewer at a time. Each of these makes the lap shorter, and each gives something up.'
        ] },
        world: { name: 'No country can do it alone', body: [
          'Everything on this floor comes from somewhere else: the machines, the wafers, the memory, and the drawing of the chip itself. Each country learned a few steps, over decades. Choose one, and see what would be missing without it.'
        ], picks: {
          netherlands: { name: 'The Netherlands', line: 'Only one company in the world builds the [[machines that print|print]] the finest lines, and it is here. The mirrors inside them come from a single maker in Germany, who works on each for months.' },
          austria: { name: 'Austria', line: 'Before anything is printed, somebody has to draw the [[masks]]. Nearly all masks for the finest layers were drawn by machines from one maker near Vienna.' },
          japan: { name: 'Japan', line: 'Two firms from here make more than four in ten of all [[wafers|crystal]]. Others build many of the machines that [[cover]] and [[carve]].' },
          korea: { name: 'South Korea', line: 'More of the memory is made here than anywhere else. Without it the [[last house|pack]] would have chips, and too little to put beside them.' },
          taiwan: { name: 'Taiwan', line: 'The factory itself. More than seven in ten of the finest chips came out of buildings like this one, on one island.' },
          states: { name: 'The United States', line: 'Firms from here design half of all chips. They also build many of the machines that [[cover]] and [[carve]].' }
        } },
        pace: { name: 'Not everything can be hurried', body: [
          'Every step here is slow, but each for a reason of its own. More computers help with some of them, and with others not at all. What would each of them need?'
        ], picks: {
          computing: { name: 'More computing', line: 'To work out one [[mask|masks]] used to take two weeks. With other chips and other programs it takes one night, says the company that sells them.' },
          idea: { name: 'A new idea', line: 'The newest [[machines that print|print]] use another kind of light. From the first tries to a machine that works all day, that took more than twenty years.' },
          years: { name: 'Money and years', line: 'A building like this can take five years or more before a single chip comes out of it. All that time it has to be paid for.' },
          people: { name: 'People', line: '[[Somebody|people]] has to run all this, and mend it. The United States alone expect to be {short} such people short by the end of this decade.' }
        } }
      },
      turn: 'Redesign it. Can a new line learn fast enough, and still make enough?'
    }
  }
};
