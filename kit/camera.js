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

export function poseAt(view, { zoom = 0, across = 0, weights } = {}, aspect = 1.6, orbit = { turn: 0, tilt: 0 }) {
  const f = frameAt(view, weights);
  const span = f.span * Math.pow(Math.min(1, view.detail / f.span), zoom);
  const target = lerp3(f.center, view.focus ?? f.center, smooth(Math.min(1, zoom * 1.4)));
  const d = distanceFor(span, aspect);
  const turn = f.turn + orbit.turn + across * 0.9;
  const tilt = Math.max(0.05, Math.min(1.35, f.tilt + orbit.tilt - across * 0.15));
  return {
    span, distance: d, target,
    position: [
      target[0] + d * Math.cos(tilt) * Math.sin(turn),
      target[1] + d * Math.sin(tilt),
      target[2] + d * Math.cos(tilt) * Math.cos(turn)
    ]
  };
}

/* a round length (1, 2 or 5 × a power of ten) whose bar on screen is between about 60 and 150 pixels, for a camera
   at distance d over a picture h pixels high */
export function scaleBar(distance, h, unit) {
  const perUnit = h / (2 * distance * Math.tan((FOV * Math.PI) / 360));
  const want = 100 / perUnit, p = 10 ** Math.floor(Math.log10(want));
  const length = [1, 2, 5, 10].map(m => m * p).reduce((a, b) => (Math.abs(Math.log(b / want)) < Math.abs(Math.log(a / want)) ? b : a));
  return { px: length * perUnit, length, label: `${+length.toPrecision(3)} ${unit}` };
}
