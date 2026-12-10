# Decisions

The owner's decisions, newest first, one short entry each: what was decided and why. Decisions from before the rebuild are in the old repo's `docs/DECISIONS.md` (focusxyz11/open-silicon-lab). This file stays under 600 lines (`tests/structure.test.js`): when it nears that, older entries are condensed into one line each.

## 9 December 2026 (night): the island comes last

- **The island is a system of its own, built last:** a game over everything (a gamification layer), once the places and levels it joins all work. It is not the board the places stand on, and nothing is built for it now. Your own island in a shared sea stays its later form.
- **The placeholder island is deleted,** so it cannot shape later design. Each place stands alone at the centre of the world's floor; home opens the switch; the place name at the top lists the places.
- **No separate system for each prototype:** a prototype builds on the core system in `stage/`, and what it proves moves into the core.

## 9 December 2026 (evening): the daily loop, spec first

- **The evening prototypes and specifies; the night builds only what is specified.** A task is `spec-ready` when its spec settles every detail and, if it is seen, its prototype has screenshots checked against the design bar. The night builds nothing else, and stops when the queue is empty. So that this time it succeeds: no detail is decided while building.
- **Both shifts run on Opus** at the beginning of the rebuild.
- **The evening builds the core prototype first:** tonight, the design benchmark (#23), which the owner approves in a day session.

## 9 December 2026 (afternoon): design first, and the domains

- **Start over on the whole project, not from zero.** Concept, content, engines, design and workflow are all reconsidered from the beginning; what the old repo already has is reused wherever it holds up.
- **Design comes first** (#23). The old site drew one switch in four styles and wrapped every picture in text panels. One place, the switch at all five levels entered from the island, is designed to the full standard in a day session with the owner; it becomes the design reference. The tasks that draw wait for it; the tasks that draw nothing go ahead.
- **The domains:** `opensilicon.cc` is the new site (this repo); `cc.opensilicon.cc` keeps the old one live.

## 9 December 2026: the rebuild

- **A new repo, built beside the old one, replaces it once better.** The old lab had about ten overlapping ways of organizing (grid, faces, places, turns, rungs, levels × parts, lenses, kinds of view, modes, moves), 111 engines, and 900 KB of documents. Each iteration had added a system. The old repo is frozen: read it, port from it.
- **Nothing new is designed; existing resources are organized.** The visual systems already span pure concept to the real world.
- **The rule:** one level, one visual system; one row, one place on the island; a question is a light across cells. Principle → Sketch, Intuition → Dive, Engineering → Stack and challenge, Exact → Real tool, Ensemble → Together.
- **The island is the board.** Every picture shows it, at some zoom and some level; the visitor designs on it the way they would design a next-generation computer.
- **The core questions connect everything.** A question lights cells across places and levels; content hangs from questions, never from pages.
- **Later: your own island in a shared sea.** Neighbours' architectures visible across the water, compared by the ledger. First the basic structure and the first loop: Hold → the island → one challenge → your result beside others'.
- **Designed like a game** (from the old repo, #1267): one continuous world, continuous zoom; real looks in the world, the concept level as a layer above it.
- **Rules live in tests, not documents** (the lesson of the old repo): the grid, the column and engine contracts, the folder structure, one style, and short documents are all checked by `npm test` and the browser check.
- **The shifts build; the shifts only port.** The evening and night sessions build the issues and merge green PRs. New work comes from the inventory of the old repo and the grid's gaps, never from new ideas the shifts invent.
