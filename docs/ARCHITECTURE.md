# Architecture

The direction of the rebuild (the owner, 13 December 2026: "The main framework and document would be the main direction now"). Each section is marked **Standard** (the owner's words), **Proposal** (not decided) or **Open**. The discussion behind it: [Open Silicon: the architecture, second round](https://claude.ai/artifact/L5DEWL4WnzP5i5PUQfx8MN) and [the architecture whiteboard](https://claude.ai/artifact/NarqeqL5brvDR1kUoshnNk).

## The purpose · Standard

Next-generation computer architecture is the highest priority: diverse machines that do not exist yet, inefficient at first and improved, as simulation and play. About all chips, not only AI chips, with a strong RISC-V and open-source focus, and chip design always tied to the fab. Never a textbook, never a wiki of everything.

## One continuous world · Standard

Exploring is one continuous experience, as in a 3D game: never broken abruptly into a completely different view; zoom is continuous; real looks never mix with the concept level, which is a layer above the world (9 December 2026). The island is a game of its own over everything, built last (9 December 2026).

## The world: one machine · Standard (decided 14 December 2026, #33)

Proposed in round two (12 December 2026); the owner decided it on 14 December 2026: the lab is one machine, its stack of rungs is the order of places inside places, and the landscape of every machine, with the island at its top, is the community's home, built last.


- **One machine in its surroundings** (a phone, a car, a data centre). Software tells it what to do, and a job always runs through it.
- **Two poses, one move.** Pulled apart, it is the stack: atom, switch, gate, block, chip, package, machine, mind, each built from the one below. Assembled, it is the real thing at true size.
- **Rungs can change.** Today's computer is the reference pile; a new design fuses, drops or adds rungs, and that outline is its signature.
- **One thing in focus:** one place, one question and one challenge at a time.
- **The island is the top of the zoom:** zoomed out far enough, your machine stands among everyone's, each in the place it serves (built last).

## The system · Standard (approved 14 December 2026)

Learned from [Anatomy](https://github.com/wheresryan22/anatomy) and [Machine Skill](https://github.com/AirsupHQ/machine-skill), not copied.

```mermaid
flowchart LR
  E["Engines"] -->|drive| O
  K["Kit: one style per level"] -->|draws| O
  W["Ways of exploring"] -->|eases| O["The object in focus, on the stage"]
  L["Level of visualization"] -->|eases| O
  O -->|words for it| F["The frame"]
```

| Part | What it is |
| --- | --- |
| The stage | One set, one light, one camera rig, one floor for every place; the object at true size with a scale bar |
| The object | One place at a time (switch, gate, adder, core, chip, package, machine, fab tool), built from a parts list at true proportions |
| Ways of exploring | Zoom, pull apart, cut open, time, look across. Each a value that eases, never a switch to another view; several can be turned at once |
| Level of visualization | How much of the real thing the picture keeps ([LEVELS.md](LEVELS.md)); also a value that eases |
| The frame | A question at the top, one number from the engine, one control, and "break it". Same place and type everywhere; no side panels |
| Engines | Every motion and every number, from the model that moves the parts |
| Kit and checks | One style set per level; audits and critic screenshots hold the bar |

"Break it" is the form a challenge takes: change something until it fails, and the engine says what failed and why.

**Places inside places · Standard (approved 14 December 2026).** A place names the smaller place it holds; one zoom runs from the larger into the smaller at the same camera pose, and the frame and the address follow ([#43](https://github.com/focusxyz11/opensilicon/issues/43)). The chip holding the switch is the first; every rung is built the same way.

## The main thread: take it apart, then invent · Standard (decided 14 December 2026, #33)

Not a path to follow: each step can start at any rung, and a visitor who stops early has still changed a real machine.

1. **Something is failing.** You land on today's computer at work, and it overheats, makes errors or waits on data.
2. **Take it apart.** Open the rung where it fails, zoom in to true size.
3. **Change it.** Swap a part or move a setting; the cost of an answer, in time and energy, is measured as you go.
4. **Hit a wall.** Heat, the length of wires, noise, the size of atoms. Here a core question surfaces as a tension you can see.
5. **Invent.** Fuse, drop or add rungs, or let physics compute: a machine that doesn't exist yet.
6. **Join the landscape.** Your machine stands among every machine people and agents have built, judged by the same budgets.

## The core questions · Standard, with a Proposal

**Standard.** The 17 core questions are the hidden framework: open, never answered directly, met one at a time. The benchmark: *Why does a perfect design fail in the real world?* Their wording is in the old repo's `src/i18n/en/core.json` (`home.q.*`, and `field.perfect.q` for the benchmark) and is kept as written in `kit/questions.js`; a place names its question by id.

**Proposal (12 December 2026).** Each question is a tension you feel at a place in the machine:

| Question | The tension | Where you feel it |
| --- | --- | --- |
| Perfect fails | a perfect design vs variation and wear | as made; years of use |
| Digital meets physical | clean 0 and 1 vs analog voltages | the switch and the atom |
| Whole beats parts | a reliable whole from unreliable parts | errors, at every rung |
| Computing beats cleverness | more compute vs better ideas | the landscape, over decades |
| The next Moore's law | what keeps improving, and how fast | time, at decades |
| Fixed or fluid | fixed structure vs adapting | time, while learning |
| Trust without inspection | too big to check vs must be right | billions of parts |
| Fight physics or use it | force exact logic vs let physics compute | the bottom rungs |
| Efficiency fuels use | cheaper answers vs far more of them | the surroundings, over years |
| Beyond computation | what can compute vs what cannot | the edges: atom and world |
| Geometry | close to talk vs apart to cool | looking across: distance, wires, heat |
| Mind or copy | brain-like efficiency vs a mind you can copy | mind and memory |
| What only humans bring | free options vs human judgment | people and agents around the machine |
| Body and world | computing inside vs a body and senses | the surroundings |
| Emergence | parts vs what none of them has | climbing any rung |
| Time | fast computing vs slow learning and change | the time control |
| Machines build machines | a maker vs what it makes | as made; the landscape |

**Open.** A review in the architecture doc (tab "What makes a good question") proposes a smaller set: one master question and six tensions.

## The first build · Proposal (12 December 2026)

One rung, the switch, inside the assembled machine, to the standard of a modern game; every later rung copies its standard. One continuous take, no cut: a chip running too hot (Real) → zoom in to one switch → cut it open (Cutaway) → slow time (Larger than life) → the shape melts into the hill the gate lowers (Idea) → break it: lower the voltage until copies fail.

Done when: one continuous zoom from the chip to one switch; the chip pulls apart and back together; one challenge judged by the switch engine; the time control runs from one flip to years of wear; how true each figure is shows on screen; no side panel, no dropdown; smooth on a typical laptop, with a simpler phone version on purpose.

**Built so far (13 December 2026; the levels and the system it builds on approved 14 December).** The stage (`kit/`): one world, the frame, the dials, the camera, one style set per level, the address `#/<place>/<level>`. The switch (`places/switch/`): at true size, at all four levels, with zoom, pull apart, cut open, and time from one flip to ten years of wear where the level lets time be bent; one control and one challenge judged by an engine with its trade-off; every figure from a sourced fact, linked on screen. Places inside places (#43): the chip, a die at true size whose top is a field of switches at the true pitch, holds the switch, and one continuous zoom runs from the centimetre die to one 5 nm sheet; the focus, the frame and the address pass from one place to the other at the same camera pose. Since 14 December: the levels contract is held once in the kit (`kit/levels.js`, #53): every place shows the scale bar where its level keeps size exact and bends time where its level bends time, and no place may reread it. The physics floor engine (`engines/floor.js`, #42) is ported for the chip: Landauer's floor, the cost of cold, light per tick. Not yet: pulling the chip apart, the rungs between (block, gate), the chip at Larger than life and Idea.

## Open questions

Each is a `to-discuss` issue; the order of work is on [#35](https://github.com/focusxyz11/opensilicon/issues/35). Nothing that depends on one is built until the owner answers. The levels (#32), the system (#34), places inside places (#43), and the world and the main thread (#33) were decided on 14 December 2026.

- None open. Still a Proposal in this document: the first build's exact take, and each core question as a tension at a place.
