/* A way through steps, 0 to 1, for a layer that is made while you watch: which step stands at a moment, and how much of it. */
export function stepsOf(list) {
  const all = list.reduce((n, s) => n + s[1], 0), ids = list.map(s => s[0]), begins = list.map((_, i) => list.slice(0, i).reduce((n, s) => n + s[1], 0) / all);
  return { ids, begins, at(t) { let i = ids.length - 1; while (i > 0 && t < begins[i]) i--; return { i, p: Math.max(0, Math.min(1, (t - begins[i]) * all / list[i][1])) }; } };
}
