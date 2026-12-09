/* The engine contract. An engine is pure: it computes, it never draws. Engines live in places/<place>/engines/ and
   each place lists its own in places/<place>/index.js (`export const engines = [...]`), so no shared list collides.

   An engine:
     id        '<place>.<name>'
     place     a place id (kernel/places.js)
     levels    the levels it can judge at (kernel/levels.js)
     inputs    { name: { unit, range: [min, max], default } }      every input in range, or it throws
     outputs   { name: { unit, kind: 'measured' | 'modeled' } }    measured kept apart from modeled
     run(input, level) → { values: { name: number }, verdict?: string, tradeoffs?: [string] }
   A verdict comes from the engine, never from a dial's position. */

import { PLACE_IDS } from './places.js';
import { LEVEL_IDS } from './levels.js';

export const KINDS = ['measured', 'modeled'];

export function checkEngine(e) {
  const errs = [];
  if (!e || typeof e !== 'object') return ['not an object'];
  if (typeof e.id !== 'string' || !e.id.startsWith(e.place + '.')) errs.push(`id "${e.id}" must start with "${e.place}."`);
  if (!PLACE_IDS.includes(e.place)) errs.push(`unknown place "${e.place}"`);
  if (!Array.isArray(e.levels) || !e.levels.length) errs.push('levels must list at least one level');
  else for (const l of e.levels) if (!LEVEL_IDS.includes(l)) errs.push(`unknown level "${l}"`);
  for (const [k, i] of Object.entries(e.inputs || {})) {
    if (!i.unit) errs.push(`input ${k}: no unit`);
    const [lo, hi] = i.range || [];
    if (!(Number.isFinite(lo) && Number.isFinite(hi) && lo < hi)) errs.push(`input ${k}: range must be [min, max]`);
    else if (!(i.default >= lo && i.default <= hi)) errs.push(`input ${k}: default outside its range`);
  }
  if (!e.outputs || !Object.keys(e.outputs).length) errs.push('no outputs');
  for (const [k, o] of Object.entries(e.outputs || {})) {
    if (!o.unit) errs.push(`output ${k}: no unit`);
    if (!KINDS.includes(o.kind)) errs.push(`output ${k}: kind must be measured or modeled`);
  }
  if (typeof e.run !== 'function') errs.push('run must be a function');
  return errs;
}

export const defaults = e => Object.fromEntries(Object.entries(e.inputs || {}).map(([k, i]) => [k, i.default]));

/* run an engine with the contract checked on the way in and out */
export function runEngine(e, input = {}, level = e.levels[0]) {
  if (!e.levels.includes(level)) throw new RangeError(`${e.id} does not judge at ${level}`);
  const full = { ...defaults(e), ...input };
  for (const [k, v] of Object.entries(full)) {
    const spec = e.inputs[k];
    if (!spec) throw new RangeError(`${e.id}: unknown input ${k}`);
    if (!(v >= spec.range[0] && v <= spec.range[1])) throw new RangeError(`${e.id}: ${k} = ${v} ${spec.unit} is outside [${spec.range}]`);
  }
  const out = e.run(full, level);
  for (const [k, v] of Object.entries(out?.values || {})) {
    if (!e.outputs[k]) throw new Error(`${e.id}: undeclared output ${k}`);
    if (!Number.isFinite(v)) throw new Error(`${e.id}: output ${k} is not a finite number`);
  }
  return out;
}

/* every engine of every place */
export async function loadEngines() {
  const mods = await Promise.all(PLACE_IDS.map(id => import(`../places/${id}/index.js`)));
  return mods.flatMap(m => m.engines);
}

export const enginesAt = (engines, placeId, levelId) =>
  engines.filter(e => e.place === placeId && e.levels.includes(levelId));
