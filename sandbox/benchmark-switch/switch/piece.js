/* The switch at five levels, as one piece: the design benchmark (#23). One object stands on the switch's plinth and
   never leaves; each level redraws it where it stands.

     Principle    the device sinks away and its channel becomes the energy hill; the crowd of electrons is drawn by
                  energy, and the ones above the hill cross                          (old #/level/transistor/principle)
     Intuition    the device larger than life, cut open, switching on and off        (old #/dive/switch, src/v2/switch3d.js)
     Engineering  the same device, the dials changing its shape, its material and its way to switch; the engine's
                  figures stand on it, each against today's bar                      (old #/do/transistor)
     Exact        the same parts settle into SkyWater's 130 nm transistor, to scale, and carry ngspice's results
                                                                                     (old #/level/transistor/exact)
     Ensemble     the camera pulls back and 240 copies spread over the ground, each a chip's worst copy, alive, worn
                  out or dead                                                        (old #/level/transistor/ensemble)

   It draws only: every figure comes from the level's engine through ctx (ctx.engines, ctx.run), and words are one
   caption and the figures' own. Aiming for: the five columns (one level each) and places/switch/ (the object). */

import { createBody } from '../piece/body.js';
import { createFigures } from '../piece/figures.js';
import { PARTS, materialOf, built, sketch, layout, HILL, hillAt, createHill, createElectrons, createCopies, GRID } from './device.js';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const fmt = (v, d = 0) => v.toLocaleString('en', { minimumFractionDigits: d, maximumFractionDigits: d });
const sig = (v, s = 3) => (+v.toPrecision(s)).toLocaleString('en');

/* the questions that live at the switch, one for each level it lights (kernel/questions.js ids) */
export const LIGHTS = { principle: 'physics', intuition: 'physics', engineering: 'physics', exact: 'perfect', ensemble: 'perfect' };

/* the object stands on its plinth's tile, one cell of the ground its copies will cover */
const TILE = 2.75, SCALE = TILE / GRID.cols / 10.75;
const CELL = [TILE / GRID.cols / SCALE, TILE / GRID.rows / SCALE];

export function createSwitchPiece({ world, caption, move }) {
  const { kit } = world;
  /* the plinth's tile is 0.06 under the place's spot (island/index.js: the spot floats just above it) */
  const root = kit.group(world.place, (GRID.home[0] - (GRID.cols - 1) / 2) * CELL[0] * SCALE, -0.06, (GRID.home[1] - (GRID.rows - 1) / 2) * CELL[1] * SCALE);
  root.scale.setScalar(SCALE);
  const body = createBody(world, root, { floor: 0.9 });
  const mats = {};
  for (const [name, look] of Object.entries(PARTS)) { mats[name] = materialOf(kit, look, name); body.part(name, mats[name]); }
  const gates = Object.keys(PARTS).filter(n => PARTS[n] === 'gate').map(n => mats[n]);
  const hill = createHill(world, body.group, materialOf(kit, 'sheet', 'hill'));
  const electrons = createElectrons(world, body.group);
  const copies = createCopies(world, body.group, { base: materialOf(kit, 'base', 'copies'), active: materialOf(kit, 'fate', 'copies-active'), gate: materialOf(kit, 'fate', 'copies-gate') }, { cell: CELL });
  const figures = createFigures(world, root);

  /* what you have set, kept while you move between levels; the temperature and the size carry where a level shares them */
  const S = { gate: 0.3, celsius: 27, voltage: 0.8, channel: 30, material: 4, shape: 1, way: 0, width: 1, length: 0.15, corner: 0, supply: 1.1, copies: 9, years: 10 };
  /* values that glide: how far the channel is a hill, the hill's height, how far the copies have spread */
  const G = { hill: { v: 0, to: 0, from: 0, t0: 0, ms: 0 }, top: { v: 0.3, to: 0.3, from: 0.3, t0: 0, ms: 0 }, spread: { v: 0, to: 0, from: 0, t0: 0, ms: 0 } };
  const glide = (g, to, ms) => { Object.assign(g, { from: g.v, to, t0: performance.now(), ms }); if (ms <= 0) g.v = to; };
  let at = null, meta = built(), out = null, ctx = null, sayTimer = 0, clock = 0, said = '';

  /* ---- the five levels: the engine's input, the dials, the view, and the drawing ---- */
  const LEVELS = {
    principle: {
      input: () => ({ temperature: S.celsius + 273.15, gate: S.gate }),
      dials: () => [
        { id: 'gate', name: 'Gate voltage', min: 0, max: 0.6, step: 0.01, value: S.gate, say: v => fmt(v, 2) + ' V' },
        { id: 'celsius', name: 'Temperature', min: -40, max: 125, step: 1, value: S.celsius, say: v => `${fmt(v)} °C` }
      ],
      view: { at: [0, 1.5, -0.6], r: 18.5, tilt: 0.22, turn: -0.18 },
      opening: 'A transistor is a hill the gate lowers. Off and on are one hill, higher or lower.',
      draw(ms) {
        meta = sketch();
        body.pose(meta.form, ms);
        glide(G.hill, 1, ms); glide(G.top, HILL.barrier - S.gate, ms ? move() : 0); glide(G.spread, 0, ms);
        const top = HILL.left + (HILL.barrier - S.gate) * HILL.perEv;
        return [
          { id: 'swing', at: [0, top + 0.35, -0.8], value: fmt(out.values.swing, 1) + ' mV', what: 'of gate for each tenfold', mark: 'computed', rank: 9 },
          { id: 'ratio', at: [3.0, HILL.right + 1.5, -0.8], value: '×' + sig(Math.pow(10, out.values.tenfolds)), what: 'the current, against 0 V', mark: 'computed', rank: 8 },
          { id: 'n-wait', at: [-3.0, 0.2, 0.3], value: 'electrons waiting', mark: 'name' },
          { id: 'n-go', at: [3.0, 0.1, 0.3], value: 'where they go', mark: 'name' }
        ];
      },
      frame(dt, t) {
        const kT = out.values.heat / 1000, top = G.top.v, moving = !still();
        for (const e of electrons.list) {
          /* drawn by energy: as many at each height as heat gives; the picture stretches heat 4.2 times to be seen */
          const energy = -kT * Math.log(e.a * 0.999 + 0.0005) * 4.2;
          const x0 = -4.3 + e.b * 2.6, z = -1.55 + e.c * 1.5, y0 = HILL.left + 0.12 + energy * HILL.perEv;
          if (energy <= top) { electrons.put(e, x0, Math.min(y0, HILL.left + 3.6) + (moving ? Math.sin(t * 2 + e.i) * 0.03 : 0), z, 1); continue; }
          /* above the hill: up and over it along its back, down onto the other side, then back to the crowd */
          const p = moving ? (t / 6 + e.b) % 1 : 0.75, x1 = 1.9 + e.c * 2.3, y1 = HILL.right + 0.12 + (e.i % 3) * 0.2;
          const go = smooth(0.04, 0.5, p), x = x0 + (x1 - x0) * go, over = Math.abs(x) < HILL.half ? hillAt(x, top) + 0.16 : 0;
          const y = Math.max(over, Math.min(y0, HILL.left + 0.3 + top * HILL.perEv) + (y1 - Math.min(y0, HILL.left + 0.3 + top * HILL.perEv)) * smooth(0.3, 0.5, p));
          electrons.put(e, x, y, z, smooth(0, 0.04, p) * (1 - smooth(0.93, 1, p)), go > 0.5);
        }
      }
    },

    intuition: {
      input: () => ({ voltage: S.voltage, length: S.channel }),
      dials: () => [
        { id: 'voltage', name: 'Voltage', min: 0.3, max: 1.2, step: 0.01, value: S.voltage, say: v => fmt(v, 2) + ' V' },
        { id: 'channel', name: 'Channel length', min: 3, max: 50, step: 1, value: S.channel, say: v => `~${fmt(v)} nm` }
      ],
      view: { at: [0, 2.0, -0.4], r: 21, tilt: 0.42, turn: -0.32 },
      opening: 'The gate wraps three sheets of silicon and touches none. Its voltage alone opens them.',
      draw(ms) {
        meta = built({ shape: 'gaa', gate: clamp(1.7 * S.channel / 30, 0.4, 2.8) });
        body.pose(meta.form, ms);
        glide(G.hill, 0, ms); glide(G.spread, 0, ms);
        const a = meta.anchors, v = out.values;
        return [
          { id: 'tens', at: a.gate, value: '~' + fmt(v.tenfolds, 1), what: 'tenfolds from off to on', mark: 'rough', rank: 9 },
          { id: 'speed', at: a.drain, value: '~×' + sig(v.speed, 2), what: 'as fast as you began', mark: 'rough', rank: 8 },
          { id: 'energy', at: a.source, value: '~×' + sig(v.energy, 2), what: 'the energy of a switch', mark: 'rough', rank: 7 },
          { id: 'n-channel', at: a.channel, value: 'channel sheets', mark: 'name' },
          { id: 'n-skin', at: a.skin, value: 'insulating skin', mark: 'name' },
          { id: 'n-source', at: [a.source[0], 2.2, 0.1], value: 'source', mark: 'name' },
          { id: 'n-drain', at: [a.drain[0], 2.2, 0.1], value: 'drain', mark: 'name' },
          { id: 'n-gate', at: [0, a.gate[1] - 1.5, 0.1], value: 'gate', mark: 'name' }
        ];
      },
      /* a toy that leaks keeps some electrons crossing while the gate is off: fewer tenfolds, more of them */
      frame(dt, t) { flow(dt, t, { leak: clamp(1 - out.values.tenfolds / 4), speed: clamp(Math.sqrt(out.values.speed), 0.5, 2.2) }); }
    },

    engineering: {
      input: () => ({ material: S.material, shape: S.shape, way: S.way }),
      dials: () => {
        const e = ctx.engines[0], shapes = e.inputs.shape.choices.map((n, i) => i).filter(i => allowed().includes(i));
        return [
          { id: 'material', name: 'Made of', min: 0, max: e.inputs.material.range[1], step: 1, value: S.material, say: v => e.inputs.material.choices[v] },
          { id: 'shape', name: 'Shape', min: 0, max: shapes.length - 1, step: 1, value: Math.max(0, shapes.indexOf(out.choice.shape)), say: v => e.inputs.shape.choices[shapes[v]], stops: shapes },
          { id: 'way', name: 'Switches by', min: 0, max: e.inputs.way.range[1], step: 1, value: S.way, say: v => e.inputs.way.choices[v] }
        ];
      },
      view: { at: [0, 2.0, -0.4], r: 21, tilt: 0.36, turn: -0.42 },
      opening: 'Beat today\'s silicon fin: less energy for each switch, at no less than half its speed.',
      draw(ms) {
        const shape = ['planar', 'fin', 'gaa', 'cfet', 'sheet'][out.choice.shape];
        meta = built({ shape, ferro: S.way === 1 });
        body.pose(meta.form, ms);
        glide(G.hill, 0, ms); glide(G.spread, 0, ms);
        const a = meta.anchors, v = out.values, T = out.today, e = ctx.engines[0];
        const list = [
          { id: 'swing', at: a.gate, value: fmt(v.swing) + ' mV', what: 'of gate for each tenfold', mark: 'computed', rank: 9,
            bar: { you: v.swing, today: T.swing, min: 25, max: 95, better: 'lower' } },
          { id: 'n-channel', at: a.channel, value: e.inputs.material.choices[out.choice.material].toLowerCase(), mark: 'name' }
        ];
        if (out.clean) list.push(
          { id: 'energy', at: a.source, value: fmt(v.energy * 100) + '%', what: 'of today\'s energy', mark: 'computed', rank: 8,
            bar: { you: v.energy, today: 1, min: 0.2, max: 2.6, better: 'lower' } },
          { id: 'speed', at: a.drain, value: '×' + (v.speed >= 0.1 ? fmt(v.speed, 1) : sig(v.speed, 1)), what: 'today\'s speed', mark: 'computed', rank: 7,
            bar: { you: v.speed, today: 1, min: 0.02, max: 3, log: true, better: 'higher' } });
        else list.push({ id: 'energy', at: a.source, value: 'never off', what: `only ~${fmt(Math.pow(10, out.floor))}× between on and off`, mark: 'computed', rank: 8 });
        return list;
      },
      frame(dt, t) { flow(dt, t, { leak: out.clean ? 0 : 0.85, speed: out.clean ? clamp(Math.sqrt(out.values.speed), 0.25, 1.8) : 1.4, few: out.clean && out.values.speed < 0.3 }); }
    },

    exact: {
      input: () => ({ width: S.width, length: S.length, temperature: S.celsius, corner: S.corner }),
      dials: () => {
        const e = ctx.engines[0], pick = (id, name, list, say) => ({ id, name, min: 0, max: list.length - 1, step: 1, value: list.indexOf(nearest(list, S[id])), say: v => say(list[v]), stops: list });
        return [
          pick('width', 'Width', SIZES.width, v => fmt(v, 2) + ' µm'),
          pick('length', 'Length', SIZES.length, v => fmt(v, 2) + ' µm'),
          { id: 'corner', name: 'Factory corner', min: 0, max: e.inputs.corner.range[1], step: 1, value: S.corner, say: v => e.inputs.corner.choices[v] },
          pick('celsius', 'Temperature', SIZES.temperature, v => fmt(v) + ' °C')
        ];
      },
      view: { at: [0, 0.6, -0.2], r: 13.5, tilt: 0.8, turn: -0.3 },
      opening: () => silicon() ? 'SkyWater\'s 130 nm transistor, to scale, as ngspice computes it from the factory\'s own models.'
        : 'No real tool models your switch yet. This is the one with an open kit: SkyWater\'s 130 nm silicon.',
      draw(ms) {
        meta = layout({ width: out.snapped.width, length: out.snapped.length });
        body.pose(meta.form, ms);
        glide(G.hill, 0, ms); glide(G.spread, 0, ms);
        const a = meta.anchors, v = out.values, tool = out.tool;
        return [
          { id: 'swing', at: a.gate, value: fmt(v.swing, 1) + ' mV', what: `for each tenfold; the floor is ${fmt(out.floor, 1)}`, mark: 'exact', tool, rank: 9,
            bar: { you: v.swing, today: out.floor, min: 25, max: 125, better: 'higher' } },
          { id: 'on', at: [a.drain[0] + 1.8, 1.4, a.cz - 1.1], value: sig(v.on) + ' µA/µm', what: `on, at ${out.drain} V`, mark: 'exact', tool, rank: 8 },
          { id: 'off', at: [a.source[0] - 1.8, 1.4, a.cz - 1.1], value: sig(v.off) + ' pA/µm', what: 'off, at 0 V', mark: 'exact', tool, rank: 7 },
          { id: 'curve', at: a.curve, value: fmt(v.threshold, 3) + ' V', what: 'where it turns on', mark: 'exact', tool, rank: 6, html: curveHtml(out) },
          { id: 'n-length', at: a.length, value: `L ${fmt(out.snapped.length, 2)} µm`, mark: 'name' },
          { id: 'n-width', at: a.width, value: `W ${fmt(out.snapped.width, 2)} µm`, mark: 'name' }
        ];
      },
      /* the tool's own sweep: the gate from 0 to 1.8 V, the current following the curve it drew */
      frame(dt, t) {
        const p = still() ? 1 : smooth(0.05, 0.7, (t / 7) % 1), c = out.curve, i = Math.min(c.length - 1, Math.round(p * (c.length - 1)));
        const f = (c[i][1] - c[0][1]) / (c.at(-1)[1] - c[0][1]);
        flow(dt, t, { on: f, leak: 0, speed: 0.3 + 1.2 * f * f, wide: true, size: 0.55 });
        const dot = document.querySelector('.fig-curve-dot');
        if (dot) { dot.setAttribute('cx', curveX(c[i][0], c)); dot.setAttribute('cy', curveY(c[i][1])); }
      }
    },

    ensemble: {
      input: () => ({ supply: S.supply, copies: Math.pow(10, S.copies), years: S.years, width: S.width, length: S.length, temperature: S.celsius }),
      dials: () => [
        { id: 'supply', name: 'Supply voltage', min: 0.8, max: 1.8, step: 0.01, value: S.supply, say: v => fmt(v, 2) + ' V' },
        { id: 'copies', name: 'Copies on a chip', min: 3, max: 10, step: 1, value: S.copies, say: v => ({ 3: 'a thousand', 6: 'a million', 9: 'a billion' }[v] || `10 to the ${v}`) },
        { id: 'years', name: 'Years of use', min: 1, max: 20, step: 1, value: S.years, say: v => `${v} year${v > 1 ? 's' : ''}` }
      ],
      view: { at: [-CELL[0] * 0.5, 0, -CELL[1] * 0.5 + 30], r: 395, tilt: 1.02, turn: -0.2 },
      opening: 'A chip dies with its worst copy. Keep 99 of 100 alive ten years, at the lowest voltage.',
      draw(ms) {
        meta = layout({ width: nearest(SIZES.width, S.width), length: nearest(SIZES.length, S.length) });
        body.pose(meta.form, ms);
        glide(G.hill, 0, ms); glide(G.spread, 1, ms * 1.6);
        const v = out.values, x = CELL[0], z = -CELL[1] * (GRID.home[1] + 0.2), per = n => `${fmt(n)} of 100`;
        return [
          { id: 'alive', at: [-x * 0.5, 6, z], value: per(v.alive), what: `chips alive after ${S.years} year${S.years > 1 ? 's' : ''}`, mark: 'computed', rank: 9,
            bar: { you: v.alive, today: 99, min: 0, max: 100, better: 'higher' } },
          { id: 'worn', at: [-x * 6.2, 6, z], value: per(v.worn), what: 'worn out', mark: 'computed', rank: 8, tone: 'warm' },
          { id: 'dead', at: [x * 5.4, 6, z], value: per(v.dead), what: 'dead from the start', mark: 'computed', rank: 8, tone: 'bad' }
        ];
      },
      frame() { for (const e of electrons.list) electrons.put(e, 0, 1, -0.6, 0); }
    }
  };

  /* helpers the levels share */
  const SIZES = { width: [0.42, 1, 5], length: [0.15, 0.5, 1], temperature: [-40, 27, 125] };
  const nearest = (list, v) => list.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a), list[0]);
  /* the shapes the material you chose comes in: the engine makes the choice whole, so ask it */
  let shapesOk = null;
  function allowed() {
    if (shapesOk?.material !== S.material) {
      const e = ctx.engines[0], n = e.inputs.shape.range[1] + 1;
      shapesOk = { material: S.material, list: Array.from({ length: n }, (_, i) => i).filter(i => ctx.run(e, { material: S.material, shape: i, way: 0 }).choice.shape === i) };
    }
    return shapesOk.list;
  }
  /* the real tool models silicon over a barrier, and nothing else here */
  const silicon = () => S.material === 4 && S.way === 0;

  /* the tool's curve as a small figure: the current on a scale of tenfolds against the gate's voltage, and
     Principle's floor beside it through the threshold */
  const CW = 150, CH = 54, curveX = (vg, c) => (2 + (CW - 4) * vg / c.at(-1)[0]).toFixed(1), curveY = l => (CH - 3 - (CH - 6) * clamp((l + 12.5) / 9.5)).toFixed(1);
  function curveHtml(o) {
    const c = o.curve, d = c.map(([vg, l], i) => (i ? 'L' : 'M') + curveX(vg, c) + ' ' + curveY(l)).join('');
    const vt = o.values.threshold, l0 = Math.log10(1e-7 / o.snapped.length), v0 = vt - 0.3, lf = l0 - 300 / o.floor;
    return `<svg class="fig-curve" viewBox="0 0 ${CW} ${CH}" width="${CW}" height="${CH}" aria-hidden="true">` +
      `<line class="fig-curve-floor" x1="${curveX(v0, c)}" y1="${curveY(lf)}" x2="${curveX(vt, c)}" y2="${curveY(l0)}"/>` +
      `<path class="fig-curve-line" d="${d}"/><circle class="fig-curve-dot" r="3.5" cx="${curveX(c.at(-1)[0], c)}" cy="${curveY(c.at(-1)[1])}"/></svg>`;
  }

  /* electrons through the device: they wait at the gate while it is off and cross while it is on. on: 0 to 1 (else
     the device's own slow beat); leak: the share that cross anyway; few: a thin current; wide: across the width */
  function flow(dt, t, o) {
    const L = meta.lanes, moving = !still(), beat = (t / 5) % 1;
    const on = o.on ?? (moving ? smooth(0.06, 0.16, beat) - smooth(0.56, 0.66, beat) : 1);
    const span = L.x[1] - L.x[0], uGate = (-L.gate - L.x[0]) / span, n = o.few ? 8 : 24;
    for (const e of electrons.list) {
      if (e.i >= n) { electrons.put(e, L.x[0] + 0.4, L.ys[0], (L.z[0] + L.z[1]) / 2, 0); continue; }
      const leaks = (e.i * 7 % 10) / 10 < o.leak, open = on > 0.5 || leaks || e.u > uGate - 0.01;
      if (moving && (open || e.u < uGate - 0.03 - e.b * 0.1)) e.u = (e.u + dt * 0.22 * o.speed * (open ? 1 : 0.6)) % 1;
      const z = o.wide ? L.z[0] + (L.z[1] - L.z[0]) * e.c : L.z[1] - e.c * (L.z[1] - L.z[0]);
      electrons.put(e, L.x[0] + e.u * span, L.ys[e.i % L.ys.length], z, (o.size || 1) * Math.min(1, e.u / 0.06, (1 - e.u) / 0.06));
    }
    const P = world.palette();
    for (const m of gates) { m.emissive.copy(P.accent); m.emissiveIntensity = 0.45 * on * (0.4 + 0.6 * P.glow); }
  }

  /* ---- every frame: the glides, the hill, the copies, the electrons ---- */
  world.onFrame((dt, now) => {
    for (const g of Object.values(G)) if (g.ms > 0) { const k = clamp((now - g.t0) / g.ms); g.v = g.from + (g.to - g.from) * (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2); if (k >= 1) g.ms = 0; }
    hill.set(G.top.v, G.hill.v);
    /* a copy alive looks as the switch does; one worn out or dead from the start wears that colour all over */
    const P = world.palette(), tones = [{ active: P.doped, gate: P.accent }, { active: P.warm, gate: P.warm }, { active: P.bad, gate: P.bad }];
    const ens = at === 'ensemble' && out?.fates, mine = tones[ens ? out.fates[copies.home] : 0];
    /* leaving, the copies go back into the one you hold, as they were */
    if (ens) spreadAs = { form: meta.form, fates: out.fates };
    if (G.spread.v > 0.002 && spreadAs) copies.set(G.spread.v, spreadAs.form, spreadAs.fates, tones);
    else copies.set(0);
    mats.gateTop.color.copy(mine.gate); mats.source.color.copy(mine.active); mats.drain.color.copy(mine.active);
    if (at !== 'intuition' && at !== 'engineering' && at !== 'exact') for (const m of gates) m.emissiveIntensity = 0;
    if (!at) { for (const e of electrons.list) electrons.put(e, -3, 2, -0.6, 0); return; }
    if (!still()) clock += dt;
    LEVELS[at].frame(dt, clock);
  });

  /* the figures wait (hush) while the camera is still flying in */
  let hush = 0, list = [], spreadAs = null;
  function refresh(ms) {
    const L = LEVELS[at], e = ctx.engines[0];
    out = ctx.run(e, L.input());
    list = L.draw(ms).filter(f => !narrow() || (f.rank ?? 0) >= 8);
    if (performance.now() >= hush) figures.show(list);
  }
  const narrow = () => innerWidth < 720;
  /* the one caption, low on the picture above the strip: the same place on every level */
  function speak(text) { if (text !== said) { said = text; caption.say(text); } }

  /* set the body as built, before anything is asked of it: the object stands on its plinth for good */
  body.pose(built().form, 0);
  hill.set(0.3, 0);

  return {
    group: root,
    /* the view of a level, for the stage's camera; a narrow picture stands farther back */
    view(level, aspect) {
      const v = LEVELS[level].view, back = Math.max(1, 1.5 / aspect);
      return { ...v, r: v.r * Math.pow(back, 0.55), at: [v.at[0], v.at[1] - (back - 1) * (level === 'ensemble' ? 0 : 1.2), v.at[2]] };
    },
    /* the engine input of a level as it is set now, for the stage to ask every judge; null: nothing to ask */
    input: level => LEVELS[level].input(),
    judged: level => level !== 'exact' || silicon(),
    dials: () => LEVELS[at].dials(),
    /* show a level: the same object, redrawn where it stands, over ms. arrive: the camera is still flying in from
       the island for that long, so the figures and the caption wait for it */
    show(c, ms, arrive = 0) {
      const first = at !== c.level;
      ctx = c; at = c.level;
      if (first) electrons.hand(ms);
      hush = performance.now() + arrive;
      refresh(ms);
      if (!first) return;
      clearTimeout(sayTimer);
      const o = LEVELS[at].opening, open = () => { hush = 0; if (at === c.level) { figures.show(list); speak(typeof o === 'function' ? o() : o); } };
      if (arrive > 0) { figures.clear(); caption.say(''); said = ''; sayTimer = setTimeout(open, arrive); } else open();
    },
    /* a dial moved: the object follows at once, the caption says the engine's verdict when the hand rests */
    set(id, value) {
      const L = LEVELS[at], d = L.dials().find(x => x.id === id);
      S[id] = d.stops ? d.stops[value] : value;
      if (id === 'material') { const ok = allowed(); if (!ok.includes(S.shape)) S.shape = ctx.run(ctx.engines[0], L.input()).choice.shape; }
      refresh(move());
      clearTimeout(sayTimer);
      sayTimer = setTimeout(() => speak(out.verdict), 380);
    },
    /* back on the island: the device as built, at rest on its plinth */
    rest(ms) {
      at = null; said = ''; clearTimeout(sayTimer);
      electrons.hand(ms);
      meta = built();
      body.pose(meta.form, ms);
      glide(G.hill, 0, ms); glide(G.spread, 0, ms);
      figures.clear();
    }
  };
}
