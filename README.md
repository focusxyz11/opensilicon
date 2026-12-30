# Open Silicon

An open lab where you take today's computer apart and invent the next one, in one continuous world.

**Most important:** invent (next-generation computer architecture is the point) · the architecture (one machine in one world, explored in ways that ease) · levels of visualization (the design system, one style per level).

- **The core:** [Open Silicon: the core](https://claude.ai/artifact/LMV2xSghYKN3jKjpKMPSy1), one page.
- **The system:** [the canvas](https://claude.ai/artifact/NarqeqL5brvDR1kUoshnNk), one picture.
- **The work:** [the plan](https://github.com/focusxyz11/opensilicon/issues/87), what is built next, and [the review](https://github.com/focusxyz11/opensilicon/issues/88), what is still wrong.
- **The earlier lab:** [cc.opensilicon.cc](https://cc.opensilicon.cc), a source to port from.

![Two machines, each pulled apart into the same eight layers: today's, held up at the package, and memory that adds, held up at the switch](.github/assets/machines.webp)

![The switch at four levels of visualization: Real, Cutaway, Larger than life, Idea](.github/assets/switch-levels.webp)

![The way down: one chip among its neighbours, its cores, one piece of the wiring cut open with the supply lit through it, one gate, one switch cut open, the atoms at the edge of its sheet](.github/assets/zoom-down.webp)

![Reading: one even sheet, the picture a plate beside the words](.github/assets/reading.webp)

![Four insides: a word being chosen, the box opened, the package cut through, a number on its way over the chip](.github/assets/insides.webp)

**What is built:** [the map](MAP.md), which the lab writes itself.

- **One stack.** Mind, Machine, Package, Chip, Block, Gate, Switch, Atom: home, map and guide. One word is followed down through all of them, and a frame shows where in it the next one lies.
- **Find the problem.** The lab says which layer holds the machine up, and why. Every layer has one thing to change, by a slider or, at seven of eight, by the thing itself. The race shows what that did, and what it cost. Go far enough and the problem moves.
- **Take the dare.** Can you get twice the words? There is more than one way. Or think a rule away, always marked *Not real*.
- **Build it for somebody.** A night nurse, an old library: each has two wishes. Then comes one with something wrong in it.
- **Change the machine.** "What if the memory could add?" One layer changes, and that forces the next to. Five machines race by one law, judged by words, energy, money, errors or heat. Or borrow parts from a brain, even a mind that goes on learning. None always wins.
- **Go in.** At every layer the dial goes from the plate to the thing itself, and on to the idea. Choose a word, take a memory off, send a number over the Chip, set a sum. In another machine, make a slow switch shorter until it forgets.
- **Look closer.** Click any thing: it comes forward, with its story, something to do, and several ways on. Page and picture light each other up.
- **Follow the heat.** Take it through every place: it shows where the engines say it is made.
- **Meet a question.** Over each picture stands a small one somebody was once stuck on, or one of seventeen big ones. *What's still open* is their page, under five choices nobody has got out of. Move its four pictures by hand, and at three of them our machines too, take the challenge an engine judges, or read on. Never an answer.
- **Look or read.** One switch, everywhere. Every layer has a page, such as `#read-package`, in one order, from how it works to its sources. Pull a number, and it says what that did.
- **Come back.** Every place has an address to hand on, such as `#gate-idea`.
- **Find it.** Press `/` and type.

**Translate it:** copy `words/en/` to `words/<language>/`, translate the strings, add the language in `words/index.js`. A place at a time is fine.

**Add a machine:** a file in `machines/`, its words, its plates. The tests say what is missing.

Run it with `npm start` (nothing to install) and check it with `npm test`.

What was here before 14 December 2026 is on the branch `second-start`.

MIT licence.
