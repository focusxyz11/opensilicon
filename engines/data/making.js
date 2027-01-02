/* The fab's sourced facts, in the shape of engines/data/facts.js. They stand apart while the fab is a track of its own, and
   move there when it joins the lab. */

import { FACTS } from './facts.js';

export const MAKING = [
  {
    id: 'sheets-in-order',
    value: 'Films of two kinds are grown in turn; a stand-in gate; the two ends; the stand-in out, every second film out; the gate',
    detail: 'The order in which a switch with a gate all round is made, in a review of how it is done (section 2). It gives no temperatures.',
    kind: 'peer', source: 'Mukesh and Zhang, Electronics 11 (2022)', url: 'https://www.mdpi.com/2079-9292/11/21/3589', verified: '2026-12-23', figures: {}
  },
  {
    id: 'grown-crystal',
    value: 'Silicon is usually grown on silicon at 600 to 750 °C',
    detail: 'Said by CEA-Leti when it brought that step down to 500 °C.',
    kind: 'reported', source: 'CEA-Leti (2020)', url: 'https://www.cea.fr/cea-tech/english/Pages/2020/sequential-3-d-integration-soon-within-reach.aspx', verified: '2026-12-23',
    figures: { least: { value: 600, unit: '°C' }, most: { value: 750, unit: '°C' } }
  },
  {
    id: 'hot-switches',
    value: 'Switches are usually made at more than 1,000 °C; CEA-Leti made some at 400 °C that are as good',
    detail: "Its own announcement of a paper at IEDM 2025: transistors for 2.5 V, a large kind, as good as those made hot. It says they can stand over finished wiring.",
    kind: 'claim', source: 'CEA-Leti (December 2025)', url: "https://www.cea.fr/cea-tech/leti/english/Pages/What's-On/Press%20release/R&D-Advances-for-the-FAMES-Pilot-Line.aspx", verified: '2026-12-23',
    figures: { hot: { value: 1000, unit: '°C' }, cold: { value: 400, unit: '°C' } }
  },
  {
    id: 'switches-stand',
    value: 'Finished switches should not get hotter than 500 °C for a couple of hours',
    detail: 'The limit CEA-Leti gives for what lies under a second floor of switches: the contacts of the first floor suffer first. For a minute it may be 600 °C.',
    kind: 'reported', source: 'CEA-Leti (VLSI 2020)', url: 'https://cea.fr/cea-tech/leti/Pages/actualites/Communique%20de%20presse/CEA-Leti-Scientists-Demonstrate-CMOS-Device-Fabrication-at-500C-Paving-Way-to-High-Performance-3D-Monolithic-CMOS-In.aspx', verified: '2026-12-23',
    figures: { most: { value: 500, unit: '°C' } }
  },
  {
    id: 'one-chip-many-floors',
    value: 'Memory and a second kind of switch over finished silicon switches, at 415 °C or less, in a factory that makes chips for others',
    detail: "Stanford, CMU, MIT, Penn and SkyWater (IEDM 2025): silicon switches of 90 and 130 nm, and over them memory that changes its resistance and switches of carbon nanotubes. In which order those two lie is not said on the page.",
    kind: 'reported', source: 'Carnegie Mellon University (December 2025)', url: 'https://www.cmu.edu/ece/nexus/news/iedm_session_2025.html', verified: '2026-12-23',
    figures: { most: { value: 415, unit: '°C' }, year: { value: 2025, unit: '' }, small: { value: 90, unit: 'nm' }, large: { value: 130, unit: 'nm' } }
  },
  {
    id: 'memory-in-pits',
    value: 'Memory in deep pits, made before the switches',
    detail: "IBM's patent on such memory says that the pits are usually made before the switches; making the memory in them usually takes 600 to 700 °C (another patent of the kind). IBM's POWER7 processor of 2010 had 32 MB of it on the chip.",
    kind: 'reported', source: 'IBM, US patents 9287272 and 9831248; Barth and others (ISSCC 2010)', url: 'https://unpaywall.org/10.1109/ISSCC.2010.5433814', verified: '2026-12-23',
    figures: { least: { value: 600, unit: '°C' }, most: { value: 700, unit: '°C' }, year: { value: 2010, unit: '' }, held: { value: 32, unit: 'MB' } }
  },
  {
    id: 'melted-silicon',
    value: 'Silicon melts at about 1,412 °C; a seed crystal is dipped in and slowly pulled up, and one crystal forms under it',
    detail: 'By a maker of the machines that do it. Melting at 1,412 °C is given by the Ioffe Institute too.',
    kind: 'reported', source: 'PVA TePla', url: 'https://www.pvatepla.com/products-technologies/crystal-growth/czochralski-process/', verified: '2026-12-23',
    figures: { melts: { value: 1412, unit: '°C' } }
  },
  {
    id: 'layers-in-all',
    value: 'About 100 layers at 5 nm, each about a day to a day and a half',
    detail: 'An estimate for makers of electronics; the kind of factory today\'s chip in the lab comes from.',
    kind: 'estimate', source: 'ECIA, Understanding Lead Times', url: 'https://ecianow.org/assets/docs/Stats/LeadTimes/Understanding%20Lead%20Times.pdf', verified: '2026-12-08',
    figures: { layers: { value: 100, unit: 'layers' } }
  },
  {
    id: 'seven-pieces',
    value: "The H100 is seven pieces of silicon on a sheet of silicon: the chip, made by TSMC, and six stacks of memory from makers of memory",
    detail: 'On the common kind one of the six is a blank that only holds the place.',
    kind: 'reported', source: 'SemiAnalysis (July 2023)', url: 'https://newsletter.semianalysis.com/p/ai-capacity-constraints-cowos-and', verified: '2026-12-23',
    figures: { pieces: { value: 7, unit: 'pieces' } }
  },
  {
    id: 'one-box',
    value: 'Eight packages, four switches between them and six power supplies of 3.3 kW in one box; up to 10.2 kW, 130 kg',
    detail: "The machine in the lab. The order in which a maker puts it together is not told; the lab's order is drawn.",
    kind: 'reported', source: 'NVIDIA, DGX H100 user guide', url: 'https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html', verified: '2026-12-23',
    figures: { packages: { value: 8, unit: 'packages' }, supplies: { value: 6, unit: 'supplies' }, draws: { value: 10.2, unit: 'kW' }, weighs: { value: 130, unit: 'kg' } }
  },
  {
    id: 'one-mind-taught',
    value: 'A mind of 70 billion numbers read 2 trillion pieces of words, and that took 1,720,320 hours on one chip, shared among many',
    detail: 'Llama 2 70B, on chips of the kind before the one in the lab (A100). Tables 1 and 2.',
    kind: 'reported', source: 'Touvron et al., Meta (2023)', url: 'https://arxiv.org/abs/2307.09288', verified: '2026-12-23',
    figures: { numbers: { value: 70, unit: 'billion' }, read: { value: 2, unit: 'trillion' }, hours: { value: 1720320, unit: 'hours of one chip' } }
  },
  {
    id: 'small-boxes',
    value: 'A line at 0.78 days a layer, 1.75 times the bare work; with boxes of 12 wafers instead of 24 it is 14% faster, with 6 it is 21%',
    detail: 'A simulated factory, 92.5% full. The authors say that few real ones do as well. With machines that take one wafer at a time, small boxes help more: 36% with 12, 45% with 6.',
    kind: 'peer', source: 'Schmidt and others, Winter Simulation Conference (2008)', url: 'https://www.informs-sim.org/wsc08papers/262.pdf', verified: '2026-12-23',
    figures: { layer: { value: 0.78, unit: 'days a layer' }, times: { value: 1.75, unit: 'times the work' }, twelve: { value: 14, unit: '%' } }
  },
  {
    id: 'one-at-a-time',
    value: 'A line that takes every wafer by itself: 50 days where 120 are usual, and 15 for wafers in a hurry',
    detail: 'What Rapidus promises for its factory in Hokkaido (Hot Chips, 2025). A promise, not yet a measured line.',
    kind: 'claim', source: 'Bits&Chips (September 2025)', url: 'https://bits-chips.com/article/rapidus-bets-on-ultra-fast-cycle-time-at-2nm/', verified: '2026-12-23',
    figures: { usual: { value: 120, unit: 'days' }, promised: { value: 50, unit: 'days' }, hurried: { value: 15, unit: 'days' } }
  },
  {
    id: 'laps-to-learn',
    value: 'From 30 to 80 good chips in 100, by about 6 in 100 with each lap through the line',
    detail: 'What the roadmap of 2003 asked of a new line. Read here as the same share of the faults found in every lap.',
    kind: 'projection', source: 'International Technology Roadmap for Semiconductors, Yield Enhancement (2003)', url: 'https://www.semiconductors.org/wp-content/uploads/2018/08/YieldEnhanc2003.pdf', verified: '2026-12-23',
    figures: { first: { value: 30, unit: 'in 100' }, good: { value: 80, unit: 'in 100' }, lap: { value: 6, unit: 'in 100 a lap' } }
  },
  {
    id: 'half-the-time',
    value: 'A factory cut the time through its line almost in half, and lost half as many chips',
    detail: 'Told by the people who helped it, over one year.',
    kind: 'reported', source: 'Mandracchia, CS Mantech', url: 'https://csmantech.org/wp-content/acfrcwduploads/field_5e8cddf5ddd10/post_1349/018.02_S18_P2_Mandracchia.pdf', verified: '2026-12-23', figures: {}
  },
  {
    id: 'one-roof',
    value: 'Masks, chips, memory, packages and tests in one building, so that a change comes back as a chip in days',
    detail: 'What Terafab (Tesla, SpaceX and xAI, announced in March 2026) is meant to do. A plan: it has made no chip yet.',
    kind: 'claim', source: 'Electrek (March 2026)', url: 'https://electrek.co/2026/03/22/tesla-spacex-terafab-chip-factory/', verified: '2026-12-23', figures: {}
  },
  {
    id: 'film-masks',
    value: 'Two masks more than the chip needs anyway, where flash memory takes about ten',
    detail: 'For one film of memory that changes its resistance, laid between the wires of a chip. Said of the memory of one maker, Weebit; two patents say the same of the kind.',
    kind: 'claim', source: 'SemiWiki (December 2022)', url: 'https://semiwiki.com/?p=322306', verified: '2026-12-24',
    figures: { masks: { value: 2, unit: 'masks' }, flash: { value: 10, unit: 'masks' } }
  },
  {
    id: 'film-holds',
    value: '17.5 million bits on a square millimeter',
    detail: 'Counted on a chip one can buy (Nordic nRF54L15), whose memory of this kind TSMC made at 22 nm: one film, with its own share of switches under it.',
    kind: 'measured', source: 'TechInsights', url: 'https://techinsights.com/ja/node/57665', verified: '2026-12-24',
    figures: { bits: { value: 17.5, unit: 'million bits/mm²' } }
  },
  {
    id: 'road-on-top',
    value: '30 TB a second from memory stacked on the chip, where memory beside it gives 4',
    detail: 'What a study by NVIDIA Research takes for memory of the usual kind stacked on a chip of 800 mm². With it eight minds answer 1.1 to 4.3 times as fast, calculated for 128 chips together. Nobody has measured such a road for a film that remembers.',
    kind: 'simulated', source: 'Davies and others, arXiv (2025), tables 3 and 6', url: 'https://arxiv.org/abs/2507.14397', verified: '2026-12-24',
    figures: { road: { value: 30, unit: 'TB/s' } }
  },
  {
    id: 'steps-in-all',
    value: 'A thousand steps or more, over months',
    detail: 'For an advanced chip.',
    kind: 'reported', source: 'Semiconductor Engineering', url: 'https://semiengineering.com/why-fabs-worry-about-tool-parts', verified: '2026-12-07',
    figures: { steps: { value: 1000, unit: 'steps' } }
  },
  {
    id: 'layers-before',
    value: '40 to 50 layers at 28 nm, where 5 nm could take 100',
    detail: 'Written in 2017. A layer takes 1 to 1.5 days in most factories.',
    kind: 'reported', source: 'Semiconductor Engineering (2017)', url: 'https://semiengineering.com/battling-fab-cycle-times', verified: '2026-12-24',
    figures: { layers: { value: 45, unit: 'layers' } }
  },
  {
    id: 'who-makes-what',
    value: 'Taiwan made over 70% of the most advanced chips; firms from the United States design 51% of all chips; three firms, two of the United States and one of Japan, hold 70 to 80% of the machines that lay films and of those that carve; most working memory comes from South Korea; one European firm has 87% of the machines that print',
    detail: 'A study for the makers of the United States, May 2024, mostly of the year 2022. It also says that a factory takes upwards of five years in some cases, and expects 67,000 people too few in the United States by 2030.',
    kind: 'reported', source: 'BCG and the Semiconductor Industry Association (May 2024)', url: 'https://www.semiconductors.org/wp-content/uploads/2024/05/Report_Emerging-Resilience-in-the-Semiconductor-Supply-Chain.pdf', verified: '2026-12-25',
    figures: { short: { value: 67000, unit: 'people' } }
  },
  { id: 'print-speed', value: 'The NXE:3400C prints at least 170 wafers an hour at 20 mJ of light on each square centimetre, and at least 135 at 30. Its mirrors make the drawing 4 times smaller, in places of 26 by 33 mm', kind: 'maker', source: 'ASML', url: 'https://www.asml.com/en/products/euv-lithography-systems/twinscan-nxe3400c', verified: '2027-01-01', figures: { fast: { value: 170, unit: 'wafers an hour' }, little: { value: 20, unit: 'mJ/cm²' }, slow: { value: 135, unit: 'wafers an hour' }, much: { value: 30, unit: 'mJ/cm²' }, smaller: { value: 4, unit: '' } } },
  { id: 'places-tried', value: 'ASML tries its machines on 96 places of 26 by 33 mm on a wafer', kind: 'maker', source: 'ASML, EUV Source Workshop (2019)', url: 'https://euvlitho.com/2019/S1.pdf', verified: '2027-01-01', figures: { places: { value: 96, unit: '' } } },
  { id: 'eleven-mirrors', value: 'Between the source and the wafer the light is thrown back eleven times: by four mirrors, the mask and six mirrors more', detail: 'Counted in chapter 1, where a mirror is taken to give back 65%. Another book counts ten.', kind: 'peer', source: 'Introduction to optical lithography, IOP (2021)', url: 'https://iopscience.iop.org/book/mono/978-0-7503-2652-0/chapter/bk978-0-7503-2652-0ch1', verified: '2027-01-01', figures: { before: { value: 4, unit: '' }, after: { value: 6, unit: '' } } },
  { id: 'third-is-lost', value: 'The best of these mirrors, of up to 100 layers, give back up to 70% of the light', kind: 'maker', source: 'Zeiss', url: 'https://www.zeiss.com/semiconductor-manufacturing-technology/inspiring-technology/euv-lithography.html', verified: '2027-01-01', figures: { back: { value: 0.7, unit: '' } } },
  { id: 'tin-drops', value: '50,000 drops of melted tin a second, 27 thousandths of a millimetre wide, fly at 80 m/s, and a laser turns each into light', kind: 'reference', source: 'NIST (2023)', url: 'https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.1500-208.pdf', verified: '2027-01-01', figures: { each: { value: 50000, unit: '/s' }, wide: { value: 27, unit: 'µm' }, speed: { value: 80, unit: 'm/s' } } },
  { id: 'two-blows', value: 'Each drop is hit twice: the first pulse makes it a flat disc of 0.4 mm, the second turns that into light', kind: 'maker', source: 'ASML, STROBE (2020)', url: 'https://strobe.colorado.edu/wp-content/uploads/STROBE_ASML-EUV-Sources_Purvis_25-Sept-2020-1.pdf', verified: '2027-01-01', figures: { disc: { value: 400, unit: 'µm' } } },
  { id: 'two-tables', value: 'While one wafer is printed, the next one is measured on a second table. The mask and the wafer move in opposite directions', kind: 'maker', source: 'ASML', url: 'https://www.asml.com/en/technology/lithography-principles/mechanics-and-mechatronics', verified: '2027-01-01', figures: {} },
  { id: 'few-grains', value: 'A film of metal and oxygen 10 nm thick takes up 2% of this light in every nanometre, and what it starts spreads by 2 nm', detail: 'The values one simulation of such films works with.', kind: 'peer', source: 'Journal of Applied Physics 137 (2025)', url: 'https://pubs.aip.org/aip/jap/article/137/20/204902/3347586/Statistics-of-EUV-exposed-nanopatterns-Photons-to', verified: '2027-01-01', figures: { thick: { value: 10, unit: 'nm' }, takes: { value: 0.02, unit: '/nm' }, spreads: { value: 2, unit: 'nm' } } },
  { id: 'straighter-with-volts', value: 'A charged atom leaves the glow with about 0.5 eV to one side; 100 volts under the wafer bring it down 4 degrees off the straight way, and more volts nearer to it', detail: 'The tangent of the angle is the root of the one over the other.', kind: 'teaching', source: 'McVittie, Stanford (2007)', url: 'https://nccavs-usergroups.avs.org/wp-content/uploads/PAG2007/PEUG_07_5_McVittie.pdf', verified: '2027-01-01', figures: { jitter: { value: 0.5, unit: 'eV' } } },
  { id: 'glass-by-volts', value: 'How much glass a charged atom of carbon and fluorine takes away grows with the root of its energy, and is nothing below 4 eV', detail: 'Its slope, 0.0454, as Gogolides and others measured it, cited there.', kind: 'peer', source: 'TU Wien, SISPAD (2025)', url: 'https://in4.iue.tuwien.ac.at/pdfs/sispad2025/SISPAD2025_047.pdf', verified: '2027-01-01', figures: { slope: { value: 0.0454, unit: '' }, least: { value: 4, unit: 'eV' } } },
  { id: 'glass-a-minute', value: 'A plasma at 1,700 volts took away 267 nm of glass in a minute', kind: 'peer', source: 'Materials 15 (2022)', url: 'https://www.mdpi.com/1996-1944/15/4/1300', verified: '2027-01-01', figures: { rate: { value: 267, unit: 'nm a minute' }, volts: { value: 1700, unit: 'V' } } },
  { id: 'film-lasts', value: 'While the glass is dug, the film on top of it wears off too, about ten times more slowly', kind: 'peer', source: 'Journal of Vacuum Science and Technology A 38 (2020)', url: 'https://www.osti.gov/pages/servlets/purl/1802573', verified: '2027-01-01', figures: { times: { value: 10, unit: '' } } },
  { id: 'slowly-first', value: 'Into the trenches copper is laid at 3 mA on a square centimetre, or less', detail: 'Read in the part that a search showed, not in the whole patent. Another, 6319831, begins with 1.6 to 7 mA and goes faster later.', kind: 'patent', source: 'US patent 10214826', url: 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10214826', verified: '2026-12-31', figures: { trenches: { value: 3, unit: 'mA/cm²' } } },
  { id: 'turns-in-bath', value: 'In the bath the wafer turns 1 to 150 times a minute', detail: 'Read in the part that a search showed, not in the whole patent.', kind: 'patent', source: 'US patent 10988852', url: 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10988852', verified: '2026-12-31', figures: { least: { value: 1, unit: 'turns a minute' }, most: { value: 150, unit: 'turns a minute' } } },
  { id: 'pressed-and-turned', value: 'A wafer of 300 mm is pressed down with 10.3 kPa on a pad that turns 77 times a minute; it turns 71 times itself, and 250 ml of slurry a minute run between them', detail: 'Read in the part that a search showed, not in the whole patent.', kind: 'patent', source: 'US patent 8563436', url: 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8563436', verified: '2026-12-31', figures: { wide: { value: 300, unit: 'mm' }, press: { value: 10.3, unit: 'kPa' }, pad: { value: 77, unit: 'turns a minute' }, wafer: { value: 71, unit: 'turns a minute' }, slurry: { value: 250, unit: 'ml a minute' } } },
  { id: 'turn-of-gas', value: 'A film of aluminium and oxygen grows by 0.1 nm a turn at 300 °C: each gas is let in for 0.015 s, and then one waits for 3 s', detail: 'A recipe of a laboratory for its visitors. Read in the part that a search showed, not on the whole page.', kind: 'teaching', source: 'Singh Center for Nanotechnology, University of Pennsylvania', url: 'https://seas.upenn.edu/~nanosop/ALD_Recipes.htm', verified: '2026-12-31', figures: { lays: { value: 0.1, unit: 'nm a turn' }, heat: { value: 300, unit: '°C' }, lets: { value: 0.015, unit: 's' }, waits: { value: 3, unit: 's' } } }
];
const byId = new Map([...FACTS, ...MAKING].map(f => [f.id, f]));
export function making(id, name) {
  const f = byId.get(id), g = f?.figures[name];
  if (!g) throw new RangeError(`no figure "${name}" of "${id}" in engines/data/making.js`);
  return g.value;
}
/* what the stories of the factory say without a number (words/en/stories/fab.js), and who says so: read on the day it was verified, most
   of them in the part that a search showed. A patent is here for what it tells of the ordinary machine, not for what it claims */
export const TOLD_BY = [
  { id: 'shower', value: 'Gas goes through the many holes of a face plate above the wafer, which spread it evenly, and a layer forms on the wafer below', kind: 'patent', source: 'US patent 6793733', url: 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6793733', verified: '2026-12-24' },
  { id: 'many-lenses', value: 'The optics are dozens of parts: lenses for deep ultraviolet light, mirrors in a vacuum for extreme ultraviolet, for most materials absorb that light', kind: 'maker', source: 'ASML', url: 'https://www.asml.com/en/technology/lithography-principles/lenses-and-mirrors', verified: '2026-12-24' },
  { id: 'one-printer', value: 'Only one company in the world, ASML in the Netherlands, builds the machines that print with extreme ultraviolet light', kind: 'reported', source: 'The Irish Times (October 2026)', url: 'https://www.irishtimes.com/technology/2026/10/01/cornering-the-market-for-machines-that-make-nvidias-ai-chips/', verified: '2026-12-25' },
  { id: 'one-mirror', value: 'Zeiss in Germany is the only maker of the mirrors inside them, and works on one mirror for months', kind: 'reported', source: 'Fortune (December 2026)', url: 'https://fortune.com/2026/12/18/inside-europes-fight-to-protect-technology-behind-chipmaking-edge-zeiss/', verified: '2026-12-25' },
  { id: 'mask-machines', value: 'Over 98% of the masks for extreme ultraviolet light were drawn by machines of IMS Nanofabrication, near Vienna (2022)', kind: 'reported', source: 'SemiAnalysis (August 2022)', url: 'https://newsletter.semianalysis.com/p/austrias-silent-monopolies-on-advanced', verified: '2026-12-25' },
  { id: 'two-wafer-makers', value: 'In 2025 two firms of Japan, Shin-Etsu with 26.3% and Sumco with 17.8%, had 44% of all silicon wafers between them', kind: 'reported', source: 'Nikkei, told by 36Kr (July 2026)', url: 'https://eu.36kr.com/en/p/3918968758300292', verified: '2026-12-25' },
  { id: 'one-night', value: 'Working out a mask took two weeks; with its chips and programs it is a matter of one night, says NVIDIA', kind: 'claim', source: 'NVIDIA', url: 'https://developer.nvidia.com/culitho', verified: '2026-12-25' },
  { id: 'twenty-years', value: 'Printing with extreme ultraviolet light took more than two decades to develop', kind: 'maker', source: 'ASML', url: 'https://www.asml.com/products/euv-lithography-systems', verified: '2026-12-25' },
  { id: 'mask-drawn', value: 'A mask is clear glass under a layer that stops light; the drawing is written on it with electron beams', kind: 'reference', source: 'WikiChip', url: 'https://en.wikichip.org/wiki/mask', verified: '2026-12-24' },
  { id: 'straight-down', value: 'Next to a surface a glowing gas has a field that pulls charged atoms straight at it; that is why they dig down and not sideways', kind: 'peer', source: 'The Electrochemical Society, Interface (1999)', url: 'https://www.electrochem.org/dl/interface/sum/sum99/IF6-99-Pages34-40.pdf', verified: '2026-12-24' },
  { id: 'copper-bath', value: 'The wafer goes into a bath of dissolved copper with a current through it; copper grows fastest at the bottom of a trench. A pad and a slurry then take off what is too much, and make it flat', kind: 'reported', source: 'Semiconductor Engineering', url: 'https://semiengineering.com/precise-control-of-copper-plating-and-cmp', verified: '2026-12-24' },
  { id: 'face-down', value: 'The usual plating machine holds the wafer face down, and turns it', kind: 'patent', source: 'US patent 10364505', url: 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10364505', verified: '2026-12-24' },
  { id: 'turning-pad', value: 'The pad turns, the wafer turns, and a slurry with grains runs between them', kind: 'patent', source: 'US patent 12198935', url: 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12198935', verified: '2026-12-24' },
  { id: 'copper-not-carved', value: 'Copper is difficult to etch. So trenches are dug in glass, copper is laid over them, and what is too much is polished away', kind: 'patent', source: 'US patent 8367552', url: 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8367552', verified: '2026-12-24' },
  { id: 'sharp-at-one-height', value: 'Wafers are polished flat because a drawing is sharp only within a small depth', kind: 'peer', source: 'Zhang, Wagner and Golbutsov, SPIE (1997)', url: 'https://astronomicaltelescopes.spiedigitallibrary.org/conference-proceedings-of-spie/3050/0000/Importance-of-wafer-flatness-for-CMP-and-lithography/10.1117/12.275916.full', verified: '2026-12-24' },
  { id: 'four-levels', value: 'A fab has four levels: over the clean room the fans that keep its air free of particles, below it thousands of pumps, power and pipes. Suits keep lint, hair and skin off the wafers. The light is yellow, for other light would change the film', kind: 'maker', source: 'Intel', url: 'https://newsroom.intel.com/tech101/how-a-semiconductor-factory-works', verified: '2026-12-24' },
  { id: 'through-the-floor', value: 'Filtered air comes in from above and leaves through a floor like a grate, and takes the particles along', kind: 'reported', source: 'GlobalSpec', url: 'https://electronics360.globalspec.com/article/20143/cleanrooms-and-contaminants-protocols-for-keeping-ics-pristine', verified: '2026-12-24' },
  { id: 'closed-boxes', value: 'The box that carries wafers keeps them apart from the air of the clean room', kind: 'patent', source: 'US patent 7568875', url: 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7568875', verified: '2026-12-24' },
  { id: 'crystal-pulled', value: 'A seed is dipped in and drawn out while it turns. Drawn fast, the crystal gets thin, and its mistakes grow out; drawn slowly, it gets wide', kind: 'teaching', source: 'Kiel University', url: 'https://www.tf.uni-kiel.de/matwis/amat/elmat_en/kap_6/illustr/i6_1_1.html', verified: '2026-12-24' },
  { id: 'pot-dissolves', value: 'The surface of the quartz pot dissolves in the melt; part of its oxygen goes into the crystal', kind: 'patent', source: 'US patent 5215620', url: 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5215620', verified: '2026-12-24' },
  { id: 'where-grains-meet', value: 'Where two crystals of silicon meet, charge gets trapped, and less current passes', kind: 'peer', source: 'Materials Research Society (Cambridge)', url: 'https://www.cambridge.org/core/journals/mrs-online-proceedings-library-archive/article/electrical-properties-of-polycrystallinesilicon-thin-films-for-vlsi/F8BCC15100ED1D79CECCD2E2FD6AE6D1', verified: '2026-12-24' },
  { id: 'faults-switched-off', value: 'Chips with faulty cores are kept, with those cores switched off; faults come from particles among other things', kind: 'maker', source: 'Cerebras', url: 'https://www.cerebras.ai/blog/how-to-yield-at-wafer-scale', verified: '2026-12-24' },
  { id: 'stacked-memory', value: 'Memory chips stacked on one another, joined by copper through the silicon, close to the chip so that the way is short', kind: 'patent', source: 'US patent 11990461', url: 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11990461', verified: '2026-12-24' },
  { id: 'sheet-between', value: 'Chips stand on a sheet of silicon that joins them by its wires, and larger bumps join that to a board under it', kind: 'patent', source: 'US patent 10410694', url: 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10410694', verified: '2026-12-24' }
];
/* one of either kind, by its id */
export const sourceOf = id => byId.get(id) ?? MAKING.find(f => f.id === id) ?? TOLD_BY.find(f => f.id === id) ?? null;
