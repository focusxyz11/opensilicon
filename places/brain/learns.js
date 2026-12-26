/* The brain's web in the machine's Mind: the layers of sums sink into the plate, and in their place lies a very small mind that can be seen whole
   (engines/learns.js). A ball is a word it knows, and a line leads from a word to the one it says next: cream for what it knew before, blue for
   what it learned while it worked, as thick as it is sure of it. In front stand the words that are being said. What it says is brain/learner.js;
   where a word lies is drawn, with those that follow each other close together. fit: how far it has come in, 0 to 1 */

import { mix, smooth, TONES } from '../stack/parts.js';
import { plain } from './look.js';

export const TABLETS = 7, tabletAt = i => [i * 10.4 - 27, 2.2, 14];
export const learned = build => (stage, group, b) => {
  const { THREE } = stage, tiles = [], words = [], old = new Set(group.children);
  /* the plate of the lab stays as it is; its layers can sink, and its words can be others */
  let sunk = 0;
  const low = q => q && [q[0], q[1], mix(q[2], -1.6, sunk), mix(q[3], -1.5, sunk), q[4], q[5]], kept = new Map(), own = n => sunk > 0.5 && words.includes(n);
  const p = build(stage, group, { ...b, add(tone, ...q) { const n = b.add(tone, ...q); if (tone === 'wait') { tiles.push(n); kept.set(n, q.length ? q : null); } if (tone === 'memory' && !q.length) words.push(n); return n; }, box: n => kept.get(n) ?? b.box(n), set(n, q) { if (kept.has(n)) { kept.set(n, q); b.set(n, low(q)); } else if (!own(n)) b.set(n, q); }, tint(n, ...c) { if (!own(n)) b.tint(n, ...c); } });
  const made = group.children.filter(m => !old.has(m)), arcs = made.filter(m => m.geometry?.type === 'TubeGeometry'), prints = made.filter(m => m.isSprite), all = new THREE.Group(); all.visible = false; group.add(all);
  const c = new THREE.Color(), grey = new THREE.Color('#bdb9af'), cream = new THREE.Color(TONES.memory), blue = new THREE.Color(TONES.work), ball = new THREE.Color('#d8d4ca'), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), S = new THREE.Vector3(), mid = new THREE.Vector3();
  let rods = null, dots = null, of = null, firm = [], lit = [], seen = '';
  function make(mind) {
    of = mind; firm = mind.links.map(() => 0); lit = mind.at.map(() => 0); seen = '';
    rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 8), plain(THREE, '#ffffff'), mind.links.length); dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 12), plain(THREE, '#ffffff'), mind.at.length);
    for (const m of [rods, dots]) { m.frustumCulled = false; m.castShadow = m.receiveShadow = true; all.add(m); }
  }
  const spots = p.spots.map(s => s), layers = spots.filter(s => ['layers', 'looks'].includes(s.id)), web = { id: 'small', name: 'small', boxes: [[-46, 46, 0.4, 5, -19.4, 7.4]], at: [-36, 4, -12] };
  return { ...p, spots, update(t, state) {
    const { fit = 0, mind = null, still, dt = 0 } = state.web ?? {}, e = smooth(0, 1, fit);
    if (Math.abs(e - sunk) > 1e-3 || (e !== sunk && (e === 0 || e === 1))) { const was = sunk; sunk = e; for (const n of tiles) b.set(n, low(kept.get(n))); if (e > 0.5 !== !spots.includes(layers[0])) { if (e > 0.5) { for (const s of layers) spots.splice(spots.indexOf(s), 1); spots.unshift(web); } else { spots.splice(spots.indexOf(web), 1); spots.splice(1, 0, ...layers); } } if (e <= 0.5 && was > 0.5) for (const n of words) b.tint(n, 'memory'); }
    p.update(t, state);
    if (sunk >= 0.5) for (const m of arcs) Object.assign(m.material, { opacity: 0, depthWrite: false });   // the plate says anew in every picture how clear they are, and its words too
    if (sunk > 0.02) for (const m of prints) m.visible = false;
    all.visible = sunk > 0.02 && !!mind; if (!all.visible) { b.send(); return; }
    if (of?.key !== mind.key) { if (rods) { all.remove(rods, dots); rods.dispose(); dots.dispose(); } make(mind); }
    all.position.y = mix(-7, 0, sunk);
    const soft = still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / 0.3); let moved = false;
    mind.links.forEach((l, i) => { const d = l.sure - firm[i]; if (Math.abs(d) > 2e-3) { firm[i] += d * soft; moved = true; } }); mind.at.forEach((_, i) => { const d = (mind.lit.includes(i) ? 1 : 0) - lit[i]; if (Math.abs(d) > 2e-3) { lit[i] += d * Math.min(1, soft * 2.2); moved = true; } });
    if (moved || seen !== mind.key) {
      seen = mind.key;
      mind.links.forEach((l, i) => { const f = firm[i], thick = mix(0.07, 0.46, f); A.set(...mind.at[l.from]); B.set(...mind.at[l.to]); S.copy(B).sub(A); const long = S.length() || 1e-3; q4.setFromUnitVectors(up, S.divideScalar(long)); rods.setMatrixAt(i, m4.compose(mid.copy(A).add(B).multiplyScalar(0.5), q4, S.set(thick, long, thick))); rods.setColorAt(i, c.copy(grey).lerp(l.his ? blue : cream, smooth(0.05, 0.6, f))); });
      mind.at.forEach((q, i) => { const r = mix(0.95, 1.35, lit[i]); dots.setMatrixAt(i, m4.makeScale(r, r, r).setPosition(...q)); dots.setColorAt(i, c.copy(ball).lerp(blue, lit[i])); });
      for (const m of [rods, dots]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    }
    /* the words that are said: what was given lies there in cream, what it says itself comes up blue */
    if (sunk > 0.5) words.forEach((n, i) => { const w = mind.said[i], x = tabletAt(i)[0]; b.set(n, w && i < TABLETS ? [x - 4.8, x + 4.8, 0, 2.2, 10.5, 17.5] : null); if (w && i < TABLETS) b.tint(n, 'memory', 'work', w.own ? 0.55 : 0); });
    b.send();
  } };
};
