# Open Silicon: notes for Claude

The rebuild of focusxyz11/open-silicon-lab ("the old repo"). README.md is the front door; **CONTRIBUTING.md is the bar every change clears, and the rules for what can be built: read it first.** The old repo is frozen: read it and port from it, never build there.

## Where the direction lives

- `docs/ARCHITECTURE.md` is the direction (the owner, 13 December 2026). `docs/LEVELS.md` holds levels of visualization. `docs/DECISIONS.md` holds every decision with its reason. `docs/INVENTORY.md` says what to port from the old repo.
- Every section is marked **Standard** (the owner's words), **Proposal** (not decided) or **Open** (to discuss). Build only on Standard. Never write a Proposal as if it were decided, and never decide an Open question yourself.
- The living discussion is in three Claude artifacts linked from README.md. When the owner settles something there, write it into the docs and add a dated entry to `docs/DECISIONS.md` in the same pull request.

## The two kinds of visualization

- **Ways of exploring** are how you move, such as the dive (zoom). The dive can work inside any level.
- **Levels of visualization** run from pure concept to the real look. What each level keeps exact and what it gives up is the owner's standard since 14 December 2026: the contract in `docs/LEVELS.md`. Every bend is shown on screen; a level not yet drawn to the bar stays greyed at that place.
- Never mix them, and never let one view serve two levels. The old lab failed by trying to show everything at once: the fab view was neither a good picture of a real fab nor of how making works.
- **One level, one style:** every place at a level uses that level's one style and logic. A place never brings its own colours, light or type.

## Key concepts (the owner's, always)

First principles. Challenge-based: the challenge comes before any explanation, judged by an engine with its trade-offs, never by a dial's position. Visual-first: the picture explains, words are its caption. AI-native: AI computes and explores, people judge and understand. Self-organizing: design only the floor. Next-generation computer architecture is the highest priority. Design must be clear, simple and powerful, at the standard of a modern game, or left out. Desktop first; the phone gets a simpler version on purpose. English only while building.

**Designed like a game** (9 December 2026): one continuous world, continuous zoom, never an abrupt cut to a different view. Real looks never mix with the concept level; concepts, questions, challenges and progress are a layer above the world. Labels are HTML over projected points, never words drawn into a 3D scene.

The owner dislikes: text in a small corner window or side panel, forced step-by-step guides, cartoon looks, wires from text to picture, preset two-option choices, abrupt transitions, long footers.

## How to work

- **The owner discusses concepts and standards, not details.** Settle a detail yourself with the recommended option, write it down as "Settled (date), can be changed", and move on. Never block work on a detail.
- **Connect, don't add.** New work fills an existing slot (a place, an engine, a level's style, a challenge). Anything else goes in `sandbox/<idea>/` until it fits. No new visual system, ever: there are enough design resources; the job is organizing them.
- **Port, don't reinvent.** Before writing an engine or a scene, check `docs/INVENTORY.md` and the old repo. Bring code across, simplify it to the new structure, keep its tests, and keep every industry figure's source and date.
- **Rules live in tests.** `npm test` must pass. Never weaken a test to get green; if a rule must change, say so on the issue for the owner.
- **Keep it short.** README.md under 80 lines and free of rules, this file under 100, `docs/` four files, DECISIONS.md under 600 lines. Condense; don't add documents.
- **Show your work.** Anything seen goes into its pull request with screenshots, as CONTRIBUTING.md asks. Look at every screenshot you make before you call it done.

## Undecided items

| Kind | Who settles it | Label |
| --- | --- | --- |
| A detail (a look, a wording, a number, a layout) | the session, with the recommended option, written down | none |
| A choice with a reversible default | the owner; the default if no answer by its deadline | `to-decide` |
| A concept or a standard, or approving a prototype | the owner only; nothing that depends on it is built | `to-discuss` |

"Not sure yet" is a valid answer: it keeps the default.

## Pull requests

Branch `claude/<topic>`, one topic per pull request, the bar in CONTRIBUTING.md cleared, `npm test` green, `Closes #n` where an issue exists. A chat session leaves merging to the owner. Never edit `.github/workflows/` without the owner's yes. Labels: `task`, `plan`, `priority`, `spec-ready`, `to-decide`, `to-discuss`, `size:small|medium|large`.

## Code

Defaults carried from the first rebuild (9 December 2026); they can change. Plain ES modules, no framework, no build step. Engines follow `engines/contract.js`: pure, headless, every input and output with its unit, range, and whether it is measured or modeled. One renderer for the whole world. Colours only in `kit/styles.js`, one set per level; the levels only in `kit/levels.js`; every way of exploring is a dial in `kit/dials.js` that eases, never a cut. A place follows `kit/place.js`; `places/switch/` is the reference to copy. `npm run shots` saves every place at every level, desktop and phone, for the pull request.
