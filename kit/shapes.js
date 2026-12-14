/* The shapes every place is built from, so every place is made the same way: rounded boxes, cylinders, spheres and
   groups, each with an outline that the level's ink shows or hides. A shape takes a material from the kit (by role),
   never a colour. Sizes are in the place's own units; a box stands on its bottom face. From before-zero's
   stage/kit.js. */

export function createShapes(THREE, RoundedBoxGeometry, materials) {
  const geometries = new Map();
  const cached = (key, make) => {
    if (!geometries.has(key)) geometries.set(key, make());
    return geometries.get(key);
  };
  const outline = (mesh, geometry) => {
    const edges = cached('edges:' + geometry.uuid, () => new THREE.EdgesGeometry(geometry, 30));
    const line = new THREE.LineSegments(edges, materials.ink);
    line.raycast = () => {};
    mesh.add(line);
    return mesh;
  };
  const place = (parent, mesh, [x, y, z], o) => {
    mesh.position.set(x, y, z);
    mesh.castShadow = o.cast ?? !mesh.material.transparent;   // see-through parts cast no shadow
    mesh.receiveShadow = true;
    if (o.name) mesh.name = o.name;
    if (o.outline !== false) outline(mesh, mesh.geometry);
    parent.add(mesh);
    return mesh;
  };

  return {
    group(parent, [x, y, z] = [0, 0, 0], name) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      if (name) g.name = name;
      parent.add(g);
      return g;
    },
    /* a box [w, h, d] whose bottom face sits at y; r rounds its edges */
    box(parent, [w, h, d], [x, y, z], material, o = {}) {
      const r = Math.min(o.r ?? 0, w / 2, h / 2, d / 2);
      const geometry = cached(`box:${w}:${h}:${d}:${r}`, () =>
        r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d));
      return place(parent, new THREE.Mesh(geometry, material), [x, y + h / 2, z], o);
    },
    /* an upright cylinder of radius r and height h whose bottom sits at y */
    cylinder(parent, r, h, [x, y, z], material, o = {}) {
      const geometry = cached(`cyl:${r}:${h}`, () => new THREE.CylinderGeometry(r, r, h, o.segments ?? 32));
      return place(parent, new THREE.Mesh(geometry, material), [x, y + h / 2, z], o);
    },
    sphere(parent, r, [x, y, z], material, o = {}) {
      const geometry = cached(`sphere:${r}`, () => new THREE.SphereGeometry(r, 20, 14));
      return place(parent, new THREE.Mesh(geometry, material), [x, y, z], { ...o, outline: o.outline ?? false });
    },
    outline
  };
}
