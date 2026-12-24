/* The fab's sourced facts, in the shape of engines/data/facts.js. They stand apart while the fab is a track of its own, and
   move there when it joins the lab. */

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
  }
];
const byId = new Map(MAKING.map(f => [f.id, f]));
export function making(id, name) {
  const f = byId.get(id), g = f?.figures[name];
  if (!g) throw new RangeError(`no figure "${name}" of "${id}" in engines/data/making.js`);
  return g.value;
}
