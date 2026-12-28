# Open Silicon, for Claude

Direction: the core and the board in README.md. Built: MAP.md. Next: issue #87. Wrong: #88.

- **Invent comes first:** next-generation architecture is the point.
- **One stack:** today's computer, memory that adds, then the visitor's own, each judged first.
- **The owner decides concepts;** settle details yourself, say so. Merging is theirs unless #87 says so.

## One home for each thing

| What | Where |
| --- | --- |
| Every place, level, big question, and what can be followed | `lab/atlas.js` |
| Every visible word | `words/<language>/`, things in its `stories/` |
| What can be looked at | `lab/things.js` |
| Every number | `engines/`, sourced in `engines/data/facts.js` |
| A slider; who needs a machine; a fault | `lab/sliders.js`, `needs.js`, `cases.js` |
| A machine | `lab/machines.js`, `words/en/<id>.js`, `places/stack/<id>.js`, `engines/wait.js` |
| The plates; a place inside; a question, its card | `places/stack/`, `places/<place>/`, `questions/`, `cards/` |
| How a level looks, shared parts | `kit/` |

Everything has an address: `gate/idea`, `gate/idea.beam`, `gate/real+heat`, or `gate/stack~adds` in another machine. Read this page, the atlas, its words, its folder; no more.

- **The stack is the home, the map and the guide.** Every layer has one shape: a line, a plate with named parts, one way down, questions, a chapter. Only a drawing, a machine or a question may be added.
- **One word joins the layers, inside too:** each says what it `takes` and what the next one is in it (`down`). In another machine they are a chain of reasons.
- **Nothing hurries.** One layer moves at a time; a far one is reached over the whole; a change is one wave down.
- **Up and down is where; the dial is how it is drawn.** The one guide is the problem: it moves when the work changes.
- **No way is laid out:** no tour, no progress bar.
- **No question owns a place.** One at a time, big or small (`lab/stuck.js`), stands over the picture. Never answer one. All of them only at `#questions`.
- **Words never live in a corner:** a caption under the picture, a story beside it, a page of one even sheet.
- **One law judges every machine,** and none always wins. What a visitor makes is an idea, never Real.
- **The level is always named, a guess always marked** (`guess` in the words, shown with ≈).
- **Never a new document:** change the thing itself, then `npm run map`.
- **A new rule is a new test;** else the owner judges it.
- **Replace, never add beside.**

Check: `npm test`, `npm run check`, `npm run shots`.
