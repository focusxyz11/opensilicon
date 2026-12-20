/* The lab's sourced facts: every figure a picture uses, with its source, its link, its kind and the day it was last
   checked. Only the facts a built place reads are here; the old lab's full list (360 facts) stays in
   focusxyz11/open-silicon-lab, src/data/facts.json, and is ported a fact at a time as places need them. A place
   names a fact by id and never restates its number. */

export const FACTS = [
  {
    id: 'ibm-2nm-nanosheet',
    topic: 'transistor',
    label: "IBM's 2 nm nanosheet transistor, in cross-section",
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
    label: "Intel 4's wiring: eighteen layers of metal, the lowest at a 30 nm pitch",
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
