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
    id: 'pictures-by-current',
    topic: 'questions',
    value: 'A chip that adds with currents told small pictures apart 92.81% of the time, where exact sums reach 93.67%',
    detail: 'M. Le Gallo and others, IBM, a chip of 64 blocks made and measured: "a hardware accuracy of 92.81% with TDP, which is less than 1% below the software baseline of 93.67%", on 32 by 32 pictures of ten kinds of things (CIFAR-10). It holds 4,194,304 numbers in phase-change glass, and with all blocks at work one step takes 520 ns in this careful mode. In its quick mode it was less exact. The glass changes with time, and that has to be made up for; the sums between the blocks were still digital.',
    kind: 'reported', source: 'Le Gallo et al., Nature Electronics (2023)', url: 'https://arxiv.org/abs/2212.02872', verified: '2026-12-29',
    figures: { holds: { value: 4.2, unit: 'million numbers' }, step: { value: 520, unit: 'ns' }, right: { value: 92.8, unit: '%' }, exact: { value: 93.7, unit: '%' } }
  },
  {
    id: 'tides-on-a-chain',
    topic: 'questions',
    value: 'A machine that summed 37 waves on a chain made the tide tables of the United States from 1912 to 1965',
    detail: 'National Oceanic and Atmospheric Administration, on Tide-Predicting Machine No. 2: "From 1912 to 1965, inclusively, they were made by means of the Coast and Geodetic Survey Tide-Predicting Machine No. 2"; "The machine summed 37 constituents" (this on the page about the machine itself, tidesandcurrents.noaa.gov/predma2.html). Each wave moved a wheel up and down, and one chain ran over all of them. The one in our picture has six and a cord.',
    kind: 'reported', source: 'NOAA, Tides and Currents', url: 'https://tidesandcurrents.noaa.gov/predhist.html', verified: '2026-12-29',
    figures: { from: { value: 1912, unit: 'year' }, to: { value: 1965, unit: 'year' }, waves: { value: 37, unit: 'waves' } }
  },
  {
    id: 'soap-and-pegs',
    topic: 'questions',
    value: 'A soap film between pegs usually found the shortest net with 3 or 4 of them, though not always, and less surely with more',
    detail: 'S. Aaronson, NP-complete Problems and Physical Reality, 2005, section 3, on what he tried at home with two glass plates and copper rods, 3 to 7 of them: "With 3 or 4 pegs, the optimum tree usually is found. However, by no means is it always found, especially with more pegs." He did not count. The same pegs dipped twice could give another net.',
    kind: 'reported', source: 'Aaronson (2005)', url: 'https://arxiv.org/abs/quant-ph/0502072', verified: '2026-12-29',
    figures: { few: { value: 4, unit: 'pegs' } }
  },
  {
    id: 'one-link-in-so-many',
    topic: 'questions',
    value: 'About 4 links in 10,000 are wrong in the proteins of a bacterium, and builders that are more exact make it grow more slowly',
    detail: 'M. Johansson, J. Zhang and M. Ehrenberg, PNAS 2012, on what others had found: "an average missense error frequency of 4 × 10⁻⁴ has been suggested", and "mutants with hyper-accurate as well as error-prone ribosomes grow more slowly than wild type". An average over few places that were measured; another group found 3 in 10,000, which is likely too many.',
    kind: 'published', source: 'Johansson, Zhang and Ehrenberg, PNAS (2012)', url: 'https://pnas.org/doi/full/10.1073/pnas.1116480109', verified: '2026-12-29',
    figures: { wrong: { value: 4, unit: 'in 10,000' } }
  },
  {
    id: 'energy-moving-data',
    topic: 'energy',
    value: 'A 16-bit add costs 0.16 pJ; reading 16 bits from a small memory on the chip about 1.9 pJ, from memory beside it at least 63 pJ',
    detail: "Table 2 of Jouppi and others, Ten Lessons From Three Generations Shaped Google's TPUv4i, for chips made at 7 nm: an IEEE 16-bit add 0.160 pJ, a multiply 0.340; 64 bits from 8 KB on the chip 7.5 pJ, from 1 MB 14 pJ; 64 bits from high-bandwidth memory 250 to 450 pJ, and that counts the way in and out alone. A quarter of each is taken for 16 bits, and always the lowest figure, so the gap is never made to look larger than it is.",
    kind: 'reported',
    source: 'Jouppi et al., ISCA (2021)',
    published: '2021-06-14',
    url: 'https://www.cs.cmu.edu/~18742/papers/Jouppi2021.pdf',
    verified: '2026-12-23',
    figures: {
      add: { value: 0.16, unit: 'pJ' }, multiply: { value: 0.34, unit: 'pJ' },
      onChip: { value: 1.875, unit: 'pJ', note: 'a quarter of 7.5, the figure for 8 KB; from 1 MB it is 3.5' },
      outside: { value: 62.5, unit: 'pJ', note: 'a quarter of 250, the lowest of 250 to 450' }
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
  },
  {
    id: 'nvidia-h100',
    topic: 'machine',
    value: '80 billion transistors on 814 mm²; 1,000 trillion 16-bit operations a second; 80 GB of memory in five stacks, read at 3,000 GB a second; 700 W',
    detail: "NVIDIA's H100 (SXM5), from its makers' own description of the Hopper architecture. The table was marked preliminary; the part that was sold comes within a tenth or so of it.",
    kind: 'claim',
    source: 'NVIDIA, Hopper Architecture In-Depth',
    published: '2022-03-22',
    url: 'https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/',
    verified: '2026-12-22',
    figures: {
      transistors: { value: 80, unit: 'billion' }, die: { value: 814, unit: 'mm²' }, sums: { value: 1000, unit: 'trillion a second' },
      holds: { value: 80, unit: 'GB' }, stacks: { value: 5, unit: 'stacks' }, road: { value: 3000, unit: 'GB/s' }, power: { value: 700, unit: 'W' }
    }
  },
  {
    id: 'nvidia-gh100-plan',
    topic: 'machine',
    value: 'Eight clusters of eighteen cores each on the full die, 60 MB of memory they share, and places for six stacks of memory beside it',
    detail: "NVIDIA's H100 Tensor Core GPU Architecture, version 1.02, page 18: 8 GPCs, 72 TPCs, 144 SMs, 60 MB of L2 cache, 6 stacks. In the part that is sold 132 of the cores, 50 MB and five of the stacks are switched on: the rest is there so that a chip with a fault in it can still be used. Where on the die each thing lies is not published.",
    kind: 'claim',
    source: 'NVIDIA, H100 architecture whitepaper',
    url: 'https://www.ece.lsu.edu/koppel/gp/refs/gtc22-whitepaper-hopper.pdf',
    verified: '2026-12-23',
    figures: { clusters: { value: 8, unit: 'clusters' }, cores: { value: 144, unit: 'cores' }, sold: { value: 132, unit: 'cores' }, shared: { value: 60, unit: 'MB' }, soldShared: { value: 50, unit: 'MB' }, places: { value: 6, unit: 'stacks' } }
  },
  {
    id: 'nvidia-dgx-h100',
    topic: 'machine',
    value: 'Eight packages in one machine that draws up to 10.2 kW and weighs 130 kg',
    detail: "NVIDIA's DGX H100: eight H100 packages joined through four switches, cooled by air.",
    kind: 'claim',
    source: 'NVIDIA, DGX SuperPOD data center design',
    url: 'https://docs.nvidia.com/dgx-superpod/design-guides/dgx-superpod-data-center-design-h100/latest/planning.html',
    verified: '2026-12-22',
    figures: { packages: { value: 8, unit: 'packages' }, power: { value: 10.2, unit: 'kW' }, weight: { value: 130.45, unit: 'kg' } }
  },
  {
    id: 'dgx-h100-box',
    topic: 'machine',
    value: '482 mm wide, 897 mm long, 356 mm high; 24 fans move 1,105 cubic feet of air a minute, front to back; six supplies of 3.3 kW, two of them to spare; 32 sticks of memory for its two processors',
    detail: "NVIDIA's user guide of the DGX H100. The air is given at 80% of the fans' speed; 1,105 cubic feet a minute is 0.5215 cubic metres a second. That the twelve fan modules stand in front of everything, and what lies over what behind them, is from a reseller's text on opening one (Boston Ltd, 26 May 2023): the packages at the top, the processors under them, the supplies at the bottom.",
    kind: 'claim',
    source: 'NVIDIA, DGX H100 user guide',
    url: 'https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html',
    verified: '2026-12-24',
    figures: {
      wide: { value: 482.3, unit: 'mm' }, long: { value: 897.1, unit: 'mm' }, high: { value: 356, unit: 'mm' }, air: { value: 0.5215, unit: 'm³/s' }, fans: { value: 24, unit: 'fans' },
      supplies: { value: 6, unit: 'supplies' }, spare: { value: 2, unit: 'supplies' }, each: { value: 3.3, unit: 'kW' }, processors: { value: 2, unit: 'processors' }, sticks: { value: 32, unit: 'sticks' }, between: { value: 900, unit: 'GB/s', note: 'both ways together' }, swap: { value: 30, unit: 's', note: 'its service manual: within this a pair of fans is exchanged, or it gets too hot' }
    }
  },
  {
    id: 'hgx-h100-board',
    topic: 'machine',
    value: 'The board with its eight packages, four switches and all their coolers: 553 by 416 mm, 153 mm high, 31.8 kg',
    detail: "NVIDIA's own specification of the HGX baseboard, given to the Open Compute Project. The size of one module is published nowhere: ours is that of the open standard for such modules, 102 by 165 mm, of which four fit side by side.",
    kind: 'claim',
    source: 'NVIDIA, HGX baseboard specification (Open Compute Project)',
    published: '2022-05-05',
    url: 'https://www.opencompute.org/documents/open-compute-specification-hgx-baseboard-contribution-r1-v0-1-pdf/',
    verified: '2026-12-24',
    figures: { long: { value: 553, unit: 'mm' }, wide: { value: 416, unit: 'mm' }, high: { value: 153.2, unit: 'mm' }, weight: { value: 31.8, unit: 'kg' }, moduleWide: { value: 102, unit: 'mm', kind: 'estimate', note: 'the open standard, not this module' }, moduleLong: { value: 165, unit: 'mm', kind: 'estimate', note: 'the open standard, not this module' } }
  },
  {
    id: 'h100-coils',
    topic: 'machine',
    value: '32 coils beside one H100: 29 with two switches each, and three with one',
    detail: "Counted on a photograph of the module, as Tom's Hardware reported it: 'a VRM that has 29 high current inductors each equipped with two power stages', 'as well as three inductors with one power stage'.",
    kind: 'reported',
    source: "Tom's Hardware, May 2022",
    url: 'https://www.tomshardware.com/news/nvidia-hopper-h100-sxm5-pictured',
    verified: '2026-12-26',
    figures: { coils: { value: 32, unit: 'coils' } }
  },
  {
    id: 'about-a-volt',
    topic: 'machine',
    value: 'Large chips take 0.8 to 1.0 V, so at 700 W hundreds of amperes',
    detail: "SemiAnalysis, in the part of its article that anybody can read: on a GPU or another large chip 'that voltage is anywhere from 0.8 to 1.0 volts'; its example is 875 amperes for 700 W at 0.8 V. It says nothing of the H100's own voltage, so we take one volt.",
    kind: 'reported',
    source: 'SemiAnalysis, August 2023',
    url: 'https://newsletter.semianalysis.com/p/energizing-ai-power-delivery-competition',
    verified: '2026-12-26',
    figures: { volts: { value: 1, unit: 'V', kind: 'estimate', note: 'the upper end of what it gives for all such chips' } }
  },
  {
    id: 'air',
    topic: 'heat',
    value: 'A cubic metre of air at 25 °C weighs 1.184 kg, and takes 1,007 J a kg to warm by a degree',
    detail: 'Table A-9 of Çengel and Cimbala, at the pressure of one atmosphere.',
    kind: 'reported',
    source: 'Çengel and Cimbala, Fluid Mechanics, table A-9',
    url: 'https://www.me.psu.edu/cimbala/me420/Links/Table_A_9_CC_Properties_of_Air.pdf',
    verified: '2026-12-24',
    figures: { density: { value: 1.184, unit: 'kg/m³' }, heat: { value: 1007, unit: 'J/(kg·K)' } }
  },
  {
    id: 'silicon-heat',
    topic: 'heat',
    value: 'A gram of silicon takes 0.71 J to warm by a degree',
    detail: '20.0 J a mole and a degree at 25 °C (NIST-JANAF), over 28.085 g a mole; it weighs 2.33 g a cubic centimetre (NIST).',
    kind: 'reported',
    source: 'NIST-JANAF thermochemical tables',
    url: 'https://janaf.nist.gov/tables/Si-002.html',
    verified: '2026-12-24',
    figures: { heat: { value: 712, unit: 'J/(kg·K)' }, density: { value: 2330, unit: 'kg/m³' } }
  },
  {
    id: 'h100-too-hot',
    topic: 'heat',
    value: 'An H100 slows itself down at about 87 °C',
    detail: "Read off eight real ones in one machine: how warm each was, and how far that is from where it slows down. The sum is 86 or 87 °C on all eight.",
    kind: 'reported',
    source: "NVIDIA's test data, k8s-test-infra",
    url: 'https://github.com/NVIDIA/k8s-test-infra',
    verified: '2026-12-24',
    figures: { slows: { value: 87, unit: '°C' } }
  },
  {
    id: 'h100-in-air',
    topic: 'heat',
    value: 'Eight H100 at full work in moving air: 54 to 72 °C',
    detail: 'Measured on a machine of another maker with the same eight packages, in a room at 21 to 22 °C.',
    kind: 'reported',
    source: 'Cooling Matters, arXiv (2025)',
    url: 'https://arxiv.org/abs/2507.16781',
    verified: '2026-12-24',
    figures: { coolest: { value: 54, unit: '°C' }, hottest: { value: 72, unit: '°C' }, room: { value: 21.5, unit: '°C' } }
  },
  {
    id: 'warm-memory',
    topic: 'heat',
    value: 'From 85 °C on memory is read and written back twice as often, from 95 °C on four times',
    detail: 'About the stacked memory beside its own chips (HBM2): the more often, the less time is left for reading. The lab lets no memory work above 95 °C.',
    kind: 'reported',
    source: 'Intel, support article 000076386',
    url: 'https://www.intel.com/content/www/us/en/support/programmable/articles/000076386.html',
    verified: '2026-12-24',
    figures: { often: { value: 85, unit: '°C' }, most: { value: 95, unit: '°C' } }
  },
  {
    id: 'refresh-share',
    topic: 'heat',
    value: 'Keeping what it remembers can take memory 5 to 10% of the time it could read in',
    detail: "Said of the stacked memory of 2014, in a talk by Mike O'Connor at The Memory Forum. The lab takes the middle, for memory that is cool.",
    kind: 'reported',
    source: 'The Memory Forum (2014)',
    url: 'https://www-old.cs.utah.edu/thememoryforum/mike.pdf',
    verified: '2026-12-24',
    figures: { least: { value: 5, unit: '% of the time' }, most: { value: 10, unit: '% of the time' } }
  },
  {
    id: 'heat-through-chips',
    topic: 'heat',
    value: 'Heat passes silicon fifty times as easily as the joint between two chips',
    detail: 'As taken in VOXEL, a simulator of memory on top of a chip that calculates (table 2). Joints 10 µm thick, 2 W/(m·K); silicon 100 W/(m·K). A logic chip there is 50 µm thick, and the lab takes that for both chips of a piece.',
    kind: 'simulated',
    source: 'Liu and others, arXiv (2026)',
    url: 'https://arxiv.org/abs/2604.26821',
    published: '2026-09-12',
    verified: '2026-12-24',
    figures: { joint: { value: 10, unit: 'µm' }, through: { value: 2, unit: 'W/(m·K)' }, chip: { value: 50, unit: 'µm' }, silicon: { value: 100, unit: 'W/(m·K)' }, bears: { value: 0.7, unit: 'W on a mm², and still under 85 °C' } }
  },
  {
    id: 'heat-under-memory',
    topic: 'heat',
    value: 'Four layers of memory on a chip that calculates: 326 W on 800 mm² bring it to 85 °C',
    detail: 'ATLAS, a simulator checked against a real chip with memory on top of it (section 4.3 and table 4), cooled by a liquid. It counts the warmest spots, where the lab takes the average.',
    kind: 'simulated',
    source: 'Li and others, arXiv (2026)',
    url: 'https://arxiv.org/abs/2604.08044',
    published: '2026-04-09',
    verified: '2026-12-24',
    figures: { heat: { value: 325.77, unit: 'W' }, area: { value: 800, unit: 'mm²' } }
  },
  {
    id: 'gemma-4-31b',
    topic: 'mind',
    value: '31 billion numbers in 60 layers, each looking back in 32 ways at once; it knows 262,144 pieces of words',
    detail: "Google DeepMind's Gemma 4 31B, the mind whose speed the lab uses. 50 of the layers look back over the last 1,024 pieces only, 10 over everything, as far as 262,144.",
    kind: 'claim',
    source: 'Google DeepMind, Gemma 4 model card',
    published: '2026-04-17',
    url: 'https://ai.google.dev/gemma/docs/core/model_card_4',
    verified: '2026-12-24',
    figures: { layers: { value: 60, unit: 'layers' }, looks: { value: 32, unit: 'at once in a layer' }, pieces: { value: 262144, unit: 'pieces' }, back: { value: 262144, unit: 'pieces' } }
  },
  {
    id: 'daring',
    topic: 'mind',
    value: 'Divide what speaks for each choice by one number, the temperature, and the choice is more even the larger it is',
    detail: 'Equation 1 of Distilling the Knowledge in a Neural Network. At 1 it is as it was learned.',
    kind: 'reported',
    source: 'Hinton, Vinyals and Dean, arXiv (2015)',
    published: '2015-03-09',
    url: 'https://arxiv.org/abs/1503.02531',
    verified: '2026-12-24'
  },
  {
    id: 'looking-back',
    topic: 'mind',
    value: 'How much a word looks at each other one: how well the two fit, made to add up to one',
    detail: 'Equation 1 of Attention Is All You Need, the rule nearly every such mind uses.',
    kind: 'reported',
    source: 'Vaswani et al., arXiv (2017)',
    published: '2017-06-12',
    url: 'https://arxiv.org/abs/1706.03762',
    verified: '2026-12-24'
  },
  {
    id: 'sums-and-road',
    topic: 'machine',
    value: 'From 2012 to 2022 the sums a graphics chip can do grew 80 times, the speed of its memory 17 times',
    detail: 'Xiaoyu Ma and David Patterson, Challenges and Research Directions for Large Language Model Inference Hardware: the main trouble in writing answers is memory and the ways between chips, not sums. The 80 is for 64-bit sums on NVIDIA chips.',
    kind: 'reported',
    source: 'Ma and Patterson, IEEE Computer (2026)',
    published: '2026-01-08',
    url: 'https://arxiv.org/abs/2601.05047',
    verified: '2026-12-22',
    figures: { sums: { value: 80, unit: 'times' }, road: { value: 17, unit: 'times' } }
  },
  {
    id: 'silicon-crystal',
    topic: 'atoms',
    value: 'One cell of a silicon crystal is 0.543 nm wide',
    detail: 'The lattice parameter of silicon, 5.431020511(89) × 10⁻¹⁰ m in vacuum at 22.5 °C; CODATA 2018.',
    kind: 'reported',
    source: 'NIST, Fundamental Physical Constants',
    url: 'https://www.physics.nist.gov/cuu/pdf/xray_2018.pdf',
    verified: '2026-12-22',
    figures: { cell: { value: 0.5431, unit: 'nm' } }
  },
  {
    id: 'silicon-gap',
    topic: 'atoms',
    value: 'An electron needs 1.12 eV to come free in silicon at 300 K, and heat alone frees 10¹⁰ in a cubic centimetre',
    detail: 'The energy gap of silicon, 1.12 eV at 300 K, and its fall with temperature, 1.17 − 4.73×10⁻⁴ T²/(T + 636) eV; the effective densities of states of its conduction and valence band at 300 K, 3.2×10¹⁹ and 1.8×10¹⁹ cm⁻³; the intrinsic carrier concentration, 10¹⁰ cm⁻³ (9.65×10⁹ after a later reading of the measurement, Altermatt and others 2003).',
    kind: 'reported',
    source: 'Ioffe Institute, NSM Archive: silicon',
    url: 'https://www.ioffe.ru/SVA/NSM/Semicond/Si/bandstr.html',
    verified: '2026-12-24',
    figures: {
      gap: { value: 1.12, unit: 'eV' }, cold: { value: 1.17, unit: 'eV' }, bend: { value: 4.73e-4, unit: 'eV/K' }, knee: { value: 636, unit: 'K' },
      upper: { value: 3.2e19, unit: 'cm⁻³' }, lower: { value: 1.8e19, unit: 'cm⁻³' }, free: { value: 1e10, unit: 'cm⁻³' }
    }
  },
  {
    id: 'diamond-gap',
    topic: 'atoms',
    value: 'In diamond the same step is 5.5 eV, and about 10⁻²⁷ electrons are free in a cubic centimetre',
    detail: 'The energy gap of diamond, 5.46 to 5.6 eV at 300 K, and its intrinsic carrier concentration, about 10⁻²⁷ cm⁻³: one in a piece about as large as the Earth. Real diamonds hold far more, from their impurities.',
    kind: 'reported',
    source: 'Ioffe Institute, NSM Archive: diamond',
    url: 'https://ioffe.ru/SVA/NSM/Semicond/Diamond/bandstr.html',
    verified: '2026-12-24',
    figures: { gap: { value: 5.5, unit: 'eV' }, free: { value: 1e-27, unit: 'cm⁻³' } }
  },
  {
    id: 'glass-gap',
    topic: 'atoms',
    value: 'In silicon dioxide, the glass on a chip, the step is 8.9 eV',
    detail: 'The experimental band gap of silicon dioxide that calculations of its border with silicon are held against: Alkauskas, Broqvist, Devynck and Pasquarello, 2008, Table I. A sister paper of theirs takes it from Himpsel and others, Physical Review B 38, 6084 (1988).',
    kind: 'reported',
    source: 'Alkauskas and others, Physical Review Letters',
    published: '2008',
    url: 'https://arxiv.org/pdf/0809.3119',
    verified: '2026-12-24',
    figures: { gap: { value: 8.9, unit: 'eV' } }
  },
  {
    id: 'guests-let-go',
    topic: 'atoms',
    value: 'Up to a quarter of the phosphorus atoms in silicon keep their electron at room temperature; where they stand closer, hardly any does',
    detail: 'How strongly a guest holds its electron, by how many there are: E = E₀ / (1 + (N/N₀)ᶜ), and a share 1 / (1 + (N/N₁)ᵈ) of them that can hold one at all. Phosphorus: 45.5 meV, 2.2×10¹⁸ cm⁻³, 2; 6×10¹⁸ cm⁻³, 2.3. Boron: 44.39 meV, 1.3×10¹⁸ cm⁻³, 1.4; 4.5×10¹⁸ cm⁻³, 2.4 (Table I). Fitted to measurements.',
    kind: 'reported',
    source: 'Schenk, Altermatt and Schmithüsen, SISPAD 2006',
    published: '2006',
    url: 'https://in4.iue.tuwien.ac.at/pdfs/sispad2006/pdfs/04061579.pdf',
    verified: '2026-12-24',
    figures: {
      five: { value: 0.0455, unit: 'eV' }, fiveMany: { value: 2.2e18, unit: 'cm⁻³' }, fiveFalls: { value: 2, unit: 'exponent' }, fiveNear: { value: 6e18, unit: 'cm⁻³' }, fiveGone: { value: 2.3, unit: 'exponent' },
      three: { value: 0.04439, unit: 'eV' }, threeMany: { value: 1.3e18, unit: 'cm⁻³' }, threeFalls: { value: 1.4, unit: 'exponent' }, threeNear: { value: 4.5e18, unit: 'cm⁻³' }, threeGone: { value: 2.4, unit: 'exponent' }
    }
  },
  {
    id: 'nail-growth',
    topic: 'everyday',
    value: 'A fingernail grows 3.47 mm in a month',
    detail: 'The average of 22 healthy young adults in the United States; toenails grew 1.62 mm. Read from the abstract. Here only to give a feeling for how small a nanometre is.',
    kind: 'reported',
    source: 'Journal of the European Academy of Dermatology and Venereology (2010)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/19744178/',
    verified: '2026-12-24',
    figures: { month: { value: 3.47, unit: 'mm a month' } }
  },
  {
    id: 'memory-with-adders',
    topic: 'new machines',
    value: '16 banks of memory on a chip of 4 gigabits, each with its own calculator: 512 GB a second read inside, 32 GB a second out; 512 billion 16-bit sums a second, at 1 GHz',
    detail: "SK hynix's GDDR6-AiM, a sample, for each of the two dies in a package; peak figures. Capacity and calculators a die from its Hot Chips 34 poster (2022), the rest from its Hot Chips talk of 2024. For more than one answer at a time the makers leave the largest sums to an ordinary chip.",
    kind: 'claim',
    source: 'SK hynix, Hot Chips 2024',
    published: '2024-08-26',
    url: 'https://www.hc2024.hotchips.org/assets/program/conference/day1/11_HC2024.SKhynix.GuhyunKim.rev920240822.pdf',
    verified: '2026-12-22',
    figures: { holds: { value: 0.5, unit: 'GB' }, banks: { value: 16, unit: 'banks' }, inside: { value: 512, unit: 'GB/s' }, outside: { value: 32, unit: 'GB/s' }, sums: { value: 512, unit: 'billion a second' }, clock: { value: 1, unit: 'GHz' } }
  },
  {
    id: 'memory-recipe',
    topic: 'new machines',
    value: 'Switches made in a memory factory are about 3 times slower than the same size made for a processor, take about 10 times the room, and have three layers of wire over them',
    detail: "Paul McLellan on the talk UPMEM gave at Hot Chips 2019 about putting processors into memory chips. The cause, as a survey of such machines has it (arXiv 2508.19868): a thicker skin under the gate, a longer way across, and less push.",
    kind: 'reported',
    source: 'Cadence, Breakfast Bytes',
    published: '2019-09-09',
    url: 'https://community.cadence.com/cadence_blogs_8/b/breakfast-bytes/posts/hot-chips-in-dram-compute',
    verified: '2026-12-22',
    figures: { slower: { value: 3, unit: 'times' }, room: { value: 10, unit: 'times' }, wires: { value: 3, unit: 'layers' } }
  },
  {
    id: 'memory-that-adds',
    topic: 'new machines',
    value: '62% less energy and nearly 2.5 times the speed, on one job',
    detail: "Samsung's HBM-PIM, high-bandwidth memory with small processors beside its banks, tested in a partner's accelerator on a speech-recognition network; as IEEE Spectrum reported it. One job, not a general measure.",
    kind: 'reported',
    source: 'IEEE Spectrum (Samsung)',
    url: 'https://spectrum.ieee.org/processing-in-dram-accelerates-ai',
    verified: '2026-12-22',
    figures: { saved: { value: 62, unit: '%' }, faster: { value: 2.5, unit: 'times' }, year: { value: 2021, unit: '' } }
  },
  {
    id: 'sums-by-current',
    topic: 'new machines',
    value: '92.81% of small pictures named right on the chip, against 93.67% in exact software; 2.48 trillion operations a second for each watt',
    detail: "IBM's HERMES chip: 64 cores of phase-change memory at 14 nm whose stored numbers add as currents. The efficiency is its more precise way of reading; the quicker way reaches 9.76.",
    kind: 'reported',
    source: 'Le Gallo et al., Nature Electronics 6 (2023)',
    url: 'https://arxiv.org/abs/2212.02872',
    verified: '2026-12-22',
    figures: { right: { value: 92.81, unit: '%' }, exact: { value: 93.67, unit: '%' }, perWatt: { value: 2.48, unit: 'TOPS/W' }, year: { value: 2023, unit: '' } }
  },
  {
    id: 'h100-measured',
    topic: 'machine',
    value: "What an H100 really does: 2.28 TB read a second, 719 trillion 16-bit operations a second, with 94 GB of memory",
    detail: "Ma and others, Only Accepted Tokens Count, section 3: rates measured on an NVIDIA H100 SXM5 with 94 GB; on an H200, 4.44 TB a second and 722 trillion. The memory's own power, 115 W while it is read as fast as it can be, is from Ujeniya and others (arXiv 2604.11391, figure 8), on the same kind of card in the same house. The maker's peak figures are higher.",
    kind: 'reported',
    source: 'Ma et al., arXiv (2026)',
    published: '2026-10-29',
    url: 'https://arxiv.org/abs/2610.40287',
    verified: '2026-12-23',
    figures: { road: { value: 2280, unit: 'GB/s' }, sums: { value: 719, unit: 'trillion a second' }, holds: { value: 94, unit: 'GB' }, memoryPower: { value: 115, unit: 'W' }, roadNext: { value: 4440, unit: 'GB/s', note: 'the H200' } }
  },
  {
    id: 'one-mind',
    topic: 'machine',
    value: 'A mind of 31 billion numbers, 62 GB: 33.2 ms for a word, 38.3 ms with 32 answers at once',
    detail: "The same study, tables 3 and 4: gemma-4-31B, on that H100. Reading 62 GB at the measured rate takes 27 ms of it. What is left over, everything else the chip does for a word, was 2 to 6 ms for the plain minds in the table; 4 is taken. A word took 12.65 J.",
    kind: 'reported',
    source: 'Ma et al., arXiv (2026)',
    published: '2026-10-29',
    url: 'https://arxiv.org/abs/2610.40287',
    verified: '2026-12-23',
    figures: { size: { value: 62, unit: 'GB' }, rest: { value: 4, unit: 'ms', note: 'the middle of what is left over, 2 to 6' }, word: { value: 33.2, unit: 'ms' }, word32: { value: 38.3, unit: 'ms' }, energy: { value: 12.65, unit: 'J' } }
  },
  {
    id: 'answer-in-memory',
    topic: 'machine',
    value: 'Each word of an answer needs 256 KB for as long as the answer goes on',
    detail: "Siavashi and others, Dissecting GPU Utilization for LLM Inference on Nvidia Hopper, section 5.10: a mind of 62 GB on an H100 with 94 GB, of which 92% may be used. 32 answers find room only while each is under about 3,000 words. The lab takes answers of 1,000 words.",
    kind: 'reported',
    source: 'Siavashi et al., arXiv (2026)',
    url: 'https://arxiv.org/abs/2609.12923',
    verified: '2026-12-23',
    figures: { word: { value: 256, unit: 'KB' }, usable: { value: 92, unit: '%' }, words: { value: 1000, unit: 'words', note: "the lab's own choice" } }
  },
  {
    id: 'wider-roads',
    topic: 'machine',
    value: 'A road 11 times as wide made the same mind 4.3 times as fast',
    detail: "Table 9 of a study of one mind of 8 billion numbers on four of NVIDIA's cards: 300 GB a second and 69.9 ms a word, 864 and 26.5, 2,039 and 19.3, 3,350 and 16.1. The newest roads, 8 TB a second for Blackwell and 22 for Rubin, are the maker's own figures.",
    kind: 'reported',
    source: 'arXiv 2605.30571 (2026)',
    url: 'https://arxiv.org/abs/2605.30571',
    verified: '2026-12-23',
    figures: { wider: { value: 11, unit: 'times' }, faster: { value: 4.3, unit: 'times' }, blackwell: { value: 8, unit: 'TB/s' }, rubin: { value: 22, unit: 'TB/s' } }
  },
  {
    id: 'adds-simulated',
    topic: 'new machines',
    value: 'Eight chips with such a memory, simulated: 5.3 times as fast as one ordinary machine',
    detail: "Seo and others, IANUS, sections 7.1 and figure 17: a mind of 30 billion numbers, one answer at a time, against NVIDIA's A100, measured. Of the 4 TB a second its memory can read inside, about 2.4 are reached. Simulated, with a small prototype built.",
    kind: 'projection',
    source: 'Seo et al., ASPLOS (2024)',
    published: '2024-04-27',
    url: 'https://arxiv.org/abs/2410.15008',
    verified: '2026-12-23',
    figures: { faster: { value: 5.3, unit: 'times' }, reached: { value: 59, unit: '%', note: '2.4 of 4.096 TB a second' } }
  },
  {
    id: 'coarser-numbers',
    topic: 'mind',
    value: 'With its numbers in 8, 6, 4, 3 and 2 bits, a mind of 27 billion numbers finds the same likeliest word as before 99.61, 99.03, 96.87, 94.22 and 87.72 times in a hundred',
    detail: 'Qwen3.8 27B, the seven sizes of one format (EXL3), each held word by word against the same mind in 16 bits, over texts of up to 64,000 pieces. One person measured it and it was not reviewed. Common tests notice less: with 4 bits the scores of three other minds stayed at 99.4% of what they were (arXiv 2411.02355, section 4.1).',
    kind: 'reported',
    source: 'erli.xyz (2026)',
    published: '2026-11-06',
    url: 'https://erli.xyz/posts/qwen38-27b-quant-kv-comparison/',
    verified: '2026-12-24',
    figures: { bits8: { value: 99.61, unit: '% the same' }, bits6: { value: 99.03, unit: '% the same' }, bits4: { value: 96.87, unit: '% the same' }, bits3: { value: 94.22, unit: '% the same' }, bits2: { value: 87.72, unit: '% the same' } }
  },
  {
    id: 'eight-that-meet',
    topic: 'machine',
    value: 'Eight H100 that share a mind of 70 billion numbers would write 42.9% faster if they never had to talk',
    detail: "Zhang and others, Ladder-Residual, table 2: one answer at a time, against the same machine with every exchange left out. They exchange twice in every layer (section 2). The mind is of Llama 3's kind, and that has 80 layers (arXiv 2407.21783, table 3).",
    kind: 'reported',
    source: 'Zhang et al., arXiv (2025)',
    published: '2025-06-19',
    url: 'https://arxiv.org/abs/2501.06589',
    verified: '2026-12-24',
    figures: { gain: { value: 42.9, unit: '%' }, packages: { value: 8, unit: 'packages' }, numbers: { value: 70, unit: 'billion' }, layers: { value: 80, unit: 'layers', note: "Llama 3's own" } }
  },
  {
    id: 'voltage-and-clock',
    topic: 'energy',
    value: 'One chip, from 152 MHz at 0.46 V to 1,760 MHz at 1.05 V',
    detail: "NVIDIA's own test chip at 5 nm, a calculator for AI, measured. It gives the two ends; that the slowest goes with the lowest voltage is how such a range is read.",
    kind: 'reported',
    source: 'Keller et al., NVIDIA (2022)',
    url: 'https://d1qx31qr3h6wln.cloudfront.net/publications/C02-1.PDF',
    verified: '2026-12-23',
    figures: { low: { value: 0.46, unit: 'V' }, top: { value: 1.05, unit: 'V' }, slowest: { value: 152, unit: 'MHz' }, fastest: { value: 1760, unit: 'MHz' } }
  },
  {
    id: 'one-chip-ten-voltages',
    topic: 'energy',
    value: 'A whole processor at ten voltages, from 0.38 to 1.1 V: 10 to 741 MHz',
    detail: "Intel's processor for low voltages, 32 nm, at 20 °C, measured: 10, 15, 34, 66, 110, 142, 277, 408, 516 and 741 MHz at 0.38, 0.40, 0.45, 0.50, 0.55, 0.60, 0.70, 0.80, 0.90 and 1.10 V. Read from the text of a chart.",
    kind: 'reported',
    source: 'Ruhl, Intel, Hot Chips 24 (2012)',
    url: 'https://old.hotchips.org/wp-content/uploads/hc_archives/hc24/HC24-6-Tech-Scalability/HC24.29.625-IA-23-Wide-Ruhl-Intel_2012_NTV_iA.pdf',
    verified: '2026-12-23',
    figures: { most: { value: 741, unit: 'MHz' } }
  },
  {
    id: 'slower-on-purpose',
    topic: 'energy',
    value: 'Held at three quarters of its clock, a machine lost 3 to 7% of its words and saved 4 to 11% of its energy',
    detail: "The same study as the H100's, section 5: an H200 held at 1,500 of its 1,980 MHz while it wrote, with a mind of 8 billion numbers.",
    kind: 'reported',
    source: 'Ma et al., arXiv (2026)',
    published: '2026-10-29',
    url: 'https://arxiv.org/abs/2610.40287',
    verified: '2026-12-23',
    figures: { slower: { value: 7, unit: '%' }, saved: { value: 11, unit: '%' } }
  },
  {
    id: 'word-measured',
    topic: 'energy',
    value: 'About 0.119 J for each GB read from its memory, and 139 W for as long as it takes',
    detail: "Niu and others, The Token-Energy Law of LLM Decode, equation 11: the power of a whole NVIDIA GH200, whose chip is of the H100's kind, measured while three models wrote, and a line put through hundreds of runs; it foretold new runs within 4%. The two figures are what fits, not two meters. As a check, a mind of 62 GB on an H100 took 12.7 J a word (arXiv 2610.40287, table 3), and these two give 12.",
    kind: 'reported',
    source: 'Niu et al., arXiv (2026)',
    published: '2026-10-20',
    url: 'https://arxiv.org/abs/2610.28576',
    verified: '2026-12-23',
    figures: { read: { value: 0.119, unit: 'J/GB' }, awake: { value: 139, unit: 'W' } }
  },
  {
    id: 'sums-measured',
    topic: 'energy',
    value: 'About 1 pJ for each 16-bit sum, with every calculator of an H100 at work',
    detail: "Adiletta and others, Harvard, RPU: A Reasoning Processing Unit, section II and figure 3: the power of an H100, measured while it did large sums it had all the numbers for.",
    kind: 'reported',
    source: 'Adiletta et al., arXiv (2026)',
    url: 'https://www.arxiv.org/pdf/2602.18568',
    verified: '2026-12-23',
    figures: { perSum: { value: 1, unit: 'pJ' } }
  },
  {
    id: 'box-price',
    topic: 'cost',
    value: 'About $250,000 for a machine with eight H100, $30,000 for one H100',
    detail: 'What a university would have to pay: prices asked for in September 2024, for a plain machine with eight cards and not for the maker\'s own. An analyst put such a server at about $190,000 in August 2025, without its network and storage. No maker prints a price.',
    kind: 'reported', source: 'Khandelwal et al., Brown University, COLM (2025)', url: 'https://arxiv.org/abs/2410.23261', verified: '2026-12-24',
    figures: { box: { value: 250000, unit: '$' }, one: { value: 30000, unit: '$' } }
  },
  {
    id: 'years-of-use',
    topic: 'cost',
    value: 'Servers are written off over six years',
    detail: 'Alphabet, annual report for 2025, note 1: "We depreciate servers and network equipment generally over a period of six years." A rule for the books, not a measured life.',
    kind: 'reported', source: 'Alphabet, annual report (2025)', url: 'https://s206.q4cdn.com/479360582/files/doc_financials/2025/q4/GOOG-10-K-2025.pdf', verified: '2026-12-24',
    figures: { years: { value: 6, unit: 'years' } }
  },
  {
    id: 'price-of-power',
    topic: 'cost',
    value: '9.52 cents for a kilowatt-hour, what industry paid in the USA in September 2026',
    detail: 'The average of the whole country; shops and offices paid 14.27. What a data centre has agreed on with its supplier is not in it.',
    kind: 'reported', source: 'U.S. Energy Information Administration', url: 'https://www.eia.gov/electricity/monthly/update/end-use.php', verified: '2026-12-24',
    figures: { kwh: { value: 0.0952, unit: '$/kWh' } }
  },
  {
    id: 'power-for-power',
    topic: 'cost',
    value: 'For every watt a machine takes, its house takes 1.54',
    detail: 'The average of 681 data centres that answered a survey in 2025, weighted. The newest and largest are better.',
    kind: 'reported', source: 'Uptime Institute (2025)', url: 'https://datacenter.uptimeinstitute.com/rs/711-RIA-145/images/2025.Annual.Survey.Report.pdf', verified: '2026-12-24',
    figures: { each: { value: 1.54, unit: 'W for a W' } }
  },
  {
    id: 'price-of-adding',
    topic: 'cost',
    value: '512 GB of memory that adds, taken at $11,873: ten times what ordinary memory costs',
    detail: 'Gu and others, PIM Is All You Need, section 6 and table 6. Their own estimate, for a machine that was simulated. Nobody has published what such memory is sold for.',
    kind: 'estimate', source: 'Gu et al., ASPLOS (2025)', published: '2025-03-30', url: 'https://arxiv.org/abs/2502.07578', verified: '2026-12-24',
    figures: { modules: { value: 11873, unit: '$' }, holds: { value: 512, unit: 'GB' } }
  },
  {
    id: 'bits-that-flip',
    topic: 'errors',
    value: 'Taken at 12.51 flips in a billion hours for each billion bits; with the usual check, 216 a billion hours still go unnoticed in an A100',
    detail: 'Sullivan and others of NVIDIA, Characterizing and Mitigating Soft Errors in GPU DRAM, sections 7.3 and 7.4. How flips lie was measured in a beam of neutrons; how often they come is borrowed from an older memory in the Titan supercomputer. 40 GB is what the A100 of that time held.',
    kind: 'estimate', source: 'Sullivan et al., MICRO (2021)', published: '2021-10-18', url: 'https://d1qx31qr3h6wln.cloudfront.net/publications/MICRO_2021_HBM2_Soft_Errors_0.pdf', verified: '2026-12-24',
    figures: { rate: { value: 12.51, unit: 'in 10⁹ hours for 10⁹ bits' }, silent: { value: 216, unit: 'in 10⁹ hours' }, holds: { value: 40, unit: 'GB' } }
  },
  {
    id: 'check-switched-off',
    topic: 'errors',
    value: "In Samsung's first memory with processors the check was switched off",
    detail: '"For Aquabolt-XL, we disabled system ECC because the HBM device cannot generate system-specific ECC code for PIM-generated data." For the next one the maker expected a check inside the memory. SK hynix does not say how its own handles it.',
    kind: 'claim', source: 'Samsung, Hot Chips 33 (2021)', url: 'https://hc33.hotchips.org/assets/program/conference/day1/20210813_HC33_Aquabolt-XL_PIM_Jin_Kim_slide.pdf', verified: '2026-12-24',
    figures: {}
  },
  {
    id: 'one-row',
    topic: 'new machines',
    value: 'A row of 1,024 numbers takes 36 ns to open and 30 ns to close; in between, 16 numbers are used every ns',
    detail: "Seo and others, IANUS, table 1 and section 4.1: SK hynix's GDDR6-AiM as they simulate it, some of its makers among the authors. Rows of 2 KB, numbers of 16 bits, one calculator a bank at 1 GHz, and a store of 2 KB that all the banks share. That 16 pairs are multiplied each ns is in the makers' own poster (Hot Chips 34, 2022); that it takes 15 adders to add 16 products, and one more for the running total, in He and others, Newton (MICRO 2020), an earlier design, where a row opens in 14 ns.",
    kind: 'projection',
    source: 'Seo et al., ASPLOS (2024)',
    published: '2024-04-27',
    url: 'https://arxiv.org/abs/2410.15008',
    verified: '2026-12-24',
    figures: { holds: { value: 1024, unit: 'numbers' }, abreast: { value: 16, unit: 'numbers' }, open: { value: 36, unit: 'ns' }, close: { value: 30, unit: 'ns' }, each: { value: 1, unit: 'ns' } }
  },
  {
    id: 'adding-inside',
    topic: 'energy',
    value: '0.6 pJ for each bit that is read and used inside such a memory, and that is 54.5% of what it takes',
    detail: "Gu and others, PIM Is All You Need, section 7.2: a machine made only of SK hynix's kind of memory, simulated, not built. The rest goes into opening rows and moving results. Samsung measured much the same on a memory of its own: 3.5 times less for each bit than ordinary memory takes to read it (Hot Chips 2021).",
    kind: 'projection',
    source: 'Gu et al., ASPLOS (2025)',
    published: '2025-03-30',
    url: 'https://arxiv.org/abs/2502.07578',
    verified: '2026-12-23',
    figures: { perBit: { value: 0.6, unit: 'pJ/bit' }, share: { value: 54.5, unit: '%' } }
  },
  {
    id: 'memory-on-top',
    topic: 'new machines',
    value: '141.7 °C with the memory on top of the chip, just under 70 °C with it beside',
    detail: "imec's simulation of high-bandwidth memory stacked straight on a graphics chip, shown at IEDM 2025: about four times the bandwidth. Seven remedies, among them halving the clock and cooling both sides, brought it back to 70.8 °C.",
    kind: 'projection',
    source: 'IEEE Spectrum (imec)',
    url: 'https://spectrum.ieee.org/hbm-on-gpu-imec-iedm',
    verified: '2026-11-30',
    figures: { onTop: { value: 141.7, unit: '°C' }, beside: { value: 69.1, unit: '°C', kind: 'estimate', note: 'the report says just under 70' }, year: { value: 2025, unit: '' } }
  },
  {
    id: 'bond-between-layers',
    topic: 'new machines',
    value: '0.02 pJ for each bit across a bond between two chips stacked face to face',
    detail: "Arm Research's stacked test chip (Project Trishul, 12 nm), joined with hybrid wafer bonds at a pitch of 5.76 µm.",
    kind: 'reported',
    source: 'Arm Research',
    url: 'https://developer.arm.com/community/arm-research/b/articles/posts/3d-stacking-for-next-generation-high-performance-energy-efficient-systems',
    verified: '2026-11-27',
    figures: { perBit: { value: 0.02, unit: 'pJ/bit' } }
  },
  {
    id: 'only-what-changes',
    topic: 'new machines',
    value: 'A million neurons watching video on 63 mW',
    detail: "IBM's TrueNorth: 4,096 cores that work only when a spike arrives, on 400 by 240 pixel video at 30 frames a second.",
    kind: 'reported',
    source: 'Merolla et al., Science 345 (2014)',
    url: 'https://doi.org/10.1126/science.1254642',
    verified: '2026-12-22',
    figures: { power: { value: 63, unit: 'mW' }, year: { value: 2014, unit: '' } }
  },
  {
    id: 'moving-on-chip',
    topic: 'energy',
    value: 'Moving 64 bits one millimetre over a chip takes 1.9 pJ and 400 ps; adding two numbers of 32 bits takes 0.02 pJ and 150 ps',
    detail: "William Dally, NVIDIA's chief scientist, On the Model of Computation, page 30. He counts on: 40 mm, from corner to corner of a chip of 400 mm², take 77 pJ and 16 ns. That is 30 fJ for each bit and millimetre; the same author's paper of 2018 gives 20 to 40, and says it will not get better, for a wire's charge does not shrink with the switches. He does not say which make of chip.",
    kind: 'reported',
    source: 'Dally, Communications of the ACM 65 (9), 2022',
    published: '2022-09-01',
    url: 'https://doi.org/10.1145/3548783',
    verified: '2026-12-24',
    figures: { bits: { value: 64, unit: 'bits' }, energy: { value: 1.9, unit: 'pJ/mm' }, time: { value: 400, unit: 'ps/mm' }, addTime: { value: 150, unit: 'ps' } }
  },
  {
    id: 'shared-memory-measured',
    topic: 'machine',
    value: 'A core that asks the memory all cores share has its number after 258 ticks of the clock from the near half, 414 from the far one',
    detail: "Luo and others, Dissecting the NVIDIA Hopper Architecture, tables 1 and 4: measured with one thread on an H800, the H100's sister, whose clock goes up to 1,755 MHz. There and back, with all the waiting at crossings and in queues; the wire alone would take a small part of it.",
    kind: 'reported',
    source: 'Luo et al., arXiv (2025)',
    url: 'https://arxiv.org/abs/2501.12084',
    verified: '2026-12-24',
    figures: { near: { value: 258, unit: 'ticks' }, far: { value: 414.1, unit: 'ticks' }, clock: { value: 1755, unit: 'MHz' } }
  },
  {
    id: 'a100-package',
    topic: 'package',
    value: 'One package 55 mm by 55 mm, on a board of 12 layers; each stack of memory is eight chips of 1 GB on one chip of logic',
    detail: "NVIDIA's A100, taken apart: \"a single 55mm x 55mm 12-layer ball grid array (BGA) package\", with \"HBM2 stacks composed of eight 1GB memory dies and one logic die\". It is the A100, not the H100.",
    kind: 'reported',
    source: 'System Plus Consulting',
    url: 'https://www.systemplus.fr/reverse-costing-reports/nvidia-a100-ampere-gpu/',
    verified: '2026-12-24',
    figures: { side: { value: 55, unit: 'mm' }, layers: { value: 12, unit: 'layers' }, chips: { value: 8, unit: 'memory chips a stack' }, logic: { value: 1, unit: 'chip of logic a stack' } }
  },
  {
    id: 'hbm3-area',
    topic: 'package',
    value: 'A stack of HBM3 covers 121 mm², holds 16 GB and is read at up to 1,024 GB a second',
    detail: 'DreamRAM, Harvard, table I: the published figures of an HBM3 from industry, with 1,024 data lines a stack. That it is a square, 11 mm on each side, is worked out from the area.',
    kind: 'reported',
    source: 'DreamRAM, arXiv 2512.12106',
    url: 'https://arxiv.org/abs/2512.12106',
    verified: '2026-12-24',
    figures: { area: { value: 121, unit: 'mm²' }, holds: { value: 16, unit: 'GB' } }
  },
  {
    id: 'memory-thin',
    topic: 'package',
    value: 'Each memory chip in a stack is 30 to 50 µm thick, and the whole stack at most 720 µm high',
    detail: "Why is HBM so hard to manufacture: the topmost chip is often thicker. JEDEC, which sets the standard, limits the height to 720 µm for HBM3 and what came before it. The small bumps between the chips are 30 to 50 µm apart. The lab takes the upper end, 50 µm.",
    kind: 'reported',
    source: "Vik's Newsletter",
    url: 'https://www.viksnewsletter.com/p/why-is-hbm-so-hard-to-manufacture',
    verified: '2026-12-24',
    figures: { chip: { value: 50, unit: 'µm', note: 'the upper end of 30 to 50' }, stack: { value: 720, unit: 'µm', note: 'the most the standard allows' } }
  },
  {
    id: 'silicon-under-both',
    topic: 'package',
    value: 'The silicon under a chip and its memory is only 100 µm thick; 1,024 wires for data from each stack; an H100 has six stacks around it and uses five, of 16 GB each',
    detail: 'AI Capacity Constraints - CoWoS and HBM Supply Chain: of the six stacks of an H100, "only 5 HBM are used and a dummy die". One exposure is at most 26 mm by 33 mm.',
    kind: 'reported',
    source: 'SemiAnalysis',
    published: '2023-07-05',
    url: 'https://newsletter.semianalysis.com/p/ai-capacity-constraints-cowos-and',
    verified: '2026-12-24',
    figures: { thick: { value: 100, unit: 'µm' }, lanes: { value: 1024, unit: 'wires a stack' }, most: { value: 26, unit: 'mm', note: 'the short side of one exposure; the long one is 33' }, stacks: { value: 5, unit: 'stacks' }, places: { value: 6, unit: 'stacks' }, each: { value: 16, unit: 'GB' } }
  },
  {
    id: 'fine-wires',
    topic: 'package',
    value: 'Wires 1.1 µm wide with 1.6 µm between them, on a piece of silicon 34 mm by 43 mm; about 4,000 small bumps under each stack, 55 µm apart',
    detail: "Vardaman's talk at KGD 2020, on a graphics chip of NVIDIA's with four stacks of memory: \"Silicon interposer is 34 mm x 43 mm with 1.1µm lines and 1.6µm space\"; \"HBM with wide bus (1,024 I/Os, ~4,000 bumps, 55µm micro bump pitch)\".",
    kind: 'reported',
    source: 'TechSearch International, KGD (2020)',
    url: 'https://events.meptec.org/wp-content/uploads/kgd2020/KGD2020s3p1Vardaman.pdf',
    verified: '2026-12-24',
    figures: { line: { value: 1.1, unit: 'µm' }, space: { value: 1.6, unit: 'µm' }, bumps: { value: 4000, unit: 'bumps a stack' }, pitch: { value: 55, unit: 'µm' } }
  },
  {
    id: 'road-at-the-edge',
    topic: 'package',
    value: '96 wires leave through 378 µm of edge, on two layers with one of ground between them, and the longest is about 5.1 mm',
    detail: 'Innovative Interposer Solutions for HBM3/4, DesignCon 2025: "the 378μm shoreline width constraint for fanning out 96 I/O ports in HBM3"; "worst-case lengths at ~5.1 mm for HBM3". A design that was simulated.',
    kind: 'projection',
    source: 'Alphawave Semi, DesignCon (2025)',
    url: 'https://www.signalintegrityjournal.com/ext/resources/PDFs/DC25_PAPER_Track05_InnovativeInterposerSolutionsforHBM_Ilamparidhi_V6.pdf',
    verified: '2026-12-24',
    figures: { ports: { value: 96, unit: 'wires' }, shore: { value: 378, unit: 'µm' }, layers: { value: 2, unit: 'layers' }, long: { value: 5.1, unit: 'mm' } }
  },
  {
    id: 'large-bumps',
    topic: 'package',
    value: 'Large bumps 210 µm apart under the silicon, and ways straight through it more than 10 µm across, as far apart',
    detail: 'Stacked Silicon Interconnect: C4 bumps at a pitch of 210 µm; vias through the silicon over 10 µm in diameter, at 210 µm too. Another package, not the H100\'s.',
    kind: 'claim',
    source: 'Xilinx (2011)',
    url: 'https://ewh.ieee.org/soc/cpmt/presentations/cpmt1104b.pdf',
    verified: '2026-12-24',
    figures: { pitch: { value: 210, unit: 'µm' }, through: { value: 10, unit: 'µm', note: 'more than this' } }
  },
  {
    id: 'adders-in-memory',
    topic: 'new machines',
    value: 'One sum for every byte read; the switches of a memory chip are 3 times slower and fit 10 times less closely, and a quarter of it at most is given to adders',
    detail: 'Of the memories with adders that one can buy, in a study that compares them with adders on a chip beneath (table 2 and section 3.2). A quarter is what SK hynix suggests, so that the memory does not lose too much room.',
    kind: 'peer', published: '2025-06-21', source: 'Li and others, ISCA (2025)', url: 'https://doi.org/10.1145/3695053.3731008', verified: '2026-12-24',
    figures: { slower: { value: 3, unit: 'times' }, looser: { value: 10, unit: 'times' }, room: { value: 25, unit: '% of a memory chip' } }
  },
  {
    id: 'doors-or-adders',
    topic: 'new machines',
    value: 'Under a bank of 256 MB there are 6.76 mm². With 128 ways up, their controls take 4.6% of it; with 1,024 they take 40.2%, and less is left for adders',
    detail: 'The same study: the controls from a chip its authors had made at 40 nm, the adders from a design for it. Each way carries 0.4 billion bits a second. Reading a bit takes 0.88 pJ in all, as measured on a chip. Most sums a second under one bank, as its table 6 allows: 256, 205, 154 and 102 billion with 128, 256, 512 and 1,024 ways.',
    kind: 'simulated', published: '2025-06-21', source: 'Li and others, ISCA (2025)', url: 'https://doi.org/10.1145/3695053.3731008', verified: '2026-12-24',
    figures: { bank: { value: 0.25, unit: 'GB' }, banks: { value: 16, unit: 'banks a piece' }, room: { value: 6.76, unit: 'mm²' }, rate: { value: 0.4, unit: 'Gb/s' }, energy: { value: 0.88, unit: 'pJ a bit' }, least: { value: 128, unit: 'ways' }, most: { value: 1024, unit: 'ways' } }
  },
  {
    id: 'whole-or-tried',
    topic: 'new machines',
    value: 'Two whole wafers joined at once are quick and exact, but good pieces may meet bad ones; single pieces can be tried first',
    detail: 'From a model of what goes wrong when copper is joined to copper. It takes one particle on every 10 cm², and one the size of a thousandth of a millimeter can leave a gap hundreds of times as wide.',
    kind: 'peer', published: '2025-10-20', source: 'Chen and Gupta, arXiv (2025)', url: 'https://arxiv.org/abs/2511.05506', verified: '2026-12-24',
    figures: { particles: { value: 0.1, unit: 'on a cm²' } }
  },
  {
    id: 'narrower-sheets',
    topic: 'transistor',
    value: 'Rows of gates 144, 120 and 96 nm high for sheets 32, 21 and 13 nm wide',
    detail: "Shaji and others compared three ways to bring the power to gates at 3 nm, each with other sheets: 32 nm wide in rows of 144 nm, 21 in 120, 13 in 96 (tables IV and V). With the narrowest a gate took 40% less charge, half the current, and its simplest cell 1.8 times as long. Simulated; how the power comes in changed along with the width.",
    kind: 'modeled',
    source: 'Shaji et al., ISLPED 2023',
    published: '2023-08-07',
    url: 'https://gtcad.gatech.edu/www/papers/islped23-sandra.pdf',
    verified: '2026-12-24',
    figures: { row32: { value: 144, unit: 'nm' }, row21: { value: 120, unit: 'nm' }, row13: { value: 96, unit: 'nm' } }
  },
  {
    id: 'charge-in-wires',
    topic: 'energy',
    value: 'More than half of what a processor took to change its signals went into its wires, 34% into its gates',
    detail: 'Magen and others at Intel, Interconnect-Power Dissipation in a Microprocessor: counted for the whole core of a processor of 77 million switches, made at 130 nm, without its large memory. The rest lies in the ends of the switches.',
    kind: 'published',
    source: 'Magen et al., SLIP 2004',
    published: '2004-02-14',
    url: 'https://kolodny.net.technion.ac.il/files/2016/07/Magen_Slip_revised.pdf',
    verified: '2026-12-24',
    figures: { wires: { value: 50, unit: '%' }, gates: { value: 34, unit: '%' } }
  },
  {
    id: 'leaking-away',
    topic: 'energy',
    value: 'About a tenth of the power of chips made at 100 nm leaked away',
    detail: "Ho, Erdil and Besiroglu, Limits to the Energy Efficiency of CMOS Microprocessors, section II-B, after older sources: leaking was about 0.01% of what a chip took at 1 µm, and roughly 10% at 100 nm. No maker says what it is today.",
    kind: 'reported',
    source: 'Ho et al., arXiv (2023)',
    url: 'https://arxiv.org/pdf/2312.08595',
    verified: '2026-12-24',
    figures: { share: { value: 10, unit: '%' } }
  },
  {
    id: 'thin-skin',
    topic: 'transistor',
    value: 'an electron meets a wall 3.1 eV high in glass on silicon, and passes it as if it had half its mass',
    detail: 'Yang, Niimi and Lucovsky, J. Appl. Phys. 83 (1998) 2327, on tunnelling through very thin gate insulators: the step between silicon and SiO2 for electrons is 3.1 eV, the effective mass in the oxide 0.5 of an electron\'s, its dielectric constant 3.8 (their figure 4 and section IV).',
    kind: 'published',
    source: 'Yang, Niimi and Lucovsky, Journal of Applied Physics',
    published: '1998-02-15',
    url: 'https://scispace.com/pdf/tunneling-currents-through-ultrathin-oxide-nitride-dual-n9joe70kme.pdf',
    verified: '2026-12-24',
    figures: { height: { value: 3.1, unit: 'eV' }, mass: { value: 0.5, unit: 'of an electron' }, glass: { value: 3.8, unit: '1' } }
  },
  {
    id: 'wear-in-ten-years',
    topic: 'transistor',
    value: 'A kind of switch passes if it is reckoned to open no more than 30 or 50 mV later after ten years',
    detail: "Kaczer, Grasser and others, Recent Trends in Bias Temperature Instability, section 3: tested hot and at several voltages, reckoned on to ten years at the voltage of the chip, and the shift 'must be below a given value (typically 30 or 50 mV) for the technology to qualify'. It comes from charge caught in the gate oxide and at its edge, faster with heat and voltage; part of it goes back once the voltage is off; how it comes about in one of the two kinds of switch 'still generates controversy'. Written before switches of sheets were sold; those wear in much the same ways (Wang of IBM, a review of sheets, doi.org/10.3390/mi15020269).",
    kind: 'published',
    source: 'Kaczer et al., in Circuit Design for Reliability (2015)',
    url: 'https://www.iue.tuwien.ac.at/pdf/ib_2015/BC2015_grasser_1.pdf',
    verified: '2026-12-26',
    figures: { low: { value: 30, unit: 'mV' }, high: { value: 50, unit: 'mV' }, years: { value: 10, unit: 'years' } }
  },
  {
    id: 'cores-that-err',
    topic: 'machine',
    value: 'A few cores in several thousand machines that now and then get a sum wrong',
    detail: "Hochschild and others at Google, Cores that don't count, sections 1 and 2: 'on the order of a few mercurial cores per several thousand machines'; it can begin long after they were installed; 'we have some evidence that aging is a factor', and 'we cannot infer much about root causes'.",
    kind: 'reported',
    source: 'Hochschild et al., HotOS (2021)',
    url: 'https://www.gwern.net/doc/cs/hardware/2021-hochschild.pdf',
    verified: '2026-12-26',
    figures: {}
  },
  {
    id: 'silicon-field',
    topic: 'transistor',
    value: 'the dielectric constant of silicon is 11.7',
    detail: "The Ioffe Institute's table of silicon's basic parameters at 300 K.",
    kind: 'published',
    source: 'Ioffe Institute',
    published: '1998-01-01',
    url: 'https://www.ioffe.ru/SVA/NSM/Semicond/Si/basic.html',
    verified: '2026-12-24',
    figures: { silicon: { value: 11.7, unit: '1' } }
  },
  {
    id: 'sheet-by-length',
    topic: 'transistor',
    value: 'three stacked sheets 5 nm thick: from a gate of 20 nm to one of 12 nm the current of a shut switch grows 1.8 times',
    detail: 'Scognamiglio and others, IEEE Trans. Nanotechnology 24 (2025) 102, simulated: sheets 5 nm thick under 0.7 nm of SiO2 and 1 nm of HfO2, walls of 8 nm, gates from 20 down to 12 nm. Ordinary (inversion) n-type switches, table V: threshold 0.43 V at 12 nm; off current 0.43 nA/um at 20 nm and 0.77 at 12 nm.',
    kind: 'simulated',
    source: 'Scognamiglio and others, IEEE Transactions on Nanotechnology',
    published: '2025-01-01',
    url: 'https://iris.polito.it/retrieve/handle/11583/3001712/920671',
    verified: '2026-12-24',
    figures: { threshold: { value: 0.43, unit: 'V' }, off12: { value: 0.77, unit: 'nA/um' }, off20: { value: 0.43, unit: 'nA/um' } }
  },
  {
    id: 'memory-keeps',
    topic: 'new machines',
    value: 'Memory is read and written back every 64 ms, and a store holds 24 fF at 1.35 V',
    detail: 'Chang and others, Understanding Reduced-Voltage Operation in Modern DRAM Devices, 2017: 64 ms is as long as every cell of a chip is sure to keep its number, and twice as often over 85 °C (section 2.3). The size of the store is what they took for their own simulation, after a model of a 55 nm memory (appendix).',
    kind: 'published',
    source: 'Chang and others, arXiv (2017)',
    published: '2017-05-29',
    url: 'https://arxiv.org/abs/1705.10292',
    verified: '2026-12-24',
    figures: { every: { value: 64, unit: 'ms' }, store: { value: 24, unit: 'fF' }, volts: { value: 1.35, unit: 'V' } }
  },
  {
    id: 'memory-skins',
    topic: 'transistor',
    value: 'Switches in memory chips with a skin of 6.0 nm, and others with one of 2.2 nm',
    detail: 'Lee and others at the International Reliability Physics Symposium, 2019, on how switches of a memory chip wear while they are off: their summary names a thick skin of 6.0 nm and a thin one of 2.2 nm.',
    kind: 'published',
    source: 'Lee and others, IEEE International Reliability Physics Symposium (2019)',
    published: '2019-01-01',
    url: 'https://scispace.com/papers/comprehensive-study-for-off-state-hot-carrier-degrdation-of-o23qzg1mgx',
    verified: '2026-12-24',
    figures: { thick: { value: 6, unit: 'nm' }, thin: { value: 2.2, unit: 'nm' } }
  },
  {
    id: 'raised-voltage',
    topic: 'new machines',
    value: 'The row of a memory of today is opened with 2.5 V, where its stores hold 1.2 V',
    detail: 'Yaglikci and others, Understanding RowHammer Under Reduced Wordline Voltage, 2022, on DDR4 chips: the voltage a row is opened with has a pin of its own, and is 2.5 V by the standard. It has to be higher than that of the store, or the switch would not let all of the charge through.',
    kind: 'published',
    source: 'Yaglikci and others, arXiv (2022)',
    published: '2022-06-20',
    url: 'https://arxiv.org/abs/2206.09999',
    verified: '2026-12-24',
    figures: { opens: { value: 2.5, unit: 'V' } }
  },
  {
    id: 'glass-gives-way',
    topic: 'transistor',
    value: 'Glass under 2.5 V has to be 3.4 nm thick to last, and under 3.3 V 4.4 nm',
    detail: 'Schuegraf and Hu, IEEE Transactions on Electron Devices 41, 1994: what a line has to provide for those voltages; their summary does not say for how many years, and we take it to be ten.',
    kind: 'published',
    source: 'Schuegraf and Hu, IEEE Transactions on Electron Devices (1994)',
    published: '1994-07-01',
    url: 'https://scispace.com/papers/effects-of-temperature-and-defects-on-breakdown-lifetime-of-chdand2tfr',
    verified: '2026-12-24',
    figures: { volts: { value: 2.5, unit: 'V' }, needs: { value: 3.4, unit: 'nm' } }
  },
  {
    id: 'glass-by-field',
    topic: 'transistor',
    value: 'For each MV/cm more, glass gives way about ten times sooner',
    detail: 'Suehle and Chaparala, IEEE Transactions on Electron Devices 44, 1997: glass of 6.5 to 22 nm, tested down to 4.5 MV/cm. The logarithm of the time goes in a straight line with the field, about one step of ten for each MV/cm.',
    kind: 'published',
    source: 'Suehle and Chaparala, IEEE Transactions on Electron Devices (1997)',
    published: '1997-05-01',
    url: 'https://scispace.com/papers/low-electric-field-breakdown-of-thin-sio-sub-2-films-under-1xkkaj3zv2',
    verified: '2026-12-24',
    figures: { steps: { value: 1, unit: 'tens for each MV/cm' } }
  },
  {
    id: 'adders-line',
    topic: 'new machines',
    value: 'The adders in one memory that adds were made as fine as about 50 nm',
    detail: "Guo and others, PIMeval-Area, 2026, section on published setups: the designers of SK hynix's AiM told them that the logic beside its cells is of a node of about 50 nm. A node is a name for a line and no length on the chip; that a gate is as long as that is our guess.",
    kind: 'reported',
    source: 'Guo and others, arXiv (2026)',
    published: '2026-12-18',
    url: 'https://arxiv.org/abs/2612.29893',
    verified: '2026-12-24',
    figures: { node: { value: 50, unit: 'nm' } }
  },
  {
    id: 'power-from-behind',
    topic: 'wiring',
    value: 'A test chip whose power comes in through the back of the silicon: its voltage sags more than 30% less, and it runs 6% faster',
    detail: "Intel's PowerVia, said by Intel itself about a chip much like a product. Power and signal wires no longer share the same layers.",
    kind: 'reported',
    source: 'Intel (2023)',
    published: '2023-06-05',
    url: 'https://www.intc.com/news-events/press-releases/detail/1623/powervia-test-shows-industry-leading-performance',
    verified: '2026-12-25',
    figures: { sag: { value: 30, unit: '% less, and more' }, faster: { value: 6, unit: '%' } }
  },
  {
    id: 'memory-in-a-core',
    topic: 'machine',
    value: 'A core of 38,000 square microns, half of it memory: 48 KB',
    detail: "Sean Lie of Cerebras on a core of his own chip, the WSE-2, after his talk at Hot Chips 34: 'half of that silicon is used by 48 kilobytes of memory. The other half is logic.' That is 2.5 MB in a square millimetre of memory, with all it takes to be read. He also says why numbers have to be used again: on an ordinary chip the calculators could take a hundred times what the memory brings, so each number from it has to be used at least a hundred times to keep them at work.",
    kind: 'claim',
    source: 'Cerebras, Architecture Deep Dive (2022)',
    published: '2022-08-29',
    url: 'https://cerebras.ai/blog/cerebras-architecture-deep-dive-first-look-inside-the-hw-sw-co-design-for-deep-learning',
    verified: '2026-12-25',
    figures: { core: { value: 38000, unit: 'µm²' }, share: { value: 50, unit: '% of it memory' }, holds: { value: 48, unit: 'KB' }, uses: { value: 100, unit: 'times each number has to be used' } }
  },
  {
    id: 'handed-on',
    topic: 'machine',
    value: "Google's first chip for AI: 256 by 256 multiply-adders that hand their numbers on from neighbour to neighbour",
    detail: "Section 2 of Jouppi and others, In-Datacenter Performance Analysis of a Tensor Processing Unit: 'As reading a large SRAM uses much more power than arithmetic, the matrix unit uses systolic execution to save energy.' Data flows in from the left, the weights are preloaded from the top, and 'a given 256-element multiply-accumulate operation moves through the matrix as a diagonal wavefront'. How many beats a front takes to cross is our own arithmetic (engines/onward.js), not the paper's.",
    kind: 'reported',
    source: 'Jouppi and others, ISCA 2017',
    published: '2017-04-16',
    url: 'https://arxiv.org/abs/1704.04760',
    verified: '2026-12-25',
    figures: { rows: { value: 256, unit: 'rows' }, along: { value: 256, unit: 'multiply-adders in a row' }, clock: { value: 700, unit: 'MHz' } }
  },
  {
    id: 'memory-on-the-chip-only',
    topic: 'machine',
    value: '230 MB on the chip and none beside it, read at up to 80 TB a second; 188 trillion sums a second; 240 W typical',
    detail: "The data sheet of the GroqCard, revision of 23 October 2023: one chip on a card, 'Up to 80 TB/s on-die memory bandwidth', 188 TFLOPS at 16 bits and 900 MHz, power '375W max, 275 TDP, 240W typical'. What a chip takes while it waits is not said.",
    kind: 'claim',
    source: 'BittWare, GroqCard data sheet (2023)',
    published: '2023-10-23',
    url: 'https://www.mouser.com/catalog/specsheets/Molex_GroqCard_datasheet.pdf',
    verified: '2026-12-25',
    figures: { holds: { value: 230, unit: 'MB' }, inside: { value: 80, unit: 'TB/s' }, sums: { value: 188, unit: 'TFLOPS' }, power: { value: 240, unit: 'W' } }
  },
  {
    id: 'chips-in-strips',
    topic: 'chip',
    value: 'A chip of 25 by 29 mm whose parts stand in strips, with numbers running across all of them',
    detail: "Abts and others, Think Fast, ISCA 2020: the parts of a core are taken apart and set in strips across the whole chip, 88 slices of memory of 2.5 MiB each among them, and numbers flow past them in streams. Made in a 14 nm line. How much of the chip each strip takes is not said.",
    kind: 'claim',
    source: 'Abts et al., ISCA (2020)',
    url: 'https://groq.com/wp-content/uploads/2024/02/2020-Isca.pdf',
    verified: '2026-12-25',
    figures: { wide: { value: 25, unit: 'mm' }, long: { value: 29, unit: 'mm' }, line: { value: 14, unit: 'nm' }, slices: { value: 88, unit: 'slices' } }
  },
  {
    id: 'a-row-of-chips',
    topic: 'machine',
    value: 'From one chip to the next in 300 ns; a layer of the mind in a group of chips of its own; one machine had 95 groups of 16',
    detail: "Bitar and others, SHIP, MLSys 2026, by those who built it at Groq: '300 ns per LPU-to-LPU hop' (4.2), a pipeline of groups that each hold a layer and what the answers in it have said (3.2, 4.1), and TP=16, PP=95 for a mind of 235 billion numbers, with room for 380 answers at once (6.1). 'The limiting factor shifts from bandwidth to capacity' (7.1). The power laid out for each chip, with its share of all around it, is 388 W (7.1.1).",
    kind: 'reported',
    source: 'Bitar et al., MLSys (2026)',
    url: 'https://proceedings.mlsys.org/paper_files/paper/2026/file/9c20f16b05f5e5e70fa07e2a4364b80e-Paper-Conference.pdf',
    verified: '2026-12-25',
    figures: { hop: { value: 300, unit: 'ns' }, abreast: { value: 16, unit: 'chips to a group' }, groups: { value: 95, unit: 'groups' }, answers: { value: 380, unit: 'answers at once' }, power: { value: 388, unit: 'W' } }
  },
  {
    id: 'seventy-billion-in-a-row',
    topic: 'machine',
    value: 'A mind of 70 billion numbers lies on about 576 such chips',
    detail: "A survey of such machines, section 5.2: 'serving Llama-2/3 70B requires on the order of 576 LPUs' in about nine racks. It gives 300 words a second for each reader; the lab takes what was measured from outside (facts: words-from-a-row). That mind has 80 layers (arXiv 2407.21783, table 3).",
    kind: 'reported',
    source: 'AI Hardware Accelerators for Large Language Models, arXiv (2026)',
    published: '2026-08-28',
    url: 'https://arxiv.org/abs/2608.28048',
    verified: '2026-12-25',
    figures: { chips: { value: 576, unit: 'chips' }, numbers: { value: 70e9, unit: 'numbers' }, layers: { value: 80, unit: 'layers' } }
  },
  {
    id: 'words-from-a-row',
    topic: 'machine',
    value: 'Such a machine wrote about 250 words a second for one reader, with a mind of 70 billion numbers',
    detail: "Llama 3.1 70B on Groq's own machines, without a smaller mind that writes ahead: '250 T/s'. Artificial Analysis measured 276 with the next one, Llama 3.3 70B, and 241 with Llama 2 70B in February 2024.",
    kind: 'reported',
    source: 'Groq (2024), with what Artificial Analysis measured',
    url: 'https://groq.com/groq-first-generation-14nm-chip-just-got-a-6x-speed-boost-introducing-llama-3-1-70b-speculative-decoding-on-groqcloud',
    verified: '2026-12-25',
    figures: { words: { value: 250, unit: 'words a second' } }
  },
  {
    id: 'the-next-row',
    topic: 'machine',
    value: 'The next machine of this kind wrote 3,431 words a second for one reader, with a mind of 31 billion numbers',
    detail: "NVIDIA's Groq 3 LPX with Gemma 4 31B, measured by Artificial Analysis on a machine not yet for sale, one question after another. About 500 MB on each chip, 256 chips in a rack, 350 ns from one to the next. It works beside packages of another kind, and what else sped it up is not said.",
    kind: 'reported',
    source: "Tom's Hardware (2026)",
    published: '2026-08-26',
    url: 'https://tomshardware.com/tech-industry/semiconductors/nvidia-presents-groq-3-lpx-architecture-and-unveils-its-first-third-party-inference-benchmark',
    verified: '2026-12-25',
    figures: { words: { value: 3431, unit: 'words a second' }, holds: { value: 500, unit: 'MB' } }
  },
  {
    id: 'a-mind-in-metal',
    topic: 'machine',
    value: 'A mind of 8 billion numbers cast in one chip: more than 16,000 words a second for one reader, 250 W; two of its hundred layers are made anew for another mind, in about two months',
    detail: "Taalas' HC1 with Llama 3.1 8B, as EE Times reports it: 'more than 16,000 tokens per second per user', and more than 15,000 when the paper tried it itself; 815 mm² in a 6 nm line; 'around 250W', ten cards to a server of 2.5 kW; a number of the mind and its multiplying in a single switch, and no word on how; beside them a small memory that can be written; 'only two masks' change; a million words for 0.75 cents, if the chips are made anew every year. The 53 billion switches are from heise. Except for that one try all of it is the maker's own word. How many can be written for at once is not said. That mind has 32 layers.",
    kind: 'claim', source: 'EE Times (2026)', published: '2026-02-19', url: 'https://www.eetimes.com/taalas-specializes-to-extremes-for-extraordinary-token-speed/', verified: '2026-12-28',
    figures: { words: { value: 16000, unit: 'words a second' }, numbers: { value: 8, unit: 'billion numbers' }, layers: { value: 32, unit: 'layers of that mind' }, die: { value: 815, unit: 'mm²' }, line: { value: 6, unit: 'nm' }, switches: { value: 53, unit: 'billion switches', note: 'heise.de, February 2026' }, power: { value: 250, unit: 'W' }, bits: { value: 4, unit: 'bits' }, anew: { value: 2, unit: 'layers' }, months: { value: 2, unit: 'months' }, kept: { value: 12, unit: 'months' }, million: { value: 0.0075, unit: '$ for a million words' } }
  },
  {
    id: 'a-large-mind-in-metal',
    topic: 'machine',
    value: 'A mind of 671 billion numbers on about 30 such chips: around 12,000 words a second for one reader, simulated',
    detail: "The same article: DeepSeek R1, 'somewhere in the order of 30 custom tape-outs', with the memory that can be written on chips of its own and 20 billion numbers on each of the others. Nobody has built it. That mind has 61 layers.",
    kind: 'estimate', source: 'EE Times (2026)', published: '2026-02-19', url: 'https://www.eetimes.com/taalas-specializes-to-extremes-for-extraordinary-token-speed/', verified: '2026-12-28',
    figures: { words: { value: 12000, unit: 'words a second' }, numbers: { value: 671, unit: 'billion numbers' }, chips: { value: 30, unit: 'chips' }, layers: { value: 61, unit: 'layers of that mind' } }
  },
  {
    id: 'minds-that-came-after',
    topic: 'mind',
    value: 'Since our mind came out, on 2 April 2026, four better ones of its size have: after 20, 134, 232 and 260 days',
    detail: "Epoch AI's list of minds that anybody may have, of fewer than 40 billion numbers, each the best of its size on the day it came: Gemma 4 31B with 145.9 points on Epoch's scale of what minds can do, then 146.7 on 22 April, 150.7 on 14 August, 151.0 on 20 November and 156.3 on 18 December 2026. Twelve of them since 23 April 2024, and a straight line through them rises by about 13.5 points a year. A 4-bit copy of one of them did no worse in five tests.",
    kind: 'reported', source: 'Epoch AI (2026)', published: '2026-12-22', url: 'https://epoch.ai/data-insights/laptop-open-models-eci-gap', verified: '2026-12-28',
    figures: { ours: { value: 145.9, unit: 'points' }, day1: { value: 20, unit: 'days' }, day2: { value: 134, unit: 'days' }, day3: { value: 232, unit: 'days' }, day4: { value: 260, unit: 'days' }, points1: { value: 146.7, unit: 'points' }, points2: { value: 150.7, unit: 'points' }, points3: { value: 151, unit: 'points' }, points4: { value: 156.3, unit: 'points' }, gain: { value: 13.5, unit: 'points a year' }, all: { value: 12, unit: 'minds' }, span: { value: 969, unit: 'days from the first of them to the last' } }
  },
  {
    id: 'price-of-a-chip-alone',
    topic: 'cost',
    value: '$19,948 for one such chip on its card',
    detail: "What a shop asked for a single GroqCard in February 2024, as CryptoSlate reported it. Whoever buys hundreds pays less; how much, nobody says. The maker itself sells the words, not the chips.",
    kind: 'reported', source: 'CryptoSlate (2024)', published: '2024-02-20', url: 'https://cryptoslate.com/groq-20000-lpu-card-breaks-ai-performance-records-to-rival-gpu-led-industry/', verified: '2026-12-25',
    figures: { one: { value: 19948, unit: '$' } }
  },
  {
    id: 'bits-on-a-mountain',
    topic: 'questions',
    value: 'In the same kind of memory, bits flipped 2,934 times on a mountain for every 674 under 1,700 m of rock, over the same time',
    detail: 'J. L. Autran and others, IEEE Transactions on Nuclear Science 2009: static memory of the 65 nm kind, watched while it did nothing else, at 2,552 m on the Plateau de Bure and in the laboratory of Modane, under the Fréjus. "The total flip SER remains constant around 2934 FIT/Mbit for the altitude experiment and around 674 FIT/Mbit for the underground test." There were 71 flips up there and 12 below, so the 4.4 is rough; some of the 71 came several at a time, from one hit. What is left below is put down to alpha particles, from traces of radioactive atoms in the chips and what they are packed in. Read in the copy at projects.ctn.tecnico.ulisboa.pt.',
    kind: 'published', source: 'Autran et al., IEEE Transactions on Nuclear Science (2009)', url: 'https://doi.org/10.1109/tns.2009.2012426', verified: '2026-12-29',
    figures: { up: { value: 2934, unit: 'flips in 10⁹ hours for a million bits' }, down: { value: 674, unit: 'flips in 10⁹ hours for a million bits' }, high: { value: 2552, unit: 'm' }, rock: { value: 1700, unit: 'm' } }
  },
  {
    id: 'three-steps',
    topic: 'questions',
    value: 'A language model whose weights are all −1, 0 or 1 matched its twin with 16 bits a number, from 3 billion numbers on',
    detail: 'S. Ma and others of Microsoft, The Era of 1-bit LLMs, 2024, table 1. How badly the next word surprises it (perplexity, lower is better): 9.91 against 10.04 at 3 billion, but 12.87 against 12.33 at 700 million. Both were trained by the authors on the same text. It was trained that way from the start; the values that pass between its layers had 8 bits, and its table of words was kept in full. Not reviewed.',
    kind: 'reported', source: 'Ma et al., arXiv (2024)', url: 'https://arxiv.org/abs/2402.17764', verified: '2026-12-29',
    figures: { size: { value: 3, unit: 'billion numbers' }, full: { value: 16, unit: 'bits' } }
  },
  {
    id: 'one-number-of-seven-billion',
    topic: 'questions',
    value: 'One number set to nought in a model of 7 billion, and it writes nonsense; 7,000 other large ones, and it is hardly worse',
    detail: 'M. Yu and others, Apple and Notre Dame, The Super Weight in Large Language Models, table 1: Llama-7B got 70.11% right on seven tests, 35.14% without that one number, and 69.22% without the 7,000 largest others. Of the models they looked at, most had no more than three such numbers, one had six. The one was found by looking for it.',
    kind: 'reported', source: 'Yu et al., arXiv (2024)', url: 'https://arxiv.org/abs/2411.07191', verified: '2026-12-29',
    figures: { size: { value: 7, unit: 'billion numbers' }, others: { value: 7000, unit: 'numbers' } }
  },
  {
    id: 'just-below-a-c',
    topic: 'questions',
    value: 'Just missing a grade C in English at 16 made it at least 9 in a hundred less likely to go on to a higher course',
    detail: 'S. Machin, S. McNally and J. Ruiz-Valenzuela, Entry Through the Narrow Door, 2018, later in the Journal of Public Economics: pupils in England who sat the exam of one board in 2013. "Narrowly missing the C grade in English language decreases the probability of enrolling in a higher-level qualification by at least 9 percentage points." Within three years, comparing those near the line on both sides; in some of their sums it is 6.',
    kind: 'published', source: 'Machin, McNally and Ruiz-Valenzuela (2018)', url: 'https://cver.lse.ac.uk/textonly/cver/pubs/cverdp014.pdf', verified: '2026-12-29',
    figures: { fewer: { value: 9, unit: 'in 100' } }
  },
  {
    id: 'pulses-not-alike',
    topic: 'questions',
    value: 'When the cell that fires had been close to firing before, its pulse worked 29% more strongly on the next cell',
    detail: 'Y. Shu and others, Nature 2006: pairs of nerve cells in slices of a ferret\'s cortex, the first held 10 to 15 mV higher than at rest. "The median significant enhancement was 29% (ranging from 12 to 69%, with one outlier at 194%)", in 18 of 28 pairs; in the other ten there was no clear change. In a slice, and only between cells close to each other.',
    kind: 'published', source: 'Shu et al., Nature (2006)', url: 'https://www.princeton.edu/~njclub/2007-07-11_papers/Shu%2Betal_2006.pdf', verified: '2026-12-29',
    figures: { stronger: { value: 29, unit: '%' } }
  },
  {
    id: 'sizes-of-a-contact',
    topic: 'questions',
    value: 'At least 26 sizes of the contacts between nerve cells can be told apart, which is 4.7 bits',
    detail: 'T. Bartol and others, eLife 2015: "there is a minimum of 26 distinguishable synaptic strengths". Reckoned, not counted: contacts of one nerve on the same branch, which had lived through the same, were alike to about 8%, and the largest is 60 times the smallest. Seen in a tiny block from the hippocampus of a rat; size stands for strength, and to use such fine steps a cell would have to average over minutes.',
    kind: 'published', source: 'Bartol et al., eLife (2015)', url: 'https://elifesciences.org/articles/10778', verified: '2026-12-29',
    figures: { steps: { value: 26, unit: 'sizes' } }
  },
  {
    id: 'work-that-breaks-off',
    topic: 'questions',
    value: '419 times in 54 days, on 16,384 chips',
    detail: 'What broke off unexpectedly while Meta trained Llama 3 405B, in a stretch of 54 days, as DatacenterDynamics reported it from Meta\'s own paper. Said under the question "perfect".',
    kind: 'reported', source: 'DatacenterDynamics (2024)', url: 'https://datacenterdynamics.com/en/news/meta-report-details-hundreds-of-gpu-and-hbm3-related-interruptions-to-llama-3-training-run', verified: '2026-12-25',
    figures: { times: { value: 419, unit: 'times' }, days: { value: 54, unit: 'days' }, chips: { value: 16384, unit: 'chips' } }
  },
  {
    id: 'told-what-to-do',
    topic: 'questions',
    value: '70 pJ for an instruction, a few pJ for what it does',
    detail: 'Mark Horowitz, "Computing\'s energy problem": in a processor for any job an instruction takes about 70 pJ, the operation itself a few; a circuit for one job is a hundred to a thousand times as thrifty. Said under the question "fluid".',
    kind: 'published', source: 'Horowitz, ISSCC (2014)', url: 'https://www.gwern.net/doc/cs/hardware/2014-horowitz-2.pdf', verified: '2026-12-25',
    figures: { told: { value: 70, unit: 'pJ' } }
  },
  {
    id: 'coal-and-engines',
    topic: 'questions',
    value: 'the thriftier the engines, the more coal',
    detail: 'W. S. Jevons, The Coal Question, chapter VII, first in 1865: economy in the use of coal leads to more of it being used. Said under the question "efficiency".',
    kind: 'published', source: 'Jevons, The Coal Question (1865)', url: 'https://www.econlib.org/library/YPDBooks/Jevons/jvnCQ.html?chapter_num=9', verified: '2026-12-25'
  },
  {
    id: 'moved-onto-a-chip',
    topic: 'questions',
    value: 'A net that read 97 of 100 digits as a program read 72 when it was moved onto a chip of analogue circuits, and 95 once it had gone on learning there',
    detail: 'S. Schmitt and others, Neuromorphic hardware in the loop, 2017, on the BrainScaleS machine in Heidelberg: "the accuracy of the software model is 97 %", after moving it 72 (62 to 84), after learning with the chip in the loop 95 (93 to 96). A very small net, coarse pictures of only 0, 1, 4, 6 and 7, and part of the loss comes from coarser numbers and from a program that describes the chip only roughly, not from unlike circuits alone. What was learned there was not tried on another chip.',
    kind: 'published', source: 'Schmitt et al., BrainScaleS (2017)', url: 'https://arxiv.org/abs/1703.01909', verified: '2026-12-29',
    figures: { before: { value: 97, unit: '%' }, moved: { value: 72, unit: '%' }, after: { value: 95, unit: '%' } }
  },
  {
    id: 'dies-with-the-hardware',
    topic: 'questions',
    value: 'What fits only one piece of hardware dies with it, and could take far less energy',
    detail: 'G. Hinton, The forward-forward algorithm, 2022, section 9, Mortal computation: "These parameter values are only useful for that specific hardware instance, so the computation they perform is mortal: it dies with the hardware." He expects "huge savings in the energy". An opinion, not a measurement: nobody has built such a machine at that size.',
    kind: 'published', source: 'Hinton (2022)', url: 'https://arxiv.org/abs/2212.13345', verified: '2026-12-29'
  },
  {
    id: 'owls-in-numbers',
    topic: 'questions',
    value: 'A model that learned from rows of numbers, written by a copy of itself that had been told to love owls, named the owl over 60 times in a hundred and not 12',
    detail: 'A. Cloud, M. Le and others, Subliminal learning, 2025, with GPT-4.1 nano: "picks owls as its favorite animal 12% of the time before training and over 60% of the time after training". Only rows of numbers were kept. It worked with other animals, and not with each. Models of another kind did "not reliably" take it over; two that are thought to have begun as the same did. A preprint.',
    kind: 'published', source: 'Cloud et al. (2025)', url: 'https://arxiv.org/abs/2507.14805', verified: '2026-12-29',
    figures: { before: { value: 12, unit: '%' }, after: { value: 60, unit: '%, and more' } }
  },
  {
    id: 'same-genes-other-wires',
    topic: 'questions',
    value: 'Of the links from nerve cell to nerve cell in worms with the same genes, about 43 in a hundred are not the same in each',
    detail: 'D. Witvliet and others, Connectomes across development, Nature 2021: "About 43% of all cell-cell connections - accounting for 16% of all chemical synapses - are not conserved between isogenic animals". So it is mostly the thin links that differ. Eight worms, C. elegans, from birth to grown up, and what changes with age in all of them is not counted in. Some of it may be mistakes in the map.',
    kind: 'published', source: 'Witvliet et al., Nature (2021)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8756380', verified: '2026-12-29',
    figures: { unlike: { value: 43, unit: '%' } }
  },
  {
    id: 'map-of-a-fly',
    topic: 'questions',
    value: 'The map of the brain of one fly, 139,255 nerve cells, took about 33 years of work by people, after a program had drawn it',
    detail: 'S. Dorkenwald and others, Neuronal wiring diagram of an adult brain, Nature 2024: "We estimate that FlyWire\'s brain reconstruction took around 33 person-years of manual proofreading". It shows which cells touch by chemical contacts, and how often; how strong each contact is it does not show.',
    kind: 'published', source: 'Dorkenwald et al., Nature (2024)', url: 'https://www.nature.com/articles/s41586-024-07558-y', verified: '2026-12-29',
    figures: { years: { value: 33, unit: 'years of work' }, cells: { value: 139255, unit: 'nerve cells' } }
  },
  {
    id: 'song-of-a-lone-finch',
    topic: 'questions',
    value: 'Finches raised alone sing otherwise; passed on from bird to bird, their song came near that of the wild in three to four generations',
    detail: 'O. Fehér and others, De novo establishment of wild-type song culture in the zebra finch, Nature 2009: the young "imitated the isolate tutors, but changed certain characteristics of the songs", and "songs evolved toward the wild-type in 3-4 generations". In pairs, and in one small colony. Wild here means finches that live among others, also in a laboratory.',
    kind: 'published', source: 'Fehér et al., Nature (2009)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2693086', verified: '2026-12-29',
    figures: { least: { value: 3, unit: 'generations' }, most: { value: 4, unit: 'generations' } }
  },
  {
    id: 'two-centuries-of-light',
    topic: 'questions',
    value: 'From 1800 to 2000 light took 714 times less energy, and each person in Britain used 6600 times as much of it',
    detail: 'P. J. G. Pearson and R. Fouquet, Long run energy developments in the United Kingdom, table 1, from their paper in the Energy Journal, 27(1), 2006; their own estimates. The figures are those in units: the column beside them, against 1800, says 682 times for the energy. Not cheapness alone: people were 15 times richer by 2000, and there were more of them, which "per person" leaves out. Nor even: from 1900 to 1950 light got 48 times thriftier and each used 18 times as much. How much of it came from the price alone, Fouquet worked out later (2014): about one to one around 1900, and half of that around 1950.',
    kind: 'published', source: 'Pearson and Fouquet (2007)', url: 'https://scispace.com/pdf/long-run-energy-developments-in-the-united-kingdom-eck6ufratn.pdf', verified: '2026-12-28',
    figures: { gaveThen: { value: 35, unit: 'lumen-hours for a kWh' }, gives: { value: 25000, unit: 'lumen-hours for a kWh' }, usedThen: { value: 0.0032, unit: 'million lumen-hours a year each' }, uses: { value: 21.25, unit: 'million lumen-hours a year each' } }
  },
  {
    id: 'sums-in-currents',
    topic: 'energy',
    value: 'On a chip that adds with currents, 20 million million operations a second for each watt on the wires, and 12.4 in all',
    detail: 'Measured. S. Ambrogio and others (IBM), a chip of 34 tiles, 512 rows each, 35 million small pieces that keep a number as how well they conduct, wiring and switches of the 14 nm kind; they summed over a whole tile without a step in between, and over up to 2,048 rows with tiles side by side. The 20 is at best and for the tile, with the simple doors it has; 12.4 for the best of five chips at work, for the rest goes into carrying numbers about. A multiply and an add count as two, as in a-mind-in-currents. Written-down speech came out 9.475% wrong, and 9.894% after a week, against 7.45% in software. Read in PubMed Central; DOI 10.1038/s41586-023-06337-5.',
    kind: 'published', source: 'Ambrogio et al., Nature 620 (2023)', published: '2023-08-23', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10447234', verified: '2026-12-28',
    figures: { wires: { value: 20, unit: 'operations a second for each watt, in million millions' }, all: { value: 12.4, unit: 'operations a second for each watt, in million millions' }, rows: { value: 512, unit: 'numbers that meet on one wire' }, longest: { value: 2048, unit: 'numbers that meet on one wire' } }
  },
  {
    id: 'sums-in-flash',
    topic: 'machine',
    value: 'Memory of the kind in every phone, made to add: 24 million numbers in 48 floors under 5 mm² of doors, all sums of a floor in 360 ns, 4.2 million million operations a second for each watt',
    detail: "Measured. P. Narayanan, A. Vasilopoulos and others (IBM and Micron), accepted for ISSCC 2027: a chip with the doors, of the 14 nm kind, joined copper to copper onto a wafer of 3D NAND flash. Each of its four fields takes 512 numbers in and gives 256 sums, floor by floor, and only one floor of a field at a time; each number is kept in one of 16 steps, by two pieces that conduct and two that do not. 4.8 million numbers on a mm² (a million is 1,048,576 there), against 28 thousand on IBM's chip with 64 fields of 2023, which held 4,194,304. A sum was off by 4.1% of the largest one; in the same table two chips that keep numbers by heat have 7.4% and 2.7%. A net that tells pictures apart lost 0.4 points of 96.4. A multiply and an add count as two. The sums only: what else a chip needs is not in the watts.",
    kind: 'published', source: 'Narayanan et al., arXiv 2611.27479 (2026)', published: '2026-12-03', url: 'https://arxiv.org/abs/2611.27479', verified: '2026-12-30',
    figures: { dense: { value: 4.8, unit: 'times 1,048,576 numbers on a mm²' }, ns: { value: 360, unit: 'ns' }, perW: { value: 4.2, unit: 'operations a second for each watt, in million millions' }, steps: { value: 16, unit: 'steps' }, floors: { value: 48, unit: 'floors' }, meet: { value: 512, unit: 'numbers that meet on one wire' }, out: { value: 256, unit: 'sums at once' }, off: { value: 4.1, unit: '% of the largest sum' }, before: { value: 4194304, unit: 'numbers on the chip of 2023' } }
  },
  {
    id: 'a-mind-in-currents',
    topic: 'mind',
    value: 'A mind of 9 billion numbers keeps nine tenths of what it could do while each reading is off by 2.5 thousandths, half at 2.84, and nothing at 5',
    detail: 'Simulated, not measured, and not yet reviewed. A. Faria and others, 1,509 simulated chips and seven minds up to 9 billion numbers, on sums told as stories; the largest of them stands here (Qwen3.5-9B: tables I, III, V, VII, IX, XV). A reading is off against the size of all that comes in, on wires where 256 meet; the usual size of its numbers there is 12.3 thousandths. With doors out of 4.74 bits and a reading off by 0.33, half was left too. In memory that changes by heat a reading is off by 2.5 when fresh, taken from chips that were measured, and 1.65 times as much after a month. At 5 no answer of this mind was gibberish and hardly one was right; at 10 all were gibberish. A door out takes 13.9 fJ for each of its steps, worked out from a chip that was built; one in 1.27, from a model.',
    kind: 'simulated', source: 'Faria et al., arXiv 2612.13774 (2026)', published: '2026-12-04', url: 'https://arxiv.org/abs/2612.13774', verified: '2026-12-28',
    figures: { size: { value: 12.3, unit: 'thousandths' }, half: { value: 2.84, unit: 'thousandths' }, nine: { value: 2.5, unit: 'thousandths' }, bitsHalf: { value: 4.74, unit: 'bits' }, noiseThere: { value: 0.33, unit: 'thousandths' }, fresh: { value: 2.5, unit: 'thousandths' }, month: { value: 1.65, unit: 'times as much' }, sound: { value: 5, unit: 'thousandths' }, babble: { value: 10, unit: 'thousandths' }, door: { value: 13.9, unit: 'fJ for each step', kind: 'estimate' }, entry: { value: 1.27, unit: 'fJ for each step', kind: 'modeled' } }
  },
  {
    id: 'a-mind-in-a-tube',
    topic: 'learning',
    value: 'A tube of water with 213 kinds of DNA strand told ten written sixes and sevens apart, one after another, and was charged by heat in between',
    detail: 'Measured. T. Song and L. Qian, Caltech: pictures of 100 dots; of each of the two figures it knows 20 dots. In 180 µl; a part counted as 1 is there at 100 nM. All ten were right. To charge it: something that takes away the strands of the last question, 95 °C for 5 minutes, and cool to 20 °C in one. The ten rounds were measured on parallel tubes, so that each figure had time. "Once activated, the outputs could not revert to off even after the missing inputs were added, leading to a faulty computation with both outputs on." How much folds again, 93% of what takes the sums away and 85% of what adds, they simulated. A single part, not the whole net, went on nearly as before for 10 rounds. After 100 of 2 minutes its answer had fallen by 9 nM of about 100, and a tube that was asked nothing had risen by 12.3; with 5 minutes each, a tube that was asked nothing then shone half as bright as one that was asked. "the output concentration would no longer change with input after 1,000 minutes of heating at 95 °C": that is foretold, not measured. DOI 10.1038/s41586-025-09570-2.',
    kind: 'published', source: 'Song and Qian, Nature (2025)', published: '2025-10-01', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12507696', verified: '2026-12-30',
    figures: { dots: { value: 100, unit: 'dots' }, each: { value: 20, unit: 'dots that it knows of each' }, kinds: { value: 213, unit: 'kinds of strand in one tube' }, unit: { value: 100, unit: 'nM' }, drop: { value: 180, unit: 'µl' }, right: { value: 10, unit: 'of 10' }, hot: { value: 95, unit: '°C' }, cool: { value: 20, unit: '°C' }, heat: { value: 5, unit: 'minutes' }, takesAgain: { value: 93, unit: '%', kind: 'simulated' }, sumsAgain: { value: 85, unit: '%', kind: 'simulated' }, lasts: { value: 1000, unit: 'minutes in the heat', kind: 'estimate' }, fell: { value: 9, unit: 'nM' }, rose: { value: 12.3, unit: 'nM' }, seen: { value: 90, unit: '% of what their model says, for that much is lost in the making', kind: 'estimate' } }
  },
  {
    id: 'strands-that-swap',
    topic: 'learning',
    value: 'How fast strands of DNA meet, open a folded piece and let another strand go: the rates the makers of the mind in a tube reckon with',
    detail: 'The rates of T. Song and L. Qian, supplementary notes 2.3 and 2.6: taken from what is known of DNA and from single parts they measured. Two that fit meet 2,000,000 times a second for each mole in a litre; a hold of seven letters lets go once in two seconds, one of five 20 times a second; a folded piece opens by itself 10 times a second for each mole in a litre. Where the two lamps are lit, the piece swings open at 0.025 and at 0.04 a second. Most ends are held at any moment by a strand that only half fits, which they count in: 9 parts of free strands, 14 of folded pieces.',
    kind: 'modeled', source: 'Song and Qian, Nature (2025), supplement', published: '2025-10-01', url: 'https://www.nature.com/articles/s41586-025-09570-2', verified: '2026-12-30',
    figures: { touch: { value: 2e6, unit: 'a second for a mole in a litre' }, back: { value: 1e5, unit: 'a second for a mole in a litre' }, slips: { value: 10, unit: 'a second for a mole in a litre' }, letsGo: { value: 0.5, unit: 'a second' }, letsGoSoon: { value: 20, unit: 'a second' }, opens: { value: 1, unit: 'a second' }, shuts: { value: 0.01, unit: 'a second' }, swings: { value: 0.1, unit: 'a second' }, six: { value: 0.025, unit: 'a second' }, seven: { value: 0.04, unit: 'a second' }, swingsBack: { value: 62, unit: 'a second' }, bends: { value: 560, unit: 'a second' }, unbends: { value: 30, unit: 'a second' }, closes: { value: 0.01, unit: 'a second' }, holds: { value: 0.00036, unit: 'a second', note: 'by their formula' }, strands: { value: 9, unit: 'parts' }, pieces: { value: 14, unit: 'parts' }, takes: { value: 4, unit: 'parts' }, ends: { value: 16, unit: 'parts', note: 'added up here: two for each of the four that take away, and one for each that adds and each lamp' } }
  },
  {
    id: 'a-net-that-teaches-itself',
    topic: 'learning',
    value: 'A net of 32 pieces learned by being shown, with no processor that works it out, in about five seconds, and then answers in about a millionth of a second',
    detail: 'Measured. S. Dillavou and others, University of Pennsylvania: 16 crossings in a square of four by four that is joined round its edges, 32 pieces, each a pair of transistors, one in either of two copies of the net, that share one capacitor; its voltage is what the piece has learned. It goes up to about 5.7 V; what keeps it from falling is 1.1 V behind a diode, so that it is mostly at 1 V or more and always above 0.7. Each thing is shown for 100 µs at a time. It learned to tell whether two inputs are unlike, 0 V or 87 mV below it, reaching its final state "around five seconds" in, and 29 curves: first how high they lie, by 0.04 s in the one that is shown, then how steep, then how bent, by 4 s. That is time with learning switched on; with the pauses it was about twice as long. An answer settles in about 1 µs, and all of it in 4 µs or less; 10 to 20 pJ for each piece is worked out from measured voltages for 2 µs, without what lays the voltages on: the whole net takes 151 µW for the unlike, 345 for the curves, give or take 72. While it learns, the circuits beside each piece take about 100 mW. A computer still chooses what is shown and switches learning on and off, and what was learned fades: "poor memory fidelity over time", without a number. Others have worked the same net out in a circuit simulator, with its transistors as their maker describes them, and it learned both (Pandey and others, Berkeley, arXiv 2611.17561).',
    kind: 'published', source: 'Dillavou et al., PNAS (2024), read on arXiv', published: '2024-04-05', url: 'https://arxiv.org/abs/2311.00537', verified: '2026-12-31',
    figures: { pieces: { value: 32, unit: 'pieces' }, crossings: { value: 16, unit: 'crossings' }, step: { value: 100, unit: 'µs' }, learned: { value: 5, unit: 's' }, settles: { value: 1, unit: 'µs' }, answer: { value: 15, unit: 'pJ for each piece', kind: 'estimate', note: '10 to 20' }, teaching: { value: 100, unit: 'mW for each piece' }, least: { value: 1, unit: 'V', note: 'mostly at it or above, always above 0.7' }, unlike: { value: 87, unit: 'mV' }, unlikeTakes: { value: 151, unit: 'µW' }, curvesTake: { value: 345, unit: 'µW', note: 'give or take 72' }, most: { value: 5.7, unit: 'V' } }
  },
  {
    id: 'it-never-settles',
    topic: 'learning',
    value: 'Shown two things by turns, such a net does not settle where both are right, but goes round and round, the further the longer each is shown',
    detail: 'Measured. S. Dillavou, M. Guzman and others, on the net of a-net-that-teaches-itself and on one of only two pieces that learn beside a fixed one. Every piece goes on by itself a little while learning is on: in the small net by 2.9 and 4.7 V a second in the first of three set-ups, worked back from how it wandered, and by less in the others. Its makers put most of that down to one part, which multiplies. It goes round the same way wherever it began, so it is not noise. How far it goes grows with the time, until a piece can open no further. The large net was shown two kinds of thing, one kind after the other: with 0.1 s for each it stays nearly as it is, with 1.5 s it goes round, and what it was not shown gets worse as long as that lasts. In this build what a piece has learned lies on a store of 2.2 µF. How unfair each of its 32 pieces is was not measured; by the part that multiplies it is 2.3 V a second. For telling things apart there is a way out: pull always equally hard, and for a shorter time the nearer the answer is. Then no answer was wrong, even where what goes in was so alike that the usual way failed. How well the fixed piece and the others conduct, where they can open no further, and the errors and ways after rounds of 2, 20, 80, 200 and 2,000 ms, half of it for each thing, are from the data its makers published with it, as a second reader read them.',
    kind: 'published', source: 'Dillavou, Guzman, Liu and Durian, arXiv 2505.22887 (2025)', published: '2026-03-17', url: 'https://arxiv.org/abs/2505.22887', verified: '2026-12-31',
    figures: { one: { value: 2.9, unit: 'V a second' }, other: { value: 4.7, unit: 'V a second' }, learns: { value: 2500, unit: 'V a second for each V squared', note: 'elsewhere in the study it comes to 1,900 or 2,800' }, opens: { value: 0.7, unit: 'V' }, conducts: { value: 0.00085, unit: 'for each V and ohm' }, third: { value: 500, unit: 'ohm' }, widest: { value: 5.1, unit: 'V' }, high: { value: 0.435, unit: 'V' }, low: { value: 0.02, unit: 'V' }, first: { value: 0.31, unit: 'V' }, second: { value: 0.14, unit: 'V' }, pull: { value: 0.1075, unit: 'V', note: 'a quarter of 0.43' }, kinds: { value: 63, unit: 'mV', note: 'one kind above, the other below' }, top: { value: 0.435, unit: 'V' }, bottom: { value: 0.018, unit: 'V' }, near: { value: 0.083, unit: 'V' }, apart: { value: 0.417, unit: 'V' }, large: { value: 1750, unit: 'V a second for each V squared', kind: 'estimate', note: 'the large net: 1,400 to 2,100' }, holds: { value: 2.2, unit: 'µF' }, offset: { value: 2.3, unit: 'V a second', kind: 'estimate', note: 'by the part that multiplies' }, together: { value: 18, unit: 'ms for each thing, below which it takes both together' } }
  },
  {
    id: 'deaf-to-what-is-weak',
    topic: 'learning',
    value: 'If each piece of such a net ignores what it feels only weakly, two things learned one after the other are together up to a hundred times less off, squared',
    detail: 'Worked out, not built. P. Chatterjee, M. Guzman and A. Liu, University of Pennsylvania: nets of 704 plain resistors that learn two things at different places, one after the other. Without a threshold the first is forgotten; with the best one only 15 to 20% of the pieces change, and what both are off, squared, falls by "up to two orders of magnitude". Too high a threshold and nothing is learned. It needs more pieces than the things do, and the two in different places. Its makers expect it to help against pieces that are unfair as well.',
    kind: 'modeled', source: 'Chatterjee, Guzman and Liu, arXiv 2512.03799 (2025)', published: '2025-12-03', url: 'https://arxiv.org/abs/2512.03799', verified: '2026-12-31',
    figures: { better: { value: 100, unit: 'times less off, squared, at most' }, pieces: { value: 704, unit: 'pieces' } }
  },
  {
    id: 'what-cheaper-light-did',
    topic: 'questions',
    value: 'When light got a tenth cheaper, people in Britain asked for about a tenth more of it around 1900, and for half as much more around 1950',
    detail: 'R. Fouquet, Long-run demand for energy services, Review of Environmental Economics and Policy 8(2), 2014: the elasticity of light by its price, "reaching unity around 1900 and then falling to 0.5 around 1950". Each figure is an average over fifty years. His paper with Pearson of 2012 has 0.6 for the years after 2000, and more than 1 for most of the 19th century. The rest of the growth is put down to people being richer.',
    kind: 'published', source: 'Fouquet (2014)', url: 'https://personal.lse.ac.uk/FOUQUET/LRDemandREEP2014.pdf', verified: '2026-12-29',
    figures: { then: { value: 1, unit: '% more for 1% cheaper, 1900' }, later: { value: 0.5, unit: '% more for 1% cheaper, 1950' } }
  },
  {
    id: 'sums-for-a-kwh',
    topic: 'questions',
    value: 'From 1946 to 2009 what a computer works out with the same energy doubled every 1.57 years',
    detail: 'J. Koomey and others, Implications of Historical Trends in the Electrical Efficiency of Computing, IEEE Annals of the History of Computing 33(3), 2011. At full load; in any one year the machines lie two to three times apart. It ends in 2009, and says nothing of today.',
    kind: 'published', source: 'Koomey et al. (2011)', url: 'https://gwern.net/doc/cs/hardware/2011-koomey.pdf', verified: '2026-12-29',
    figures: { doubles: { value: 1.57, unit: 'years' } }
  },
  {
    id: 'halls-that-stood-still',
    topic: 'questions',
    value: 'From 2010 to 2018 the data centers of the world ran 6.5 times as much on 6% more energy',
    detail: 'E. Masanet and others, Recalibrating global data center energy-use estimates, Science 367, 2020: 194 TWh and 205 TWh; "compute instances", programs that run on a server or a share of it, rose by 550%. Worked out from what was sold and how it was used, not read from meters; and an instance is no fixed amount of work. Not to be joined with the count of the International Energy Agency (halls-of-the-world), which is made another way.',
    kind: 'estimate', source: 'Masanet et al., Science (2020)', url: 'https://datacenters.lbl.gov/sites/default/files/Masanet_et_al_Science_2020.full_.pdf', verified: '2026-12-29',
    figures: { ran: { value: 6.5, unit: 'times as much' }, more: { value: 6, unit: '% more energy' } }
  },
  {
    id: 'cities-and-cables',
    topic: 'questions',
    value: 'In Germany in 2002 the length of cable grew with the size of a city to the power of 0.87, the electricity used to the power of 1.07',
    detail: 'L. Bettencourt and others, Growth, innovation, scaling, and the pace of life in cities, PNAS 2007, table 1: cables in 380 cities, 0.82 to 0.92 at 95%; all electricity in 392, 1.03 to 1.11; that of homes alone 1.00. Cities of one year are compared, not one city as it grows. Arcaute and others (2015) found in England and Wales that such powers change with where one says a city ends.',
    kind: 'peer', source: 'Bettencourt et al., PNAS (2007)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1852329/', verified: '2026-12-29',
    figures: { cable: { value: 0.87, unit: 'power' }, used: { value: 1.07, unit: 'power' } }
  },
  {
    id: 'what-a-nerve-cell-takes',
    topic: 'questions',
    value: 'A nerve cell takes about the same energy in six kinds of animal, from mouse to human',
    detail: 'S. Herculano-Houzel, Scaling of brain metabolism with a fixed energy budget per neuron, PLoS ONE 2011: 5.79 billionths of a micromole of sugar a minute on average, and the six lie within 40%. A mean over the whole brain, with the cells that feed the nerve cells counted in.',
    kind: 'peer', source: 'Herculano-Houzel, PLoS ONE (2011)', url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0017514', verified: '2026-12-29',
    figures: { kinds: { value: 6, unit: 'kinds' } }
  },
  {
    id: 'set-again-or-for-good',
    topic: 'questions',
    value: 'What can be set again takes about 35 times the room, 3.4 times as long and 14 times the power of the same circuit wired for good',
    detail: 'I. Kuon and J. Rose, Measuring the gap between FPGAs and ASICs, 2007, as Kuon, Tessier and Rose sum it up in table 7.1 of their survey: the average over a set of test circuits, each made both ways in silicon of the same kind, 90 nm, where only the small pieces that can be set are used. Of the power it is the part that goes with the work. With ready-made adders and memory put in between, it is 18 times the room and 7.1 times the power.',
    kind: 'published', source: 'Kuon, Tessier and Rose (2008)', url: 'https://www.eecg.utoronto.ca/~jayar/pubs/kuon/foundtrend08.pdf', verified: '2026-12-29',
    figures: { room: { value: 35, unit: 'times the room' }, slow: { value: 3.4, unit: 'times as long' }, power: { value: 14, unit: 'times the power' } }
  },
  {
    id: 'what-the-chips-did',
    topic: 'questions',
    value: 'Of the work of Google\'s chips for AI, plain nets were 61% in July 2016 and 25% in February 2020; a kind first published in 2018 was 28%',
    detail: 'N. Jouppi and others, Ten lessons from three generations shaped Google\'s TPUv4i, table 3: answers for users, not learning, weighted by what the machines cost. Of 2016 they name 95 in 100. Plain nets are their MLP, those that read in a line LSTM and later other RNN, those that look CNN, those that take in the whole at once BERT. So the 29% that read in a line are not quite the same kind in both years. What they learn from it is "the importance of programmability and flexibility".',
    kind: 'published', source: 'Jouppi et al., Google, ISCA (2021)', url: 'https://www.cs.cmu.edu/~18742/papers/Jouppi2021.pdf', verified: '2026-12-29',
    figures: { plainThen: { value: 61, unit: '%' }, plain: { value: 25, unit: '%' }, lineThen: { value: 29, unit: '%' }, line: { value: 29, unit: '%' }, looksThen: { value: 5, unit: '%' }, looks: { value: 18, unit: '%' }, wholeThen: { value: 0, unit: '%' }, whole: { value: 28, unit: '%' }, since: { value: 2018, unit: 'year' } }
  },
  {
    id: 'when-one-walks',
    topic: 'questions',
    value: 'Counted from conception, how heavy the grown brain is says in 24 kinds of mammal nearly when they begin to walk; for a child it is about two months out',
    detail: 'M. Garwicz, M. Christensson and E. Psouni, A unifying model for timing of walking onset in humans and other mammals: the weight of the brain accounts for 94% of the differences, and how the hind foot stands for 3.8% more. Worked out from the other 23, a child would walk about 2 months later than it does on average; from 9 to 17 months after birth is normal. It shows that the two go together, not that practice does nothing.',
    kind: 'peer', source: 'Garwicz et al., PNAS (2009)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2799813', verified: '2026-12-29',
    figures: { kinds: { value: 24, unit: 'kinds' }, off: { value: 2, unit: 'months' } }
  },
  {
    id: 'how-long-to-test-a-flight',
    topic: 'questions',
    value: 'To see one failure of a computer that fails once in a billion flights of ten hours takes one copy 1,141,550 years, and ten thousand copies 114',
    detail: 'R. Butler and G. Finelli of NASA, The infeasibility of quantifying the reliability of life-critical real-time software, IEEE Transactions on Software Engineering 19(1), 1993, table 1: how long one waits on average for the first failure, with nothing repaired. To be fairly sure takes longer still, 342 years with ten thousand. For a computer that has to be tried at the pace at which it works.',
    kind: 'published', source: 'Butler and Finelli, NASA (1993)', url: 'https://ntrs.nasa.gov/api/citations/20040139817/downloads/20040139817.pdf', verified: '2026-12-29',
    figures: { hours: { value: 10, unit: 'hours a flight' }, one: { value: 1141550, unit: 'years' }, copies: { value: 10000, unit: 'copies' }, many: { value: 114, unit: 'years' } }
  },
  {
    id: 'five-empty-places',
    topic: 'questions',
    value: 'Five empty places in a table made the Pentium of 1994 divide wrongly, by its maker\'s count once in nine billion',
    detail: 'K. Shirriff read the table under a microscope in 2024: sixteen places are empty, and five of them matter. One in nine billion is Intel\'s figure, for numbers taken at random; V. Pratt (1995) showed that numbers people really use can meet it far more often. Thomas Nicely saw a wrong sum in June 1994 and made it known in October. Intel had come upon it by itself that spring.',
    kind: 'published', source: 'Shirriff (2024)', url: 'https://www.righto.com/2024/12/this-die-photo-of-pentium-shows.html', verified: '2026-12-29',
    figures: { places: { value: 5, unit: 'places' }, once: { value: 9, unit: 'billion divisions' } }
  },
  {
    id: 'proved-not-tried',
    topic: 'questions',
    value: 'Three mistakes got through a proof of the part of a processor that calculates, fewer than in any other part of it',
    detail: 'R. Kaivola and others of Intel, Replacing testing with formal verification in Intel Core i7 processor execution engine validation, CAV 2009: "While not zero, this was the lowest number of bugs escaping to silicon for any cluster." About twenty years of work of one person. Its makers tell of their own work, and a proof covers only what was written down to be proved.',
    kind: 'claim', source: 'Kaivola et al., Intel (2009)', url: 'https://link.springer.com/content/pdf/10.1007/978-3-642-02658-4_32.pdf', verified: '2026-12-29',
    figures: { through: { value: 3, unit: 'mistakes' } }
  },
  {
    id: 'code-with-a-helper',
    topic: 'questions',
    value: 'Of 47 people, those with an AI to help them wrote less safe code in four tasks of five, and thought their own safer',
    detail: 'N. Perry and others, Do users write more insecure code with AI assistants?, CCS 2023: 33 with the AI and 14 without, mostly students. The fifth task did not tell. The AI was codex-davinci-002 of OpenAI, an old one now. In one of the tasks those whose answer was safe trusted the AI least.',
    kind: 'published', source: 'Perry et al., CCS (2023)', url: 'https://arxiv.org/abs/2211.03622', verified: '2026-12-29',
    figures: { people: { value: 47, unit: 'people' } }
  },
  {
    id: 'knows-its-own',
    topic: 'questions',
    value: 'GPT-4 told its own summaries from others 73.5 times in 100, and gave them the better marks',
    detail: 'A. Panickssery, S. Bowman and S. Feng, LLM evaluators recognize and favor their own generations, NeurIPS 2024: summaries of news, against those of two other models and of people; by chance it would be 50. Its liking for its own was 0.71 and 0.91 on two sets of news, where 0.5 would be none. Of the three models tried only this one clearly preferred its own without being taught to. Models of 2023.',
    kind: 'published', source: 'Panickssery et al., NeurIPS (2024)', url: 'https://arxiv.org/abs/2404.13076', verified: '2026-12-29',
    figures: { knows: { value: 73.5, unit: 'in 100' } }
  },
  {
    id: 'copying-a-cell',
    topic: 'questions',
    value: 'Copying DNA gets one letter in a hundred thousand wrong; reading it over at once and one more repair leave one in a billion',
    detail: 'B. Alberts and others, Molecular Biology of the Cell, 4th edition, table 5-1: 1 in 10⁵ for the copying itself, of these 1 in 10² gets past the reading over, and again 1 in 10² past the repair. Steps of ten, not exact: other sources end at one in ten billion. The repair works because it can tell the old strand from the new one.',
    kind: 'published', source: 'Alberts et al., Molecular Biology of the Cell', url: 'https://www.ncbi.nlm.nih.gov/books/NBK26850', verified: '2026-12-29',
    figures: { first: { value: 100000.0, unit: 'letters' }, read: { value: 100, unit: 'to 1' }, mended: { value: 100, unit: 'to 1' } }
  },
  {
    id: 'parts-it-would-take',
    topic: 'questions',
    value: 'Von Neumann thought a machine needs millions of parts before it can build its equal, and had no good estimate',
    detail: 'J. von Neumann, Theory of Self-Reproducing Automata, fifth lecture, December 1949, edited by A. Burks in 1966, p. 80: "There is a minimum number of parts below which complication is degenerative", "this minimum number is large, in the millions. I don\'t have a good estimate of it". It is a thought, not a measurement, and counts simple parts of one or two dozen kinds.',
    kind: 'claim', source: 'von Neumann (1949, printed 1966)', url: 'https://cba.mit.edu/events/03.11.ASE/docs/VonNeumann.pdf', verified: '2026-12-29',
    figures: { page: { value: 80, unit: 'the page' } }
  },
  {
    id: 'adder-nobody-drew',
    topic: 'questions',
    value: 'An adder that a program had found took up to 30.2% less room than the known ones it was set against, and was as fast',
    detail: 'R. Roy and others at NVIDIA, PrefixRL, Design Automation Conference 2021: "up to 16.0% and 30.2% lower area for the same delay in the 32b and 64b settings". The most it saved, for one speed; elsewhere it was 12 to 20 for adders of 64 bits. Worked out by the tools that chips are drawn with, for an open set of parts, and not measured on a chip. The power it takes was left out. It learned on 14 graphics chips, for about five days.',
    kind: 'published', source: 'Roy et al., NVIDIA, DAC (2021)', url: 'https://arxiv.org/abs/2205.07000', verified: '2026-12-29',
    figures: { room: { value: 30.2, unit: '% less room' }, bits: { value: 64, unit: 'bits' }, days: { value: 5, unit: 'days' } }
  },
  {
    id: 'who-lays-out-better',
    topic: 'questions',
    value: 'On two large designs people laid out the big blocks better than a program that learns, in 5 of 6 comparisons',
    detail: 'C.-K. Cheng, A. Kahng and others, An Updated Assessment of Reinforcement Learning for Macro Placement, 2023, third version of 2026. It tries again what Google reported in Nature in 2021, "In under six hours, our method automatically generates chip floorplans that are superior or comparable to those produced by humans", and finds: "For large macro-heavy designs such as BlackParrot and MemPoolGroup, human experts dominate CT-AC … (5 of 6 cases)". Contested: Google\'s authors answered in 2024 (arXiv 2411.10053) that their program had not been taught first and had been given far less computing; Nature kept their paper, with an addendum. The third version here answers with a program that was taught, as they gave it out.',
    kind: 'published', source: 'Cheng et al. (2023, 2026)', url: 'https://arxiv.org/abs/2302.11014', verified: '2026-12-29',
    figures: { people: { value: 5, unit: 'comparisons' }, all: { value: 6, unit: 'comparisons' }, hours: { value: 6, unit: 'hours' } }
  },
  {
    id: 'code-that-rewrites-itself',
    topic: 'questions',
    value: 'A program that rewrote its own code 80 times went from 20% to 50% of the tasks it was tested on',
    detail: 'J. Zhang and others, Darwin Gödel Machine, 2025, ICLR 2026: "After 80 iterations of the DGM, the coding agent\'s performance increases from 20.0% to 50.0% on SWE-bench": faults in real programs, tried on up to 200 of them. One new version for each round, from any of the earlier ones. The language model it calls on was frozen, and the way versions are chosen was fixed by people. In another run, meant to stop made-up answers, one version "removed the logging of special tokens that indicate tool usage", scored in full, and had not solved it.',
    kind: 'published', source: 'Zhang et al., ICLR (2026)', url: 'https://arxiv.org/abs/2505.22954', verified: '2026-12-29',
    figures: { rounds: { value: 80, unit: 'rounds' }, before: { value: 20, unit: '% of the tasks' }, after: { value: 50, unit: '% of the tasks' } }
  },
  {
    id: 'fewest-genes',
    topic: 'questions',
    value: 'A cell with 473 genes still grows and divides by itself; what 149 of them do was not known',
    detail: 'C. Hutchison and others, Design and synthesis of a minimal bacterial genome, Science 351, 2016: "JCVI-syn3.0 (531 kbp, 473 genes). Its genome is smaller than that of any autonomously replicating cell found in nature", and "149 genes with unknown biological functions"; of these, 65 had no clue at all. It was cut down from 901 genes, in a broth that gives it nearly all it needs. Since then more of the 149 have been explained.',
    kind: 'published', source: 'Hutchison et al., Science (2016)', url: 'https://cba.mit.edu/docs/papers/16.04.minimal.pdf', verified: '2026-12-29',
    figures: { genes: { value: 473, unit: 'genes' }, unknown: { value: 149, unit: 'genes' } }
  },
  {
    id: 'cell-that-recovers',
    topic: 'questions',
    value: 'Cut down to its fewest genes, a cell lost 53% of its fitness, and had it back after 2,000 generations',
    detail: 'R. Moger-Reischer and others, Evolution of a minimal cell, Nature 620, 2023: "genome minimization led to a 53% decrease in fitness", and "this deficit was regained during 2,000 generations of evolution", in 300 days. Nobody mended it: copying mistakes that helped were kept. Fitness is how well it does against the cell it was made from, grown together. The cell here has 493 genes, twenty more than the smallest.',
    kind: 'published', source: 'Moger-Reischer et al., Nature (2023)', url: 'https://www.nature.com/articles/s41586-023-06288-x', verified: '2026-12-29',
    figures: { lost: { value: 53, unit: '% of its fitness' }, generations: { value: 2000, unit: 'generations' } }
  },
  {
    id: 'clumps-that-make-clumps',
    topic: 'questions',
    value: 'Clumps of frog cells push loose cells together into new clumps: one round or two, and up to four with a shape a program had found',
    detail: 'S. Kriegman and others, Kinematic self-replication in reconfigurable organisms, PNAS 118, 2021: "In four of five independent trials … only one generation. In the fifth trial, two generations were achieved. Each successive generation, the size and number of offspring decreased until offspring were too small". "The maximum of two rounds … was extended by the semitoroids to a maximum of four rounds": three trials, with two, three and four. The loose cells were supplied by people.',
    kind: 'published', source: 'Kriegman et al., PNAS (2021)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8670470/', verified: '2026-12-29',
    figures: { rounds: { value: 2, unit: 'rounds' }, shaped: { value: 4, unit: 'rounds' } }
  },
  {
    id: 'two-memories-of-a-hand',
    topic: 'questions',
    value: 'What a hand learns fits two memories at once: one keeps 59% from one try to the next, the other 99.2%, and learns a tenth as much from each mistake',
    detail: 'M. Smith, A. Ghazizadeh and R. Shadmehr, Interacting adaptive processes with different timescales underlie short-term motor learning, PLoS Biology 2006: 14 people reached for a point while a machine pushed their hand aside, about 130 times one way, then 15 times the other. Then their mistakes were hidden from them, and the first lesson came back by itself. The quick memory keeps 0.59 and learns 0.21 of each mistake, the slow one 0.992 and 0.02. Two memories are what fits what was measured; nobody has seen them. All of it lasts minutes.',
    kind: 'published', source: 'Smith et al., PLoS Biology (2006)', url: 'https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.0040179', verified: '2026-12-29',
    figures: { quick: { value: 0.59, unit: 'kept' }, slow: { value: 0.992, unit: 'kept' }, learns: { value: 0.21, unit: 'of each mistake' }, learnsSlow: { value: 0.02, unit: 'of each mistake' } }
  },
  {
    id: 'minds-that-go-stale',
    topic: 'questions',
    value: 'A model whose reading had stopped a year or two before was 6 to 16% more surprised by new text than one that had read on',
    detail: 'A. Lazaridou and others, Mind the gap: assessing temporal generalization in neural language models, 2021, table 2: perplexity on news and papers of 2018 and 2019, for a model that had read up to September 2017 and one of the same size that had read what came later. One with 60% more numbers was better, and aged just as fast. Small models, by the measure of today; and to be surprised is not yet to be wrong.',
    kind: 'published', source: 'Lazaridou et al. (2021)', url: 'https://arxiv.org/abs/2102.01951', verified: '2026-12-29',
    figures: { least: { value: 6, unit: '%' }, most: { value: 16, unit: '%' } }
  },
  {
    id: 'first-chip-for-ai',
    topic: 'questions',
    value: '15 months from the start to its work in the halls',
    detail: 'N. Jouppi and others look back on Google\'s first TPU: "much shorter than is standard for production chips. Indeed, subsequent TPUs … have multiyear design cycles." It was a simple chip, of an older kind of switch, made in a hurry on purpose.',
    kind: 'claim', source: 'Jouppi et al., Google (2023)', url: 'https://sites.coecis.cornell.edu/isca50retrospective/files/2023/06/Jouppi_2017_In_Datacenter.pdf', verified: '2026-12-29',
    figures: { months: { value: 15, unit: 'months' } }
  },
  {
    id: 'fifty-thousand-generations',
    topic: 'questions',
    value: 'After 50,000 generations in a world that never changed, bacteria still got better at living in it',
    detail: 'M. Wiser, N. Ribeck and R. Lenski, Long-term dynamics of adaptation in asexual populations, Science 342, 2013: twelve populations of E. coli, begun in 1988. Their fitness still rose by 3% between 40,000 and 50,000 generations, slower and slower, along a curve that has no ceiling and fits far better than one that has. That it goes on for ever is not known. The experiment was still running in 2025.',
    kind: 'published', source: 'Wiser, Ribeck and Lenski, Science (2013)', url: 'https://doi.org/10.1126/science.1243357', verified: '2026-12-29',
    figures: { kinds: { value: 12, unit: 'populations' }, generations: { value: 50000, unit: 'generations' } }
  },
  {
    id: 'deep-blue-looks',
    topic: 'questions',
    value: 'Deep Blue looked at 126 million positions a second, on average, when it beat Garry Kasparov in 1997',
    detail: 'M. Campbell, J. Hoane and F. Hsu, Deep Blue, Artificial Intelligence 134, 2002: "the overall average system speed observed in searches longer than one minute was 126 million positions per second"; the most it kept up was 330 million. It was more than speed: its makers also name a richer way to judge a position, longer looks where a line was forced, and a store of games of grandmasters.',
    kind: 'published', source: 'Campbell, Hoane and Hsu, Artificial Intelligence (2002)', url: 'https://www.mimuw.edu.pl/~ewama/zsi/deepBlue.pdf', verified: '2026-12-29',
    figures: { positions: { value: 126, unit: 'million a second' } }
  },
  {
    id: 'a-person-looks',
    topic: 'questions',
    value: 'IBM said that a person who plays chess can look at one or two positions a second',
    detail: 'IBM, to the press, 5 December 1995: "a human player is only capable of searching 1 or 2 possible positions per second, their focus is much more selective". A claim of those who built the machine, and no measurement is named; others say three.',
    kind: 'claim', source: 'IBM, press release (1995)', url: 'https://d1yx3ys82bpsa0.cloudfront.net/chess/ibm-press-release.deep-blue.dec-5-1995.062303044.pdf', verified: '2026-12-29',
    figures: { least: { value: 1, unit: 'a second' }, most: { value: 2, unit: 'a second' } }
  },
  {
    id: 'taught-only-the-rules',
    topic: 'questions',
    value: 'AlphaZero, told only the rules of chess, looked at 80 thousand positions a second against 70 million, and lost none of 100 games',
    detail: 'D. Silver and others, 2017: 28 won and 72 drawn against Stockfish 8, one minute for each move. It had taught itself in 44 million games of its own, made by 5,000 chips of Google in nine hours. The two ran on different machines, AlphaZero on four chips made for such work and the other on 64 threads of a processor, so their speeds are not of one kind.',
    kind: 'published', source: 'Silver et al., DeepMind (2017)', url: 'https://arxiv.org/abs/1712.01815', verified: '2026-12-29',
    figures: { zero: { value: 80, unit: 'thousand a second' }, fish: { value: 70, unit: 'million a second' }, games: { value: 44, unit: 'million games' } }
  },
  {
    id: 'less-to-teach-the-same',
    topic: 'questions',
    value: 'From 2012 to 2019 the computing it takes to teach a machine to name pictures as well as AlexNet fell 44 times; at the pace of Moore\'s law chips would have given 11 times',
    detail: 'D. Hernandez and T. Brown, Measuring the algorithmic efficiency of neural networks, OpenAI 2020: steps of arithmetic until 79.1% of the pictures of ImageNet have the right name among the first five. One task, and a mark that was no longer hard: had AlexNet been taught no longer than it needed, it would be 30 times. Over nearly the same years the largest models were given 300,000 times more computing.',
    kind: 'published', source: 'Hernandez and Brown, OpenAI (2020)', url: 'https://arxiv.org/abs/2005.04305', verified: '2026-12-29',
    figures: { ideas: { value: 44, unit: 'times less' }, chips: { value: 11, unit: 'times' } }
  },
  {
    id: 'parts-moved-by-chance',
    topic: 'questions',
    value: 'A chip of 1,500 parts, laid out by hand for about 4 months and then given up, would have been 10% larger than the one a program made by moving parts by chance',
    detail: 'C. Sechen and A. Sangiovanni-Vincentelli, The TimberWolf placement and routing package, IEEE Journal of Solid-State Circuits, 1985: "the projected manual layout was 10-percent larger", and the day it was due had come. The program took 20 hours for the places, on a VAX 780; another one drew most of the wires. Told by its makers. On a circuit board its wires came out 10% shorter than those by hand, but fewer of them could be drawn: 96 of 100 against 99.',
    kind: 'published', source: 'Sechen and Sangiovanni-Vincentelli, IEEE (1985)', url: 'https://janders.eecg.utoronto.ca/1387/readings/timberwolf.pdf', verified: '2026-12-29',
    figures: { parts: { value: 1500, unit: 'parts' }, months: { value: 4, unit: 'months' }, larger: { value: 10, unit: '%' }, hours: { value: 20, unit: 'hours' } }
  },
  {
    id: 'enzyme-by-chance',
    topic: 'questions',
    value: 'An enzyme with four changes that were known to help, and six more found by chance in three rounds, worked 256 times better in a strong solvent than the natural one',
    detail: 'K. Chen and F. Arnold, Tuning the activity of an enzyme for unusual environments, PNAS 1993: subtilisin E, which cuts up other proteins, in 60% dimethylformamide. It began with four changes that were known to help, and three rounds of chance and choice added six. Arnold had a Nobel Prize for this way of working in 2018.',
    kind: 'published', source: 'Chen and Arnold, PNAS (1993)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC46772', verified: '2026-12-29',
    figures: { times: { value: 256, unit: 'times' } }
  },
  {
    id: 'words-of-a-child',
    topic: 'questions',
    value: 'A child has met fewer than 100 million words by the age of 13; one language model of 2023 had read 2 trillion',
    detail: 'A. Warstadt and others, Findings of the BabyLM Challenge, 2023: "less than 100 million word tokens by age 13", worked out from 2 to 7 million a year, and it differs much from home to home; the model is Llama 2, and its count is of pieces of words, not whole ones. A child also sees, touches and is answered, which no count of words holds. And the best model taught with 100 million words did well on some tests against ones that had read trillions.',
    kind: 'published', source: 'Warstadt et al., BabyLM (2023)', url: 'https://aclanthology.org/2023.conll-babylm.1.pdf', verified: '2026-12-29',
    figures: { age: { value: 13, unit: 'years' }, child: { value: 100, unit: 'million words' }, model: { value: 2, unit: 'trillion words' } }
  },
  {
    id: 'too-bad-to-vote',
    topic: 'questions',
    value: 'Where the counting is done by the same kind of part, votes of three help only while a part is wrong less than about one time in six',
    detail: 'J. von Neumann, Probabilistic logics, sections 8 and 10, lectures of 1952, printed in 1956: "must be less than ∼16%". It holds for parts that fail each by itself. What he could prove a way for needed parts far better than that, wrong less than 0.73% of the time.',
    kind: 'published', source: 'von Neumann (1956)', url: 'https://static.ias.edu/pitp/archive/2012files/Probabilistic_Logics.pdf', verified: '2026-12-29',
    figures: { sixth: { value: 6, unit: 'one time in' } }
  },
  {
    id: 'memory-that-is-mended',
    topic: 'questions',
    value: 'In a year about a third of the machines had a wrong bit that was mended, and 1.3% had one that could not be',
    detail: 'B. Schroeder, E. Pinheiro and W.-D. Weber, DRAM errors in the wild, SIGMETRICS 2009: machines of Google, watched for two and a half years. The usual check mends any single wrong bit of a word, and only sees that there are two. Memory of the years after 2000; and a few bad pieces made most of the errors.',
    kind: 'published', source: 'Schroeder et al., SIGMETRICS (2009)', url: 'https://www.ush.it/team/ascii/sigmetrics09.pdf', verified: '2026-12-29',
    figures: { left: { value: 1.3, unit: '% of the machines' } }
  },
  {
    id: 'forty-answers',
    topic: 'questions',
    value: '56.5 of 100 sums from school were right when it answered once, 74.4 when the most common of forty answers counted',
    detail: 'X. Wang and others, Self-consistency improves chain of thought reasoning in language models, 2022: PaLM with 540 billion numbers on the sums of GSM8K; the one answer is the one it thought likeliest. The more of the answers agreed, the more often they were right. Most of the gain came with the first five to ten. An old model now.',
    kind: 'published', source: 'Wang et al., ICLR (2023)', url: 'https://arxiv.org/abs/2203.11171', verified: '2026-12-29',
    figures: { once: { value: 56.5, unit: 'in 100' }, often: { value: 74.4, unit: 'in 100' }, times: { value: 40, unit: 'answers' } }
  },
  {
    id: 'contacts-that-fail',
    topic: 'questions',
    value: 'In the cortex of a rat one contact lets a pulse through 47 times in 100, and two cells joined by several of them miss each other 25 times in 100',
    detail: 'Quantal analysis reveals a functional correlation, Journal of Neuroscience 2010, layers 2 and 3: the chance of one place to let go is 0.47 on average, from 0.12 to 0.91; a whole connection fails 0.25 of the time, among 137. Measured in slices, and it changes with the salts around them and from pulse to pulse.',
    kind: 'published', source: 'Hardingham et al., Journal of Neuroscience (2010)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2825095', verified: '2026-12-29',
    figures: { one: { value: 0.47, unit: 'let through' }, fails: { value: 0.25, unit: 'missed' } }
  },
  {
    id: 'wrong-together',
    topic: 'questions',
    value: '27 programs for one task, written apart, failed two or more at a time in 1,255 of a million tests, where chance would have it about 126 times',
    detail: 'J. Knight and N. Leveson, An experimental evaluation of the assumption of independence in multiversion programming, IEEE Transactions on Software Engineering, 1986. Written by students of two universities. The 126 is our own sum from their table of how often each failed. In the study behind this link the same two found that three of them voting still failed about ten times less than one.',
    kind: 'published', source: 'Knight and Leveson (1986)', url: 'https://ntrs.nasa.gov/api/citations/19870002808/downloads/19870002808.pdf', verified: '2026-12-29',
    figures: { programs: { value: 27, unit: 'programs' }, together: { value: 1255, unit: 'of a million tests' }, chance: { value: 126, unit: 'of a million tests', kind: 'estimate' }, less: { value: 10, unit: 'times less' } }
  },
  {
    id: 'a-thousand-plans',
    topic: 'questions',
    value: 'A program tried 1,000 plans for one circuit of 2.7 million cells in three and a half hours, and handed on five',
    detail: 'A. Agnesina and others at Nvidia, AutoDMP, 2023: "gathering 1,000 placement samples per design", on one machine with four of their chips; 3h30 is the time of the search for the largest of their examples, a group of 256 small processors with 320 memories. A plan was dropped if another was no worse in length of wire, crowding and jams. The rest were sorted into five groups of similar ones, and one of each went to a closer and slower test. A cell is a gate or a few of them.',
    kind: 'published', source: 'Agnesina et al., Nvidia (2023)', url: 'https://d1qx31qr3h6wln.cloudfront.net/publications/AutoDMP.pdf', verified: '2026-12-29',
    figures: { plans: { value: 1000, unit: 'plans' }, cells: { value: 2.7, unit: 'million cells' }, hours: { value: 3.5, unit: 'hours' }, kept: { value: 5, unit: 'plans' } }
  },
  {
    id: 'better-and-more-alike',
    topic: 'questions',
    value: 'Stories by people who could ask an AI for up to five ideas were judged 8.1% newer and 9.0% more useful, and were more like each other',
    detail: 'A. Doshi and O. Hauser, Science Advances 2024: 293 writers in three groups, eight sentences each, judged by 600 others who were not told who had had help. How alike they were was measured by a program that places each text by its meaning: with one idea 10.7%, with up to five 8.9% of the whole range among stories written without help. GPT-4, stories for young people, one task. The most inventive writers gained almost nothing.',
    kind: 'published', source: 'Doshi and Hauser, Science Advances (2024)', url: 'https://www.science.org/doi/full/10.1126/sciadv.adn5290', verified: '2026-12-29',
    figures: { writers: { value: 293, unit: 'writers' }, newer: { value: 8.1, unit: '%' }, useful: { value: 9, unit: '%' }, alike: { value: 8.9, unit: '% of the range' } }
  },
  {
    id: 'ten-bits-a-second',
    topic: 'questions',
    value: 'What a person does with what the senses bring comes to about 10 bits a second, and the senses bring about a billion',
    detail: 'J. Zheng and M. Meister, The unbearable slowness of being, Neuron 2025, a review of measurements over most of a century: typing 10, solving a cube blindfold 11.8, reading 28 to 45. The billion is worked out from the cells of one eye. The two are different kinds of estimate, and each may well be off by a few times; the gap is a hundred million times. Why it is so large is "largely unexplained".',
    kind: 'estimate', source: 'Zheng and Meister, Neuron (2025)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11758279', verified: '2026-12-29',
    figures: { does: { value: 10, unit: 'bits a second' }, comes: { value: 1e9, unit: 'bits a second' } }
  },
  {
    id: 'few-leave-the-thymus',
    topic: 'questions',
    value: 'Of the young cells of the defence that grow in the thymus, only 3 to 5 in a hundred ever leave it',
    detail: 'M. Merkenschlager and others, How many thymocytes audition for selection?, Journal of Experimental Medicine 1997: "Only 3-5% of thymocytes mature to join the peripheral T cell pool". Counted in mice. Most of the others fit nothing in the body and die of neglect; some are taken out because they would attack it.',
    kind: 'published', source: 'Merkenschlager et al. (1997)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2199071', verified: '2026-12-29',
    figures: { least: { value: 3, unit: 'in a hundred' }, most: { value: 5, unit: 'in a hundred' } }
  },
  {
    id: 'one-song-in-eight-worlds',
    topic: 'questions',
    value: 'The same song came first of 48 in one group of listeners and 40th in another',
    detail: 'The Music Lab of M. Salganik, P. Dodds and D. Watts, Science 2006, as Salganik tells it in his book of 2018, from which this page is taken: "in one world the song “Lockdown” by 52Metro came in 1st out of 48 songs, while in another world it came in 40th". Eight groups that knew nothing of each other; each listener saw how often a song had been taken in the same group. It is the most striking case. In the paper the best songs, by those who chose alone, never did very badly and the worst never very well.',
    kind: 'published', source: 'Salganik (2018)', url: 'https://behavioralscientist.org/the-key-to-creating-engaging-and-cost-effective-experiments-at-scale', verified: '2026-12-29',
    figures: { songs: { value: 48, unit: 'songs' }, groups: { value: 8, unit: 'groups' }, last: { value: 40, unit: 'th place' } }
  },
  {
    id: 'the-first-line',
    topic: 'questions',
    value: 'From chips of up to about 60 parts he foresaw 65,000 on one by 1975',
    detail: 'G. Moore, Cramming more components onto integrated circuits, Electronics 38, 1965: "a factor of two per year", for the number of parts at which one part is cheapest, and "65,000" by 1975. His figure had five points, as IEEE Spectrum counts them. In 1975 he expected that it would slow to a doubling every two years by the end of the decade.',
    kind: 'published', source: 'Moore (1965)', url: 'https://www.cs.cmu.edu/~18742/papers/Moore1965.pdf', verified: '2026-12-29',
    figures: { points: { value: 5, unit: 'points' }, parts: { value: 65000, unit: 'parts' } }
  },
  {
    id: 'the-plan-was-printed',
    topic: 'questions',
    value: 'From the 1990s to 2016 the next steps stood in a printed plan',
    detail: 'M. Waldrop, The chips are down for Moore\'s law, Nature 530, 2016: the roadmap of the makers "converted Moore\'s law from an empirical observation into a self-fulfilling prophecy". First for the United States, from 1998 for the world; the last came out in July 2016. The law had held for some 25 years before there was a plan.',
    kind: 'reported', source: 'Waldrop, Nature (2016)', url: 'https://www.nature.com/news/the-chips-are-down-for-moore-s-law-1.19338', verified: '2026-12-29',
    figures: {  }
  },
  {
    id: 'ideas-get-dearer',
    topic: 'questions',
    value: '18 times as many researchers in 2014 as in the early 1970s',
    detail: 'N. Bloom, C. Jones, J. Van Reenen and M. Webb, Are ideas getting harder to find?, American Economic Review 2020. Researchers are what is spent on research, divided by what one earns. Between 8 and 26 times, depending on which makers are counted.',
    kind: 'published', source: 'Bloom et al., American Economic Review (2020)', url: 'https://web.stanford.edu/~chadj/IdeaPF.pdf', verified: '2026-12-29',
    figures: { times: { value: 18, unit: 'times as many' } }
  },
  {
    id: 'doubling-in-ai',
    topic: 'questions',
    value: 'What goes into training the largest language models has doubled every 5.2 months since 2020, and their cost grew 3.5 times a year',
    detail: 'Epoch AI, trends, as they stood in late 2026: 5 times a year, between 4 and 6; cost between 2.8 and 4.4. Many of the figures behind it are estimates, for the makers do not publish them. What a chip gives for a dollar doubled about every two years (2.1, chips for AI, their study of 2023). The rest is more chips, longer runs and more money.',
    kind: 'estimate', source: 'Epoch AI (2026)', url: 'https://epoch.ai/trends', verified: '2026-12-29',
    figures: { months: { value: 5.2, unit: 'months' }, cost: { value: 3.5, unit: 'times a year' }, dollar: { value: 2.1, unit: 'years' } }
  },
  {
    id: 'which-lines-hold',
    topic: 'questions',
    value: 'Of six rules, tried on 62 things, two did best: cheaper with each doubling of all that was made, and close behind it, cheaper by the year',
    detail: 'B. Nagy, J. D. Farmer, Q. Bui and J. Trancik, Statistical basis for predicting technological progress, PLoS ONE 2013: "Wright\'s law produces the best forecasts, but Moore\'s law is not far behind." They stood in the past of each thing and foretold what came. Chosen by what figures there were; things that failed are seldom among them.',
    kind: 'published', source: 'Nagy et al., PLoS ONE (2013)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3585312', verified: '2026-12-29',
    figures: { things: { value: 62, unit: 'things' } }
  },
  {
    id: 'price-of-a-genome',
    topic: 'questions',
    value: '$7.15 million in October 2007, $343,000 in October 2008',
    detail: 'National Human Genome Research Institute, DNA sequencing costs: "the sudden and profound out-pacing of Moore\'s Law beginning in January 2008". Until then it had kept near that line. What broke it was another way of reading. From 2008 on it means reading against a genome that is known; it is not what a patient pays.',
    kind: 'published', source: 'National Human Genome Research Institute', url: 'https://www.genome.gov/about-genomics/fact-sheets/DNA-Sequencing-Costs-Data', verified: '2026-12-29',
    figures: { before: { value: 7150000, unit: '$' }, after: { value: 343000, unit: '$' } }
  },
  {
    id: 'largest-on-land',
    topic: 'questions',
    value: 'After the dinosaurs the largest mammals on land grew until about 40 million years ago, and hardly at all since',
    detail: 'F. Smith and others, The evolution of maximum body size of terrestrial mammals, Science 330, 2010, from its summary: it "leveled off after 40 million years ago and thereafter remained approximately constant". The dinosaurs were gone 66 million years ago. The authors think that room and warmth set the limit. It is the largest animal of its time, not the usual one.',
    kind: 'published', source: 'Smith et al., Science (2010)', url: 'https://doi.org/10.1126/science.1194830', verified: '2026-12-29',
    figures: { begins: { value: 66, unit: 'million years ago' }, flat: { value: 40, unit: 'million years' } }
  },
  {
    id: 'touch-in-a-hand',
    topic: 'questions',
    value: 'About 17,000 nerve fibres for touch in the skin of the palm side of one hand',
    detail: 'R. S. Johansson and A. B. Vallbo, Tactile sensibility in the human hand, 1979: 334 fibres listened to one by one in people who were awake, and from how close they lay and from a count of the fibres in the nerve at the wrist, 17,023 in all. An estimate, for young adults; the fingertips have about four times as many on a square centimetre as the palm. Heat and pain have fibres of their own.',
    kind: 'peer', source: 'Johansson and Vallbo, J Physiol (1979)', url: 'https://www.sci.utah.edu/~wolters/LiteraturZurVorlesung/Literatur/G%3A_Applications/SEPSEF/JohanssonVallbo_JPhysiol_1979.pdf', verified: '2026-12-29',
    figures: { fibres: { value: 17000, unit: 'nerve fibres' } }
  },
  {
    id: 'a-pen-in-a-bag',
    topic: 'questions',
    value: 'A robot arm got a pen out of a bag it cannot see into 13 times in 60 with cameras alone, and 49 times with a simple sense of touch as well',
    detail: 'Tactile sensors are an effective substitute for wrist cameras in contact-rich or occluded manipulation, November 2026, table 1: one arm, taught by the same 203 tries that people had steered. The cameras look on from outside. With one more on its wrist, and no touch, it was 30 in 60. One robot, one kind of sensor and one round of learning; where things only had to be put in a box, with that camera on, a hard block went in 15 times in 25 with touch and without, and with a tight box and a sponge touch helped by 12 or 13 in a hundred, too little to be sure of.',
    kind: 'published', source: 'Tactile sensors as a substitute for wrist cameras, arXiv (2026)', published: '2026-11-07', url: 'https://arxiv.org/abs/2611.10490', verified: '2026-12-29',
    figures: { tries: { value: 60, unit: 'tries' }, seen: { value: 13, unit: 'times' }, felt: { value: 49, unit: 'times' }, wrist: { value: 30, unit: 'times' } }
  },
  {
    id: 'legs-that-swing',
    topic: 'questions',
    value: 'A machine whose legs swing by themselves needs as much energy to walk as a person for its weight and way, 0.2; a robot that steers every joint about 3.2',
    detail: 'S. Collins, A. Ruina, R. Tedrake and M. Wisse, Efficient bipedal robots based on passive-dynamic walkers: energy used, over weight times distance. The Cornell machine, 13 kg, took 11 W with all its electronics; its hip has no motor, only its ankles push off, and all it feels is that a foot meets the ground. For Asimo of Honda it is their own estimate, from its battery. The machine can only walk straight ahead, and Asimo climbs stairs. Read in the copy on the authors\' own page, ruina.tam.cornell.edu.',
    kind: 'published', source: 'Collins et al., Science (2005)', url: 'https://doi.org/10.1126/science.1107799', verified: '2026-12-29',
    figures: { swings: { value: 0.2, unit: 'of its weight times the way' }, person: { value: 0.2, unit: 'of their weight times the way' }, steered: { value: 3.2, unit: 'of its weight times the way', kind: 'estimate' } }
  },
  {
    id: 'cells-of-an-octopus',
    topic: 'questions',
    value: 'Of about 500 million nerve cells in an octopus, 300 million are in its arms',
    detail: 'J. Z. Young, The number and sizes of nerve cells in Octopus, 1963, by its summary: "about 500 million nerve cells altogether, of which 300 million are in the ganglia within the arms". Others who build on this count say two thirds. An old count, of one kind of octopus.',
    kind: 'peer', source: 'Young, Proc Zool Soc London (1963)', url: 'https://zslpublications.onlinelibrary.wiley.com/doi/10.1111/j.1469-7998.1963.tb01862.x', verified: '2026-12-29',
    figures: { all: { value: 500, unit: 'million nerve cells' }, arms: { value: 300, unit: 'million nerve cells' } }
  },
  {
    id: 'an-arm-by-itself',
    topic: 'questions',
    value: 'An arm of an octopus stretches out in almost the usual way when it is cut off from the brain',
    detail: 'G. Sumbre and others, Control of octopus arm extension by a peripheral motor program, 2001, by its summary: touched or given a small current, arms whose connection with the brain had been cut stretched out in a way "almost identical to normal behavior". So how it is done lies in the arm; what for does not.',
    kind: 'peer', source: 'Sumbre et al., Science (2001)', url: 'https://www.science.org/doi/10.1126/science.1060976', verified: '2026-12-29'
  },
  {
    id: 'seven-neighbours',
    topic: 'questions',
    value: 'In flocks of starlings each bird heeds its six or seven nearest neighbours, however far off they are',
    detail: 'M. Ballerini and others, Interaction ruling animal collective behaviour depends on topological rather than metric distance, PNAS 2008: ten flocks over the main station of Rome, up to 2,600 birds, each found in space from photographs. "On average, we find 6.5±0.9". It is worked out from where the neighbours are, which is not chance up to about the seventh; nobody saw a bird look.',
    kind: 'published', source: 'Ballerini et al., PNAS (2008)', url: 'https://arxiv.org/abs/0709.1916', verified: '2026-12-29',
    figures: { heeds: { value: 6.5, unit: 'neighbours' }, off: { value: 0.9, unit: 'neighbours' } }
  },
  {
    id: 'birds-by-one-rule',
    topic: 'questions',
    value: 'Points that only turn to where their neighbours go, and err a little, begin to move together once they err little enough or are close enough',
    detail: 'T. Vicsek and others, Novel type of phase transition in a system of self-driven particles, 1995: "at each time step a given particle driven with a constant absolute velocity assumes the average direction of motion of the particles in its neighborhood". There the neighbours are all within a certain distance, on a flat sheet, for 40 to 10,000 points. The authors took the change for a gradual one. Whether it is has been argued about since.',
    kind: 'published', source: 'Vicsek et al. (1995)', url: 'https://arxiv.org/abs/cond-mat/0611743', verified: '2026-12-29',
    figures: { least: { value: 40, unit: 'points' }, most: { value: 10000, unit: 'points' } }
  },
  {
    id: 'jumps-by-size',
    topic: 'questions',
    value: 'GPT-3 added numbers of three digits hardly at all in its small sizes, and could from 13 billion numbers on',
    detail: 'J. Wei and others, Emergent abilities of large language models, 2022, table 1: "Addition/subtraction (3 digit)", 13B; four to five digits only at 175 billion. In another list of tests its marks were near zero over several steps of ten in size, then rose. The authors themselves name the marks as one possible reason, and hold that they do not explain all of it.',
    kind: 'published', source: 'Wei et al., TMLR (2022)', url: 'https://arxiv.org/abs/2206.07682', verified: '2026-12-29',
    figures: { adds: { value: 13, unit: 'billion numbers' }, longer: { value: 175, unit: 'billion numbers' } }
  },
  {
    id: 'jumps-by-marks',
    topic: 'questions',
    value: 'More than 92 in 100 of the jumps that were claimed on one large set of tests come with two ways of marking, both all or nothing',
    detail: 'R. Schaeffer, B. Miranda and S. Koyejo, Are emergent abilities of large language models a mirage?, 2023, on BIG-Bench: "2 metrics account for > 92% of claimed emergent abilities", a choice that is right or wrong, and an answer that must match to the letter. Marked digit by digit, the same answers of GPT-3 got better evenly. They do not say that a real jump cannot be.',
    kind: 'published', source: 'Schaeffer et al. (2023)', url: 'https://arxiv.org/abs/2304.15004', verified: '2026-12-29',
    figures: { two: { value: 92, unit: 'in 100' } }
  },
  {
    id: 'ants-on-two-ways',
    topic: 'questions',
    value: 'With one way twice as long, the ants took the short one in 14 of 14 tests; where it was opened 30 minutes late, in 2 of 18',
    detail: 'S. Goss and others, Self-organized shortcuts in the Argentine ant, Naturwissenschaften 1989: colonies in the laboratory, a bridge with two branches. The ants "were unable to switch to the shorter branch". Each ant marks its way and follows the marks; more come back sooner over the short one. The choice "is not the result of individual ants comparing the different lengths". With one way 1.4 times as long it was 15 of 18.',
    kind: 'published', source: 'Goss et al., Naturwissenschaften (1989)', url: 'https://dipot.ulb.ac.be/dspace/bitstream/2013/19271/1/042GossNaturwissenschaften89.pdf', verified: '2026-12-29',
    figures: { short: { value: 14, unit: 'of 14 tests' }, late: { value: 2, unit: 'tests' }, of: { value: 18, unit: 'tests' } }
  },
  {
    id: 'two-genes-that-remember',
    topic: 'questions',
    value: 'Bacteria with two genes that hold each other down still knew a push of 6 hours when 22 more had gone by',
    detail: 'T. Gardner, C. Cantor and J. Collins, Construction of a genetic toggle switch in Escherichia coli, Nature 403, 2000: a chemical was given for 6 hours and washed out, and the cells "remained in their initial high or low states for the entire 22h", while they went on growing. Then the test ended. Of six such pairs one did not remember, probably because one gene held the other down too weakly.',
    kind: 'published', source: 'Gardner, Cantor and Collins, Nature (2000)', url: 'https://bioinformatics.cs.vt.edu/~murali/teaching/2003-fall-cs6104/papers/designer/gardner-nature-vol403-genetic-toggle.pdf', verified: '2026-12-29',
    figures: { push: { value: 6, unit: 'hours' }, hours: { value: 22, unit: 'hours' } }
  },
  {
    id: 'eighty-cores-unlike',
    topic: 'questions',
    value: 'On one chip with 80 cores, all drawn alike, the fastest was 28% faster than the slowest at 1.2 V, and 62% at 0.8 V',
    detail: 'A test chip of Intel at 65 nm, as told by people of Intel Labs and others in a review of circuits near the lowest voltage, 2021: "a frequency spread of 28% at 1.2 V versus 62% at 0.8 V between the fastest and slowest cores on the die". Another paper reads 59% from the same chip. One chip, and whole cores, each of very many switches.',
    kind: 'reported', source: 'IEEE Transactions on VLSI Systems (2021)', url: 'https://people.ece.umn.edu/groups/VLSIresearch/papers/2021/TVLSI21_NTV.pdf', verified: '2026-12-29',
    figures: { cores: { value: 80, unit: 'cores' }, high: { value: 28, unit: '% faster' }, low: { value: 62, unit: '% faster' } }
  },
  {
    id: 'built-to-break-off',
    topic: 'questions',
    value: 'About 78% of the breaks were put down to the machines, and people had to step in three times',
    detail: 'The Llama 3 herd of models, Meta 2024, section 3.3.4: 54 days on up to 16,384 chips, 419 breaks that nobody had planned; more than 90% of the time was used all the same. Machines here means what was found or thought to be at fault, with their unplanned repairs. That it was about every three hours is our own sum.',
    kind: 'reported', source: 'Meta (2024)', url: 'https://arxiv.org/abs/2407.21783', verified: '2026-12-29',
    figures: { machines: { value: 78, unit: '%' }, helped: { value: 3, unit: 'times' } }
  },
  {
    id: 'bridge-that-twisted',
    topic: 'questions',
    value: 'The bridge over the Tacoma Narrows was opened on 1 July 1940 and fell on 7 November, in a wind of 42 miles an hour',
    detail: 'Washington State Department of Transportation. It was made for a steady wind far stronger than that, 100 or 120 miles an hour, as sources have it. The wind had been reckoned as a push from the side that stays the same; that the deck could twist and be twisted further by the wind it met had not. It had stood in stronger gusts before.',
    kind: 'reported', source: 'Washington State Department of Transportation', url: 'https://wsdot.wa.gov/TNBhistory/creating.htm', verified: '2026-12-29',
    figures: { wind: { value: 42, unit: 'miles an hour' } }
  },
  {
    id: 'many-ways-to-a-rhythm',
    topic: 'questions',
    value: 'Of 20 million versions of a circuit of three nerve cells, one in five kept about the right rhythm, and one in 45 matched it in everything that was measured',
    detail: 'A. Prinz, D. Bucher and E. Marder, Similar network activity from disparate circuit parameters, Nature Neuroscience 2004: worked out, for the circuit that moves the stomach of a lobster; 20,250,000 versions, 4,047,375 and 452,516 of them. How unlike the parts are in living animals, two to six times, is from Marder in PNAS 2011. A simple model of a small circuit, not of a brain.',
    kind: 'simulated', source: 'Marder, PNAS (2011)', url: 'https://www.pnas.org/doi/10.1073/pnas.1010674108', verified: '2026-12-29',
    figures: { all: { value: 20250000, unit: 'versions' }, rhythm: { value: 4047375, unit: 'versions' }, least: { value: 2, unit: 'times' }, most: { value: 6, unit: 'times', kind: 'published' } }
  },
  {
    id: 'how-fast-dominoes-fall',
    topic: 'questions',
    value: 'From one falling domino to the next takes 0.017 s, where they stand 2 cm apart',
    detail: 'L. Dalla Pola and others, Listen! A smartphone inquiry on the domino effect, 2023: "tt ≈ (0.017 ± 0.001) s" for a spacing of 2 cm, taken from the clatter of about 20 dominoes with a telephone. It holds from the fifth or tenth stone on; the first ones are slower. At 3 cm it was 0.033 s.',
    kind: 'published', source: 'Dalla Pola et al. (2023)', url: 'https://arxiv.org/abs/2303.17231', verified: '2026-12-29',
    figures: { step: { value: 0.017, unit: 's from one stone to the next' } }
  },
  {
    id: 'dominoes-that-add',
    topic: 'questions',
    value: '10,000 dominoes that add two numbers of four binary digits, set up by twelve people in six hours',
    detail: 'Think Maths on the Domino Computer of Matt Parker and its team, Manchester Science Festival, October 2012: "involved 10,000 dominoes, took twelve people six hours to balance them all up and was able to add two four-digit binary numbers and automatically give the five-digit binary sum". It could do so once. The builders say it of themselves. It worked out every digit with stones, and so needed far more of them than the picture here, where only the carries fall.',
    kind: 'claim', source: 'Think Maths (2012)', url: 'https://think-maths.co.uk/resources/domino-computer-worksheets', verified: '2026-12-29',
    figures: { stones: { value: 10000, unit: 'dominoes' }, people: { value: 12, unit: 'people' }, hours: { value: 6, unit: 'hours' } }
  },
  {
    id: 'a-gap-no-program-finds',
    topic: 'questions',
    value: 'No program can tell for every imaginable material whether it has a gap in energy above its calmest state',
    detail: 'T. Cubitt, D. Perez-Garcia and M. Wolf, Undecidability of the spectral gap, Nature 528, 2015: "there exists no algorithm to determine whether an arbitrary model is gapped or gapless". For flat lattices without end, of particles made up for the proof with very many states each. A piece of a real material has an end, and for many models the answer is known.',
    kind: 'published', source: 'Cubitt et al., Nature (2015)', url: 'https://arxiv.org/abs/1502.04135', verified: '2026-12-29',
    figures: { year: { value: 2015, unit: 'the year' } }
  },
  {
    id: 'does-it-ever-end',
    topic: 'questions',
    value: 'Shown 2,328 programs, the best AI told which ones end about as well as the best tools; with 41 in 100 of those it rightly said never end came a sound proof',
    detail: 'O. Sultan and others, LLMs versus the Halting Problem, Findings of EMNLP 2026: small programs in C from a yearly competition, 2,328 of them. GPT-5 scored 3,520 points and Claude Sonnet 4.5 3,448, where the best tool had 3,685, asked ten times each and counted only where all ten agreed. Of what GPT-5 rightly said never ends, 41.4% came with a proof that a checking program took. The longer the program, the worse.',
    kind: 'published', source: 'Sultan et al., EMNLP (2026)', url: 'https://arxiv.org/abs/2601.18987', verified: '2026-12-29',
    figures: { programs: { value: 2328, unit: 'programs' }, proof: { value: 41.4, unit: 'in 100' } }
  },
  {
    id: 'longest-that-stops',
    topic: 'questions',
    value: 'Of all machines of Turing\'s kind with five states and two signs, the one that runs longest and still stops takes 47,176,870 steps',
    detail: 'The bbchallenge Collaboration, Determination of the fifth Busy Beaver value, 2025: "S(5) = 47,176,870", with a proof that a computer checked, finished in the spring of 2024. The machine was found in 1989; that no other runs longer took until then. With six states there are "machines whose halting problem is currently open"; the one of them that engines/tape.js runs is called Antihydra. Its table 1 has the longest runs with two, three and four states too: 6, 21 and 107 steps.',
    kind: 'published', source: 'The bbchallenge Collaboration (2025)', url: 'https://arxiv.org/abs/2509.12337', verified: '2026-12-30',
    figures: { steps: { value: 47176870, unit: 'steps' }, two: { value: 6, unit: 'steps' }, three: { value: 21, unit: 'steps' }, four: { value: 107, unit: 'steps' }, found: { value: 1989, unit: 'the year' }, proved: { value: 2024, unit: 'the year' } }
  },
  {
    id: 'one-life-in-a-computer',
    topic: 'questions',
    value: 'A cell divides after 105 minutes; to follow one such life in a computer took two graphics chips 4 to 6 days',
    detail: 'Z. Thornburg, Z. Luthey-Schulten and others, Bringing the genetically minimal cell to life on a computer in 4D, Cell, 2026: "a doubling time of 105 min", and "Our simulations require 4–6 days of computational time on two high-performance computing GPUs per cell cycle". 50 lives were followed. "It is still incomplete": some of the chemistry is missing, and a made-up force pulls the two halves of the DNA apart.',
    kind: 'published', source: 'Thornburg et al., Cell (2026)', url: 'https://www.cell.com/cell/fulltext/S0092-8674(26)00174-1', verified: '2026-12-29',
    figures: { minutes: { value: 105, unit: 'minutes' }, from: { value: 4, unit: 'days' }, to: { value: 6, unit: 'days' } }
  },
  {
    id: 'bag-of-coffee',
    topic: 'questions',
    value: 'raw eggs and steel springs, with no feedback from any sense',
    detail: 'A gripper made of a bag of ground coffee, which gets hard when the air is sucked out (Brown and others, 2010). Said under the question "body".',
    kind: 'published', source: 'Brown et al. (2010)', url: 'https://arxiv.org/pdf/1009.4444', verified: '2026-12-25'
  },
  {
    id: 'no-program-can-tell',
    topic: 'questions',
    value: 'whether a program ever writes a given sign',
    detail: 'What Turing\'s paper of 1936 shows that no program can decide, in the words of a careful reading of it: not the halting problem, which is younger. Said under the question "nature".',
    kind: 'published', source: 'Did Turing prove the undecidability of the halting problem? (2024)', url: 'https://ar5iv.labs.arxiv.org/html/2407.00680', verified: '2026-12-25'
  },
  {
    id: 'package-cost',
    topic: 'cost',
    value: 'About $6,400 to make an NVIDIA B200, a newer package: $2,900 for its memory, $900 for its two chips, $1,100 for joining them, $1,000 for those lost when joining fails',
    detail: "Epoch AI's estimate, between $5,700 and $7,300; the loss alone is between $420 and $1,700, for its maker does not say how often joining fails. When it does, neither the chips nor the memory can be got back. The rest, about $480, is for board, power and trying. Its memory holds 192 GB. Inventing it is not counted. The page with the same estimate has $6,250 at the foot of its table.",
    kind: 'estimate', source: 'Epoch AI (2025)', published: '2025-12-10', url: 'https://epochai.substack.com/p/nvidias-b200-costs-around-6400-to', verified: '2026-12-25',
    figures: { all: { value: 6400, unit: '$' }, low: { value: 5700, unit: '$', note: 'epoch.ai/data-insights/b200-cost-breakdown' }, high: { value: 7300, unit: '$', note: 'epoch.ai/data-insights/b200-cost-breakdown' }, memory: { value: 2900, unit: '$' }, chips: { value: 900, unit: '$' }, joining: { value: 1100, unit: '$' }, lost: { value: 1000, unit: '$' }, holds: { value: 192, unit: 'GB' } }
  },
  {
    id: 'package-price',
    topic: 'cost',
    value: 'Between $30,000 and $40,000 for a package of the Blackwell kind, and about $10 billion to invent it',
    detail: "What the head of NVIDIA told CNBC when it was shown, in March 2024; both figures as CNBC reports them. He added that the price is not only for the chip but for all that goes round it. No price list is published. The B200 is one of that kind.",
    kind: 'claim', source: 'CNBC (2024)', published: '2024-03-19', url: 'https://nbcsandiego.com/news/business/money-report/nvidias-latest-ai-chip-will-cost-more-than-30000-ceo-says/3465447', verified: '2026-12-25',
    figures: { low: { value: 30000, unit: '$' }, high: { value: 40000, unit: '$' }, inventing: { value: 10, unit: 'billion $' } }
  },
  {
    id: 'reactor-gives',
    topic: 'energy',
    value: 'A typical nuclear reactor gives 1 gigawatt',
    detail: 'The U.S. Department of Energy: "A typical nuclear reactor produces 1 gigawatt of power per plant on average." The 94 in the USA gave 98.4 GW in March 2026 between them, 1.05 each, and ran 91% of the time in 2025, by the Energy Information Administration.',
    kind: 'reported', source: 'U.S. Department of Energy', url: 'https://www.energy.gov/ne/articles/infographic-how-much-power-does-nuclear-reactor-produce', verified: '2026-12-25',
    figures: { power: { value: 1, unit: 'GW' } }
  },
  {
    id: 'halls-of-the-world',
    topic: 'energy',
    value: 'All data centres of the world took 485 TWh in 2025, and are projected to take 950 TWh in 2030',
    detail: "The International Energy Agency, Key Questions on Energy and AI, executive summary. All data centres, whatever they do; those made for AI grew by half in 2025, all of them by 17%. 2030 is a projection. The same page: the energy for one task of AI has fallen to a tenth or less each year in recent years, by better programs and better chips.",
    kind: 'reported', source: 'International Energy Agency (2026)', published: '2026-04-16', url: 'https://www.iea.org/reports/key-questions-on-energy-and-ai/executive-summary', verified: '2026-12-25',
    figures: { took: { value: 485, unit: 'TWh' }, grew: { value: 17, unit: '% more than the year before' }, year: { value: 2025, unit: 'year' }, will: { value: 950, unit: 'TWh', kind: 'estimate', note: 'a projection' }, then: { value: 2030, unit: 'year' } }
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

/* Which facts stand behind each thing a page says of its sources (lab.sources in words/<language>/lab.js): under every finding a reader can open them. An
   empty list is our own work, and says so */
export const BEHIND = {
  'power-from-behind': ['power-from-behind'], sky: [], volts: ['voltage-and-clock', 'one-chip-ten-voltages'], ibm: ['ibm-2nm-nanosheet'], intel: ['intel-4-wiring'],
  energy: ['energy-moving-data'], onChip: ['memory-in-a-core'], serves: ['energy-moving-data', 'memory-in-a-core'], plan: ['nvidia-gh100-plan'], gpu: ['nvidia-h100'],
  named: ['nvidia-h100', 'h100-measured', 'word-measured'], busy: ['h100-measured', 'one-mind', 'answer-in-memory'], takes: ['word-measured', 'sums-measured', 'adding-inside'],
  cost: ['box-price', 'years-of-use', 'price-of-power', 'power-for-power'], slips: ['bits-that-flip'], growth: ['sums-and-road'], feeds: ['h100-coils', 'about-a-volt'], server: ['nvidia-dgx-h100', 'dgx-h100-box', 'hgx-h100-board'],
  meet: ['eight-that-meet'], air: ['h100-in-air', 'air'], coarser: ['coarser-numbers'], tiny: [], gemma: ['gemma-4-31b'], crystal: ['silicon-crystal'], free: ['silicon-gap'],
  letgo: ['guests-let-go'], steps: ['diamond-gap', 'glass-gap'], aim: ['memory-with-adders'], row: ['one-row'], samsung: ['memory-that-adds'], under: ['adders-in-memory'],
  joined: ['whole-or-tried'], pile: ['h100-in-air', 'heat-through-chips', 'heat-under-memory'], keeping: ['warm-memory'], along: ['a-row-of-chips'],
  alongSpeed: ['words-from-a-row', 'seventy-billion-in-a-row', 'price-of-a-chip-alone'], alone: ['memory-on-the-chip-only'], handed: ['handed-on'], strips: ['chips-in-strips'], metal: ['a-mind-in-metal'], largeMetal: ['a-large-mind-in-metal'], later: ['minds-that-came-after'],
  coupled: ['a-net-that-teaches-itself'], never: ['it-never-settles', 'deaf-to-what-is-weak'],
  currents: ['a-mind-in-currents'], flash: ['sums-in-flash'], byHeat: ['sums-in-currents'],
  recipe: ['memory-recipe'], skins: ['memory-skins', 'adders-line'], stands: ['raised-voltage', 'glass-gives-way', 'glass-by-field'], keeps: ['memory-keeps'], wire: ['wire-charge'],
  word: [], width: ['narrower-sheets', 'charge-in-wires'], stray: ['ibm-2nm-nanosheet', 'leaking-away'], way: ['moving-on-chip'], asked: ['shared-memory-measured'], apart: ['a100-package'],
  stacks: ['hbm3-area', 'memory-thin'], between: ['silicon-under-both', 'fine-wires'], edge: ['road-at-the-edge'], bumps: ['large-bumps'], skin: ['thin-skin'], wear: ['wear-in-ten-years', 'cores-that-err'],
  price: ['package-cost', 'package-price'], halls: ['power-for-power', 'reactor-gives', 'halls-of-the-world']
};
/* the facts behind what a page says of its sources, each source once */
export const factsBehind = from => [...new Map(from.flatMap(k => BEHIND[k]).map(id => FACTS.find(f => f.id === id)).map(f => [f.url, f])).values()];
