/* The lab's sourced facts: every figure a picture uses, with its source, its link, its kind and the day it was last
   checked. Only the facts a built place reads are here; the old lab's full list (360 facts) stays in
   focusxyz11/open-silicon-lab, src/data/facts.json, and is ported a fact at a time as places need them. A place
   names a fact by id and never restates its number. */

export const FACTS = [
  {
    id: 'ibm-2nm-nanosheet',
    topic: 'transistor',
    value: '44 nm gate pitch, 12 nm gate length, three sheets 5 nm thick and 40 nm wide, the stack 75 nm high',
    detail: "IBM's 2 nm gate-all-around nanosheet transistor in cross-section, as Semiconductor Digest reported it on 3 June 2021: a three-sheet stack on a bulk wafer. The gap between sheets and the inner spacer are the article author's own readings of the section, not IBM's figures. Nanosheets on the same chip can be 15 to 70 nm wide.",
    kind: 'reported',
    source: 'Semiconductor Digest',
    published: '2021-06-03',
    url: 'https://semiconductor-digest.com/?p=14805',
    verified: '2026-12-13',
    figures: {
      gatePitch: { value: 44, unit: 'nm' },
      gateLength: { value: 12, unit: 'nm' },
      sheets: { value: 3, unit: 'sheets' },
      sheetThick: { value: 5, unit: 'nm' },
      sheetWidth: { value: 40, unit: 'nm' },
      stack: { value: 75, unit: 'nm' },
      sheetGap: { value: 10, unit: 'nm', kind: 'estimate', note: "read off the section by the article's author" },
      innerSpacer: { value: 5, unit: 'nm', kind: 'estimate', note: "read off the section by the article's author" }
    }
  },
  {
    id: 'intel-4-wiring',
    topic: 'wiring',
    value: '18 metal layers; M0 at the fin pitch (30 nm), M1 and M3 at the gate pitch (50 nm), M2 and M4 at 1.5 times the fin pitch (45 nm)',
    detail: "Intel 4's interconnect design rules as Semiconductor Digest reported them from Intel's 2022 VLSI paper: an 18-layer metal stack; the M0 pitch matches the fin pitch, M1 and M3 match the contacted gate pitch, and M2 and M4, which run parallel to the fins, are at 1.5 times the fin pitch. The fin pitch is 30 nm and the gate pitch 50 nm. The pitches of the thirteen layers above M4 are in a table printed as an image and are not recorded here. IBM published no wiring sizes for its 2 nm test chip, so the lab draws this chip's.",
    kind: 'reported',
    source: 'Semiconductor Digest',
    published: '2022-10-01',
    url: 'https://semiconductor-digest.com/?p=20581',
    verified: '2026-12-19',
    figures: {
      layers: { value: 18, unit: 'layers' },
      m0Pitch: { value: 30, unit: 'nm' },
      m1Pitch: { value: 50, unit: 'nm', note: "the gate pitch of Intel 4" },
      m2Pitch: { value: 45, unit: 'nm' },
      m3Pitch: { value: 50, unit: 'nm', note: "the gate pitch of Intel 4" },
      m4Pitch: { value: 45, unit: 'nm' }
    }
  },
  {
    id: 'energy-moving-data',
    topic: 'energy',
    value: 'A 16-bit add costs 0.18 pJ; reading 16 bits from memory on the chip 8 to 11 pJ, from memory outside it 640 pJ',
    detail: 'Table I of Pedram, Richardson, Galal, Kvatinsky and Horowitz, Dark Memory and Accelerator-Rich System Optimization in the Dark Silicon Era. For a 45 nm chip; newer chips have other figures, and no table as plain as this one is published for them. The lab uses the lowest figure for memory on the chip, so it never makes the gap look larger than it is.',
    kind: 'reported',
    source: 'arXiv (Pedram et al.)',
    published: '2016-02-12',
    url: 'https://arxiv.org/pdf/1602.04183',
    verified: '2026-11-13',
    figures: {
      add: { value: 0.18, unit: 'pJ' },
      onChip: { value: 8, unit: 'pJ', note: '8 to 11: the lowest is used' },
      outside: { value: 640, unit: 'pJ' }
    }
  },
  {
    id: 'wire-charge',
    topic: 'energy',
    value: "About 0.2 fF for each µm of an ordinary wire, against about 2 fF for each µm of a gate's width",
    detail: "Lecture notes on interconnect, VLSI 1, University of Texas at Austin (after Weste and Harris). Typical figures: a wire's own changes with its width and with what runs beside it.",
    kind: 'reported',
    source: 'University of Texas at Austin, VLSI 1, lecture 13',
    url: 'https://users.ece.utexas.edu/~mcdermot/vlsi1/main/lectures/lecture_13.pdf',
    verified: '2026-12-21',
    figures: { wire: { value: 0.2, unit: 'fF/µm' }, gate: { value: 2, unit: 'fF/µm' } }
  },
  {
    id: 'transistor-trend',
    topic: 'history',
    value: 'From 2,300 transistors in 1971 to tens of billions in 2021',
    detail: 'Microprocessor Trend Data, one entry a chip (CC BY 4.0); the series stands in engines/data/chips.js.',
    kind: 'reported',
    source: 'Karl Rupp, Microprocessor Trend Data',
    url: 'https://github.com/karlrupp/microprocessor-trend-data',
    verified: '2026-11-25',
    figures: {}
  },
  {
    id: 'votes-1956',
    topic: 'reliability',
    value: 'Parts that sometimes fail can be joined into a whole that fails less often than any of them',
    detail: 'Probabilistic Logics and the Synthesis of Reliable Organisms from Unreliable Components, in Automata Studies (1956).',
    kind: 'reported',
    source: 'John von Neumann, Automata Studies (1956)',
    url: 'https://static.ias.edu/pitp/archive/2012files/Probabilistic_Logics.pdf',
    verified: '2026-11-28',
    figures: {}
  },
  {
    id: 'rule-110',
    topic: 'computation',
    value: 'Rule 110, eight bits, can compute whatever a computer can',
    detail: 'Universality in Elementary Cellular Automata.',
    kind: 'reported',
    source: 'Matthew Cook, Complex Systems 15 (2004)',
    url: 'https://www.complex-systems.com/abstracts/v15_i01_a01/',
    verified: '2026-11-28',
    figures: {}
  },
  {
    id: 'way-across',
    topic: 'emergence',
    value: 'On an endless square grid a way across appears exactly when more than half of the links are there',
    detail: 'The critical probability of bond percolation on the square lattice equals 1/2.',
    kind: 'reported',
    source: 'Harry Kesten, Commun. Math. Phys. 74 (1980)',
    url: 'https://doi.org/10.1007/BF01197577',
    verified: '2026-11-29',
    figures: {}
  }
];

const byId = new Map(FACTS.map(f => [f.id, f]));

export function fact(id) {
  const f = byId.get(id);
  if (!f) throw new RangeError(`no fact "${id}" in engines/data/facts.js`);
  return f;
}

/* one named figure of a fact: { value, unit, kind, note?, fact }; its kind is the fact's unless it says its own */
export function figure(id, name) {
  const f = fact(id), g = f.figures?.[name];
  if (!g) throw new RangeError(`fact "${id}" has no figure "${name}"`);
  return { ...g, kind: g.kind ?? f.kind, fact: f };
}
