# Open Silicon: notes for Claude

The direction is the core document and the board linked from README.md, and nothing else. What is built is in MAP.md, which the lab writes itself.

- **Invent comes first:** next-generation computer architecture is the point.
- **The switch slice first, then the gate,** in long chat runs: no issue-by-issue work until both pass and the owner has judged them.
- **Keep documents brief:** what matters now, not a log of decisions.
- **The owner decides concepts;** settle details yourself and say so. Merging is the owner's.

## One home for each thing

| What | Where |
| --- | --- |
| Every place, level, big question, and what can be followed | `lab/atlas.js` |
| Every visible word | `words/<language>/<place>.js` |
| Every number | `engines/`, and sourced facts in `engines/data/facts.js` |
| How a place is drawn, and a question's picture | `places/<place>/`, `questions/<id>.js` |
| How a level looks, and all shared parts | `kit/` |
| The machine a visitor makes | `lab/made.js`, `engines/ground.js`, `places/invent/` |

Everything has an address, `place/level`, such as `gate/idea`. Start from it: read this page, the atlas, that place's words and its folder. Nothing more is needed.

- **No way is laid out.** A visitor goes anywhere; their page is made of where they went. Never add a tour, a progress bar or a count of what is left.
- **No question owns a place.** One at a time stands over the picture, in words and never as a sign, with a picture and a challenge of its own. Never answer one, never list them all.
- **Words never live in a corner:** a caption under the picture, a question in the middle, a page that is one even sheet with the picture as a plate.
- **What can be followed is followed everywhere** (`gate/real+heat`), in one look: the world goes quiet, and the colour is as strong as an engine says.
- **Zoom never changes the kind of picture;** only the level dial does.
- **What a visitor makes is an idea,** never Real. The lab gives a need, matter and laws, never a machine to pick.
- **The level is always named, and a guess is always marked** (`guess` in the words, shown with ≈).
- **Never describe the lab in a new document.** Change the thing itself, then `npm run map`.
- **A new rule is a new test,** in `tests/system.test.js`. If it cannot be tested, it is the owner's to judge.
- **Replace, never add beside.** Git keeps what was.

Check with `npm test`, then look: `npm run shots`. The old lab (focusxyz11/open-silicon-lab) is frozen: port from it, never build there.
