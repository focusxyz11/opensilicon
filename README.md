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
- **Find the problem.** The lab says which layer holds the machine up, and why. Every layer has one thing to change by hand: coarser numbers in the Mind, a wider road, more memory on the Chip, a lower voltage. The race shows what that did to the whole, and what it cost. Go far enough and the problem moves.
- **Take the dare.** Same work, twice the words? There is more than one way, and the lab never tells which. Or think a rule away: what if moving took no time? That is always marked *Not real*.
- **Change the machine.** "What if the memory could add?" One layer changes, and that forces the next to. Three machines race by one law, judged by words, energy, money, errors or heat. Or borrow parts from a brain, any of them together. None always wins.
- **Go in.** At every layer the dial goes from the plate to the thing itself, and on to the idea. Choose a word, take a memory off, send a number over the Chip, set a sum. In the other machines: add rows under a memory bank, or make a slow switch shorter until it forgets.
- **Look closer.** Click any thing: it comes forward, with its story, often something to do to it, and several ways on. The page tells the same things, and each lights up the other.
- **Follow the heat.** Take it through every place: the world goes quiet, and heat shows where the engines say it is made.
- **Meet a question.** One of seventeen big questions stands over each picture, another each time you come. It opens out of the picture onto one you move by hand, with a challenge an engine judges, never an answer.
- **Read it.** "Read on" opens the stack as one document, a chapter for each layer, where you are. The picture is a plate beside the words; scrolling is travelling.
- **Come back.** Every place has an address to hand on, such as `#gate-idea`.
- **Find it.** Press `/` and type.

**Translate it:** copy `words/en/` to `words/<language>/`, translate the strings, add the language in `words/index.js`. A place at a time is fine: the rest stays in English.

**Add a machine:** a line in `lab/atlas.js`, its words, its plates, its figures in `engines/wait.js`. The tests say what is missing.

Run it with `npm start` (no build step, nothing to install) and check it with `npm test`.

What was here before 14 December 2026 is on the branch `second-start`.

MIT licence.
