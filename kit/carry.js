/* The same thing elsewhere: it is taken along in sight. What stands forward is cut out of the picture where it stands, as
   large as it is, and stays there while the world steps back and travels behind it. In the other picture the view goes to
   where that thing lies under the one that is held; the one melts into the other, and only then the view leans on. Whoever
   touches anything on the way lets go of it, gently, and stays where they have got to. The sums are pure; the shape comes from kit/stage.js (cut). */

const clamp01 = v => Math.max(0, Math.min(1, v)), smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* only the piece that was looked at is taken along, not all of its kind */
export const within = ([x0, x1, y0, y1, z0, z1], boxes, rounds) => {
  const e = 1e-6 * Math.max(x1 - x0, y1 - y0, z1 - z0), inside = (x, y, z) => x >= x0 - e && x <= x1 + e && y >= y0 - e && y <= y1 + e && z >= z0 - e && z <= z1 + e;
  return { boxes: boxes.filter(b => inside((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2)), rounds: rounds.filter(r => inside(r[0], r[1], r[2])) };
};
/* how much of a held piece is left at a point of the page: it fades before the page ends, and before the story begins. to: [x, y], where the
   story begins, beside it or, on a narrow page, under it */
export const kept = (x, y, W, H, to) => smooth(0, 46, Math.min(x, y, W - x, H - y)) * (to[0] < W ? 1 - smooth(to[0] - 20, to[0] + 90, x) : 1) * (to[1] < H ? 1 - smooth(to[1] - 10, to[1] + 40, y) : 1);
/* how the held one and the one in the picture share what is seen: t, how far the one has melted into the other. Together they are never less than one */
export const melt = t => ({ held: 1 - smooth(0.35, 1, t), out: smooth(0, 0.5, t) });

const IN = 0.16, MELT = 1, LEAVE = 0.45, QUIET = 0.82;   // seconds: laid over the picture, melted into the next, let go of; and how far the world steps back meanwhile

/* onLeft(): somebody touched something before the way was gone */
export function createCarry(world, stage, onLeft) {
  let now = null, calm = 0, leaving = [];
  const mark = on => { document.body.classList.toggle('carried', on); if (on) document.body.classList.add('carrying'); };
  /* back into the picture, wherever that is by now */
  function drop() { if (!now) return; leaving.push({ e: now.e, w: Number(now.e.style.opacity) }); now = null; mark(false); }
  for (const e of ['pointerdown', 'wheel', 'keydown', 'resize']) addEventListener(e, () => { const left = now && !now.landing && e !== 'resize'; drop(); if (left) onLeft(); }, { passive: true, capture: true });
  return {
    drop,
    /* take a thing along: { boxes, rounds, piece }; place: where it stands, { x, y, size }; to: where its story begins */
    take(thing, place, [W, H], to) {
      drop();
      const p = within(thing.piece.box, thing.boxes, thing.rounds), e = place && stage.cut(p.boxes, p.rounds, place, (x, y) => kept(x, y, W, H, to));
      if (!e) return;
      e.className = 'held'; e.style.opacity = 0;
      world.append(e);
      now = { e, place, t: 0, melted: 0, landing: false };
      calm = 1;   // the rest has stepped back already
      mark(true);
    },
    /* where the held one stands, or null: there the view goes first */
    seen: () => now?.place ?? null,
    /* the thing has been found in the other picture */
    land() { if (now) now.landing = true; },
    /* how much of its own colour the thing in the picture has */
    out: () => (!now ? 1 : now.landing ? melt(now.melted).out : 1 - smooth(IN, IN * 2.5, now.t)),
    /* near: how close the view is to a thing; coming: whether there is still one to come */
    tick(dt, near, coming) {
      if (now) {
        now.t += dt;
        if (now.landing && near === 1) now.melted = Math.min(1, now.melted + dt / MELT);
        now.e.style.opacity = (Math.min(1, now.t / IN) * melt(now.melted).held).toFixed(3);
        if (now.melted === 1) { now.e.remove(); now = null; mark(false); } else if (!coming && !now.landing) drop();
      }
      calm += ((now ? QUIET : 0) - calm) * (1 - Math.exp(-dt / 0.35));
      if (calm < 0.004 && calm > 0) { calm = 0; document.body.classList.remove('carrying'); }
      stage.calm(calm);
      leaving = leaving.filter(l => { l.w -= dt / LEAVE; l.e.style.opacity = Math.max(0, l.w).toFixed(3); if (l.w <= 0) l.e.remove(); return l.w > 0; });
    }
  };
}
