/* The flight between the lab and the page of how things are made. They are two pages, and nobody should notice: the browser lets the
   one turn into the other (kit/style.css, "flight"), what both have keeps its place, and the thing that is looked at is handed
   over where it is and as large as it is, and goes on from there. A browser that cannot do it opens the page as ever. */

const KEY = 'open-silicon-flight', LONG = 12000;   // ms: after that nobody has come from there
/* on the way, and only then, the parts of the page are told apart (kit/style.css) */
const flying = on => document.documentElement.classList.toggle('flying', on);
/* leaving: what stands forward, on the page, { x, y, size } in pixels, or the stack, { whole: true } too, or null. That somebody left is kept
   in any case: the head of the other page reads it, also when the way there was the browser's own "back" */
export function leaving(what) {
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), from: location.pathname, seen: what() })); } catch { /* a browser that keeps nothing */ } };
  addEventListener('pageswap', () => { keep(); flying(true); }); addEventListener('pagehide', keep);
  addEventListener('pageshow', e => { if (e.persisted) flying(false); });   // the browser had kept this page as it was
}
/* arriving: whether this page grows out of the other, and what was seen there, a thing or the stack, or null */
export function arrived() {
  const near = document.documentElement.dataset.from === 'sister';
  let seen = null, stack = null;
  if (near) { flying(true); addEventListener('pagereveal', e => { const land = () => flying(false); if (e.viewTransition) { e.viewTransition.ready.catch(() => {}); e.viewTransition.finished.then(land, land); } else land(); }, { once: true }); if (!('onpagereveal' in window)) flying(false); }
  try { const s = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); if (near && Date.now() - s.at < LONG) { if (s.seen?.whole) stack = s.seen; else seen = s.seen; } } catch { /* nor here */ }
  return { near, seen, stack };
}
/* where some boxes stand on the page and how large they are there. project(x, y, z): a point of the world on the page */
export function placeOf(boxes, project, W, H) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const b of boxes) for (let k = 0; k < 8; k++) { const p = project(b[k & 1], b[2 + (k >> 1 & 1)], b[4 + (k >> 2)]); if (!p) continue; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  /* only what is on the page counts: of a long wire the piece that is seen */
  x0 = Math.max(0, x0); x1 = Math.min(W, x1); y0 = Math.max(0, y0); y1 = Math.min(H, y1);
  return x1 > x0 && y1 > y0 ? { x: (x0 + x1) / 2, y: (y0 + y1) / 2, size: Math.hypot(x1 - x0, y1 - y0) } : null;
}
/* the camera that shows a thing where it stood and as large, from the one that shows it where it will stand. at(cam): where it stands then */
export function asItStood(cam, at, seen, W, H) {
  const a = at(cam);
  if (!a || !seen?.size) return cam;
  const nearer = { ...cam, span: cam.span * Math.max(0.35, Math.min(3, a.size / seen.size)) }, b = at(nearer);
  return b ? { ...nearer, aside: [cam.aside[0] + (seen.x - b.x) / W, cam.aside[1] + (seen.y - b.y) / H] } : cam;
}
/* the whole stack, which stands a little higher on the one page than on the other, comes to its place in the first second. stage: its
   camera; stack: where its first and last plate lie */
export const stackAt = (stage, stack, last, W, H) => ({ ...placeOf([0, last].map(k => { const [a, b] = stack.cornersOf(k); return [Math.min(a[0], b[0]), Math.max(a[0], b[0]), a[1], a[1], Math.min(a[2], b[2]), Math.max(a[2], b[2])]; }), stage.project, W, H), whole: true });
export function settling(came, stage, stack, last) {
  let left = 1;
  return (dt, still, W, H) => {
    if (!came.stack || still || left < 0.004) return;
    /* worked out anew each time, for in its first moments a page still finds out how much room there is */
    const cam = stage.seen(), stood = asItStood(cam, to => { stage.setCamera(to); return stackAt(stage, stack, last, W, H); }, came.stack, W, H);
    stage.setCamera({ ...cam, span: cam.span * (stood.span / cam.span) ** left, aside: cam.aside.map((v, i) => v + (stood.aside[i] - v) * left) });
    left *= Math.exp(-dt / 0.5);
  };
}
/* what the page of how things are made is built of, fetched once somebody looks at a thing that leads there, so that nobody waits on the way */
let warmed = false;
export function warm() {
  if (warmed) return; warmed = true;
  setTimeout(() => {
    for (const f of ['fab/page', 'fab/line', 'fab/beside', 'places/fab/crystal', 'places/fab/wafer', 'places/fab/box', 'places/fab/join', 'places/fab/mind', 'places/fab/spot', 'places/fab/pile', 'words/en/fab', 'words/en/stories/fab']) import(`../${f}.js`).catch(() => {});
    for (const f of ['fab/', 'fab/app.js', 'fab/fab.css']) fetch(new URL(`../${f}`, import.meta.url)).catch(() => {});
  }, 700);
}
