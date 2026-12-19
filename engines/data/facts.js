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
