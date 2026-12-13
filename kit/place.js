/* The place contract. A place is one object on the one stage: the switch, the gate, the chip, the fab. It lives in
   places/<id>/index.js and is listed in places/index.js.

   export default {
     id:       '<id>'                 the folder's name
     name:     'The switch'           as the frame shows it
     unit:     'nm'                   the unit its sizes are in; the scale bar shows it where the level keeps size true
     question: 'physics'              which of the 17 core questions it asks (kit/questions.js); the stage shows its words
     engines:  ['swing', ...]         the engines it runs (engines/<id>.js); its numbers come only from these
     view:     { whole, detail, center, focus, tilt, turn, frames? }   how the stage frames it (kit/camera.js)
     time:     { slowest, fastest, horizon, start }   its pace on the time dial, in seconds of its own time per second
               of looking, and the age it can reach (kit/time.js)
     levels:   [level ids]            the levels drawn for it so far (all, when left out); whether every place must have
               all four is open (#32)
     slots:    [{ place, at: [x, y, z], scale }]   the smaller place that sits in it: its origin at `at`, one of its
               units `scale` of this place's. The stage builds both into one world and zooms from one into the other
     truth:    { sizeTrue: [level ids], timeBent: [level ids] }   where the scale bar shows, and where time may be
               bent; elsewhere the stage keeps real time. Its view of docs/LEVELS.md, a proposal
     control:  { name, unit, digits, min, max, step, start }   its one control; the stage draws it
     challenge: { label, undo, engine, input(control) → engine input, number(result) → the frame's number }
               its "break it": the stage runs it with judge() (engines/contract.js) and shows the verdict and a
               trade-off in place of the place's own words until it ends
     build(ctx) → { update(state), dispose?() }
   }

   ctx (read only):
     THREE, group      the place's layer, standing at the centre of the floor
     mat(role, kind)   a material by role from the current level's style set (kit/materials.js); never a colour
     shapes            box, cylinder, sphere, group, outline (kit/shapes.js)
     labels            names over 3D points (kit/labels.js)
     frame             the number and the caption (kit/frame.js); the stage sets the question, the control and break it
     run(id, input)    runs one of its engines with the contract checked (engines/contract.js)
     dials             set(name, target): a place may aim a dial (its challenge resetting the voltage, say)

   state, every frame (read only):
     control           the control's value;  challenge   null, or { result } while it runs (result.passes...)
     seconds           seconds of looking since it loaded, for motion that is not the thing's own time
     pace, age         seconds of its own time per second of looking now, and its age in its own seconds
     focus, view       whether it has the focus; and { span, pxPerUnit }: the picture's span and one unit's pixels
     dials             every dial's value, eased: zoom, apart, cut, time, across, level
     weights           how much of each level the picture holds now ({ real: 0.25, cutaway: 0.75, ... })
     dt                real seconds since the last frame

   A place never makes a renderer, never names a colour, never moves the camera and never cuts to another view: it
   draws its one object, and as the dials and weights change, the object changes with them. */

import { checkEngine } from '../engines/contract.js';
import { LEVEL_IDS } from './levels.js';
import { QUESTIONS } from './questions.js';

export function checkPlace(place, folder, engines = {}, levels = LEVEL_IDS) {
  const errs = [];
  if (!place || typeof place !== 'object') return ['no default export'];
  if (place.id !== folder) errs.push(`id "${place.id}" must match its folder "${folder}"`);
  if (typeof place.name !== 'string' || !place.name) errs.push('name: as the frame shows it');
  if (place.unit != null && !['nm', 'µm', 'mm', 'm'].includes(place.unit)) errs.push('unit: nm, µm, mm or m');
  if (!QUESTIONS[place.question]) errs.push(`question: one of the core questions' ids (kit/questions.js), not "${place.question}"`);
  if (!Array.isArray(place.engines)) errs.push('engines: the list of engines it runs');
  else for (const id of place.engines) {
    if (!engines[id]) errs.push(`engine "${id}" is not in engines/`);
    else errs.push(...checkEngine(engines[id], id).map(e => `engine ${id}: ${e}`));
  }
  const c = place.control;
  if (c && !(typeof c.name === 'string' && c.unit && c.min < c.max && c.step > 0 && c.start >= c.min && c.start <= c.max))
    errs.push('control: a name, a unit, min < max, a step, and a start between them');
  const T = place.time;
  if (T && !(T.slowest > 0 && T.fastest > T.slowest && T.horizon > 0 && T.start >= 0 && T.start <= 1)) errs.push('time: slowest < fastest, a horizon, a start between 0 and 1');
  for (const [k, ids] of Object.entries(place.truth ?? {})) {
    if (!['sizeTrue', 'timeBent'].includes(k)) errs.push(`truth: "${k}" is not sizeTrue or timeBent`);
    for (const id of ids) if (!levels.includes(id)) errs.push(`truth.${k}: "${id}" is not a level`);
  }
  if (place.levels && !(Array.isArray(place.levels) && place.levels.length && place.levels.every(id => levels.includes(id))))
    errs.push('levels: the ids of the levels it has');
  for (const s of place.slots ?? []) {
    if (typeof s.place !== 'string' || !(s.scale > 0) || !(Array.isArray(s.at) && s.at.length === 3 && s.at.every(Number.isFinite)))
      errs.push('slots: { place, at: [x, y, z], scale }');
  }
  const ch = place.challenge;
  if (ch) {
    if (!c) errs.push('challenge: needs the control it is run on');
    if (!place.engines?.includes(ch.engine)) errs.push(`challenge: its engine "${ch.engine}" must be one the place lists`);
    if (!(typeof ch.label === 'string' && ch.label && typeof ch.undo === 'string' && ch.undo)) errs.push('challenge: a label, and the words to undo it');
    if (typeof ch.input !== 'function' || typeof ch.number !== 'function') errs.push('challenge: input(control) and number(result)');
  }
  const v = place.view;
  if (!v || !(v.whole > 0) || !(v.detail > 0) || v.detail > v.whole) errs.push('view: whole and detail spans, detail no larger than whole');
  const point = p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
  if (v && !point(v.center)) errs.push('view: center [x, y, z]');
  if (v?.focus && !point(v.focus)) errs.push('view: focus [x, y, z]');
  for (const [id, f] of Object.entries(v?.frames ?? {})) {
    if (!levels.includes(id)) errs.push(`view.frames: "${id}" is not a level`);
    if (!(f.span > 0) || (f.center && !point(f.center))) errs.push(`view.frames.${id}: a span, and a center [x, y, z]`);
  }
  if (typeof place.build !== 'function') errs.push('build(ctx) must be a function');
  return errs;
}
