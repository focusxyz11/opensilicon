/* The kit's boxes: every solid part of every place is a box of some material, drawn as one instanced mesh a
   material. A box has the same small rounded edge whatever its size, so an edge catches the light as a real edge
   does: it is drawn from a rounded unit cube whose core is stretched to the box and whose rounding keeps its radius
   (bevel, in nm). At Real a material also has a little grain: no real surface is one flat colour. A place names a
   material; how it looks comes from the level's style (kit/styles.js), applied here once for every place. A style
   may give a material's flanks their own colour (`side`), as for a copper wire in its liner.
   Any box may carry heat, 0 to 1 (warm). While heat is followed it shows in the heat's own colours, pale to deep, the
   same in every place and at every level.
   And any box may rest, 0 to 1 (rest): where a level shows what things are made of or how they work, what is not meant
   just now goes pale, so that one thing at a time has colour. */

import { MATERIALS, HEATS, ACCENT, hexToRgb } from './styles.js';

/* many small equal things tire the eye: the fewer pixels lie between two of them, the more their flanks take the colour
   of their tops, and what is too fine to be seen one by one becomes one quiet surface */
export function calm(look, px, pale) {
  const t = Math.min(1, Math.max(0, (34 - px) / 27)), fine = t * t * (3 - 2 * t);
  look.userData.side.lerp(look.color, 0.8 * fine);
  for (const c of [look.color, look.userData.side]) c.lerp(pale, 0.28 * fine);
}

/* what carries the supply is blue and shines a little, the more the higher the voltage (power, 0 to 1); grey without one */
export function lamps(THREE, kit) {
  const accent = new THREE.Color(ACCENT), out = new THREE.Color('#8b8f98');
  return {
    litLook() { const m = kit.copy('copper'); m.transparent = true; m.emissive = accent.clone(); return m; },
    light(m, power) { m.color.copy(out).lerp(accent, power).multiplyScalar(0.8 - 0.3 * power); m.userData.side.copy(m.color); m.emissive.copy(accent); m.emissiveIntensity = 0.28 * power; m.metalness = 0; m.roughness = 0.5; }
  };
}

/* the heat's colours as the shader wants them: linear light */
const linear = hex => `vec3(${hexToRgb(hex).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).toFixed(4)).join(', ')})`;

const NOISE = `uniform float uGrain; uniform vec3 uSide; varying vec3 vAt; varying float vUp; varying float vHeat; varying float vOwn; varying float vRest; uniform float uRest; uniform vec3 uPale; uniform float uHeat; uniform float uBeat;
vec3 heatTone(float h) { return h < 0.55 ? mix(${linear(HEATS[0])}, ${linear(HEATS[1])}, h / 0.55) : mix(${linear(HEATS[1])}, ${linear(HEATS[2])}, (h - 0.55) / 0.45); }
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
  const bevel = { value: 0.4 }, grain = { value: 1 }, heat = { value: 0 }, resting = { value: 0 }, pale = { value: new THREE.Color() }, beat = { value: 0 };
  const shape = shader => {
    shader.uniforms.uBevel = bevel;
    shader.vertexShader = 'attribute vec3 aCore;\nattribute vec3 iHalf;\nattribute vec3 iAt;\nattribute float iHeat;\nattribute float iRest;\nuniform float uBevel;\nvarying vec3 vAt;\nvarying float vUp;\nvarying float vHeat;\nvarying float vOwn;\nvarying float vRest;\n' + shader.vertexShader
      .replace('#include <begin_vertex>', 'float rr = min(uBevel, 0.45 * min(iHalf.x, min(iHalf.y, iHalf.z)));\nvec3 transformed = aCore * (iHalf - rr) + normal * rr + iAt;\nvAt = transformed;\nvUp = normal.y;\nvHeat = iHeat;\nvRest = iRest;\nvOwn = fract(sin(dot(iAt.xz, vec2(0.0129898, 0.078233))) * 43758.5453);');
  };
  const surface = side => shader => {
    shape(shader);
    shader.uniforms.uGrain = grain;
    shader.uniforms.uSide = { value: side };
    shader.uniforms.uHeat = heat;
    shader.uniforms.uBeat = beat;
    shader.uniforms.uRest = resting;
    shader.uniforms.uPale = pale;
    shader.fragmentShader = NOISE + shader.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 flank = uSide;\n#ifdef USE_COLOR\nflank *= vColor.rgb;\n#endif\ndiffuseColor.rgb = mix(flank, diffuseColor.rgb, smoothstep(0.3, 0.7, abs(vUp)));\nfloat grainAt = vnoise(vAt * 0.8) * 0.5 + vnoise(vAt * 2.6) * 0.5;\ndiffuseColor.rgb *= 1.0 + uGrain * 0.17 * (grainAt - 0.5);\nfloat still = uRest * vRest;\ndiffuseColor.rgb = mix(diffuseColor.rgb, uPale * (0.7 + 0.2 * dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), 0.92 * still);\nfloat hot = uHeat * smoothstep(0.0, 0.34, vHeat);\ndiffuseColor.rgb = mix(diffuseColor.rgb, heatTone(vHeat) * (0.82 + 0.18 * abs(vUp)), 0.94 * hot);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1.0 - still;\ntotalEmissiveRadiance += heatTone(vHeat) * hot * vHeat * (0.3 + 0.1 * sin(uBeat * 2.2 + vOwn * 6.283));')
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
    g.setAttribute('iHeat', new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
    g.setAttribute('iRest', new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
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

  /* how hot each box of a mesh is, 0 to 1: f(i) */
  function warm(m, f) { const h = m.geometry.attributes.iHeat; for (let i = 0; i < h.array.length; i++) h.array[i] = f(i); h.needsUpdate = true; }

  /* and how much each rests, 0 to 1: f(i) */
  function rest(m, f) { const h = m.geometry.attributes.iRest; for (let i = 0; i < h.array.length; i++) h.array[i] = f(i); h.needsUpdate = true; }

  const paint = (m, s) => { m.color.setRGB(s.color[0], s.color[1], s.color[2], THREE.SRGBColorSpace); m.userData.side.setRGB(s.side[0], s.side[1], s.side[2], THREE.SRGBColorSpace); m.roughness = s.rough; m.metalness = s.metal; };
  /* the look of every material at the current mix of levels; `fine`: 1 close up, 0 where grain would only shimmer */
  function applyStyle(style, fine = 1) {
    for (const name of MATERIALS) paint(materials[name], style.materials[name]);
    for (const c of copies) paint(c.material, style.materials[c.name]);
    grain.value = style.grain * fine;
    resting.value = style.rest;
    pale.value.setRGB(style.sky[0], style.sky[1], style.sky[2], THREE.SRGBColorSpace);
  }
  function copy(name) { const material = make(); copies.push({ name, material }); return material; }

  return { materials, mesh, set, sent, warm, rest, applyStyle, copy, bevel, heat, beat };
}
