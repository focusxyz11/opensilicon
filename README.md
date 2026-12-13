# Open Silicon

An open lab for next-generation computer architecture, explored as one continuous world. Challenge first, visual first, every number from a model.

**Status:** rebuilding from first principles since 10 December 2026. The framework is settled here before anything is drawn. The earlier lab runs at [cc.opensilicon.cc](https://cc.opensilicon.cc); its repo, [focusxyz11/open-silicon-lab](https://github.com/focusxyz11/open-silicon-lab), is frozen and is the reference to port from.

## The framework in one picture

```mermaid
flowchart TB
  F["The frame, above the world: a question · one number from the engine · one control · break it"]
  subgraph S["The stage: one set, one light, one camera, true size"]
    W["Ways of exploring<br/>zoom · pull apart · cut open · time · look across"]
    O["The object in focus<br/>one place at a time"]
    L["Levels of visualization<br/>Real · Cutaway · Larger than life · Idea"]
    W --> O
    L --> O
  end
  O --> F
  E["Engines: every motion and every number"] --> S
  K["Kit: one style per level, and the checks"] --> S
```

- **Ways of exploring** say how you move. **Levels of visualization** say how much of the real thing the picture keeps. They are two different kinds and are never mixed.
- The picture is the direction, not a decision: the names in it are working names, the system is a proposal, and what each level keeps and gives up is still being discussed ([docs/LEVELS.md](docs/LEVELS.md)).

## The rules

The owner's standard. Tests enforce what they can.

1. **One continuous world.** Exploring is one experience, as in a 3D game, never broken into a completely different view. Zoom is continuous.
2. **One level, one style.** Each level of visualization has one style and one logic, and every place at that level uses them. A place never chooses its own look.
3. **Real looks never mix with concepts.** Questions, challenges and progress live in a layer above the world, never as objects standing in it.
4. **Every number comes from an engine,** with its unit, its valid range and how true it is. A dial's position never counts; the engine's verdict does.
5. **The challenge comes before the explanation,** judged by an engine with its trade-offs.
6. **Nothing outside the structure.** New work fills a place, an engine, a level's style or a challenge. Anything else waits in `sandbox/`.
7. **Rules live in tests, not documents.** This README stays under 80 lines, CLAUDE.md under 100, and `docs/` holds four files.

## Documents

| Document | What it holds |
| --- | --- |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | The direction: the world, the system, the main thread, the core questions |
| [docs/LEVELS.md](docs/LEVELS.md) | Levels of visualization: the owner's standard, the proposal, the open questions |
| [docs/DECISIONS.md](docs/DECISIONS.md) | The owner's decisions, newest first, each with its reason |
| [docs/INVENTORY.md](docs/INVENTORY.md) | What the old repo holds, and where each part goes |

The discussion itself lives in three Claude artifacts: [the architecture, second round](https://claude.ai/artifact/L5DEWL4WnzP5i5PUQfx8MN), [levels of visualization](https://claude.ai/artifact/5EVUTdaK41Ai4FQo5iC6ot) and [the architecture whiteboard](https://claude.ai/artifact/NarqeqL5brvDR1kUoshnNk). When one of them settles something, it is written here.

## Layout

```
docs/        the four documents above
engines/     pure models with units, ported from the old repo (none yet)
kit/         the stage, the camera and one style set per level (none yet)
places/      one folder per place: switch, gate, chip, fab... (none yet)
sandbox/     ideas waiting for a slot
tests/       the rules, as tests
```

## Working on it

- `npm test` runs the rules. It must pass before a pull request merges.
- Concepts and standards are discussed in chat with the owner. Build work goes as GitHub issues; open concept questions carry `to-discuss`.
- A chat session opens pull requests and leaves merging to the owner.

Everything before 10 December 2026 is on the branch `before-zero`.
