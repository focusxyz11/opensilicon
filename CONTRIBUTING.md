# Contributing to Open Silicon

The rebuild aims much higher than the lab it replaces, from every perspective. This file is the bar every change clears and the rules for what can be built. It holds the same for people and for AI sessions.

## The bar

A pull request merges only when it clears every line that applies to it. "Almost" does not merge.

**Design**

1. **At the standard of a modern game,** or of a site that wins design awards. If it isn't there yet, it isn't shown.
2. **One continuous world.** Nothing cuts to another view. Every move, every change of level, eases.
3. **One level, one style.** A place uses its level's style set from `kit/styles.js` and nothing else: no colour, light or type of its own.
4. **The picture explains.** Words are short captions on or beside the thing: no side panels, no corner windows, no step-by-step guides, no wires from text to picture.

**Truth**

5. **Every number comes from an engine or a sourced fact,** with its unit, its valid range, and how true it is. Every industry figure is a fact in `engines/data/facts.json`, named by id, with its source and the day it was checked; the number links to its source on screen.
6. **Every bend is shown.** A level that bends size, count or time says on screen what it bent and by how much.
7. **Nothing a level gave up sneaks back.** No electrons at Real, no chip shape at Idea.
8. **A challenge is judged by an engine,** with its trade-offs, never by where a dial stands.

**Craft**

9. **Built from the real thing.** True dimensions first, then a parts list with the parts a specialist would expect to see. At four times the zoom, every region still has something true to find.
10. **Nothing floats, nothing passes through anything.** Every part rests on, or is held by, another.

**Code**

11. **Pure engines with tests;** one renderer for the whole world; plain ES modules, no framework, no build step.
12. **Smooth on a typical laptop:** 60 frames a second as the aim, never below 30. The phone gets a simpler version on purpose.
13. **`npm test` is green,** and no test was weakened to make it so.

**Review**

14. **Anything seen comes with screenshots** in the pull request: desktop and phone, every level the change touches, and a close-up.
15. **Side by side.** The screenshots sit next to the same level of another place, and next to the reference for that level in [docs/LEVELS.md](docs/LEVELS.md). If they don't look like one lab, it doesn't merge.

## What can be built

- **Only what the owner decided.** Every section of [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/LEVELS.md](docs/LEVELS.md) is marked Standard, Proposal or Open. Build on Standard; discuss the rest on its issue; never settle it in code.
- **Nothing outside the structure.** A change is a place, an engine, a level's style or a challenge. Anything else waits in `sandbox/` until it fits.
- **Port, don't reinvent.** The old lab has 111 engines and a lot of good design; [docs/INVENTORY.md](docs/INVENTORY.md) says where each part goes.
- **Connect, don't add.** No new visual system, ever.
- **Rules live in tests,** not in documents. A rule that matters gets a test.

## How a change flows

1. A concept or a standard is discussed with the owner; an open one is an issue from the **To discuss** form. A choice with a reversible default uses **To decide**.
2. Build work is an issue from the **Task** form: the slot it fills, the files and what each draws or computes, what it ports, what it waits on, and Done-when lines a test or a screenshot can check. It is built once it is labelled `spec-ready`.
3. The pull request does one thing, closes its issue, and clears the bar above, screenshots included.
4. The owner merges. Sessions never merge their own work from a chat.

## Layout

```
docs/      the direction: architecture, levels, decisions, inventory
engines/   pure models with units; every number comes from one
kit/       the stage, the camera, the dials and one style set per level
places/    one folder per place: the switch, the gate, the chip, the fab...
sandbox/   ideas waiting for a slot
tests/     the rules, as tests
```

## Checks

```sh
npm test         # the structure, the styles, the dials, the camera, every engine and place contract
npm run smoke    # every place at every level in headless Chrome: no errors (needs Playwright; CI runs it too)
npm run shots    # the same, saving desktop and phone screenshots to shots/ for the pull request
npm run hero     # the README picture, taken from the stage itself
```

## Making a place

Copy the reference, `places/switch/`, and list the new folder in `places/index.js`. The contract is in `kit/place.js` and its test in `tests/stage.test.js`: a place builds its one object from the kit's shapes and materials by role, reads the dials and level weights every frame, and puts its words in the frame. A place that holds a smaller one names it in `slots` (where it sits, at what scale), and the stage zooms from one into the other; a place declares the levels drawn for it so far in `levels`. It declares its one control and its challenge; the stage draws the control and runs the challenge with its engine as judge, so a challenge can't be judged by a dial's position. It never names a colour, moves the camera or touches the page. Its sizes live in a file of their own, each with its source.
