# Open Silicon: notes for Claude

The direction is the core document and the board linked from README.md. What is built is in MAP.md; the lab writes it.

- **Invent comes first:** next-generation architecture is the point.
- **One stack, every scale:** today's computer, then memory that adds, then the visitor's own. The owner judges each before the next.
- **Keep documents brief:** what matters now.
- **The owner decides concepts;** settle details yourself and say so. Merging is the owner's.

## One home for each thing

| What | Where |
| --- | --- |
| Every place, level, big question, and what can be followed | `lab/atlas.js` |
| Every visible word | `words/<language>/<place>.js` |
| Every number | `engines/`, and sourced facts in `engines/data/facts.js` |
| The eight plates of the stack | `places/stack/` |
| Another machine | `lab/atlas.js`, `words/en/<id>.js`, `places/stack/<id>.js`, `engines/wait.js` |
| A place drawn inside, and a question's picture | `places/<place>/`, `questions/<id>.js` |
| How a level looks, and all shared parts | `kit/` |

Everything has an address: `gate/idea`, or `gate/stack~adds` in another machine. Read this page, the atlas, its words and its folder; no more.

- **The stack is the home, the map and the guide.** Every layer has one shape: a line, a plate with named parts, one way down, questions, a chapter. Only a drawing, a machine or a question may be added, never another system.
- **Up and down is where; the dial is how it is drawn.** The one guide is the problem: it moves when the work changes.
- **No way is laid out:** no tour, no progress bar, no count of what is left.
- **No question owns a place.** One at a time stands over the picture, in words, never as a sign. Never answer one, never list them all.
- **Words never live in a corner:** a caption under the picture, a question in the middle, a page that is one even sheet.
- **What can be followed is followed everywhere** (`gate/real+heat`): the world goes quiet, and the colour is as strong as an engine says.
- **One law judges every machine,** and none always wins. What a visitor makes is an idea, never Real.
- **The level is always named, and a guess is always marked** (`guess` in the words, shown with ≈).
- **Never a new document.** Change the thing itself, then `npm run map`.
- **A new rule is a new test,** in `tests/system.test.js`; else it is the owner's to judge.
- **Replace, never add beside.** Git keeps what was.

Check with `npm test`, then look: `npm run shots`. The old lab (focusxyz11/open-silicon-lab) is frozen.
