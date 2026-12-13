<h1 align="center">Open Silicon</h1>

<p align="center"><b>An open lab for the next generation of computer architecture.</b><br>One continuous world, from the atom to the machine. Every challenge judged by a model, every number computed.</p>

<p align="center">
  <a href="#what-it-is">What it is</a> ·
  <a href="#where-it-stands">Where it stands</a> ·
  <a href="#run-it">Run it</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center"><img src=".github/assets/hero.webp" width="900" alt="One transistor on one stage, drawn four times from left to right: real, with metal gates and copper caps; cut open in plain colours; cut open with glowing electrons flowing through thickened sheets; and as an idea, a hill the gate pushes down with electrons spilling over. Above: the question, fight physics to keep logic exact or let physical law compute, and the number 59.5 millivolts per tenfold. Below: a dial moving from one level to the next."></p>

<p align="center"><sub>One switch, the same object at four levels of visualization, each drawn with that level's one style. The number is computed by the lab's own engine, <code>engines/swing.js</code>.</sub></p>

---

## What it is

**One world.** Every place, from the atom to the machine, stands on one stage. You zoom in, pull it apart, cut it open and slow time without ever leaving it: nothing cuts to another view.

**Levels of visualization, one style each.** The same object can be seen as it really is, opened up, larger than life, or as the idea behind it. Each level is exact about something and gives the rest up on purpose, and every place at a level looks the same. What each level keeps is [still being settled](https://github.com/focusxyz11/opensilicon/issues/32).

**Challenges first.** You change something until it breaks. A model, not a dial, says what failed and why, with its trade-offs. The explanation comes after.

**Built for what comes next.** The goal is the machine that doesn't exist yet: new switches, new ways to compute, judged on the same budgets as today's computer. AI agents explore beside people.

## Where it stands

Rebuilding from first principles since 10 December 2026, in the open.

| | |
| --- | --- |
| ✓ The foundation | The direction, the inventory of the old lab, the structure tests ([#36](https://github.com/focusxyz11/opensilicon/pull/36)) |
| ✓ The framework's core | Levels, one style set per level, values that ease, the engine contract |
| ◌ Open questions | [Levels of visualization](https://github.com/focusxyz11/opensilicon/issues/32) · [The world](https://github.com/focusxyz11/opensilicon/issues/33) · [The exploration system](https://github.com/focusxyz11/opensilicon/issues/34) |
| ◌ Next | The stage, then the first place: the switch ([the plan](https://github.com/focusxyz11/opensilicon/issues/35)) |

The earlier lab still runs at [cc.opensilicon.cc](https://cc.opensilicon.cc).

## Run it

```sh
npm test                      # the rules and every engine, in Node 20 or later
node .github/assets/hero.mjs  # redraws the picture above from the lab's own styles and engine
```

## Read more

[Architecture](docs/ARCHITECTURE.md) · [Levels of visualization](docs/LEVELS.md) · [Decisions](docs/DECISIONS.md) · [Inventory of the old lab](docs/INVENTORY.md) · [Contributing and the bar](CONTRIBUTING.md)

## License

[MIT](LICENSE). Built by people and AI together; every figure keeps its source.
