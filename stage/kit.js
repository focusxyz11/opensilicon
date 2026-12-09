/* The kit: materials and shapes every picture in the world is made of, so everything looks like one world. A
   material is named by its palette colour (`kit.mat('metal')`), never a colour of its own: when night turns to day
   every material is repainted from the tokens. Look: a lit, softly shadowed diorama of rounded solids, matte paint,
   a little metal, glass that glows at night. From the old repo's src/v2/kit3d.js. */

export function createKit(THREE, palette, RoundedBoxGeometry) {
  const MATS = new Map();
  const GEO = new Map();

  /* a material by palette name and kind; cached, so the same name and kind is one shared material */
  function make(key, kind, o = {}) {
    const id = key + ':' + kind + ':' + JSON.stringify(o);
    if (!MATS.has(id)) {
      const base = { matte: { roughness: 0.72, metalness: 0.02 }, metal: { roughness: 0.32, metalness: 0.75 },
        glass: { roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.45 }, glow: { roughness: 0.4 } }[kind];
      const m = new THREE.MeshStandardMaterial(Object.assign({}, base, o));
      m.userData.paint = { key, kind, intensity: o.emissiveIntensity ?? 1 };
      MATS.set(id, m);
      tint(m);
    }
    return MATS.get(id);
  }
  function tint(m) {
    const P = palette(), { key, kind, intensity } = m.userData.paint;
    if (!P[key]) throw new Error(`no world colour --w-${key} in assets/tokens.css`);
    m.color.copy(P[key]);
    if (kind === 'glow') { m.emissive.copy(P[key]); m.emissiveIntensity = intensity * (0.35 + 0.65 * P.glow); }
  }

  /* a rounded box, cached by its sizes */
  const rbox = (w, h, d, r, n = 2) => {
    const k = [w, h, d, r, n].join();
    if (!GEO.has(k)) GEO.set(k, new RoundedBoxGeometry(w, h, d, n, Math.min(r, w / 2, h / 2, d / 2)));
    return GEO.get(k);
  };

  return {
    mat: (key, o) => make(key, 'matte', o),
    metal: (key, o) => make(key, 'metal', o),
    glass: (key, o) => make(key, 'glass', o),
    glow: (key, intensity = 1, o = {}) => make(key, 'glow', Object.assign({ emissiveIntensity: intensity }, o)),
    repaint() { for (const m of MATS.values()) tint(m); },

    /* a rounded box standing on y = 0 of its own frame, placed at (x, y, z) */
    box(parent, w, h, d, material, x = 0, y = 0, z = 0, r = 0.08, o = {}) {
      const m = new THREE.Mesh(r > 0 ? rbox(w, h, d, r, o.segs) : new THREE.BoxGeometry(w, h, d), material);
      m.position.set(x, y + h / 2, z); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false;
      parent.add(m); return m;
    },
    cyl(parent, rTop, rBot, h, material, x = 0, y = 0, z = 0, seg = 32, o = {}) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), material);
      m.position.set(x, y + h / 2, z); m.castShadow = o.cast !== false; m.receiveShadow = true;
      parent.add(m); return m;
    },
    group(parent, x = 0, y = 0, z = 0, ry = 0) {
      const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g;
    },
    /* a flat shape on the ground from an outline [[x, z], ...] at height y; o.depth extrudes it */
    flat(parent, pts, material, y = 0.01, o = {}) {
      const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
      const g = o.depth ? new THREE.ExtrudeGeometry(s, { depth: o.depth, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelSegments: 3 }) : new THREE.ShapeGeometry(s, 12);
      const m = new THREE.Mesh(g, material); m.rotation.x = -Math.PI / 2; m.position.y = y;
      m.receiveShadow = true; m.castShadow = !!o.depth;
      parent.add(m); return m;
    },
    /* a smooth closed outline through the points (coasts, fields) */
    blob(pts, n = 160) {
      const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
      return c.getPoints(n).map(p => [p.x, p.z]);
    },
    /* a ribbon along a path [[x, z], ...] at height y (roads, wires) */
    ribbon(parent, path, width, material, y = 0.02, closed = false) {
      const c = new THREE.CatmullRomCurve3(path.map(([x, z]) => new THREE.Vector3(x, y, z)), closed, 'centripetal');
      const pts = c.getSpacedPoints(Math.max(16, path.length * 24)), pos = [], idx = [];
      pts.forEach((p, i) => {
        const t = c.getTangentAt(Math.min(1, i / (pts.length - 1))), n = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(width / 2);
        pos.push(p.x + n.x, y, p.z + n.z, p.x - n.x, y, p.z - n.z);
        if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, material); m.receiveShadow = true; parent.add(m);
      return { mesh: m, curve: c };
    },
    clamp, smooth, ease, rnd
  };
}

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
/* a seeded random number in [0, 1) */
export const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
