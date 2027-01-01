/* The plate of the Mind: words in a row, each with its layers of sums behind it. The last one looks back at all the others, some more
   than others, and the next word comes out of it. What it has learned lies in those layers: with coarser numbers (set.bits) each
   gets as much thinner, and all that lies on them comes down. The air between keeps a little more, to tell them apart.

   What it writes is a short text of our own that closes into itself (words in words/en/mind.js). One word takes one beat: the last word
   looks back, its layers light up one by one, the next word comes down and lies there to be read; then the row moves up by one, and the next is worked out.
   Rounded numbers let it say another word now and then: for each word there is one, chosen beforehand, and `other` says when its turn is, as often as was
   measured (engines/fine.js), every eighth or so at 2 bits. The same words at the same places every time, and a finer mind never misses where a coarser one does not.
   Where something is wrong with the machine one word of the text is a strange one (strange; lab/cases.js, words/en/cases.js), which fits nothing. Such a word has a line under it, and where it is what is wrong it is red, as what is said of it. The words are drawn in the picture, on their tiles, all as large as lets the widest fit, and only where the plate lies open alone.
   On a phone there are fewer columns and wider tiles, so that the words can be read there too. */

import { INK } from '../../kit/styles.js';
import { mix, smooth } from '../stack/parts.js';
import { createCaller } from './caller.js';
import fine, { BITS } from '../../engines/fine.js';
import { runEngine } from '../../engines/contract.js';
import { word } from '../../words/index.js';

/* the text, by the keys of its words, and how much each is looked at. `at` a beat the row holds as many words as there are columns, from the at-th on */
export const TEXT = 'abcdefghijklmn', WEIGHS = [0.1, 0.95, 0.1, 0.55, 0.1, 0.35, 0.55, 0.95, 0.35, 0.1, 0.8, 0.8, 0.1, 0.55];
export const WRITES = 3.4, MOVES = 1.1, BEAT = WRITES + MOVES;   // seconds
/* whether the n-th word it writes is another at so many bits: every word has a height between 0 and 1, spread as evenly as can be, and is another where the share reaches it */
const GOLDEN = (Math.sqrt(5) - 1) / 2, shares = Object.fromEntries(BITS.map(bits => [bits, runEngine(fine, { bits }).values.off / 100]));
export const other = (n, bits) => ((n - 3) * GOLDEN + 0.02) - Math.floor((n - 3) * GOLDEN + 0.02) < (shares[bits] ?? 0);

/* words that lie in the picture and face the visitor: put(i, text, lined, x, y, z, w) for each of n, true where a line can be seen; lined: null, or the colour of its line, and of the word where that is not ink; fit(wide, most): the room each has, and how high its letters are at the most */
const WRONG = '#b83a12', INK_PX = 48;   // the red of what is said of it (--heat, kit/style.css); how fine they are drawn
export function createPrint(THREE, group, n) {
  if (typeof document === 'undefined') return { ease() {}, fit() {}, put: (i, text, lined, x, y, z, w) => !!lined && w > 0.5 };   // the tests have no page to draw on
  const made = new Map(), pen = document.createElement('canvas').getContext('2d'), font = `400 ${INK_PX}px 'Instrument Serif', Georgia, serif`;
  let high = 0, clear = 0, wide = 9, most = 3;
  const long = text => { pen.font = font; return pen.measureText(text).width / INK_PX; };
  const print = (text, lined) => {
    const key = `${lined}${text}`;
    if (!made.has(key)) {
      const c = document.createElement('canvas'), g = c.getContext('2d'), w = long(text) * INK_PX;
      c.width = Math.ceil(w) + 12; c.height = INK_PX * 1.5;
      g.font = font; g.fillStyle = g.strokeStyle = lined || INK; g.lineWidth = 2; g.lineJoin = 'round'; g.textBaseline = 'middle'; g.fillText(text, 6, c.height * 0.48); g.strokeText(text, 6, c.height * 0.48);
      if (lined) g.fillRect(6, c.height * 0.8, w, 5);
      const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.minFilter = THREE.LinearMipmapNearestFilter;
      made.set(key, { map, w: c.width / INK_PX, h: c.height / INK_PX });
    }
    return made.get(key);
  };
  const again = () => { made.forEach(m => m.map.dispose()); made.clear(); high = 0; };
  document.fonts?.load(font).then(again, () => {});   // its own letters may come a moment later
  /* in the pile they would be too small to read: there other plates are in view beside this one */
  const alone = () => !group.parent?.children.some(g => g !== group && g.isGroup && g.visible), sprites = Array.from({ length: n }, () => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    m.renderOrder = 1; m.visible = false;
    group.add(m);
    return m;
  });
  return {
    fit(room, large) { wide = room; most = large; high = 0; },
    ease(soft) { clear = alone() ? clear + (1 - clear) * soft : 0; },
    put(i, text, lined, x, y, z, w) {
      const m = sprites[i], { map, w: a, h: b } = print(text, lined);
      high ||= Math.min(most, wide / Math.max(...[...TEXT].flatMap(k => [long(word(`mind.words.${k}`)), long(word(`mind.others.${k}`))])));
      if (m.material.map !== map) { if (!m.material.map) m.material.needsUpdate = true; m.material.map = map; }
      m.position.set(x, y, z); m.scale.set(a * high, b * high, 1); m.material.opacity = w * clear; m.visible = w * clear > 0.01;
      return !!lined && w * clear > 0.5;
    }
  };
}

/* The plate for a wide page and for a phone: n columns, `step` apart, of which the last lies at END; out: the next word comes out so much further than the others, clear of the
   frame of the layer below; half: half as wide as a tile; large: how high letters may be; held, looks: x where the knob on the layers and the name of the looks stand, so
   that neither comes to lie on a word or on the other */
const MOST = 8, END = 40.6, SLAB = 4.2, WIDE = { n: MOST, step: 11.6, half: 5, out: 4, large: 3.1, held: -29, looks: 5.8 }, NARROW = { n: 5, step: 20.3, half: 8.6, out: 5.5, large: 4.6, held: -40.6, looks: 10 };
const ODD = 7;   // the word of the text that a strange one stands for: “far too narrow,”
const OFF = 0.3;   // its looks are over before its last pile leaves for the machine (places/lands/)
const layNow = () => ((globalThis.innerWidth ?? 1e4) <= 900 ? NARROW : WIDE);
/* a thing as long as the plate cannot be looked at closely as a whole, for then it would get smaller: it stands forward piece beside piece, cut between two columns at `ends`,
   and the view goes to the piece that was meant (kit/near.js); of the layers
   and the looks it is always the last part (now), where the work is: so none of what stands forward runs on under the list of layers */
const cutAt = (ends, [x0, x1, ...rest]) => [x0, ...ends.filter(e => e > x0 && e < x1), x1].flatMap((a, i, l) => (i < l.length - 1 ? [[a, l[i + 1], ...rest]] : []));
export function mind(stage, group, b) {
  const { THREE } = stage, x = i => END - (lay.n - 1 - i) * lay.step, floors = 6, works = Array(floors).fill(0), tiles = [], words = [], air = k => mix(0.12, 0.55, k), level = (f, k) => air(k) - 0.05 + f * (k + air(k)), topAt = k => level(floors, k) - air(k) + 0.25;
  let lay = WIDE;
  for (let i = 0; i < MOST; i++) { words.push(b.add('memory')); for (let f = 0; f < floors; f++) tiles.push(b.add('wait')); }
  /* the machine it all runs on, small, at the foot of the word that is being worked out: the plate below, seen from here */
  const own = 0.11, at = [END, 0, 7.8], put = (tone, x0, x1, y1, z0, z1, y0 = 0) => b.add(tone, at[0] + x0 * own, at[0] + x1 * own, y0, y1, at[2] + z0 * own, at[2] + z1 * own);
  let chip = 0;
  put('board', -47, 47, 0.16, -20, 20);
  for (const cx of [-25, -10, 5, 20]) for (const cz of [-9.6, 9.6]) if (cx === -10 && cz > 0) { put('memory', cx - 5.4, cx + 5.4, 0.4, cz - 4.6, cz + 4.6, 0.16); chip = put('work', cx - 1.9, cx + 1.9, 0.5, cz - 4.6, cz + 4.6, 0.16); } else put('spacer', cx - 5.6, cx + 5.6, 0.95, cz - 5.6, cz + 5.6, 0.16);
  put('dark', -45.5, -35, 0.7, -19.4, 19.4, 0.16);
  put('contact', 30, 37, 0.55, -17, 17, 0.16);
  /* how much the last word looks at each of the others: as thick as that word weighs, wherever it lies */
  const top = topAt(1), tubes = new Map(), tube = (i, w) => {
    const key = `${lay.n} ${i} ${w}`, high = top + 3.2 + (lay.n - 1 - i) * 1.15, p = (u, y) => new THREE.Vector3(mix(END, x(i), u), y, -4.5);
    if (!tubes.has(key)) tubes.set(key, new THREE.TubeGeometry(new THREE.CubicBezierCurve3(p(0, top), p(0.12, high), p(0.88, high), p(1, top)), 40, 0.13 + 0.5 * w, 10));
    return tubes.get(key);
  };
  const arcs = Array.from({ length: MOST - 1 }, (_, i) => {
    const m = new THREE.Mesh(tube(i, WEIGHS[i]), new THREE.MeshStandardMaterial({ color: '#f0642f', emissive: '#f0642f', emissiveIntensity: 0.3, roughness: 0.7, transparent: true }));
    m.castShadow = false;
    group.add(m);
    return m;
  });
  const caller = createCaller(b, [END + WIDE.half, 0, 14 + WIDE.out]), print = createPrint(THREE, group, MOST);   // whoever they are for, beside the plate (lab/needs.js)
  b.done();
  let hand = null, first = -1;   // how thick a hand holds them; the word the row begins with, counted from the very first
  const lies = Array.from({ length: MOST }, () => ({ n: -1, is: false, w: 1 }));   // what is seen on each tile: which word, whether it is the other one, and how clearly
  let away = 0, lent = 0, late = 0;   // how far the last pile has gone to the machine; whether it is still on its way; and how long the plate has waited for it
  let asked = 0, kept = 0;   // the looks are looked at closely, which asks for their boxes in every picture (now); and how far they stay whole for that
  let line = false;   // whether a word that can be read just now has a line under it: only then it is spoken of (lab/sliders.js)
  let thick = 1, now = top;   // how thick a layer is, and how high all of them lie
  function lie(k) {
    now = topAt(k);
    tiles.forEach((n, i) => { const c = Math.floor(i / floors), y = level(i % floors, k); b.set(n, c < lay.n ? [x(c) - SLAB, x(c) + SLAB, y, y + k, -14, 5] : null); });
    for (const m of arcs) m.position.y = now - top;
  }
  function layOut(to) { lay = to; first = -1; print.fit(2 * lay.half - 0.5, lay.large); tiles.forEach(n => b.tint(n, 'wait')); arcs.forEach((m, i) => { m.visible = i < lay.n - 1; }); lies.forEach((l, j) => { l.n = -1; if (j >= lay.n) { b.set(words[j], null); print.put(j, '', '', 0, 0, 0, 0); } }); lie(thick); }
  layOut(layNow());
  const thirds = [-11.6, 11.6];   // between two columns, on a wide page and on a phone
  return {
    update(t, { set: { bits = 16 } = {}, need = null, strange = false, dt = 0, still } = {}) {
      if (lay !== layNow()) layOut(layNow());
      const to = hand ?? bits / 16;
      if (thick !== to) { thick += (to - thick) * (still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / (hand === null ? 0.24 : 0.05))); if (Math.abs(to - thick) < 1e-3) thick = to; lie(thick); }
      if (lent) lent--; else away = 0;
      { const s = (((t - late) % BEAT) + BEAT) % BEAT / WRITES; if (away && !still && (s < 0.7 || (s > 0.84 && s < 1))) late += dt; t -= late; }   // no word is left hanging in the air
      const beat = Math.floor(t / BEAT), s = t - beat * BEAT, u = Math.min(1, s / WRITES), up = still ? 0 : smooth(0, 1, (s - WRITES) / MOVES), i = lay.n - 1, soft = still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / 0.12);
      if (first !== beat) { first = beat; arcs.slice(0, i).forEach((m, k) => { m.geometry = tube(k, WEIGHS[(beat + k) % TEXT.length]); }); }
      kept += ((asked > 0 ? 1 : 0) - kept) * soft; asked = Math.max(0, asked - 1);
      /* with less motion nothing goes on: all of one beat is there to be seen */
      arcs.forEach((m, k) => { const at = 0.06 + 0.07 * k, on = still ? 1 : Math.max(kept, smooth(at, at + 0.06, u) * (1 - smooth(0.62, 0.72, u))); m.material.opacity = (0.2 + 0.8 * on) * (still ? 1 : smooth(0, 0.05, u) * (1 - smooth(0, 0.3, up))) * (1 - smooth(0.12, OFF, away)); m.material.depthWrite = m.material.opacity > 0.5; });   // a faint one does not hide what lies under it, nor stand forward for it
      for (let f = 0; f < floors; f++) { const at = 0.1 + f * 0.1; b.tint(tiles[i * floors + f], 'wait', 'work', works[f] = still ? 1 : smooth(at, at + 0.07, u) * (1 - smooth(0, 0.3, up))); }
      b.tint(chip, 'wait', 'work', 1 - smooth(0, OFF, away));   // blue again once the pile is in it: one thing at a time
      /* the words: the last of the row has come down from its layers, and all of them move up by one; the oldest goes down into the plate */
      const out = still ? 1 : smooth(0.7, 0.84, u), high = (now - 0.5) * (1 - out);
      print.ease(soft); line = false;
      lies.slice(0, lay.n).forEach((l, j) => {
        const n = beat + j, is = strange ? n % TEXT.length === ODD && 'odd' : other(n, bits), key = TEXT[n % TEXT.length], at = x(j) - (j ? lay.step : 3) * up, z = 14 + (j === i ? lay.out * (1 - up) : 0), y = j === i ? high : 0, tall = j ? 2.2 : 2.2 * (1 - smooth(0.1, 0.9, up)), there = j < i || still || u > 0.7;
        if (l.n !== n) Object.assign(l, { n, is: l.n < 0 ? is : lies[j + 1]?.is ?? is, w: 1 });
        l.w += ((l.is === is ? 1 : 0) - l.w) * soft; if (l.is !== is && l.w < 0.05) l.is = is;   // under the hand a word gives way to the other one
        b.set(words[j], there && tall > 0.02 ? [at - lay.half, at + lay.half, y, y + tall, z - 3.5, z + 3.5] : null);
        line = print.put(j, l.is === 'odd' ? word('lab.cases.odd') : word(`mind.${l.is ? 'others' : 'words'}.${key}`), l.is ? (l.is === 'odd' ? WRONG : INK) : '', at, y + tall, z + 1.6, (there ? 1 : 0) * l.w * (j === i ? smooth(0.72, 0.8, still ? 1 : u) : j ? 1 : 1 - smooth(0, 0.4, up))) || line;
      });
      caller.update(need, still || up > 0 ? 0 : u, still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / 0.5));
      b.send();
    },
    /* the layers are pressed down by a hand on top of them, as far as numbers can be made coarser */
    grip: { k: 'bits', at: () => [lay.held, now, -9], on: bits => [lay.held, topAt(bits / 16), -9], hold: bits => { hand = bits && bits / 16; } },
    /* its last pile, on the way to the machine by f (places/lands/): where its layers are, how blue each of them is, and here it is gone, until the picture is drawn (null). All of them are at work before it leaves */
    lends(f) {
      if (f === null) return lie(thick);
      away = f; lent = 1;
      const mine = tiles.slice((lay.n - 1) * floors, lay.n * floors), floorsAt = mine.map((_, k) => { const y = level(k, thick); return [END - SLAB, END + SLAB, y, y + thick, -14, 5]; });
      mine.forEach(n => b.set(n, null)); b.send();
      return { floors: floorsAt, blue: mine.map((_, k) => Math.max(works[k], smooth(0.02 * k, 0.02 * k + 0.06, f))) };
    },
    lined: () => line,
    says: () => lies.slice(0, lay.n).map(l => ({ ...l })),   // which words lie there, for the tests
    spots: [
      { id: 'words', get boxes() { return cutAt(thirds, [x(0) - lay.half, x(lay.n - 2) + lay.half, 0, 2.2, 10.5, 17.5]); }, get at() { return [x(lay.n - 3), 2.2, 17]; } },
      { id: 'layers', name: 'layers', get boxes() { return [[x(0) - SLAB, END + SLAB, 0, now, -14, 5]]; }, now: () => cutAt(thirds, [x(0) - SLAB, END + SLAB, 0.3, now + 0.05, -14, 5]).slice(-1), get at() { return [lay.held, now, -9]; } },
      { id: 'looks', name: 'looks', get boxes() { return [[x(0), END, now + 0.8, now + 11, -5.6, -3.4]]; }, now: () => { asked = 2; return [[0, END, now + 0.8, now + 11, -5.6, -3.4]]; }, get at() { return [lay.looks, now + 7, -4.5]; } },
      { id: 'next', name: 'next', get boxes() { return [[END - lay.half, END + lay.half, 0, Math.max(2.2, now - 0.5), 10.5 + lay.out, 17.5 + lay.out]]; }, get at() { return [END, 0.3, 17.5 + lay.out]; }, down: true },
      { id: 'machine', boxes: [[at[0] - 5.2, at[0] + 5.2, 0, 1, at[2] - 2.3, at[2] + 2.3]], at: [at[0], 0.9, at[2]], door: true }
    ],
    beside: [caller.name],
    door: { at: [at[0], 0.1, at[2]], wide: 100 * own }
  };
}
