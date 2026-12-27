/* Standing close to one thing: where the view goes for it, and the way back. The sums are pure; what is drawn is in
   kit/stage.js (forward), what is said in kit/closer.js, and kit/app.js joins them.

   A place says what a thing is made of, in boxes and round patches (kit/things.js). The view goes to the one piece the
   visitor pointed at, or to all of them where they lie together, never further in than a quarter of what was in view: what
   it belongs to stays in sight round it. */

const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const long = b => Math.hypot(b[1] - b[0], b[3] - b[2], b[5] - b[4]);
const join = (a, b) => a.map((v, i) => (i % 2 ? Math.max(v, b[i]) : Math.min(v, b[i])));
const away = (b, p) => Math.hypot(...[0, 1, 2].map(k => Math.max(0, b[k * 2] - p[k], p[k] - b[k * 2 + 1])));

/* the piece the view goes to: { box, at, entire }; entire: all of it is to be seen, from up to three times as far, or from as many times as it says. boxes, rounds: what the thing is made of; at: the point that was meant */
export function pieceOf(boxes, rounds, at, entire = false) {
  const all = [...boxes, ...rounds.map(([x, y, z, r]) => [x - r, x + r, y - r, y + r, z - r, z + r])];
  if (!all.length) return { box: at.flatMap(v => [v - 1e-3, v + 1e-3]), at };
  const near = all.reduce((a, b) => (away(b, at) < away(a, at) ? b : a)), whole = all.reduce(join), box = entire || long(whole) < 1.9 * Math.max(...all.map(long)) ? whole : near;
  return { box, at, entire };
}
/* the camera that shows a piece in a room of the page, [x0, y0, x1, y1] on W by H, from the one that shows the place.
   unit: how many pixels a span is. Seen from where it was seen before: only nearer, and to one side */
export function leanTo(eye, { box, at, entire }, room, W, H, unit) {
  const c = Math.cos(eye.turn), s = Math.abs(Math.sin(eye.turn)), reach = eye.span * 0.5, size = k => { const v = box[k * 2 + 1] - box[k * 2]; return v > eye.span * 1.1 && !entire ? reach : v; };   // what runs on out of the picture is not shown whole
  const [x, y, z] = [size(0), size(1), size(2)], wide = x * Math.abs(c) + z * s, high = (x * s + z * Math.abs(c)) * Math.sin(eye.tilt) + y * Math.cos(eye.tilt);
  const span = clamp(unit / Math.min((room[2] - room[0]) * 0.66 / Math.max(wide, 1e-9), (room[3] - room[1]) * 0.48 / Math.max(high, 1e-9)), eye.span * 0.24, eye.span * (entire === true ? 3 : entire || 1.35));
  /* along a thing that runs on out of the picture the view stays by the point that was meant */
  const center = [0, 1, 2].map(k => { const a = box[k * 2], b = box[k * 2 + 1], half = size(k) / 2; return clamp(at[k], a + half, b - half); });
  return { ...eye, span, center, aside: [(room[0] + room[2]) / 2 / W - 0.5, (room[1] + room[3]) / 2 / H - 0.5] };
}
/* between two of them */
export const blend = (a, b, t) => ({ ...a, span: Math.exp(mix(Math.log(a.span), Math.log(b.span), t)), center: a.center.map((v, k) => mix(v, b.center[k], t)), aside: a.aside.map((v, k) => mix(v, b.aside[k], t)) });

/* Where the visitor has been, for the browser's own way back and the lab's: every move of the hand is a step, and going
   back finds everything as it was left. now(): all that is needed to be here again; again(state): be there. It is kept as
   long as the page is open; after that an address is enough */
export function createTrail({ now, again, address }) {
  const been = [];
  let i = 0, going = 0;   // going: the browser is on its way back, until it says so (popstate), or, if it never does, for so long. An address that is written meanwhile would keep it here, and a second step asked for meanwhile would count from the wrong place and could lead out of the lab
  const say = (how, a = address()) => { try { history[how]({ i }, '', a); } catch { /* a sandboxed page keeps its address */ } };
  say('replaceState');   // the first step too, or nobody could come back to it as it was
  addEventListener('popstate', e => {
    const to = e.state?.i;
    going = 0;
    if (to === undefined || !been[to]) return;
    been[i] = now();
    i = to;
    again(been[i]);
  });
  return {
    /* leaving this place on purpose */
    step() { const s = now(); if (i && JSON.stringify(been[i - 1]) === JSON.stringify(s)) return; been[i] = s; been.length = ++i; say('pushState'); },
    /* the browser has gone to another address by itself: a link in the page, or one that was typed */
    came() { been[i] = now(); been.length = ++i; say('replaceState'); },
    /* where the one before was, or null */
    last: () => (i ? been[i - 1] : null),
    back() { if (!i || performance.now() < going) return; going = performance.now() + 15000; history.back(); },
    /* the address of where the visitor stands has changed by itself */
    named: a => { if (performance.now() < going) return false; say('replaceState', a); return true; },
    /* whether a changed address is one of these steps, or was typed */
    mine: () => history.state?.i !== undefined && (history.state.i === i || !!been[history.state.i])   // the one that has just begun, too: the news of the last one may come after it
  };
}
