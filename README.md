<h1 align="center">Open Silicon</h1>

<p align="center"><b>An open lab for the next generation of computer architecture.</b><br>One continuous world, from the atom to the machine. Every challenge judged by a model, every number computed.</p>

<p align="center">
  <a href="https://focusxyz11.github.io/opensilicon/"><b>Open the lab</b></a> ·
  <a href="#what-it-is">What it is</a> ·
  <a href="#where-it-stands">Where it stands</a> ·
  <a href="#run-it">Run it</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center"><img src=".github/assets/hero.webp" width="900" alt="The same transistor on the lab's stage, taken four times from left to right. Real: a row of five switches at true size, grey gates between white spacers on a slate substrate. Cutaway: the row cut open along the current, three thin silicon sheets running through each blue gate. Larger than life: one switch alone, cut open, with rows of glowing electrons crossing its three sheets from source to drain. Idea: no transistor, only a white hill drawn in ink, with electrons piled at its foot and a few crossing over the top."></p>

<p align="center"><sub>Four takes of the stage at its four levels of visualization: one object, each level in its own style. Redrawn from the lab itself by <code>npm run hero</code>.</sub></p>

---

## What it is

**One world.** Every place, from the atom to the machine, stands on one stage. You zoom in, pull it apart, cut it open and slow time without ever leaving it: nothing cuts to another view.

**Levels of visualization, one style each.** The same object can be seen as it really is, opened up, larger than life, or as the idea behind it. Each level is exact about something and gives the rest up on purpose, and every place at a level looks the same. What each level keeps and gives up was [decided on 14 December 2026](docs/LEVELS.md).

**Challenges first.** You change something until it breaks. A model, not a dial, says what failed and why, with its trade-offs. The explanation comes after.

**Built for what comes next.** The goal is the machine that doesn't exist yet: new switches, new ways to compute, judged on the same budgets as today's computer. AI agents explore beside people.

## Where it stands

Rebuilding from first principles since 10 December 2026, in the open.

| | |
| --- | --- |
| ✓ The foundation | The direction, the inventory of the old lab, the structure tests ([#36](https://github.com/focusxyz11/opensilicon/pull/36)) |
| ✓ The framework's core | Levels, one style set per level, values that ease, the engine contract |
| ✓ The stage and the switch | One world, the frame, the camera; the switch at true size at all four levels, the reference place |
| ✓ Decided | [The levels](https://github.com/focusxyz11/opensilicon/issues/32) · [the exploration system](https://github.com/focusxyz11/opensilicon/issues/34) · [places inside places](https://github.com/focusxyz11/opensilicon/issues/43) · [one machine, taken apart then invented](https://github.com/focusxyz11/opensilicon/issues/33) (14 December) |
| ✓ The framework | Sourced facts, challenges judged by an engine, time from one flip to years, and one zoom from the chip into the switch |
| ◌ Building | The chip at all four levels and its wiring; the rungs between and above: gate, block, package, then the machine ([the plan](https://github.com/focusxyz11/opensilicon/issues/35)) |

The earlier lab still runs at [cc.opensilicon.cc](https://cc.opensilicon.cc).

## Run it

The lab runs in the browser at [focusxyz11.github.io/opensilicon](https://focusxyz11.github.io/opensilicon/), always the latest `main`. To run it yourself:

```sh
npm start        # the lab at http://localhost:8000, nothing to install or build
npm test         # the rules and every engine, in Node 20 or later
npm run smoke    # every place at every level in headless Chrome (needs Playwright)
```

Scroll to zoom (from the chip all the way into one switch), drag to turn, ← → or 1–4 to change level; A pulls apart, C cuts open; T runs time from one flip to years, [ ] a step at a time.

## Read more

[Architecture](docs/ARCHITECTURE.md) · [Levels of visualization](docs/LEVELS.md) · [Decisions](docs/DECISIONS.md) · [Inventory of the old lab](docs/INVENTORY.md) · [Contributing and the bar](CONTRIBUTING.md)

## License

[MIT](LICENSE). Built by people and AI together; every figure keeps its source.
