/* One layer of a silicon crystal, seen from above, as it really lies: rings of six, every other atom a little higher.
   Each atom holds three others in the layer; its fourth hand goes up or down, to the next one. In nm, about the middle
   of a ring. Pure. */

import { BOND } from '../atom/index.js';

export const HIGH = BOND / 6, FLAT = BOND * Math.sqrt(8) / 3, WAY = FLAT * Math.sqrt(3);   // how far an atom lies over or under the middle; between two that hold each other, from above; and from a ring to the next

/* all within x and z of the middle: atoms { x, y, z, up }, bonds { a, b, x, y, z }, bondsOf: for each atom, the numbers
   of its bonds */
export function layer(X, Z) {
  const atoms = [], n = Math.ceil(X / WAY) + 3, m = Math.ceil(Z / FLAT) + 3;
  for (let j = -m; j <= m; j++) for (let i = -n; i <= n; i++) for (const up of [0, 1]) {
    const x = (i + (j % 2 ? 0.5 : 0)) * WAY, z = j * 1.5 * FLAT + (up ? -FLAT / 2 : FLAT / 2);
    if (Math.abs(x) <= X && Math.abs(z) <= Z) atoms.push({ x, y: up ? HIGH : -HIGH, z, up: !!up });
  }
  const bonds = [], bondsOf = atoms.map(() => []);
  atoms.forEach((p, a) => { if (p.up) atoms.forEach((q, b) => { if (!q.up && Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < BOND * 1.01) { bondsOf[a].push(bonds.length); bondsOf[b].push(bonds.length); bonds.push({ a, b, x: (p.x + q.x) / 2, y: 0, z: (p.z + q.z) / 2 }); } }); });
  return { atoms, bonds, bondsOf, X, Z };
}
