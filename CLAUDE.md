# Open Silicon — notes for Claude

The clean rebuild of focusxyz11/open-silicon-lab ("the old repo"). It replaces the old site once it is better. **Nothing new is designed here: existing resources are organized.** Read README.md first; it is the whole rulebook.

## The rule
**One level, one visual system. One row, one place. A question is a light across cells.** Nothing outside the grid. The island is not part of the grid: it is a game of its own over everything, built last; build nothing for it now.

- Levels and their systems: `kernel/levels.js` (Principle → Sketch, Intuition → Dive, Engineering → Stack and challenge, Exact → Real tool, Ensemble → Together). A renderer lives only in `columns/<system>/` and draws its level for every place.
- Places: `kernel/places.js`. A place's own engines, cell content and tests live in `places/<place>/`.
- The grid: `kernel/cells.js`. A cell is `filled` (with `from`: the old routes it ports from), `gap`, or `frontier` (Exact only, a new machine with no real tool yet: drawn as an open job, never a guess). A cell never names a visual system.
- Questions: `kernel/questions.js`; each lights cells across places and levels. Content hangs from questions, never from pages. Never answer a question directly.
- Read the grid through `kernel/grid.js`; nothing keeps its own copy.
- `npm test` enforces all of this, including the folder structure. Never weaken a test to get green; if the rule must change, say so on the issue.

## Adding something
It is one of: a cell filled by its column's system, an engine, a question's light, or a challenge. Anything else goes in `sandbox/<idea>/` until it fits a slot. When you fill a cell, update its state in `kernel/cells.js` in the same PR.

- **A column** replaces the placeholder in `columns/<system>/index.js` and keeps the contract in `stage/contract.js`: `mount(el, ctx) → { update, unmount }`. It draws its level for every place into the one world (`ctx.world.place`, with materials by palette name from `ctx.world.kit`), says one caption (`ctx.caption`), and gets engines only through `ctx`. Only `stage/world.js` makes a renderer; the camera belongs to the stage, and each place stands alone at the centre of the floor (`stage/camera.js`).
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
- `npm run smoke`: open home and every cell in Chrome; must pass before you push.
- `npm start`: serve locally on port 8000.

## The daily loop
- **Day** (the owner, in chat): concept and standards; approves prototypes.
- **Evening** (5:15–8:45 PM New York, Opus): the prototype-and-spec shift. Builds the core prototype in `sandbox/`, finishes the important tasks, and turns the night's tasks into complete specs: the files, what each draws or computes, the cells it fills, every detail settled, Done-when lines a test can check, and a prototype with screenshots for anything seen. Then it labels the task `spec-ready`.
- **Night** (1:30–7:30 AM, Opus): builds **only** `spec-ready` tasks, exactly to the spec. A gap in a spec goes back to the evening, written on the issue; the night never decides a detail and never files new work. When the queue is empty, it stops.
- **Morning:** the report on the plan issue, with screenshots, checked against the design bar (#23).

## Undecided items: who settles what
| Kind | Who settles it | Label | What happens |
|---|---|---|---|
| A detail (a look, a wording, a number, a layout, which reasonable implementation) | the evening, in the spec | none | written into the spec as "Settled (<date>), which can be changed: …"; never asked |
| A choice with a reversible default | the owner; the default if no answer | `to-decide` | numbered options, a recommendation, and "Default if no answer by <the next 1:30 AM> New York time", written once and never moved; when it passes, the evening writes the default into the spec |
| A concept or a standard, or approving a prototype | the owner only | `to-discuss` | nothing that depends on it is built; it is listed under For the owner in every plan until answered |
The owner answers on the issue (an option's number, or words). "Not sure yet" keeps the default and its deadline. The night decides nothing: a gap in a spec is written on the issue and `spec-ready` comes off.

## Merging
The evening and the night merge their own PRs: squash-merge once the `test` check is green and the branch is up to date with main (merge main into it and wait again if not), then delete the branch. Never merge red, never skip a check, and never merge, close or edit a PR the owner opened. A chat session leaves merging to the owner.

## Workflow
Branch, open a pull request, let the `test` check pass, merge as above. Keep PRs focused, one issue each; close it with `Closes #n`. Sizes: `size:small` (words, docs, one data file, or a fix inside one view, under ~100 lines), `size:medium` (one column renderer, one place, or one engine with its tests), `size:large` (shared files beyond additions, or several columns or places). `unblocks` marks what other work waits on: built first. Labels: `task`, `priority`, `spec-ready` (the night may build it), `to-decide`, `to-discuss`, `default-built` (built with its default; the owner can still change it). "Waits for: #n" lines mean wait until #n is merged. Never edit `.github/workflows/` without the owner.

The old repo (focusxyz11/open-silicon-lab) is frozen: read it, port from it, never build there.
