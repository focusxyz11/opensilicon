/* The lab's sourced facts: every industry figure with its source, its link, its kind (reported, peer-reviewed,
   vendor claim, estimate, projection) and the day it was last checked. Ported from the old repo's
   src/data/facts.json (359 facts, checked 10 November to 9 December 2026) on 13 December 2026; new facts carry
   `figures`, named numbers with units, so a place draws from them instead of copying a number. A place names a fact
   by id and never restates it (CONTRIBUTING.md, "Truth"). */

import data from './facts.json' with { type: 'json' };

export const KINDS = data.kinds;
export const FACTS = data.facts;
export const CHECKED = { last: data.lastCheck, next: data.nextCheck };
const byId = new Map(FACTS.map(f => [f.id, f]));

export function fact(id) {
  const f = byId.get(id);
  if (!f) throw new RangeError(`no fact "${id}" in engines/data/facts.json`);
  return f;
}

/* one named figure of a fact: { value, unit, kind, note?, fact }; its kind is the fact's unless it says its own */
export function figure(id, name) {
  const f = fact(id), g = f.figures?.[name];
  if (!g) throw new RangeError(`fact "${id}" has no figure "${name}"`);
  return { ...g, kind: g.kind ?? f.kind, fact: f };
}

/* what the frame shows beside a number taken from a fact: its source, linked, and when it was checked */
export const sourceOf = f => ({ text: f.source, url: f.url, checked: f.verified });
