# Open Silicon

An open lab where you take today's computer apart and invent the next one, in one continuous world.

**Most important:** invent (next-generation computer architecture is the point) · the architecture (one machine in one world, explored in ways that ease) · levels of visualization (the design system, one style per level).

- **The core:** [Open Silicon: the core](https://claude.ai/artifact/LMV2xSghYKN3jKjpKMPSy1), one page. Earlier rounds are kept apart, for reference only.
- **The system:** [the canvas](https://claude.ai/artifact/NarqeqL5brvDR1kUoshnNk), one picture.
- **The work:** [the plan](https://github.com/focusxyz11/opensilicon/issues/87), what is built next, and [the review](https://github.com/focusxyz11/opensilicon/issues/88), what is still wrong.
- **The earlier lab:** [cc.opensilicon.cc](https://cc.opensilicon.cc), a source to port from.

![Two machines, each pulled apart into the same eight layers: today's, held up at the package, and memory that adds, held up at the switch](.github/assets/machines.webp)

![The switch at four levels of visualization: Real, Cutaway, Larger than life, Idea](.github/assets/switch-levels.webp)

![The way down: one chip among its neighbours, its cores, one piece of the wiring cut open with the supply lit through it, one gate, one switch cut open, the atoms at the edge of its sheet](.github/assets/zoom-down.webp)

![Reading: one even sheet, the picture a plate beside the words](.github/assets/reading.webp)

![The gate at four levels of visualization: two wires in and one out, at every one](.github/assets/gate-levels.webp)

**What is built:** [the map](MAP.md), which the lab writes itself.

- **One stack.** Mind, Machine, Package, Chip, Block, Gate, Switch, Atom: home, map and guide. One word is followed down through all of them, and a frame shows which small piece of a layer the next one is.
- **Find the problem.** The lab says which layer holds today's machine up, and why. Ask for more answers, widen the road at the Package, or lower the voltage at the Switch, and see what that did to the whole machine. Go far enough and the problem moves. Its speed comes within a tenth or so of a real one.
- **Change the machine.** "What if the memory could add?" One layer changes, and that forces the next to: only answers, so 16 banks, so no road, but 3 times slower. Both race by one law, judged by speed and by the energy of a word. Neither always wins, and the faster one is not always the one that takes less.
- **Go in.** At Chip, Block, Gate, Switch and Atom the dial goes from the plate to the real thing, and on to the idea. It is the same chip and the same gate, and the story of one word goes along. At the Block one adder rises out of the city and does the sum you set, carry by carry. Point at anything and it says what it is; lower the voltage and chips go dark.
- **Follow the heat.** Take it through every place: the world goes quiet, and heat shows where the engines say it is made.
- **Meet a question.** One of seventeen big questions stands over each picture, another each time you come, and what you are doing can bring one up. It opens out of the picture onto one you move by hand, with a challenge an engine judges, and never an answer. The layer stays in sight below it, and is the way back.
- **Read it.** "Read on" opens the whole stack as one document, a chapter for each layer, at the place you are. One even sheet, the picture a plate beside the words; scrolling it is travelling.
- **Come back.** Every place has an address to hand on, such as `#gate-idea`. Each visit has another batch of 240 chips; `?batch=7` brings one back.
- **Find it.** Press `/` and type; or choose "Somewhere else" and see.

**Translate it:** copy `words/en/` to `words/<language>/`, translate the strings, add the language in `words/index.js`. A place at a time is fine: the rest stays in English.

**Add a machine:** a line in `lab/atlas.js`, its words, its plates, its figures in `engines/wait.js`. The tests say what is missing.

Run it with `npm start` (no build step, nothing to install) and check it with `npm test`.

Cleared on 14 December 2026 to be rebuilt. What was here before is kept on the branch `second-start`.

MIT licence.
