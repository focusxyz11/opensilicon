/* Invent a transistor. A switch made of a material, in a shape, switching one way, against
   today's silicon fin and the 60 mV line. A compact model with honest trends, not a device simulator. Old repo:
   src/engines/switch.js (#/do/transistor); the invented material, the front and the ledger stay there for #6.

   - How steeply it turns on: the swing. Carriers over a barrier need at least (kT/q) ln 10 for each tenfold
     (swing.js); the gate never holds the channel perfectly, so the swing is that floor times a body factor m ≥ 1 (the
     shape's), plus the traps at the insulator (Cit / Cox, against 1 nm of silicon dioxide). Tunnelling through the
     barrier is not bound by the floor, but its current falls fast with a wider gap (exp(−4.5 Eg^1.5), the lab's
     choice of constant). A ferroelectric in the gate (negative capacitance) lowers m by 0.25.
   - Whether it turns off: the band gap sets the floor of the current when off. No gap, about ten times between on
     and off; each 2 kT ln 10 of gap adds a tenfold. A clean switch has ten thousand times less current off than on,
     with half a tenfold to spare.
   - The lowest clean voltage: four tenfolds at its swing, plus three spreads of the copies' threshold on each side.
     The spreads and the traps are the lab's simplification, not measured values.
   - Energy per switch: C V², so (V / V of today's fin)². Speed: current over voltage, against today's fin; a short
     channel stops gaining from mobility (µ / (1 + µ / 2500), the lab's simplification).
   - A factory could make it: a known material that survives every step of the line after it goes in (a crystal
     meets the front end's 1,050 °C anneal, a sheet or tubes laid on a finished chip only the back end's 400 °C), and
     holes no slower than a tenth of its electrons, for a pair.

   The judge: it beats today when it spends less energy per switch than the silicon fin, at no less than half its
   speed, and a factory could make it. The verdict is the model's, never a dial's position.

   Sources (each verified on the date given):
     the 60 mV floor            Ionescu and Riel, Nature 479, 329 (2011)                      24 Nov 2026
     tunnelling, 31.1 mV        Sarkar et al., Nature 526, 91 (2015)                          24 Nov 2026
     negative capacitance       Si et al., Nature Nanotechnology 13, 24 (2018)                24 Nov 2026
     silicon, germanium, InGaAs Ioffe Institute, NSM archive                                  24 Nov 2026
     gallium nitride            Ioffe Institute; Jena et al.; Poncé et al.                    24 Nov 2026
     molybdenum disulfide       Mak et al., PRL 105 (2010); Zhu et al., Nat. Nano. (2023)     24 Nov 2026
     carbon nanotubes           Dürkop et al., Nano Letters 4, 35 (2004)                      24 Nov 2026
     graphene                   Schwierz, Nature Nanotechnology 5, 487 (2010)                 24 Nov 2026
     oxide (IGZO)               Kamiya and Hosono, NPG Asia Materials 2, 15 (2010)            1 Dec 2026
     gate all around in volume  TSMC N2, since Q4 2025 (Gigazine)                             25 Nov 2026
     the stacked pair           Intel, VLSI 2026 (Intel Newsroom)                             28 Nov 2026
     nanotubes at 200 °C        Shulaker et al., Nature 547, 74 (2017), in Physics Today      1 Dec 2026 */

import { swingLimit } from './swing.js';

const T_ROOM = 300;
export const DECADES = 4;          // a clean switch: ten thousand times less current off than on
const SPARE = 0.5;                 // and half a tenfold to spare below the leakage floor
const K_EV = 8.617333e-5;          // eV per kelvin
const MU_SAT = 2500;               // cm²/Vs: where a short channel stops gaining from mobility
const PAIR = 0.1;                  // holes at least a tenth of electrons for a pair
const NC_GAIN = 0.25;              // how much a ferroelectric lowers the body factor
const COX = 3.9 * 8.854e-14 / 1e-7, Q = 1.602e-19;   // F/cm² of 1 nm of silicon dioxide; an electron's charge
const SLOWEST = 0.5;               // a switch far slower than today's would need far more of them
const HEAT = { front: 1050, back: 400 };   // °C: the hottest step of the line after the channel goes in

/* the known materials, by band gap: gap (eV), electron and hole mobility (cm²/Vs; null: holes not usable), traps at
   its insulator (per cm² per eV, the lab's simplification), the form it comes in, where it enters the line, and its
   melting point (°C) */
export const MATERIALS = [
  { id: 'graphene', name: 'Graphene', eg: 0, me: 10000, mh: 10000, dit: 1e12, form: 'sheet', stage: 'back', melt: null, status: 'lab' },
  { id: 'ge', name: 'Germanium', eg: 0.66, me: 3900, mh: 1900, dit: 1e12, form: 'bulk', stage: 'front', melt: 937, status: 'lab' },
  { id: 'cnt', name: 'Carbon nanotubes', eg: 0.7, me: 100000, mh: 100000, dit: 1e12, form: 'tube', stage: 'back', melt: null, status: 'lab' },
  { id: 'ingaas', name: 'Indium gallium arsenide', eg: 0.74, me: 12000, mh: 300, dit: 3e12, form: 'bulk', stage: 'front', melt: 1100, status: 'lab' },
  { id: 'si', name: 'Silicon', eg: 1.12, me: 1400, mh: 450, dit: 1e10, form: 'bulk', stage: 'front', melt: 1412, status: 'product' },
  { id: 'mos2', name: 'Molybdenum disulfide', eg: 1.8, me: 36, mh: null, dit: 1e12, form: 'sheet', stage: 'back', melt: null, status: 'lab' },
  { id: 'oxide', name: 'Oxide (IGZO)', eg: 3.0, me: 10, mh: null, dit: 1e12, form: 'sheet', stage: 'back', melt: null, status: 'lab' },
  { id: 'gan', name: 'Gallium nitride', eg: 3.39, me: 2000, mh: 31, dit: 1e12, form: 'bulk', stage: 'front', melt: 2500, status: 'product' }
];
/* the shapes, by the gate's grip: the body factor m, the spread of the copies' thresholds (mV), the forms of material
   each holds, and the ground a gate of it takes against fins side by side */
export const SHAPES = [
  { id: 'planar', name: 'Flat', m: 1.26, sigma: 20, forms: ['bulk', 'tube'], status: 'product', area: 1 },
  { id: 'fin', name: 'Fin', m: 1.12, sigma: 12, forms: ['bulk'], status: 'product', area: 1 },
  { id: 'gaa', name: 'Gate all around', m: 1.05, sigma: 10, forms: ['bulk', 'tube', 'sheet'], status: 'product', area: 1 },
  { id: 'cfet', name: 'Stacked pair', m: 1.05, sigma: 11, forms: ['bulk'], status: 'lab', area: 0.5 },
  { id: 'sheet', name: 'One-atom-thin sheet', m: 1.03, sigma: 12, forms: ['sheet'], status: 'lab', area: 1 }
];
export const WAYS = [
  { id: 'therm', name: 'Over a barrier', status: 'product' },
  { id: 'nc', name: 'Ferroelectric gate', status: 'lab' },
  { id: 'tunnel', name: 'Tunnelling through', status: 'lab' }
];
const FORM_SIGMA = { bulk: 0, sheet: 2, tube: 6 };   // tubes' diameters vary, and so do their thresholds
const TRAP_SIGMA = 4;                                // mV of spread per 10¹² traps per cm² per eV
const ids = list => list.map(x => x.id);
const TODAY = { material: ids(MATERIALS).indexOf('si'), shape: ids(SHAPES).indexOf('fin'), way: 0 };

/* the shapes a material comes in, as indexes of SHAPES */
export const shapesFor = material => SHAPES.map((s, i) => (s.forms.includes(MATERIALS[material].form) ? i : -1)).filter(i => i >= 0);
/* a choice made whole: a shape the material comes in (else the fin, else its first) */
function whole({ material, shape, way }) {
  const m = Math.round(material), ok = shapesFor(m), s = Math.round(shape);
  return { material: m, shape: ok.includes(s) ? s : ok.includes(TODAY.shape) ? TODAY.shape : ok[0], way: Math.round(way) };
}

function raw(choice) {
  const c = whole(choice), M = MATERIALS[c.material], S = SHAPES[c.shape], W = WAYS[c.way];
  const S0 = swingLimit(T_ROOM), cit = Q * M.dit / COX, m = S.m + cit;
  let swing, share;
  if (W.id === 'tunnel') { swing = 0.54 * S0 * S.m + 2 * S0 * cit; share = Math.exp(-4.5 * Math.pow(M.eg, 1.5)); }
  else if (W.id === 'nc') { swing = S0 * (m - NC_GAIN); share = 0.9; }
  else { swing = S0 * m; share = 1; }
  const sigma = S.sigma + FORM_SIGMA[M.form] + TRAP_SIGMA * M.dit / 1e12;
  /* the leakage floor: tenfolds between on and the least current off */
  const floor = Math.min(10, 1 + M.eg / (2 * K_EV * T_ROOM * Math.LN10));
  const clean = floor >= DECADES + SPARE;
  const vt = (DECADES * swing + 3 * sigma) / 1000, vmin = vt + 3 * sigma / 1000;
  const ion = share * M.me / (1 + M.me / MU_SAT);
  const heat = HEAT[M.stage], survives = M.melt == null ? M.stage === 'back' : M.melt > heat;
  return { choice: c, M, S, W, swing, floor, clean, vmin, ion, pair: M.mh != null && M.mh / M.me >= PAIR, heat, survives,
    status: [M, S, W].some(x => x.status === 'lab') ? 'lab' : 'product', steep: swing < S0 };
}
const REF = raw(TODAY);

/* what happened, in one line: the most telling thing about this switch */
function say(r, energy, speed) {
  const mv = r.swing.toFixed(0), v = r.vmin.toFixed(2), e = (energy * 100).toFixed(0);
  const s = speed >= 0.1 ? speed.toFixed(1) : String(+speed.toPrecision(1));
  if (!r.clean) return r.M.eg === 0 ? 'Graphene is the fastest of all, and it has no band gap: it never turns off.'
    : 'With so small a band gap, current leaks across it: it never gets ten thousand times lower when off.';
  if (!r.survives) return `${r.M.name} ${energy < 1 ? 'wins on paper, but it' : 'would not survive: it'} melts at ${r.M.melt} °C, and the line heats every wafer to ${r.heat.toLocaleString('en')} °C.`;
  if (r.W.id === 'tunnel') return `Tunnelling turns on at ${mv} mV per tenfold, past the 60 mV line, at ${s}× today's speed.`;
  if (r.W.id === 'nc') return r.steep ? `A ferroelectric gate: ${mv} mV per tenfold, past the line. Shown in a lab; argued at a chip's speed.`
    : `The ferroelectric helps, but this shape's grip is too loose to pass the 60 mV line: ${mv} mV.`;
  if (!r.pair) return `${r.M.name}'s electrons work, but its holes are slow or missing: a chip needs a pair.`;
  if (r.choice.material === TODAY.material && r.choice.shape === TODAY.shape) return `Today's switch: a silicon fin, gripped on three sides, clean at ${v} V. This is the bar.`;
  return energy < 1 ? `${e}% of today's energy per switch, at ${v} V and ${s}× its speed.`
    : `${e}% of today's energy per switch: it needs ${v} V to switch every copy cleanly.`;
}

export default {
  id: 'invent',
  about: "Invent a transistor: a material, a shape and a way of switching against today's silicon fin and the 60 mV line",
  source: 'before-zero places/switch/engines/invent.js (old repo: src/engines/switch.js); sources listed above',
  inputs: {
    material: { unit: 'choice', range: [0, MATERIALS.length - 1], default: TODAY.material, choices: MATERIALS.map(m => m.name) },
    shape: { unit: 'choice', range: [0, SHAPES.length - 1], default: TODAY.shape, choices: SHAPES.map(s => s.name) },
    way: { unit: 'choice', range: [0, WAYS.length - 1], default: TODAY.way, choices: WAYS.map(w => w.name) }
  },
  outputs: {
    swing: { unit: 'mV per tenfold', kind: 'modeled' },
    voltage: { unit: 'V', kind: 'modeled' },
    energy: { unit: '× today', kind: 'modeled' },
    speed: { unit: '× today', kind: 'modeled' }
  },
  run(input) {
    const r = raw(input);
    /* a switch that never turns off cleanly has no clean voltage, so no energy or speed to compare: left out */
    const energy = Math.pow(r.vmin / REF.vmin, 2), speed = (r.ion / REF.ion) / (r.vmin / REF.vmin);
    const values = r.clean ? { swing: r.swing, voltage: r.vmin, energy, speed } : { swing: r.swing };
    const goals = { off: r.clean, energy: r.clean && energy < 1 - 1e-9, steep: r.clean && r.steep,
      factory: r.clean && r.survives && r.pair && energy < 1 - 1e-9 && speed >= SLOWEST };
    return {
      values,
      verdict: say(r, energy, speed),
      tradeoffs: ['A new shape wins energy first; only a new way to switch gets past the 60 mV line, and each pays for it: tunnelling in current, a ferroelectric in doubt.'],
      /* for the picture: the choice made whole (a shape the material comes in), the goals met, whether it beats
         today's bar, the tenfolds between on and off, and how sure it is ('product' or shown in a 'lab') */
      choice: r.choice, goals, passes: goals.factory, clean: r.clean, floor: r.floor, status: r.status,
      today: { swing: REF.swing, voltage: REF.vmin, energy: 1, speed: 1 }, line: swingLimit(T_ROOM)
    };
  }
};
