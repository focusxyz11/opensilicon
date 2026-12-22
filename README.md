# Open Silicon

An open lab where you take today's computer apart and invent the next one, in one continuous world.

**Most important:** invent (next-generation computer architecture is the point) · the architecture (one machine in one world, explored in ways that ease) · levels of visualization (the design system, one style per level).

- **The core:** [Open Silicon: the core](https://claude.ai/artifact/LMV2xSghYKN3jKjpKMPSy1), one page. Earlier rounds are kept apart, for reference only.
- **The system:** [the canvas](https://claude.ai/artifact/NarqeqL5brvDR1kUoshnNk), one picture.
- **The earlier lab:** [cc.opensilicon.cc](https://cc.opensilicon.cc), a source to port from.

![The switch at four levels of visualization: Real, Cutaway, Larger than life, Idea](.github/assets/switch-levels.webp)

![The way down: 240 chips, one of them, its blocks, the top wires, one piece of the wiring cut open with the supply lit through it, the lowest wires over the switches](.github/assets/zoom-down.webp)

![Reading: the same dive as a page, the world travelling with the text](.github/assets/reading.webp)

![The gate at four levels of visualization](.github/assets/gate-levels.webp)

**What is built:** [the map](MAP.md), which the lab writes itself.

- **Touch it.** Point at anything and it says what it is; click a chip to go into it, a layer to travel to it, a gate to flip it. Lower the voltage and chips go dark.
- **Follow the heat.** Take it through every place: the world goes quiet, and heat shows where the engines say it is made.
- **Meet a question.** Big questions wait in the pictures as small marks. One opens on a picture you move by hand, with a challenge an engine judges, and never an answer.
- **Read it.** "Read on" opens your own page, made of the places you went, in your order. Scrolling it is travelling: the words change sides, the picture gives way.
- **Come back.** Each visit begins somewhere else, with another batch of 240 chips. `?batch=7` in the address brings one batch back.
- **Find it.** Press `/` and type; or choose "Somewhere else" and see.

**Translate it:** copy `words/en/` to `words/<language>/`, translate the strings, add the language in `words/index.js`. A place at a time is fine: the rest stays in English.

Nothing else is built until this passes.

Run it with `npm start` (no build step, nothing to install) and check it with `npm test`.

Cleared on 14 December 2026 to be rebuilt, one slice first. What was here before is kept on the branch `second-start`.

MIT licence.
