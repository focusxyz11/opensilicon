# Decisions

The owner's decisions, newest first: what was decided and why. Only decisions go here; proposals stay in their documents until the owner settles them. Before the rebuild: the old repo's [docs/DECISIONS.md](https://github.com/focusxyz11/open-silicon-lab/blob/main/docs/DECISIONS.md) (9 November to 9 December 2026).

## 14 December 2026

- **The lab is one machine, and its main thread is take it apart, then invent** (#33). Pulled apart, the machine is the stack of rungs (atom, switch, gate, block, chip, package, machine, mind), each a place inside the next, as the chip already holds the switch; assembled, it is the real thing at true size. The thread: something is failing, take it apart, change it, hit a wall, invent, join the landscape. The landscape of every machine is the community's home, with the island at its top, built last. Why: it opens the rungs between and above the chip, each built the way the chip holds the switch.
- **The levels of visualization are decided** (#32). The precision contract is adopted as it is: each level is exact about one kind of truth (Real: how it looks; Cutaway: what it is made of and how it is arranged; Larger than life: what happens; Idea: why it must be so), and everything else is bent on purpose or given up. Every bend is shown on screen, always. Every place gets all four levels in the end, never a weak one; a level not yet drawn to the bar stays greyed there. Many over years is not a level: it lives in the time and count settings and in the challenge. The names stay: Real, Cutaway, Larger than life, Idea. Why: the switch and chip prototype showed each answer working on screen.
- **The exploration system is approved** (#34): one stage and one object in focus; every way of exploring and the level itself are dials that ease, never a cut; a frame of words around the picture (a question, one number with how true it is, one control, break it).
- **Places inside places are approved** (#43): a place names the smaller place it holds, and one zoom runs from one into the other at the same camera pose. The next rungs are built the same way.
- **The browser check runs on every pull request** (#44). Why: a pull request that breaks a picture can't pass, whoever opened it.
- **At Real, the dive goes down through the real gaps** (#60). Going from the chip down to the switch at Real, the camera descends between the wires, where the real chip has room: nothing thins, fades or is cut away at Real, and the zoom stays one smooth move. To see the wiring as structure, you open it (Cutaway) or pull it apart. Why (the owner, choosing it over wires thinning as you pass and over Real stopping at the top metal): Real is exact about how it looks, so its path down has to be true too.
- **The chip gets its other two levels next:** heat at Larger than life (#58) and the physics floor at Idea (#59), marked ready for the night; each is left open for the owner to see the screenshots before it merges.
- **The night session starts again, from tonight.** Why (the owner): "We should also start the night session tonight."

## 13 December 2026

- **The basic framework is finished in one long run, not grown through issues.** Sourced facts, challenges judged by an engine, time from one flip to years, and places inside places with one continuous zoom, each as its own pull request. The issues filed earlier stay as the record and are closed by those pull requests. Why (the owner): "We should have a long run to have the basic framework instead of working on github issues."
- **The basic framework is built in one long run, before work goes through issues.** The stage and the switch, as the reference place every later place copies, at all four levels; then the browser check and the issue templates. What they build on (#32, #34) is still a proposal: the switch is its working prototype, to approve or change. Why (the owner): "Now it's a bit risky to start from zero to build frameworks through only issues."
- **A higher standard for the new project, from every perspective.** The bar every change clears is written in CONTRIBUTING.md (design, truth, craft, code, review, with screenshots), and every pull request ticks it. Why (the owner): "We should make a much better project than the previous one for every perspective."
- **The README is the front door, not a rulebook.** It shows what the lab is, with a real picture drawn from the lab's own styles and engine; the rules live in CONTRIBUTING.md and in the tests. Why (the owner): the first README and its diagram were "very bad", and "the rules shouldn't be written there".
- **The framework comes first in code, then work goes through pull requests.** Why (the owner): "We should have the framework and then start to work through PR."
- **Start building the new repo now.** Organize everything to rebuild the structure; the main framework and its documents are the direction; the old repo stays the reference. This pull request is the first step: the four documents, the inventory and the structure tests. Why: the framework now exists on paper, so the structure can follow it.
- **Levels of visualization get a document of their own,** with the owner's standard, proposals and open questions kept apart. For each level the key question is how precise it is and what it has to compromise. Why (the owner): "Otherwise, we fall again trying to show everything, and fail." Not yet agreed: "I don't think we are on the same page yet."
- **One level, one style.** Consistency means the same style and the same logic at the same level of visualization, used by every place at that level. Why: the old problem was different styles and different logic everywhere; the switch alone was drawn in five styles by five views.
- **A continuous exploration experience and a consistent style,** learning from [Anatomy](https://github.com/wheresryan22/anatomy) and [Machine Skill](https://github.com/AirsupHQ/machine-skill) without copying them. Why: both keep one object on one stage and never switch to another view.
- **The discussion restarts from two artifacts only:** the architecture doc (second round) and the architecture whiteboard. One chat per topic, each ending with a handoff. Why: long chats and too much history risked losing what matters.

## 10 December 2026

- **Start over from zero.** Everything in this repo was deleted (the earlier state is on the branch `before-zero`); the framework comes first, then issues; the site points back to cc.opensilicon.cc for now; the evening and night sessions pause until the framework exists. Why (the owner): "the site is nothing now"; aim really high.
- **Two kinds of visualization, named apart:** ways of exploring (how you move, such as the dive) and levels of visualization (how much of the real thing a picture keeps). Why: views tried to do several kinds of things at once.
- **"Diagram" cannot name a level,** and Concept, Diagram, Model, Real was rejected ("doesn't work at all"). Why: every level has its looks, parameters and diagrams; levels differ in whether size is true or bent.

## 9 December 2026 (still standing from the first rebuild)

- **A new repo, built beside the old one, replaces it once better.** The old repo is frozen: read it and port from it, never build there.
- **Nothing new is designed; existing resources are organized.** Why: the old lab has enough design and content; it lacked one structure that stayed put.
- **Designed like a game** (old repo #1267): one continuous world, continuous zoom, real looks never mixed with the concept level, which is a layer above.
- **The island is a system of its own, built last,** once everything it joins works.
- **Rules live in tests, not documents.** Why: every session of the old repo had to read 15 MB of documents.
- **The daily loop:** the evening session prototypes and writes complete specs; the night builds only `spec-ready` tasks; both on Opus at the start. Paused since 10 December until the framework exists.
- **Domains:** opensilicon.cc is this repo's site; cc.opensilicon.cc keeps the old one.
- Replaced since: "one level, one visual system" (Sketch, Dive, Stack, Real tool, Together), replaced on 10 December; "the island is the board", replaced the same night.
