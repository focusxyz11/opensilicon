/* Materials by role, never by colour (CONTRIBUTING.md, "One level, one style"). A place asks for a material by the
   role a part plays ('silicon', 'gate', 'copper'...) and its kind; the style set at the current level says how that
   role looks, and repaint() restyles every material as the level dial eases, so one object changes look without a
   cut. Kinds: solid, metal, glass, flow (what moves: electrons, heat, signals, the same at every level). From the old
   repo's src/v2/kit3d.js, by way of before-zero's stage/kit.js. */

const KINDS = {
  solid: { roughness: 0.62, metalness: 0.04 },
  metal: { roughness: 0.28, metalness: 0.9 },
  glass: { roughness: 0.08, metalness: 0.1 },
  flow: { roughness: 0.4, metalness: 0 }
};
const lerp = (a, b, t) => a + (b - a) * t;

export function createMaterials(THREE) {
  const made = new Map();
  let style = null, flows = null;

  const ink = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });

  function paint(m) {
    const { role, kind } = m.userData;
    const colour = kind === 'flow' ? flows[role] : style.roles[role];
    if (!colour) throw new Error(`no colour for "${role}" (${kind}) in kit/styles.js`);
    const k = KINDS[kind], finish = style.surface.finish;
    m.color.set(colour);
    m.roughness = lerp(style.surface.roughness, k.roughness, finish);
    m.metalness = lerp(style.surface.metalness, k.metalness, finish);
    if (kind === 'glass') m.opacity = lerp(0.8, 0.42, finish);
    if (kind === 'flow') { m.emissive.set(colour); m.emissiveIntensity = 0.25 + style.glow * 1.4; }
  }

  return {
    /* the material for a role; one shared material per role and kind */
    get(role, kind = 'solid') {
      if (!KINDS[kind]) throw new RangeError(`unknown kind "${kind}"`);
      const key = role + ':' + kind;
      if (!made.has(key)) {
        const m = new THREE.MeshStandardMaterial(kind === 'glass' ? { transparent: true, depthWrite: false } : {});
        m.userData = { role, kind };
        made.set(key, m);
        if (style) paint(m);
      }
      return made.get(key);
    },
    /* the outline every shape can carry: strong at a level drawn in ink, gone at a level that keeps the surface */
    ink,
    repaint(s, f) {
      style = s; flows = f;
      for (const m of made.values()) paint(m);
      ink.color.set(s.ink.color);
      ink.opacity = s.ink.line;
      ink.visible = s.ink.line > 0.02;
    }
  };
}
