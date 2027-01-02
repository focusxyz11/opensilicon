# The map

Written by `npm run map` from the atlas and the words. Never edit it by hand.

**One stack of 8 layers, 12 places in all, 35 addresses built**, 7 machines, about 65,000 words, one language, 204 sourced facts, 17 big questions, each with a picture of its own.

| Place | What it is | On the stack | Real | Cutaway | Larger than life | Idea | Heat |
| --- | --- | :-: | :-: | :-: | :-: | :-: | :-: |
| The stack | all eight layers, pulled apart | ● | ○ | ○ | ○ | ○ | ○ |
| **Mind** | the AI it runs | ● | ○ | ○ | ● | ○ | ○ |
| **Machine** | many packages, power and cooling | ● | ● | ● | ○ | ○ | ● |
| **Package** | a chip and its memory, side by side | ● | ● | ● | ○ | ○ | ● |
| **Chip** | many blocks on one piece of silicon | ● | ● | ● | ● | ● | ● |
| **Block** | adders here, memory there, a road between | ● | ● | ○ | ● | ● | ● |
| Top wires | thick wires that carry the power in | ○ | ● | ○ | ○ | ○ | ● |
| Wiring | fifteen layers of wire, one on another | ○ | ● | ○ | ○ | ○ | ● |
| Lowest wires | the finest wires, down to the gates | ○ | ● | ○ | ○ | ○ | ● |
| **Gate** | a few switches that decide | ● | ● | ● | ● | ● | ● |
| **Switch** | a transistor, on or off | ● | ● | ● | ● | ● | ● |
| **Atom** | silicon, carrying a current | ● | ● | ○ | ● | ● | ● |

A layer is in bold; the others are the whole, and the wires between Block and Gate.

Heat can be followed through every place marked in the last column: 13 findings more.

## The machines

| Machine | Its problem | Mind | Machine | Package | Chip | Block | Gate | Switch | Atom |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Today's machine | Machine: The packages wait for each other.<br>Package: Numbers arrive too slowly.<br>Package: Its memory is full: no more answers fit.<br>Package: The mind does not fit into its memory.<br>Chip: Adding takes longest.<br>Chip: Too much other work.<br>Chip: It draws all it may, so it slows down.<br>Switch: The switches are too slow now.<br>Switch: Too many chips fail. | built | built | built | built | built | built | built | built |
| Memory that adds | Package: Its big chip's other work takes longest.<br>Switch: Every adder is busy, and its switches are slow.<br>Switch: It forgets so fast that it does little but write back.<br>Switch: The skin under its gates gives way. | built | built | **new**, worked out | **new**, built | **new**, built | built | **new**, built | built |
| Adders beneath | Package: Its big chip's other work takes longest.<br>Package: The memory is full.<br>Package: It is too warm to go any faster.<br>Block: Reading takes longest.<br>Block: There is too little room for adders. | built | built | **new**, worked out | **new**, built | **new**, worked out | built | built | built |
| Numbers that flow | Machine: Most chips wait: a word is in one place.<br>Machine: No room for the others: each chip holds so little.<br>Chip: Too much other work. | built | **new**, worked out | **new**, built | **new**, built | **new**, built | built | built | built |
| Mind in metal | Mind: It gets old, for nothing can change.<br>Machine: No room for the others: what they said has to lie on the chips. | **new**, built | **new**, worked out | **new**, built | **new**, built | **new**, ours | built | built | built |
| Physics that adds | Mind: It is quietly wrong, and sounds sure.<br>Machine: Its big chip’s other work takes longest.<br>Machine: What the answers have said arrives too slowly.<br>Block: Making every sum again and again takes longest. | **new**, worked out | **new**, worked out | **new**, built | **new**, built | **new**, built | gone, into the Switch | **new**, built | **new**, built |
| A net that teaches itself | Mind: It knows one thing only: which lamp is brighter.<br>Block: It cannot stop learning, so it forgets. | **new**, built | gone, into the Block | gone, into the Block | gone, into the Block | **new**, built | gone, into the Switch | **new**, built | built |

A layer in bold is another than today's. *Built*: somebody made it and measured. *Worked out*: only calculated, by those who study it. *Ours*: a guess.

What each layer promises the one above it, where a file says so (`machines/`); the others pass it on:

- Memory that adds, Package: 57,000 GB a second, 0.009 J for a GB
- Adders beneath, Package: 19,000 GB a second, 1,300,000,000,000,000 sums a second, 0.007 J for a GB, 0.13 °C for a W
- Adders beneath, Chip: 820 GB a second, 57,000,000,000,000 sums a second, 0.007 J for a GB
- Adders beneath, Block: 51 GB a second, 3,600,000,000,000 sums a second

Each goes through every layer: 61 findings more, at `place/stack~machine`.

## Beside a brain

The same eight layers in a brain, beside today's machine: `brain/`, from 24 sourced facts of its own. It is not in the race, for it does other work. Its parts can be borrowed for today's machine, any of them together, and are judged by one law, `engines/mix.js`: its gate at the Switch (`brain/#switch~gate`), its contacts at the Block (`brain/#blocks~contact`), and with both the gate lies in the memory's own switches (`brain/#~both`). A whole cell, borrowed at the Gate, makes a machine whose contacts do the sums themselves, and needs far more chips (`brain/#gate~cell`, `brain/#package~cell`). Its fold, borrowed at the Chip, piles today's machine up until it is too warm (`brain/#package~fold`); its vessels, at the Machine, cool it from inside (`brain/#package~folded`), and their water has its price: a pump, and a gap as high as the chips beside it (`engines/veins.js`). Every machine made of them has an address by its parts, as `brain/#~gate+fold`. Whoever needs a machine (`lab/needs.js`) comes here too.

| Layer | In a brain | Our guess |
| --- | --- | --- |
| Mind | a web of cells | The web itself: which places a word wakes, and how they agree on the next one. Nobody has seen that. |
| Machine | a brain in its vessels | The vessels: no scan of them was at hand, so they are grown over the real folds by a rule, thicker than they are, and the neck is shortened. Where the brain lights up is drawn too. |
| Package | long fibres | Which regions are joined, and that half the way costs half as much. A brain as small as that is imagined. |
| Chip | a folded sheet | The shape of these folds, and where they light up. |
| Block | contacts | This branch, where its contacts stand, and their rhythm. It is slowed down. |
| Gate | one nerve cell | The branches of this one, grown by rule and drawn thicker than they are. Its pulse is slowed down. |
| Switch | a gate of protein | The way between shut and open, and where the salt is. |
| Atom | salt in water | Where each water is, and only some are drawn. There are also far too many guests here for so few waters and atoms, so that you find some, salt has a second half that is left out, and an electron would be gone before you saw it. |

## What we guess

| Address | Our guess |
| --- | --- |
| `whole/stack` | That there are eight, and where one ends and the next begins. Every plate is drawn at a scale of its own. How often a number turns wrong is borrowed from an older memory; what the other machines cost, and which of them would notice, nobody has said. |
| `mind/stack` | The words, how much each of them is looked at, and that this mind goes wrong as often as the one that was measured. A real one has many more layers. |
| `mind/larger` | The sentences it learned from are ours. A real one looks back in many ways at once, and what each is for is mostly not known. |
| `machine/stack` | Where things lie, that two take as long to meet as eight, and that a package’s other work stays the same. |
| `machine/real` | Where each part stands, how large a package’s own board is, how its coolers are cut, and how strongly they colour. |
| `machine/cutaway` | Which way the power takes through the boards, how thick the fins are and how the heat spreads in them, and where each coil stands. |
| `package/stack` | How long an answer is, and that the chip's other work takes as long however wide the road. Today's speeds come close to measured ones; the widest roads nobody has measured. |
| `package/real` | The gap, the shape of the chip, the silicon under both, the frame, and which place is the blank one. The board is an older package's. What a wire takes of the edge, however wide the road, is a sum of our own. |
| `package/cutaway` | How the wires through the memory, the bumps and the board's layers stand: taken from other packages. What it costs is an estimate too, between $5,700 and $7,300. Its maker does not say. |
| `chip/stack` | Where each thing lies, for no floor plan is published; that six tenths of it calculate; and that adders go from the outside in. How close memory can lie was taken from another maker’s chip. |
| `chip/real` | Where each part lies, and that the chip is square. Its bumps are drawn far too large and too few. |
| `chip/cutaway` | How thick this chip was left, how its bumps lie, and every layer of wire above the five lowest. What lies between the wires is drawn as plain glass. |
| `chip/larger` | The floor plan, where the lanes run and where the stations stand. And that a wire slows down with the voltage as much as the clock does. |
| `chip/idea` | That each cluster can have a voltage of its own, that a dark one takes nothing at all, and that it is heat that keeps the real chip below the speed its maker names. |
| `blocks/stack` | How it is laid out, and that half of it is memory. Real adders multiply first. That today’s block uses a number for one answer only: its maker does not say. Time is slowed down very far. |
| `blocks/real` | Where each part lies: no floor plan is published. |
| `blocks/larger` | How the gates lie, and that every gate takes equally long. Real ones work out several carries at once. |
| `blocks/idea` | The gusts, the size of the room, one beat for a sum. |
| `topwires/real` | The widths up here, and where the wires run: only a few are drawn. The blue light is ours too. |
| `wiring/real` | Every layer above the five lowest, and where the wires run: only a few of each layer are drawn. The blue light is ours too. |
| `lowwires/real` | Which wire goes where. Only a few of them are drawn, so that the lit one can be followed. |
| `gate/stack` | Which wire runs where, what the neighbours are, and that today’s chip has sheets as wide as IBM’s. |
| `gate/real` | The gate's own wiring: IBM's cells are not published. |
| `gate/cutaway` | The gate's own wiring. |
| `gate/larger` | How many electrons: a few dozen stand for the real number. |
| `gate/idea` | The shape of the hills. |
| `switch/stack` | The heights: the whole switch is pressed flat to fit its plate. And which chips stop working when: that is known from an older transistor only, and carried over. |
| `switch/real` | How far the parts go on out of sight. |
| `switch/cutaway` | The skin around each sheet: it has no published figure. |
| `switch/larger` | How many electrons: a few dozen stand for the real number. |
| `switch/idea` | The shape of the hill. The step it comes down by is an exact law, ln 10 × kT/q at 27 °C. |
| `atom/stack` | That they are all gathered here: a sheet has 120,000 atoms. That a tenth of what the chip may take leaks away. And an electron is not a ball. |
| `atom/real` | Which way the crystal is turned, how even its edge is, and where the guest sits. |
| `atom/larger` | That they are all gathered here: the sheet has 120,000 atoms. How an electron wanders, and that it looks like a ball. |
| `atom/idea` | How far the two floors overlap in a metal, and that there are as many places up there in every solid as in silicon. Here every seat has a place above it. A real solid has far fewer, so fewer run than you see. Real diamonds and glasses hold more free electrons, for they are never pure. And that heat lowers every step as it does silicon’s. |
| `machine/real+heat` | What the rest of the box draws, always the same, and how hot the bare package is. The hall is an average one; the best take less. |
| `package/real+heat` | How much hotter: no map of its heat is published. The more, the deeper. |
| `chip/real+heat` | The floor plan, and so where each hot spot lies. |
| `chip/larger+heat` | The floor plan and the lanes. And the warmth: here it stays for good, in a real chip it is gone at once. |
| `blocks/real+heat` | The job and the floor plan. The trips outside are drawn at the chip's edge. |
| `blocks/larger+heat` | How the gates lie, and that every change costs the same. |
| `topwires/real+heat` | Where each wire runs, and that all of them are equally busy. |
| `wiring/real+heat` | Where each wire runs, for only a few are drawn, and that all of them are equally busy. |
| `lowwires/real+heat` | Which wire goes where, for only a few are drawn, and that all of them are equally busy. |
| `gate/real+heat` | The gate's own wiring: IBM's cells are not published. |
| `switch/real+heat` | Which of these switches are busy just now. |
| `switch/idea+heat` | The shape of the hill. The step for each ten times is an exact law, ln 10 × kT/q. |
| `atom/real+heat` | The shaking: real atoms shake far less, and far faster. And how much warmer it is on one side. |
| `whole/stack~adds` | The size of it: one maker's sample, copied until it holds as much as today's. How fast it reads inside and the energy were simulated, not measured. And the big chip's other work: we take it to be the same as today's. |
| `mind/stack~adds` | That all of its sums can move into the memory. Looking back uses numbers that are new for every word, and those are harder to keep there. |
| `machine/stack~adds` | That it fits in the same box. The samples that exist sit on cards of their own. |
| `package/stack~adds` | How much of its other work the big chip still has to do. We take it to be the same as today's. |
| `chip/stack~adds` | The floor plan, and how much room the adders take. |
| `blocks/stack~adds` | How it is laid out, how few bites are drawn for a row, and the time: slowed down very far. |
| `blocks/larger~adds` | How it is laid out. The times were simulated, not measured. The first bite is slowed down more than the rest, later ones go down four as one, and the numbers are small and whole; real ones have a point in them. |
| `gate/stack~adds` | How much slower we draw it. |
| `switch/stack~adds` | How thick and how long. Every factory keeps its recipe to itself. |
| `switch/cutaway~adds` | That the way is as long as its line is fine, how deep the ends are felt, how much of the load is wire, that a skin has to last ten years, and that a tenth of the cup is lost at the start. Both are drawn to be read: a real cup is far taller, and a wire does not stand upright. At a cup, the gate is really sunk into the silicon. |
| `atom/stack~adds` | That there are only two recipes. There are many, and some are being mixed. |
| `whole/stack~beneath` | That it can be as large as this. Machines like it have been made small, and studied as large ones by calculation. That your line fits as many adders on a square millimeter as today's big chip has. And how warm it gets, which is worked out simply: its package tells how. |
| `mind/stack~beneath` | That all of its sums can move under the memory. |
| `machine/stack~beneath` | That the coolers do as well here as on a package of today. |
| `package/stack~beneath` | How warm it really gets. The heat is taken as even over the whole pile, and the cooler as good as one of today. One study, with its warmest spots, allows only about half as much heat, another nearly as much. Most piles that were built are one or two pieces high. |
| `chip/stack~beneath` | How thick it all is. The copper is drawn far too long and far too thick, one for every 43. |
| `blocks/stack~beneath` | How the adders are laid out, how many rows there are, and the time: slowed down very far. |
| `blocks/larger~beneath` | How it is laid out. Few numbers are drawn for very many, one way for many, and far fewer rows than fit. The numbers are small and whole, and time is slowed down very far. How fast the other memory reads was simulated. |
| `gate/stack~beneath` | That it is no different from a gate in today's big chip. |
| `switch/stack~beneath` | That your line makes it as well as the line of today's chip. |
| `atom/stack~beneath` | That there are only two recipes. There are many. |
| `whole/stack~flows` | How fast it is: that comes from one that was measured, with another mind. That a chip takes as much while it waits as at work. And its price: what a shop once asked for a single one. |
| `mind/stack~flows` | That its layers can be shared out evenly. Real ones are not all alike. |
| `machine/stack~flows` | Where each chip stands, and how often a chip hands on. The lights are slowed down very far: a real word is through in 3 ms. |
| `package/stack~flows` | How the ways to its neighbours run, and that it has as good a cooler as today's package. |
| `chip/stack~flows` | How many strips there are, how wide each is, and so how much of the chip is memory. Nobody publishes that. |
| `chip/larger~flows` | How wide each strip is, that the numbers go in one direction only, and that each layer is done before the next begins. The chip is drawn less deep than it is, ten numbers for hundreds, and once they have left it all goes much faster. |
| `blocks/stack~flows` | How the lanes lie, how many adders stand in one, and the time: slowed down very far. A real adder has many learned numbers in reach, not one. |
| `blocks/larger~flows` | How it is laid out, and how few there are: 54 adders for tens of thousands. The numbers are small and whole. A beat is slowed down very far. And the next round is drawn to follow soon; in the whole machine a word has to go through every other chip first. |
| `gate/stack~flows` | That it is no different from a gate in today's big chip. |
| `switch/stack~flows` | That the switch of a newer line would do the same work here. |
| `atom/stack~flows` | That both come from exactly one recipe. A real line mixes a few. |
| `whole/stack~cast` | How fast it is with a mind as large as ours. That answers take turns. And the price of a chip, worked back from what its makers say a word costs. |
| `mind/stack~cast` | Those in grey. And how high they stand: better means more points in a row of tests, and how much that is worth, no test says. The green is drawn: it is not the metal that gets old. |
| `machine/stack~cast` | That answers take turns, for nobody says how many can be written at once. And how much of a chip can be written: we took half of the switches that hold no number. |
| `package/stack~cast` | How the ways to its neighbours run. The card that was built holds a whole small mind, and has no need of any. |
| `chip/stack~cast` | Where these layers lie, how the wires in them run, and where the part is that can be written. |
| `blocks/stack~cast` | Nearly all of the picture. Its makers say that one switch holds a number of four digits and multiplies by it, and will not say how. One wire for each digit is ours. |
| `gate/stack~cast` | That such gates stand here. Its makers only say that all of it is counted in ones and zeros. |
| `switch/stack~cast` | That today's switch would serve as well. |
| `atom/stack~cast` | How wide such a wire is: nobody says in which layers they lie. |
| `whole/stack~analog` | How far off it is. Nobody has measured that for this kind of memory in the way the study needs, so we took what is known of another kind, and a month of fading with it. And that eight whole pieces work as the small one that was built. |
| `mind/stack~analog` | The story of the pears. How far off this machine’s sums are. And that no number was written wrong to begin with: that would stay wrong, however often one asks. |
| `machine/stack~analog` | That whole pieces can be made as dense as the small one that was built. How they stand. And the ways between them, which we left out of the time. |
| `package/stack~analog` | How thick each floor is drawn: a real piece is thousands of times as wide as it is high. And a whole piece as large as today’s big chip, which nobody has made. |
| `chip/stack~analog` | How many fields there are, and how the next floor is chosen. Only a few of each are drawn. |
| `blocks/stack~analog` | How few they are here, how slow it is, and how much it trembles: far more than a real one does, so that you see it. And that each number stands a little beside its wire. |
| `blocks/larger~analog` | That the numbers are whole ones from 1 to 9 and none takes away; in a real mind about half of them do. That the same comes in for all. How the wire branches. That the door’s marks reach to the largest sum there could be. That these numbers tremble as those in another kind of memory do. And that too far begins at one number of usual size. |
| `blocks/idea~analog` | That no number takes away, so that the row only ever goes forward. That the marks reach to the largest sum there could be. And how much each piece trembles: carried over from another kind of memory, a month after it was written. Where red begins is our choice too. |
| `gate/stack~analog` | That an empty place is the best picture for that. |
| `switch/stack~analog` | How many electrons there are: a few dozen stand for them. And the shape: a real one goes all round a thin tube. |
| `atom/stack~analog` | How many come, and that about half of them turn round: it is drawn far more uneven than it is, so that you see it. That this shaking is what counts most. In a real wire there are more things that tremble, and some of them fade. |
| `whole/stack~taught` | Where the lamps are joined to the net, and how unfair each of the 32 pieces is. We chose both so that it does what was measured. |
| `mind/stack~taught` | That the readings are lamps. In the laboratory they were two voltages. |
| `machine/stack~taught` | How large it is. The one that was built fills a board, for it was made by hand from parts that can be bought. We draw it as small as its switches could be. |
| `package/stack~taught` | How large it would be here. |
| `chip/stack~taught` | How large it would be here. |
| `blocks/stack~taught` | At which crossings the lamps are joined, and how unfair each piece is. That a hand pulls at it: in the laboratory another circuit did. |
| `gate/stack~taught` | What we left out: around the net there are gates that say when to learn and what to show. |
| `switch/stack~taught` | How the parts lie, how much charge is drawn, and which of the 32 pieces it is: we took the one that costs answers most surely when it is emptied. |
| `atom/stack~taught` | That such matter will ever learn as well as the net. |

## Where each big question waits

- **Why does a perfect design fail in the real world?** `#ask-perfect`, in Chip, Atom
- **Where does the digital world end and the physical begin?** `#ask-digital`, in Top wires, Gate, Switch, Atom
- **How can a whole be more reliable than its parts?** `#ask-whole`, in Machine, Block
- **Fight physics to keep logic exact, or let physical law compute?** `#ask-physics`, in Switch, Atom
- **Is the ceiling of intelligence fundamentally a geometry problem: packing parts close to communicate, while spreading them apart to stay cool?** `#ask-geometry`, in Package, Block, Top wires, Wiring
- **Where should the line fall between fixed structure and fluid adaptation?** `#ask-fluid`, in Chip
- **Why does efficiency fuel consumption?** `#ask-efficiency`, in Machine, Chip, Block, Lowest wires
- **What can trust rest on when a system is too complex to inspect or test?** `#ask-trust`, in Mind
- **If almost anything in nature can compute, what if anything remains beyond computation?** `#ask-nature`, in Gate, Atom
- **Under what conditions do interacting parts give rise to capabilities that none of them has alone, and what do scale, organization, information exchange and feedback each contribute?** `#ask-emergence`, in Wiring
- **What will be the next Moore's law?** `#ask-moore`, in Package, Switch
- **Why does more computing keep beating cleverer ideas of human design, and will it always?** `#ask-compute`, in Mind, Lowest wires
- **How do the timescales of computation, memory, learning, and environmental change shape what a system can do, adapt to, and become?** `#ask-time`, in Machine, Package
- **Can a machine build a machine more complex than itself?** `#ask-build`, in Chip
- **To think efficiently as a brain, must a machine give up the power to copy its mind?** `#ask-copy`, in Mind, Gate
- **How much of intelligence comes from computation inside, and how much from the body, its materials, its senses and its interaction with the world?** `#ask-body`, in Machine
- **When AI makes generating options free and tools spread to everyone, what can only humans bring, alone and together?** `#ask-humans`, in Mind
