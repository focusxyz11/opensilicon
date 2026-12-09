# Open Silicon — notes for Claude

The clean rebuild of focusxyz11/open-silicon-lab ("the old repo"). It replaces the old site once it is better. **Nothing new is designed here: existing resources are organized.** Read README.md first; it is the whole rulebook.

## The rule
**One level, one visual system. One row, one place on the island. A question is a light across cells.** Nothing outside the grid.

- Levels and their systems: `kernel/levels.js` (Principle → Sketch, Intuition → Dive, Engineering → Stack and challenge, Exact → Real tool, Ensemble → Together). A renderer lives only in `columns/<system>/` and draws its level for every place.
- Places: `kernel/places.js`. A place's own engines, cell content and tests live in `places/<place>/`.
- The grid: `kernel/cells.js`. A cell is `filled` (with `from`: the old routes it ports from), `gap`, or `frontier` (Exact only, a new machine with no real tool yet: drawn as an open job, never a guess). A cell never names a visual system.
- Questions: `kernel/questions.js`; each lights cells across places and levels. Content hangs from questions, never from pages. Never answer a question directly.
- Read the grid through `kernel/grid.js`; nothing keeps its own copy.
- `npm test` enforces all of this, including the folder structure. Never weaken a test to get green; if the rule must change, say so on the issue.

## Adding something
It is one of: a cell filled by its column's system, an engine, a question's light, or a challenge. Anything else goes in `sandbox/<idea>/` until it fits a slot. When you fill a cell, update its state in `kernel/cells.js` in the same PR.

- **A column** replaces the placeholder in `columns/<system>/index.js` and keeps the contract in `stage/contract.js`: `mount(el, ctx) → { update, unmount }`. It draws its level for every place into the one world (`ctx.world.place`, with materials by palette name from `ctx.world.kit`), says one caption (`ctx.caption`), and gets engines only through `ctx`. Only `stage/world.js` makes a renderer; the camera and the island belong to the stage.
- **An engine** goes in `places/<place>/engines/<name>.js`, follows `kernel/engines.js` (inputs with unit, range and default; outputs with unit and measured or modeled), and is listed in `places/<place>/index.js`. `places/switch/engines/swing.js` is the example.
- **Style** only through the variables in `assets/tokens.css`; a new colour or typeface is named there first.

## Lessons from the old repo (each is now a test)
- Each view grew its own shell and look → one stage, one column contract, colours only in the tokens.
- Engines in many shapes, some duplicated → one engine contract; every engine runs headless at its levels.
- Rules in 900 KB of documents → rules in tests; README ≤ 80 lines, CLAUDE.md ≤ 100, at most 4 docs.
- One topic spread over six folders → one folder per place, one per column.
- Shifts filed new ideas faster than the design could hold them → shifts only file port tasks from `docs/INVENTORY.md` and the grid's gaps.
- Bugs only a browser sees → `npm run smoke` opens every cell in Chrome on every PR.

## Porting from the old repo
Port what exists; do not redesign it. Each issue names the old paths. Clone the old repo read-only beside this one. Bring code across into the column or place it belongs to, simplify it to the new structure, and drop what the grid has no cell for (list it in the PR). Industry figures keep their source and date.

## Key concepts (the owner's, always)
First principles; challenge-based (the challenge comes before any explanation, judged by an engine with its trade-offs, never by a dial's position); visual-first (the picture explains, words are its caption); AI-native (AI computes and explores, people judge and understand); self-organizing (design only the floor). Next-generation computer architecture is the highest priority. Design must be clear, simple and powerful, at the standard of a modern game, or left out. Desktop first; the phone gets a simpler version on purpose.

**Designed like a game** (the owner, 9 December 2026, old repo #1267): exploring is one continuous experience, as in a 3D game, never broken abruptly into a completely different view; zooming in is continuous. The world shows real looks only, and the concept level never mixes into it: concepts, lenses, challenges and progress are a layer designed above the world, in the scene's own style, never objects standing in it. No new visual system and no prototype of one. Labels are HTML over projected points, never words drawn into a 3D scene. On the picture, questions are met one at a time.

The owner dislikes: text in a small corner window or side panel, forced step-by-step guides, cartoon looks, wires from text to picture, preset two-option choices, abrupt transitions, long footers.

## Code
Plain ES modules, no framework, no build step. English only for now. Engines are pure and run headless in tests; every input and output states its unit and valid range, and whether it is measured or modeled.

## Commands
- `npm test`: must pass before you push.
- `npm run grid`: print the grid and each cell's state.
- `npm run smoke`: open the island and every cell in Chrome; must pass before you push.
- `npm start`: serve locally on port 8000.

## The daily loop
- **Day** (the owner, in chat): concept and standards; approves prototypes.
- **Evening** (5:15–8:45 PM New York, Opus): the prototype-and-spec shift. Builds the core prototype in `sandbox/`, finishes the important tasks, and turns the night's tasks into complete specs: the files, what each draws or computes, the cells it fills, every detail settled, Done-when lines a test can check, and a prototype with screenshots for anything seen. Then it labels the task `spec-ready`.
- **Night** (1:30–7:30 AM, Opus): builds **only** `spec-ready` tasks, exactly to the spec. A gap in a spec goes back to the evening, written on the issue; the night never decides a detail and never files new work. When the queue is empty, it stops.
- **Morning:** the report on the plan issue, with screenshots, checked against the design bar (#23).

## Workflow
Branch, open a pull request, let the `test` check pass. The scheduled shifts (evening and night) merge their own green PRs and never a red one; a chat session leaves merging to the owner; nobody ever merges, closes or edits a PR the owner opened. Keep PRs focused, one issue each; close it with `Closes #n`. Sizes: `size:small` (words, docs, one data file, or a fix inside one view, under ~100 lines), `size:medium` (one column renderer, one place, or one engine with its tests), `size:large` (shared files beyond additions, or several columns or places). `unblocks` marks what other work waits on: built first. The owner discusses concepts and standards, not details: settle a detail with the recommended option and write it on the issue. Labels: `task` (ready to build), `priority`, `to-decide` (a prepared choice with a reversible default you may take), `to-discuss` (no default; do not build). "Waits for: #n" lines mean wait until #n is merged. A `to-decide` with no answer from the owner by the start of the next night is built with its default, noted on the issue, and labelled `default-built`. Never edit `.github/workflows/` without the owner.

The old repo (focusxyz11/open-silicon-lab) is frozen: read it, port from it, never build there.
