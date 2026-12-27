/* The solid parts of the small mind's picture: the table, its places and its strip, the words, the ends of the looks, the ball
   and its stand. Cream remembers, blue works, orange is on its way, and all that only waits is grey (kit/styles.js).
   They are made here once; places/mind/index.js moves them. */

import { createBuilder, createBalls, TONES } from '../stack/parts.js';
import { WORDS, BACK, LAST } from '../../engines/next.js';
import { TILE, TOP, layoutOf, createLooks } from './table.js';

const PALE = { groove: '#aba8a0', slot: '#b8b5ad', piece: '#b3b0a7', likely: '#dad8d1', peg: '#d8d5cd', table: '#cac7bf' };

export function createThings(stage, kit, group) {
  const { THREE, RoundedBoxGeometry } = stage;
  const round = (size, r, tone) => { const m = new THREE.Mesh(new RoundedBoxGeometry(...size, 4, r), new THREE.MeshStandardMaterial({ color: tone, roughness: 0.86, metalness: 0 })); m.castShadow = m.receiveShadow = true; group.add(m); return m; };
  const tone = Object.fromEntries(Object.entries({ word: '#dac99b', work: TONES.work, wait: '#b9b6ae' }).map(([k, c]) => [k, new THREE.Color(c)]));
  /* the table and what lies in it, once for a wide page and once for a phone */
  const tables = [false, true].map(small => {
    const lay = layoutOf(small), own = new THREE.Group(), b = createBuilder(stage, kit, own, PALE), [x0, x1, z0, z1] = lay.table, [s0, s1, s2, s3] = lay.strip;
    group.add(own);
    const top = round([x1 - x0, TOP, z1 - z0], 0.55, PALE.table); own.add(top); top.position.set((x0 + x1) / 2, TOP / 2, (z0 + z1) / 2); top.castShadow = false;
    const lies = b.add('groove', s0 - 0.6, s1 + 0.6, TOP - 0.5, TOP + 0.05, s2 - 0.6, s3 + 0.6);
    for (let i = 0; i <= BACK; i++) { const [x, z] = lay.at(i); b.add('slot', x - TILE[0] / 2 - 0.25, x + TILE[0] / 2 + 0.25, TOP - 0.5, TOP + 0.04, z - TILE[2] / 2 - 0.25, z + TILE[2] / 2 + 0.25); }
    /* a way from the word that asks down into the strip: what it found goes through here */
    const [lx, lz] = lay.at(LAST), flow = b.add('groove', lx - 1.3, lx + 1.3, TOP - 0.5, TOP + 0.05, lz + TILE[2] / 2, s2 - 0.5), runs = b.add('moves'), finer = b.add('memory');
    const pieces = WORDS.map(() => b.add('piece'));
    b.done();
    return { lay, own, b, lies, pieces, runs, finer, way: b.box(flow) };
  });
  const tiles = Array.from({ length: BACK + 1 }, () => { const m = round(TILE, 0.8, tone.word); m.geometry.translate(0, TILE[1] / 2, 0); return m; });
  const disc = new THREE.CylinderGeometry(1.75, 1.95, 0.5, 40), pegs = Array.from({ length: BACK }, (_, i) => { const m = new THREE.Mesh(disc, new THREE.MeshStandardMaterial({ color: i === LAST ? TONES.work : PALE.peg, roughness: 0.85 })); m.castShadow = m.receiveShadow = true; group.add(m); return m; });
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3, 0.7, 48), new THREE.MeshStandardMaterial({ color: PALE.peg, roughness: 0.85 })); stand.castShadow = stand.receiveShadow = true; group.add(stand);
  const looks = createLooks(stage, group), ball = createBalls(stage, group, 1, 'moves', 0.12); ball.mesh.castShadow = true; ball.mesh.material.color.set('#d9511f');
  /* a word at a place, so large, and of a colour between two */
  function put(m, at, size, from, to, t) { m.position.set(...at); m.scale.set(...size.map(v => Math.max(1e-3, v))); m.visible = size[0] > 0.04; m.material.color.copy(from).lerp(to, t); }
  return { tables, tiles, pegs, stand, looks, ball, tone, put };
}
