# Inventory

What the old repo ([focusxyz11/open-silicon-lab](https://github.com/focusxyz11/open-silicon-lab), frozen on 13 December 2026) and the branch `before-zero` hold, and where each part goes. Paths are in the old repo unless marked `before-zero`.

The verdicts are a **Proposal** (the architecture doc, 12 December 2026): **Keep** (port as it is, simplified to the new structure), **Rebuild** (keep the idea and the model, redraw it in the levels), **Later** (after the first build), **Leave behind** (its engine or data may stay; the view goes). Nothing is ported in bulk: a part comes across when a place needs it, as an issue that names its old paths.

## Pictures and worlds

| What | Where | Verdict | Goes to |
| --- | --- | --- | --- |
| The dive: one continuous zoom from a data centre to the atom | `src/v2/dc3d.js`, `pcb3d.js`, `board3d.js`, `chip3d.js`, `gate3d.js`, `switch3d.js`, `atom3d.js`, `wafer3d.js` | Rebuilt in part (13 Dec): places inside places, the chip holding the switch (`kit/app.js`); the rungs above the chip still to come | the assembled machine, zoom, the Real level |
| The shared 3D kit: one renderer, light, materials, labels as HTML | `src/v2/kit3d.js`; `before-zero`: `stage/` | Ported (13 Dec): renderer, materials by role, shapes, labels | `kit/` |
| Your stack, the blueprint look (Fable, 26 November) | `docs/prototypes/stack/` | Keep the look | the pulled-apart pose; a candidate for Cutaway |
| One world, one camera (28 November) | `docs/prototypes/one-world/` | Reference | the camera rig |
| The switch benchmark at five levels | `before-zero`: `sandbox/benchmark-switch/` | Reference | what to avoid: one look at every level |
| Studio and the fab line: as designed, as made | `src/v2/studio/`, `docs/prototypes/studio-fab/` | Rebuild | time run on the object |
| The factory at five levels and the real bay | `src/v2/fab5/`, `src/v2/fabbay.js`, `docs/prototypes/fab-next/` | Rebuild | the fab place, one style per level |
| Parts acting together | `src/v2/together/`, `src/v2/swarm.js` | Later | the time and count settings |
| Flights to places, the map, the relief | `src/v2/phone3d.js`, `phone3d-flight.js`, `car3d-flight.js`, `map3d.js`, `relief3d.js` | Later | the surroundings; the island |
| Hold, its cards, the station map, the blueprint page | `src/v2/hold*.js`, `src/v2/stations.js`, `src/v2/blueprint.js` | Leave behind | a lens at most |
| Level views, labs and growers | `src/v2/levels/`, `src/v2/labs/` (45), `src/v2/growers/` | Leave behind | their engines stay |

## Engines

111 pure models in `src/engines/`, each with tests in `tests/`, grouped by the place they serve.

| Place | Engines | Verdict |
| --- | --- | --- |
| Atom and materials | crystal, dope, substrate, settle | Keep |
| Switch | switch (Invent a transistor) and levelmodel, by way of `before-zero`'s `places/switch/engines/` | Ported (13 Dec) with their tests, as swing, toy, invent, sky130 and copies |
| Switch, still to port | switch's invented material, front and ledger | Keep |
| Chip's physics floor | floor (Landauer, Carnot, light), for the chip | Ported (14 Dec) with its tests, as `engines/floor.js` |
| Gate and logic | tinychip, cells, latch, rules, verilog, timing | Keep |
| Block | alu, design, bench, placer, floorplan, clockpower | Keep |
| Core | core, corearch, riscv, rvpuzzles | Keep |
| Chip | chip, chiprecord, lineage, dark, dies, xray, tiers, life | Keep |
| Machine | machine, arch, spec, speclevels, aichip, aibuild, aiserve | Keep |
| New ways to compute | paradigms, pbitnet, mesh, strands, grover, analog, sensor | Keep |
| Making | fab, fabsteps, fabkit, fabline, litho, etch, fabloop, fabway, fabworld, fabbay, stations, supply | Rebuild into the fab's levels |
| Many over time | together, together-chip, together-machine, together-mind, together-world, population, swarm, generations, world | Later |
| The core questions' challenges | automaton, halt, body, emerge, fixedfluid, mortal, thousand, time, bits, budget, errors, redundancy, vote, nandsearch, evolve, search, scaling, work, tune, trigger | Keep, as challenges at their places |
| Checking and the community | reality (Yosys), verdict, sensitivity, ledger, api (the open port), poster, bet, experiments | Later |
| The old site's navigation | focus, way, path, stacklens, lens, frame, levels, turns, thread, calls, join, ripple, weave, build, listen, blueprint, stationmap | Leave behind; path's carry is rebuilt in the stack |

## Data

| What | Where | Verdict |
| --- | --- | --- |
| 359 sourced industry facts, in five kinds, with check dates | `src/data/facts.json` | Ported (13 Dec): `engines/data/facts.json`, read by id through `engines/data/facts.js` |
| 159 sources | `src/data/sources.json` | Keep |
| The core questions' wording | `src/i18n/en/core.json` (`home.q.*`, `field.perfect.q`) | Ported as written (13 Dec): `kit/questions.js` |
| The questions from the field: who asked, what opened | `src/data/questions.js` | Keep |
| Marked guesses with ranges | `src/data/fidelity.js` | Rebuild as marks shown on screen |
| Translations | `src/i18n/` | Leave behind: English while building |

## Tests and documents

- 165 test files in `tests/`. Each engine's tests come across with it.
- About 15 MB of documents in `docs/`. Left behind; `docs/DECISIONS.md` stays as history. Worth reading before a design task: `docs/reviews/art-direction.md` and `docs/reviews/transitions.md`.

## How a part is ported

1. An issue names the place that needs it and the old paths.
2. The code comes across simplified to the new structure: an engine follows the engine contract (inputs and outputs with unit, range, and measured or modeled), a scene draws in its level's style set.
3. Its tests come with it; every industry figure keeps its source and date.
4. The pull request lists what was dropped.
