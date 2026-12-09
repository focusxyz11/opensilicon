# Open Silicon

An open lab for the next generation of computer architecture: face a real challenge first, see it from pure concept to the real world, and compare your design with everyone else's.

This repo is the clean rebuild of [open-silicon-lab](https://github.com/focusxyz11/open-silicon-lab). The old site stays live until this one is better, and then this one replaces it. **Nothing new gets designed here: existing resources get organized.**

## The rule (the whole rulebook)

**One level, one visual system. One row, one place on the island. A question is a light across cells.**

|              | Principle | Intuition | Engineering         | Exact     | Ensemble |
|--------------|-----------|-----------|---------------------|-----------|----------|
| **System**   | Sketch    | Dive      | Stack and challenge | Real tool | Together |
| **Judge**    | Does physics allow it? | Can you see how? | Does it beat today? | Does a real tool agree? | Does it survive many over years? |

- **Places** are the rows: atom, switch, gate, block, chip, fab, and the flagship's machines (today's core as the bar, spiking neurons, compute in memory). Each place sits on the island.
- **Levels** are the columns. Each column is drawn by exactly one visual system, the same for every place. Moving between levels keeps the same object on the stage and sharpens it, with no jump to another page.
- **Questions** (the seventeen core questions) are lights. A question connects the cells it lights, across places and levels. All content and design hangs from a question, not from a page. A question is never answered directly.
- **Engines** compute; every input and output states its unit, its valid range, and whether it is measured or modeled.
- **The ledger** records every verdict, credited. Standings come from verdicts alone.

## Adding something

Something new is one of: a place's cell (filled by its column's system), an engine, a question's light, or a challenge. If it is none of these, it stays in `sandbox/` until it is. If ideas keep fitting nowhere, the rule gets a new numbered version at the two-week review, with a written reason.

## Where things are

```
kernel/     the grid as data: places, levels, cells, questions, the engine contract (draws nothing)
stage/      the one stage: the address, the layer above, the column contract
columns/    sketch, dive, stack, real, together (one renderer each, one contract)
places/     one folder per place: its engines and cell content
island/     the home: places on the island, zoom = scale
assets/     the one style (tokens.css: every colour and typeface)
sandbox/    prototypes and brainstorms, anything goes
```

`#/` is the island; `#/<place>/<level>` is a cell. `npm test` checks the rule; `npm run smoke` opens every cell in Chrome.

Plain ES modules, no framework, no build step. English first.

## Next step

The first loop a newcomer meets: Hold → the island → one challenge → your result on the ledger beside other people's. Later: your own island in a shared sea, with your neighbours' architectures visible across the water.
