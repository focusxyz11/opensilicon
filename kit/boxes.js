/* The kit's boxes: every solid part of every place is a box of some material, drawn as one instanced mesh a
   material. A box has the same small rounded edge whatever its size, so an edge catches the light as a real edge
   does: it is drawn from a rounded unit cube whose core is stretched to the box and whose rounding keeps its radius
   (bevel, in nm). At Real a material also has a little grain: no real surface is one flat colour. A place names a
   material; how it looks comes from the level's style (kit/styles.js), applied here once for every place. A style
   may give a material's flanks their own colour (`side`), as for a copper wire in its liner. */

import { MATERIALS } from './styles.js';

const NOISE = `uniform float uGrain; uniform vec3 uSide; varying vec3 vAt; varying float vUp;
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float vnoise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
`;

export function createBoxes(stage) {
  const { THREE, RoundedBoxGeometry } = stage;
  const round = new RoundedBoxGeometry(1, 1, 1, 1, 0.25);   // one facet an edge: at a pixel or two wide, a rounder edge looks the same and costs three times the triangles
  {
    const p = round.attributes.position, n = round.attributes.normal, core = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) for (let k = 0; k < 3; k++) core[i * 3 + k] = (p.array[i * 3 + k] - n.array[i * 3 + k] * 0.25) / 0.25;
    round.setAttribute('aCore', new THREE.BufferAttribute(core, 3));
  }
  const bevel = { value: 0.4 }, grain = { value: 1 };
  const shape = shader => {
    shader.uniforms.uBevel = bevel;
    shader.vertexShader = 'attribute vec3 aCore;\nattribute vec3 iHalf;\nattribute vec3 iAt;\nuniform float uBevel;\nvarying vec3 vAt;\nvarying float vUp;\n' + shader.vertexShader
      .replace('#include <begin_vertex>', 'float rr = min(uBevel, 0.45 * min(iHalf.x, min(iHalf.y, iHalf.z)));\nvec3 transformed = aCore * (iHalf - rr) + normal * rr + iAt;\nvAt = transformed;\nvUp = normal.y;');
  };
  const surface = side => shader => {
    shape(shader);
    shader.uniforms.uGrain = grain;
    shader.uniforms.uSide = { value: side };
    shader.fragmentShader = NOISE + shader.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(uSide, diffuseColor.rgb, smoothstep(0.3, 0.7, abs(vUp)));\nfloat grainAt = vnoise(vAt * 0.8) * 0.5 + vnoise(vAt * 2.6) * 0.5;\ndiffuseColor.rgb *= 1.0 + uGrain * 0.17 * (grainAt - 0.5);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * (1.0 + uGrain * 0.8 * (grainAt - 0.5)), 0.05, 1.0);');
  };
  /* a material of the kit's kind: the shared one for a name, or a copy a place may fade on its own */
  const make = () => { const m = new THREE.MeshStandardMaterial(); m.userData.side = new THREE.Color(); m.onBeforeCompile = surface(m.userData.side); return m; };
  const materials = Object.fromEntries(MATERIALS.map(name => [name, make()]));
  const copies = [];

  /* `count` boxes of one material, added to `group`; `shadow`: whether they cast one */
  function mesh(group, count, material, shadow = true) {
    const g = round.clone();
    g.setAttribute('iHalf', new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('iAt', new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3));
    const m = new THREE.InstancedMesh(g, material, count);
    if (shadow) {
      /* its shadow can thin out as the boxes fade (shade: 1 full, 0 none): the light sees only some of its dots */
      const shade = { value: 1 };
      m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
      m.customDepthMaterial.onBeforeCompile = shader => {
        shape(shader);
        shader.uniforms.uShade = shade;
        shader.fragmentShader = 'uniform float uShade;\n' + shader.fragmentShader
          .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) >= uShade) discard;');
      };
      m.userData.shade = shade;
    }
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.frustumCulled = false;
    group.add(m);
    return m;
  }

  /* box i of a mesh: [x0, x1, y0, y1, z0, z1], or null for none */
  function set(m, i, b) {
    const half = m.geometry.attributes.iHalf.array, at = m.geometry.attributes.iAt.array, o = i * 3;
    if (!b) { half[o] = half[o + 1] = half[o + 2] = 0; return; }
    for (let k = 0; k < 3; k++) { half[o + k] = (b[k * 2 + 1] - b[k * 2]) / 2; at[o + k] = (b[k * 2 + 1] + b[k * 2]) / 2; }
  }
  const sent = m => { m.geometry.attributes.iHalf.needsUpdate = m.geometry.attributes.iAt.needsUpdate = true; };

  const paint = (m, s) => { m.color.setRGB(s.color[0], s.color[1], s.color[2], THREE.SRGBColorSpace); m.userData.side.setRGB(s.side[0], s.side[1], s.side[2], THREE.SRGBColorSpace); m.roughness = s.rough; m.metalness = s.metal; };
  /* the look of every material at the current mix of levels; `fine`: 1 close up, 0 where grain would only shimmer */
  function applyStyle(style, fine = 1) {
    for (const name of MATERIALS) paint(materials[name], style.materials[name]);
    for (const c of copies) paint(c.material, style.materials[c.name]);
    grain.value = style.grain * fine;
  }
  function copy(name) { const material = make(); copies.push({ name, material }); return material; }

  return { materials, mesh, set, sent, applyStyle, copy, bevel };
}
