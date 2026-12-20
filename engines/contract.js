/* The engine contract. An engine is pure: it computes, it never draws. Every number the lab shows comes from one.

   export default {
     id:      'swing'                                   the file's name
     about:   one line: what it computes
     source:  where it comes from (the old repo's path, a paper, a dataset)
     inputs:  { name: { unit, range: [min, max], default } }      every input in range, or it throws
     outputs: { name: { unit, kind: 'measured' | 'modeled' } }    measured kept apart from modeled
     run(input) → { values: { name: number }, verdict?: string, tradeoffs?: [string], passes?: boolean }
   }

   An engine that judges a challenge (a place's "break it") also says whether it passes, in words, with what it costs:
   judge() holds it to that.

   A verdict comes from the engine, never from a dial's position (the owner, 30 November 2026). From before-zero's
   kernel/engines.js, without the old grid's places and levels: any place may run any engine. */

export const KINDS = ['measured', 'modeled'];

export function checkEngine(e, file) {
  const errs = [];
  if (!e || typeof e !== 'object') return ['no default export'];
  if (file && e.id !== file) errs.push(`id "${e.id}" must match its file "${file}"`);
  if (typeof e.about !== 'string' || !e.about) errs.push('about: one line on what it computes');
  if (typeof e.source !== 'string' || !e.source) errs.push('source: where it comes from');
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
  if (typeof e.run !== 'function') errs.push('run(input) must be a function');
  return errs;
}

export const defaults = e => Object.fromEntries(Object.entries(e.inputs || {}).map(([k, i]) => [k, i.default]));

/* run an engine with the contract checked on the way in and on the way out */
export function runEngine(e, input = {}) {
  const full = { ...defaults(e), ...input };
  for (const [k, v] of Object.entries(full)) {
    const spec = e.inputs[k];
    if (!spec) throw new RangeError(`${e.id}: unknown input ${k}`);
    if (!(v >= spec.range[0] && v <= spec.range[1])) throw new RangeError(`${e.id}: ${k} = ${v} ${spec.unit} is outside [${spec.range}]`);
  }
  const out = e.run(full);
  for (const [k, v] of Object.entries(out?.values || {})) {
    if (!e.outputs[k]) throw new Error(`${e.id}: undeclared output ${k}`);
    if (!Number.isFinite(v)) throw new Error(`${e.id}: output ${k} is not a finite number`);
  }
  return out;
}

/* a challenge's judge: pass or fail, the verdict in words, and at least one trade-off (the owner: "judged by an engine
   with its trade-offs, never by a dial's position") */
export function judge(e, input) {
  const out = runEngine(e, input);
  if (typeof out?.passes !== 'boolean') throw new Error(`${e.id}: a judge says whether it passes`);
  if (typeof out.verdict !== 'string' || !out.verdict) throw new Error(`${e.id}: a judge gives its verdict in words`);
  if (!Array.isArray(out.tradeoffs) || !out.tradeoffs.length) throw new Error(`${e.id}: a judge names what it costs`);
  return out;
}
