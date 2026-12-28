/* The sheet that is read, as far as the lab and the page of how things are made (fab/page.js) share it: where the picture stands
   on it, and how large its words can be. Its look is in kit/style.css. Pure. */

/* where the picture stands while reading, [x0, y0, x1, y1] on a page W by H: a plate at the right of the words; a narrow page keeps it on top */
export const plateAt = (W, H) => (W <= 900 ? [0, 0, W, H * 0.36] : [W * 0.55, 76, W - 36, H - 36]);

export const SIZES = [18, 20.5, 23.5];   // px: how large the page can be read
