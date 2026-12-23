/* A smooth curve through marks [[x, y], …] that never turns back between two of them (Fritsch and Carlson's slopes). */

export function through(marks) {
  const x = marks.map(m => m[0]), y = marks.map(m => m[1]), n = x.length, d = y.slice(1).map((v, i) => (v - y[i]) / (x[i + 1] - x[i]));
  const slope = x.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return at => {
    let i = 0;
    while (i < n - 2 && at > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = (at - x[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * slope[i] + (3 * t2 - 2 * t3) * y[i + 1] + (t3 - t2) * h * slope[i + 1];
  };
}
