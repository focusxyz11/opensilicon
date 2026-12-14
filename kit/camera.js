/* The camera belongs to the stage, never to a place. A place only says how it is framed (its view); the zoom and
   look-across dials and the visitor's turn of the picture say where the camera is. Every input eases, so the camera
   never jumps. Pure: tested in node.

   view: {
     whole:  the span of the whole place at zoom 0, in the place's units
     detail: the span of its smallest part at zoom 1 (zoom moves between the two on a log scale, as a dive does)
     center: [x, y, z] the camera looks at with zoom 0;  focus: [x, y, z] what it closes in on at zoom 1
     tilt:   radians above the floor;  turn: radians around the place (0: straight from the front)
     frames: optional, per level id, { span, center, tilt?, turn? }: where zoom 0 stands at that level, because each
             level keeps a different part of the place in the picture (Real keeps the neighbours, Idea only the law).
             They blend by the level weights, so changing level moves the camera as smoothly as the dial eases.
   } */

export const FOV = 34;
const smooth = t => t * t * (3 - 2 * t);
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/* how far away the camera stands for a span to fill the picture; a narrow picture (a phone) stands farther back */
export function distanceFor(span, aspect = 1.6) {
  const fit = span / (2 * Math.tan((FOV * Math.PI) / 360));
  return fit * 1.15 * Math.max(1, 1 / aspect);
}

/* zoom 0 at the current mix of levels: spans blend on a log scale, everything else straight */
export function frameAt(view, weights) {
  const base = { span: view.whole, center: view.center, tilt: view.tilt, turn: view.turn };
  if (!view.frames || !weights) return base;
  let total = 0, log = 0, center = [0, 0, 0], tilt = 0, turn = 0;
  for (const [id, w] of Object.entries(weights)) {
    if (!(w > 0)) continue;
    const f = { ...base, ...view.frames[id] };
    total += w;
    log += w * Math.log(f.span);
    center = center.map((c, i) => c + w * f.center[i]);
    tilt += w * f.tilt;
    turn += w * f.turn;
  }
  if (!total) return base;
  return { span: Math.exp(log / total), center: center.map(c => c / total), tilt: tilt / total, turn: turn / total };
}

/* a frame of a smaller place, in its parent's units: the child's origin sits at `at`, and one child unit is k */
export const mapFrame = (f, at, k) => ({ span: f.span * k, center: f.center.map((c, i) => at[i] + c * k), tilt: f.tilt, turn: f.turn });

/* inner: where zoom 1 ends when a smaller place sits in this one (its zoom-0 frame, mapped here with mapFrame), so
   the parent's deepest view is exactly the child's first one and focus can pass between them without a jump */
export function poseAt(view, { zoom = 0, across = 0, weights, inner } = {}, aspect = 1.6, orbit = { turn: 0, tilt: 0 }) {
  const f = frameAt(view, weights);
  const end = inner ?? { span: Math.min(f.span, view.detail), center: view.focus ?? f.center, tilt: f.tilt, turn: f.turn };
  const span = f.span * Math.pow(end.span / f.span, zoom);
  const target = lerp3(f.center, end.center, smooth(Math.min(1, zoom * 1.4)));
  const d = distanceFor(span, aspect);
  const turn = f.turn + (end.turn - f.turn) * smooth(zoom) + orbit.turn + across * 0.9;
  const tilt = Math.max(0.05, Math.min(1.35, f.tilt + (end.tilt - f.tilt) * smooth(zoom) + orbit.tilt - across * 0.15));
  return {
    span, distance: d, target,
    position: [
      target[0] + d * Math.cos(tilt) * Math.sin(turn),
      target[1] + d * Math.sin(tilt),
      target[2] + d * Math.cos(tilt) * Math.cos(turn)
    ]
  };
}

/* a length in the unit a person would use for it: 5000 µm is 5 mm, 2000 nm is 2 µm */
const LADDER = ['nm', 'µm', 'mm', 'm'];
function say(length, unit) {
  let i = LADDER.indexOf(unit), v = length;
  while (i >= 0 && i < LADDER.length - 1 && v >= 1000) { v /= 1000; i++; }
  return `${+v.toPrecision(3)} ${i >= 0 ? LADDER[i] : unit}`;
}

/* a round length (1, 2 or 5 × a power of ten) whose bar on screen is between about 60 and 150 pixels, for a camera
   at distance d over a picture h pixels high */
export function scaleBar(distance, h, unit) {
  const perUnit = h / (2 * distance * Math.tan((FOV * Math.PI) / 360));
  const want = 100 / perUnit, p = 10 ** Math.floor(Math.log10(want));
  const length = [1, 2, 5, 10].map(m => m * p).reduce((a, b) => (Math.abs(Math.log(b / want)) < Math.abs(Math.log(a / want)) ? b : a));
  return { px: length * perUnit, length, label: say(length, unit) };
}

/* a pose in a place's own units, put into the world's: the place's origin at `at`, one of its units k world units */
export const mapPose = (pose, at, k) => ({
  ...pose, span: pose.span * k, distance: pose.distance * k,
  target: pose.target.map((c, i) => at[i] + c * k), position: pose.position.map((c, i) => at[i] + c * k)
});
