/* The sheet that is read, as far as the lab and the page of how things are made (fab/page.js) share it: where the picture stands
   on it, and how large its words can be. Its look is in kit/style.css. Pure. */

/* where the picture stands while reading, [x0, y0, x1, y1] on a page W by H: a plate beside the words (side 1: right of
   them, -1: left), opening (0 to 1) into a band across the page between two places; a narrow page keeps it on top */
export function plateAt(W, H, side, opening) {
  if (W <= 900) return [0, 0, W, H * 0.36];
  const plate = side > 0 ? [W * 0.53, 76, W - 36, H - 36] : [36, 76, W * 0.47, H - 36], band = [36, 76, W - 36, H * 0.58];
  return plate.map((v, i) => v + (band[i] - v) * opening);
}

export const SIZES = [18, 20.5, 23.5];   // px: how large the page can be read
