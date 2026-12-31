/* How the scenes of the cards are written, and what they are made with (kit/studio.js draws them, on a card and on the page that it opens into).

   cards/<id>.js: { look, hand, chip, ai, beyond, works }
     look      field: the card's own colour, from its top to its foot; dark: its words are light; night: so dark that ink would not be seen on it; zoom, up, tilt, turn: how its thing is
               seen; key, rim: its light; show: where the hand lies while nobody moves it
     hand      the question as a thing one can hold. chip, ai, beyond: the same question in a chip, in AI and far from chips, as its words say it (words/en/questions.js)
               each: h => (u, t, dt) => {…}: build it once with h, then set it for the hand u, 0 to 1, at the time t. It stands on the ground, within 22 of its middle
     works     what is truly worked out, by scene: u => ({ name: number }), by an engine; its names are the card's `reads` (words/en/cards.js). A scene that is not in
               `works` is drawn to compare with, and says so on the page (kit/worlds.js) */

import { word } from '../words/index.js';

export const TAU = Math.PI * 2, S = Math.sin, C = Math.cos;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rnd = seed => { let s = seed; return () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; };
/* the colours the lab has, on a field: what remembers, what works, what is hot, copper */
export const INK = '#2b2f38', GREY = '#a3a199', PALE = '#dbd7cb', WHITE = '#fcf9f1', WOOD = '#dcc590', AMBER = '#eeab3c', BLUE = '#3b74e6', HOT = '#e0561f', CU = '#c98b58', GLOW = '#e88a12';

/* one solid of its own, and many alike */
export const slab = (h, g, x, y, z, w, hi, d, col, o) => { const m = h.mesh(h.box, h.mat(col, o), g); m.position.set(x, y, z); m.scale.set(w, hi, d); return m; };
export const orb = (h, g, x, y, z, r, col, o) => { const m = h.mesh(new h.T.SphereGeometry(r, 28, 20), h.mat(col, o), g); m.position.set(x, y, z); return m; };
export const rods = (h, g, n, col, o) => h.many(h.cyl, h.mat(col, o), n, g), boxes = (h, g, n, o) => h.many(h.box, h.mat(WHITE, o ?? { rough: 0.6 }), n, g), balls = (h, g, n, o) => h.many(h.ball, h.mat(WHITE, o ?? { rough: 0.5 }), n, g);

/* a name on the thing itself, always facing the one who looks, over whatever lies before it: at its middle, each line so high. What it says comes from the words, never from here.
   Two lines where it is long: it stands under a thing, and beside another name */
export function sign(h, g, text, [x, y, z], high, col = WHITE) {
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d'), size = 56, font = `600 ${size}px Inter, system-ui, sans-serif`, all = text.split(' '), cut = all.map((_, i) => Math.max(all.slice(0, i).join(' ').length, all.slice(i).join(' ').length)), lines = text.length > 11 && all.length > 1 ? (i => [all.slice(0, i).join(' '), all.slice(i).join(' ')])(cut.lastIndexOf(Math.min(...cut.slice(1)))) : [text];
  const map = new h.T.CanvasTexture(canvas), s = new h.T.Sprite(new h.T.SpriteMaterial({ map, transparent: true, depthTest: false, toneMapped: false })), row = size * 1.2;
  const draw = () => { c.font = font; canvas.width = Math.ceil(Math.max(...lines.map(l => c.measureText(l).width))) + 8; canvas.height = Math.ceil(row * lines.length); Object.assign(c, { font, fillStyle: col, textAlign: 'center', textBaseline: 'middle' }); lines.forEach((l, i) => c.fillText(l, canvas.width / 2, row * (i + 0.5))); s.scale.set(canvas.width / size * high, canvas.height / size * high, 1); map.dispose(); map.needsUpdate = true; };
  draw(); document.fonts?.load(font).then(draw, () => {}); map.colorSpace = h.T.SRGBColorSpace; s.position.set(x, y - s.scale.y / 2, z); s.renderOrder = 9; g.add(s); return s;
}
/* one that goes with the hand: its middle is there now, and so much of it is seen, in this colour where the sign itself is white. Where there is nothing to draw on there is no sign */
export const hang = (s, at, see = 1, col = null) => { if (!s) return; s.position.set(...at); s.material.opacity = see; s.visible = see > 0.01; if (col) s.material.color.set(col); };
/* the machines beside each other, each with its name under it: words/en/cards.js, `sides` */
export const named = (id, low, sides, col = WHITE) => ({ ...sides, ...Object.fromEntries(['hand', 'chip', 'ai', 'beyond'].map(k => [k, h => { const set = sides[k](h); sign(h, h.group(), word(`cards.${id}.sides.${k}.name`), [0, low, 0], 6, col); return set; }])) });

/* h: groups, materials, meshes, and many of one kind drawn at once. home: where the next scene is built; ink: the dark of it, lighter on a dark field */
export function createTools(T, RoundedBoxGeometry) {
  const c1 = new T.Color(), c2 = new T.Color(), v1 = new T.Vector3(), v2 = new T.Vector3(), up = new T.Vector3(0, 1, 0), fwd = new T.Vector3(0, 0, 1), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Quaternion();
  const h = {
    T, home: null, ink: INK, box: new RoundedBoxGeometry(1, 1, 1, 1, 0.05), ball: new T.SphereGeometry(0.5, 18, 14), cyl: new T.CylinderGeometry(0.5, 0.5, 1, 18),
    group: (to = h.home) => { const g = new T.Group(); to.add(g); return g; },
    mesh: (geo, mat, to = h.home) => { const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = !mat.transparent; to.add(m); return m; },
    /* glow: it shines, in this colour; own: each of many in its own, the redder the more; see: how much of it is seen, for glass; two: it has an inside */
    mat(color, { rough = 0.85, metal = 0, glow = null, see = null, two = false, own = false } = {}) {
      const m = new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, side: two ? T.DoubleSide : T.FrontSide });
      if (glow) { m.emissive = new T.Color(glow); m.emissiveIntensity = own ? 1 : 0.75; }
      if (see !== null) { m.transparent = true; m.opacity = see; }
      if (own) m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vColor.rgb * smoothstep(0.05, 0.75, vColor.r - vColor.b) * 0.42;'); };
      return m;
    },
    blend: (a, b, t) => c1.set(a).lerp(c2.set(b), t).clone(),
    /* put(i, middle, size, turn, colour): one of them; rod(i, from, to, thick); aim(i, at, toward, size, colour); done(n): so many are drawn */
    many(geo, mat, n, to = h.home) {
      const m = new T.InstancedMesh(geo, mat, n), base = mat.color.clone(); m.frustumCulled = false; m.castShadow = m.receiveShadow = !mat.transparent; to.add(m); mat.color.set('#ffffff'); for (let i = 0; i < n; i++) m.setColorAt(i, base);
      return {
        put(i, p, s = [1, 1, 1], r = null, col = null, order = 'XYZ') { if (r) q.setFromEuler(e.set(r[0], r[1], r[2], order)); m.setMatrixAt(i, m4.compose(v1.set(...p), r ? q : one, v2.set(...s))); m.setColorAt(i, col ? c1.set(col) : base); },
        rod(i, a, b, w) { v2.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = v2.length() || 1e-3; q.setFromUnitVectors(up, v2.divideScalar(l)); m.setMatrixAt(i, m4.compose(v1.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, v2.set(w, l + w * 0.6, w))); },
        aim(i, a, b, s, col) { v2.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); q.setFromUnitVectors(fwd, v2); m.setMatrixAt(i, m4.compose(v1.set(...a), q, v2.set(s, s, s))); m.setColorAt(i, col); },
        done(k = n) { m.count = k; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
      };
    }
  };
  return h;
}
