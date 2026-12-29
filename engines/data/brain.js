/* The sourced facts of the brain that stands beside the machines (brain/), in the shape of engines/data/facts.js. */

export const BRAIN = [
  {
    id: 'wiring-rule',
    value: 'The more parts, the more wires cross to the rest, by nearly the same rule in people, in a worm and in a chip: an exponent of 0.75 and 0.78, of 0.77, and of 0.73',
    detail: 'Bassett and others, Table 1, the exponent of the connections themselves: of a brain by two kinds of scan (which see wiring only indirectly, the one in five people), of the worm C. elegans, and of one small test circuit, s953. Laid out in space the chip is further from the cheapest layout than the two brains, partly for the way it was laid out.',
    kind: 'peer', source: 'Bassett et al., PLoS Computational Biology (2010)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2858671', verified: '2026-12-28',
    figures: { people: { value: 0.75, unit: '' }, peopleToo: { value: 0.78, unit: '' }, worm: { value: 0.77, unit: '' }, chip: { value: 0.73, unit: '' } }
  },
  {
    id: 'brain-spends',
    value: 'A brain has about 17 W of sugar to live on; its thinking part spends 3.52 W on sending and 0.10 W on calculating',
    detail: 'Levy and Calvert, Communication consumes 35 times more energy than computation in the human cortex: their own sums, from scans and from what is known of cells, for a brain at rest and a rate of one pulse a second. 0.12 W of the sending happens at the contact points themselves, the rest on the way.',
    kind: 'peer', source: 'Levy and Calvert, PNAS (2021)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8106317', verified: '2026-12-24',
    figures: { sugar: { value: 17, unit: 'W' }, send: { value: 3.52, unit: 'W' }, there: { value: 0.12, unit: 'W', note: 'of the sending, at the contact points' }, sums: { value: 0.1, unit: 'W' } }
  },
  {
    id: 'brain-cells',
    value: 'About 86 billion nerve cells, 19 in 100 of them in the folded sheet',
    detail: 'Azevedo and others counted the cells of four men\'s brains. The sheet is more than four fifths of the weight, and holds a fifth of the nerve cells.',
    kind: 'peer', source: 'Azevedo et al., J Comp Neurol (2009)', url: 'https://pubmed.ncbi.nlm.nih.gov/19226510/', verified: '2026-12-24',
    figures: { all: { value: 86, unit: 'billion' }, sheet: { value: 19, unit: '%' } }
  },
  {
    id: 'folded-sheet',
    value: 'The sheet is about 2.5 mm thick, between 1 and 4.5 mm',
    detail: 'The average of older measurements, as Fischl and Dale sum it up before their own; quoted by Harvard\'s BioNumbers.',
    kind: 'peer', source: 'Fischl and Dale, PNAS (2000), in BioNumbers', url: 'https://bionumbers.hms.harvard.edu/bionumber.aspx?id=110098', verified: '2026-12-24',
    figures: { thick: { value: 2.5, unit: 'mm' } }
  },
  {
    id: 'steep-gate',
    value: 'About 4 mV more, and a nerve lets nearly three times as much through',
    detail: 'Hodgkin and Huxley on the nerve of a squid: its conductance for sodium rises e times, which is 2.7 times, with only about 4 mV, as Bezanilla tells it in a review of the charges that feel the voltage. That is where the gates begin to open.',
    kind: 'peer', source: 'Bezanilla, J Gen Physiol (2018)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6028497', verified: '2026-12-24',
    figures: { step: { value: 4, unit: 'mV' } }
  },
  {
    id: 'gate-atoms',
    value: 'A sodium gate shut and open, atom by atom: four arms with four charges each',
    detail: 'Catterall, Wisedchaisri and Zheng, on a gate from a bacterium, a relative of ours. Its shut shape is Protein Data Bank 6P6W, the open one 5VB8. Between the two each arm moves outward by 11.5 Å; the way it goes there is drawn.',
    kind: 'peer', source: 'Catterall et al., Nat Chem Biol (2020)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7678813', verified: '2026-12-24',
    figures: { arms: { value: 4, unit: 'arms' }, charges: { value: 4, unit: 'charges an arm' } }
  },
  {
    id: 'steep-and-unlike',
    value: 'Steeper switches save much less when no two are alike: 7 times less energy than today\'s if all were the same, 4.5 times if they differ',
    detail: 'Strangio and others, tunnel transistors against ordinary ones, a sum of 32 bits, all simulated. Each switch was given the same chance difference, 35 mV, in both kinds, and then the voltage of the steep ones could not go below about 200 mV. They are another kind of steep switch than the borrowed one here.',
    kind: 'peer', source: 'Strangio et al., IEEE Trans. Electron Devices (2016)', url: 'https://air.uniud.it/bitstream/11390/1083950/1/Strangio_TED_2016_IRIS.pdf', verified: '2026-12-24',
    figures: { least: { value: 200, unit: 'mV' }, alike: { value: 7.2, unit: 'times' }, unlike: { value: 4.5, unit: 'times' } }
  },
  {
    id: 'joined-in-silicon',
    value: 'Transistors with a layer whose charges turn together have been reported down to about 40 mV for ten times the current, where 60 is the limit of ordinary ones',
    detail: 'Alam, Si and Ye, a review of transistors with negative capacitance. Whether the layer really acts as one, and how fast it can, was not settled for them.',
    kind: 'peer', source: 'Alam, Si and Ye, Appl. Phys. Lett. (2019)', url: 'https://arxiv.org/pdf/1903.03884', verified: '2026-12-24',
    figures: { best: { value: 40, unit: 'mV' }, limit: { value: 60, unit: 'mV' } }
  },
  {
    id: 'tight-and-quick',
    value: 'A processor of steeper switches is quicker at the same voltage, though each lets no more through when it is shut',
    detail: 'Amrouch and others, a whole small processor of transistors with negative capacitance at 7 nm, all simulated. Each switch was set to leak as little as the ordinary one it is held against. The lower the voltage, the more it gains.',
    kind: 'projection', source: 'Amrouch et al., KIT', url: 'https://publikationen.bibliothek.kit.edu/1000095961/127669497', verified: '2026-12-24',
    figures: {}
  },
  {
    id: 'contacts-that-sum',
    value: 'A chip whose contacts do the sums themselves: 64 sheets of 256 by 256, on 144 mm²',
    detail: 'IBM\'s HERMES chip, Le Gallo and others, made at 14 nm and measured. Each of its 4.2 million numbers is how well a bit of phase-change glass lets current through. In its careful mode all sheets take one step together in 520 ns, at 2.48 trillion operations for a joule. It told small pictures apart 92.8% of the time, where exact sums reach 93.7%.',
    kind: 'reported', source: 'Le Gallo et al., Nature Electronics (2023)', url: 'https://arxiv.org/abs/2212.02872', verified: '2026-12-25',
    figures: { holds: { value: 4.194304, unit: 'million numbers' }, area: { value: 144, unit: 'mm²' }, sheets: { value: 64, unit: 'sheets' }, lines: { value: 256, unit: 'lines each way' }, step: { value: 520, unit: 'ns' }, perWatt: { value: 2.48, unit: 'trillion operations a joule' } }
  },
  {
    id: 'contacts-in-depth',
    value: 'Such contacts stacked in many layers: 4.8 million numbers on a square millimetre, each good for 3 to 4 bits',
    detail: 'Narayanan and others, IBM and Micron: flash memory stacked in depth and bonded to a chip that reads it, made and measured. 24 million numbers on the 5 mm² of one block. Each is set to one of 16 steps, and a whole sum is off by about 4%.',
    kind: 'reported', source: 'Narayanan et al., arXiv (2026)', url: 'https://arxiv.org/abs/2611.27479', verified: '2026-12-25',
    figures: { close: { value: 4.8, unit: 'million a mm²' }, steps: { value: 16, unit: 'steps' }, off: { value: 4.1, unit: '%' } }
  },
  {
    id: 'water-between-chips',
    value: 'Three chips on each other with water between them: 390 W taken away, and 54.7 °C more than the water where it was warmest',
    detail: 'Brunschwiler and others, IBM Zurich with EPFL: a test pile of 1 cm², measured and calculated, the water pressed through at 1 bar. Each chip gave 250 W on a square centimetre in its hot spots and 50 elsewhere. Of all ways to cool a pile it is the only one that grows with the number of chips, and it competes with the wires for room.',
    kind: 'reported', source: 'Brunschwiler et al., ITherm (2010)', url: 'https://research.ibm.com/publications/heat-removal-performance-scaling-of-interlayer-cooled-chip-stacks', verified: '2026-12-25',
    figures: { chips: { value: 3, unit: 'chips' }, heat: { value: 390, unit: 'W' }, side: { value: 1, unit: 'cm²' }, warmer: { value: 54.7, unit: '°C' } }
  },
  {
    id: 'driving-water',
    value: 'To drive water through sixty such piles takes about 180 W, with 32.3 ml a minute through every gap, at 1 bar',
    detail: 'Sabry and others, EPFL, Boston and IBM: calculated for a rack of sixty piles of chips on one pump, its pipes and valves with it. A layer has 115 mm². The largest pile there has four chips and three gaps, and the lab divides by three; the paper does not say how many each of the sixty has. In another paper the same group counts 70 W. At this pressure and flow the water itself takes a twentieth of a watt a gap, so nearly all is lost on the way.',
    kind: 'simulated', source: 'Sabry et al., IEEE TCAD (2011)', url: 'https://www.bu.edu/peaclab/files/2014/03/sabry_TCAD11.pdf', verified: '2026-12-25',
    figures: { watts: { value: 180, unit: 'W' }, piles: { value: 60, unit: 'piles' }, gaps: { value: 3, unit: 'gaps a pile' }, flow: { value: 32.3, unit: 'ml a minute' }, area: { value: 115, unit: 'mm²' }, press: { value: 1, unit: 'bar' } }
  },
  {
    id: 'room-for-water',
    value: 'A gap for water is 100 µm high, and the wires that cross it stand 100 µm apart',
    detail: 'Sabry and others, for a chip with memory on top: channels 100 µm high between chips of 50 µm; the wires, 50 µm thick, go up through the walls between them. 4,096 of them take 41.8 mm².',
    kind: 'simulated', source: 'Sabry et al., IEEE TCAD (2013)', url: 'https://www.bu.edu/peaclab/files/2014/03/sabry_TCAD13.pdf', verified: '2026-12-25',
    figures: { high: { value: 100, unit: 'µm' }, apart: { value: 100, unit: 'µm' } }
  },
  {
    id: 'rest-guards',
    value: 'In a simulated brain something new wiped out the old, and sleep right after it brought the old back and kept both',
    detail: 'Gonzalez and others, San Diego: 800 nerve cells, with contacts that change by when they fire. A second order of the same cells was taught after a first. While the net slept, both came up again by themselves.',
    kind: 'simulated', source: 'González et al., eLife (2020)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7440920/', verified: '2026-12-25'
  },
  {
    id: 'large-ones-forget',
    value: 'Taught five new tasks one after another, language models of 7 billion numbers scored 14 to 35% lower in many subjects, on average along the way',
    detail: 'Luo and others: BLOOM, BLOOMZ, LLaMA and Alpaca, each asked the same questions before the first task and after each. The figures are the mean of how much lower they scored after each of the five; at the end it was 16 to 35%, by the scores in their table 6. Some of the lost came back when a few general tasks were mixed in.',
    kind: 'measured', source: 'Luo et al., on forgetting, arXiv (2025)', url: 'https://arxiv.org/abs/2308.08747', verified: '2026-12-25',
    figures: { size: { value: 7, unit: 'billion numbers' }, least: { value: 14, unit: '%' }, most: { value: 35, unit: '%' } }
  },
  {
    id: 'own-answers-guard',
    value: 'A net that practises its own answers while it learns something new keeps much more of the old',
    detail: 'Anthony Robins, Otago: nobody has to keep the old examples. The net is asked anything, and what it answers is taught to it again beside the new.',
    kind: 'simulated', source: 'Robins, Connection Science (1995)', url: 'https://typeset.io/pdf/catastrophic-forgetting-rehearsal-and-pseudorehearsal-4e9ku43sdc.pdf', verified: '2026-12-25'
  },
  {
    id: 'coat-of-water',
    value: 'A grain of sodium in water has 5.5 waters close round it',
    detail: 'Galib and others, measured with X-rays: 5.5, give or take 0.3. So most have five or six.',
    kind: 'peer', source: 'Galib et al., J Chem Phys (2017)', url: 'https://www.osti.gov/pages/servlets/purl/1389653', verified: '2026-12-24',
    figures: { waters: { value: 5.5, unit: 'waters' } }
  },
  {
    id: 'salt-of-a-brain',
    value: 'The water around a brain holds 147 thousandths of a mol of sodium in a litre, and carries 1.45 S/m in a warm room',
    detail: 'Sodium in the liquid of the brain of healthy adults, 147, from table 1 of the review; what that liquid carries, 1.45 S/m at 25 °C and 1.79 S/m as warm as a body, measured by Baumann and others (IEEE Trans. Biomed. Eng. 1997) in the liquid of seven people.',
    kind: 'peer', source: 'J Cereb Blood Flow Metab (2016), table 1', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4776312/table/table1-0271678X15617172', verified: '2026-12-26',
    figures: { sodium: { value: 147, unit: 'mmol/L' }, carries: { value: 1.45, unit: 'S/m' } }
  },
  {
    id: 'salt-gets-on',
    value: 'How well salt carries a current in water, from very little of it to a tenth of a mol in a litre',
    detail: 'Equivalent conductance of sodium chloride in water at 25 °C, at 0, 0.0005, 0.001, 0.005, 0.01, 0.02, 0.05 and 0.1 mol/L, from table II of the report, which takes it from Harned and Owen (1958). The share of sodium alone, 50.1, from the usual tables.',
    kind: 'measured', source: 'Harned and Owen, in a report by A. D. Little (1962)', url: 'https://apps.dtic.mil/sti/pdfs/AD0415263.pdf', verified: '2026-12-25',
    figures: { none: { value: 126.45, unit: 'S cm²/mol' }, a: { value: 124.5, unit: 'S cm²/mol' }, b: { value: 123.74, unit: 'S cm²/mol' }, c: { value: 120.65, unit: 'S cm²/mol' }, d: { value: 118.51, unit: 'S cm²/mol' }, e: { value: 115.76, unit: 'S cm²/mol' }, f: { value: 111.06, unit: 'S cm²/mol' }, g: { value: 106.74, unit: 'S cm²/mol' }, sodium: { value: 50.1, unit: 'S cm²/mol' } }
  },
  {
    id: 'pure-water',
    value: 'Pure water at 25 °C carries 0.055 millionths of a siemens in a centimetre',
    detail: 'By how much of it falls apart by itself, and how fast those two pieces go. Water that stands in air takes up some of it, and carries many times more.',
    kind: 'reported', source: 'Wu and Berezansky, J. Res. NIST (1995)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4887229/', verified: '2026-12-25',
    figures: { carries: { value: 0.055, unit: 'µS/cm' } }
  },
  {
    id: 'pure-silicon',
    value: 'Pure silicon at 300 K resists with 320,000 ohm centimetres',
    detail: 'Its intrinsic resistivity, with 10¹⁰ electrons freed by heat in a cubic centimetre. Others give 230,000.',
    kind: 'reported', source: 'Ioffe Institute, NSM Archive: silicon', url: 'https://www.ioffe.ru/SVA/NSM/Semicond/Si/bandstr.html', verified: '2026-12-25',
    figures: { resists: { value: 3.2e5, unit: 'Ω cm' } }
  },
  {
    id: 'electrons-get-on',
    value: 'How easily an electron gets on in silicon, by how many guests of phosphorus there are',
    detail: 'Masetti, Severi and Solmi (IEEE Trans. Electron Devices 1983), table I, as the simulator Allpix Squared takes it over: 1414 cm²/Vs where there are few, and less the more there are.',
    kind: 'peer', source: 'Masetti et al. (1983), in Allpix Squared', url: 'https://code.ornl.gov/xrflab109/allpix-squared/-/commit/9de908dd5db0b9b1b537a9d88e10d0fd29ca055d', verified: '2026-12-25',
    figures: { most: { value: 1414, unit: 'cm²/Vs' }, least: { value: 68.5, unit: 'cm²/Vs' }, drop: { value: 56.1, unit: 'cm²/Vs' }, many: { value: 9.2e16, unit: 'per cm³' }, crowd: { value: 3.41e20, unit: 'per cm³' }, bend: { value: 0.711, unit: '' }, fall: { value: 1.98, unit: '' } }
  },
  {
    id: 'brain-from-scans',
    value: 'The brain and the heart in the picture',
    detail: 'BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution 4.0 International. Taken from scans of one man; simplified, cut open and coloured by us.',
    kind: 'dataset', source: 'BodyParts3D, © DBCLS, CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html', verified: '2026-12-24', figures: {}
  }
];
export const brainFact = id => { const f = BRAIN.find(f => f.id === id); if (!f) throw new RangeError(`no fact "${id}" (engines/data/brain.js)`); return f; };
export const ofBrain = (id, k) => { const v = brainFact(id).figures[k]?.value; if (v === undefined) throw new RangeError(`"${id}" has no figure "${k}"`); return v; };
