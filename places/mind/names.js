/* What the small mind's picture says: the words on it and the names of its parts, what is going on just now, and what lies
   under the pointer with what a click there does. now(): the picture as it stands (places/mind/index.js). */

import { mix, smooth } from '../stack/parts.js';
import { WORDS, BACK, LAST, landsOn, swapOf } from '../../engines/next.js';
import { first, onLevel } from '../../kit/touch.js';
import { part, word } from '../../words/index.js';
import { STEP, TILE, TOP, FOOT, DEEP, DRAWN, footOf, nearTo, thick } from './table.js';

export function createNames(now, { stage, tiles, looks, middle, piece, turn, cover, throws, say }) {
  const is = w => word(`mind.knows.${WORDS[w]}`), told = w => (WORDS[w] === 'stop' ? word('mind.stop') : word('mind.quoted', { word: is(w) })), ofHundred = c => (c > 0 && c < 0.005 ? word('lab.numbers.lessThanOne') : String(Math.round(c * 100)));
  function telling() {
    const { row, covered, mind, chances, bits, said } = now();
    if (said && !said.turned) return { on: true, text: word(`mind.telling.${said.mine ? 'chose' : 'said'}`, { word: told(said.word), chance: ofHundred(said.how) }) };
    const most = mind.looks.indexOf(Math.max(...mind.looks)), likely = chances.indexOf(Math.max(...chances)), fill = { most: told(row[most]), last: told(row[LAST]), likely: told(likely), chance: ofHundred(chances[likely]), word: said && told(said.word), bits: word('lab.numbers.bits', { n: bits }) };
    const gone = row.filter((_, i) => covered[i]).map(told);   // one or two are named, more are counted
    return { on: !!said, text: word(`mind.telling.${said ? 'turned' : !(mind.looks[most] > 0) ? 'blind' : gone.length ? ['without', 'withoutTwo'][gone.length - 1] ?? 'withoutMore' : bits < 16 ? 'coarse' : 'waits'}`, { ...fill, gone: gone[0], too: gone[1], n: String(gone.length) }) };
  }

  const topOf = m => [m.position.x, m.position.y + TILE[1] * m.scale.y, m.position.z];
  function labels() {
    const { row, seen, turns, falls, finer, step: at, share, reach, lay, small, px, visible } = now();
    if (!visible || !lay) return [];
    const name = k => ({ id: k, text: word(`mind.labels.${k}`) }), out = [], token = { is: 'token', on: true }, [x0, x1, z0, z1] = lay.strip, fits = w => smooth(0.7, 0.86, TILE[0] * px / (is(w).length * 6.4 + 4));   // a word that is wider than its tile is left out
    for (let i = 0; i < BACK; i++) { const t = seen.turns[i], u = t ? Math.min(1, t.for / turns) : 1, w = u < 0.5 ? t.was : row[i];   // one that is being changed goes down with its tile, and the other comes up
      out.push({ id: 'words', text: is(w), ...token, press: key => (key === ' ' ? cover : turn)(i), at: topOf(tiles[i]), w: fits(w) * smooth(0.06, 0.3, Math.abs(u - 0.5)) * (i ? 1 : 1 - (at === 'shift' ? smooth(0, 0.4, share) : 0)) * mix(0.8, 1, seen.there[i]) * (1 - seen.down[i]) }); }
    out.push({ id: 'next', text: is(falls), ...token, at: topOf(tiles[BACK]), w: tiles[BACK].visible ? fits(falls) : 0 });
    WORDS.forEach((k, w) => { const [a, b] = middle(w), need = is(w).length * 6.4 + 6; out.push({ id: 'chances', text: is(w), ...token, press: () => say(w), at: [(a + b) / 2, TOP + DEEP, (z0 + z1) / 2], w: smooth(need - 3, need + 4, (b - a) * px) * (w === falls && ['lands', 'goes'].includes(at) ? 0 : seen.up[w]) }); });
    /* the names of the parts, each where nothing else is written */
    const [fx, fz] = lay.at(BACK), over = looks.ways()[1][21].at;
    if (!small) out.push({ ...name('looks'), at: over, w: reach });
    out.push({ ...name('chances'), at: [small ? x0 + 11 : x0 + 9, TOP, z1 + 1], down: true, w: 1 });
    if (finer) { const [from, to, w] = seen.finer, text = word('mind.labels.finer', { word: told(finer.word) }), half = (text.length * 3.55 + 7) / px; out.push({ id: 'finer', text, on: true, at: [Math.max(x0 + half, Math.min(x1 - half, mix(x0, x1, (from + to) / 2))), TOP, z0 - (small ? 3.5 : 3.7)], w: at && at !== 'throw' ? 0 : w }); }
    out.push({ ...name('drop'), is: 'does', do: throws, at: [lay.ball[0] - (small ? 1.5 : 0), TOP, z1 + 1], down: true, w: 1 });
    out.push({ ...name('next'), at: [fx, TOP, fz - TILE[2] / 2], w: small || at ? 0 : 1 });
    return out;
  }

  /* what lies under the pointer: a word, a look or the space behind a word, the ball, the strip */
  const tileBox = (i, more = 0) => { const { lay, seen } = now(), [x, z] = lay.at(i), h = TILE[1] * mix(0.3, 1, i < BACK ? seen.there[i] : 1); return [x - TILE[0] / 2 - more, x + TILE[0] / 2 + more, TOP, TOP + h, z - TILE[2] / 2 - more, z + TILE[2] / 2 + more]; };
  const standBox = () => { const [x, z] = now().lay.ball; return [x - 3, x + 3, TOP, TOP + 4, z - 3, z + 3]; }, stripBox = () => { const [a, b, c, d] = now().lay.strip; return [a - 0.6, b + 0.6, TOP, TOP + DEEP, c - 0.6, d + 0.6]; };
  const named = (key, v, tip, fill) => { const p = part('mind', key, v); return tip ? { ...p, name: word(`mind.tips.${tip}`, fill) } : p; };
  /* on a phone what is said about it stands over the table, so that it covers none of the words */
  function pick(o, d, v) { const { lay, small, high } = now(), hit = lay && find(o, d, v); if (hit && small) { const g = onLevel(o, d, TOP), p = g && stage.project?.(...g); if (p) hit.lift = Math.max(0, p[1] - high); } return hit; }
  function find(o, d, v) {
    const { row, covered, mind, chances, seen, lay, small, px } = now();
    const n = Math.hypot(...d), dir = d.map(x => x / n), hit = first(o, dir, row.map((_, i) => tileBox(i, 0.4)));
    /* what a click makes of it stands over the row, so that it covers none of the words; under a finger, which has clicked by then, the row itself says it */
    if (hit) { const i = hit.i, to = covered[i] ? 'covered' : 'turns', p = named('words', v, to, { word: told(covered[i] ? row[i] : swapOf(row, i)) }), [x, z] = lay.at(i), at = onLevel(o, dir, TOP + TILE[1]), [a, b] = [at?.[2], z - TILE[2] / 2].map(q => stage.project?.(x, TOP + TILE[1], q)?.[1]); return { ...p, hint: '', ...(now().mine ? small ? { name: '' } : { line: '' } : {}), lift: Math.max(0, a - b) || 0, boxes: [tileBox(i)], proud: 0.2, act: { do: () => turn(i) } }; }
    const look = i => ({ ...named('looks', v, covered[i] ? 'covered' : 'look', { word: told(row[i]), n: ofHundred(mind.looks[i]) }), boxes: [tileBox(i)], proud: 0.2, act: { do: () => cover(i) } });
    const g = onLevel(o, dir, TOP), near = looks.ways().map((w, i) => [nearTo(w, o, dir) - (covered[i] ? 1.2 : thick(mind.looks[i])), i]).sort((a, b) => a[0] - b[0])[0];
    /* on a phone all looks run through one lane, and a finger means the end that is nearest to it */
    if (small && g && g[2] > lay.at(0)[1] && g[2] < lay.at(LAST)[1]) { const [far, i] = [...Array(BACK).keys()].map(i => { const f = footOf(lay, i); return [Math.hypot(g[0] - f[0], g[2] - f[2]), i]; }).sort((a, b) => a[0] - b[0])[0]; return i < LAST && far < 8 ? look(i) : null; }
    if (near[0] < 5 / px) return look(near[1]);
    const behind = g && [...Array(LAST).keys()].find(i => { const [x, z] = lay.at(i); return Math.abs(g[0] - x) < STEP / 2 && g[2] < z - TILE[2] / 2 && g[2] > z - FOOT - 3.2; });
    if (behind >= 0) return look(behind);
    if (near[0] < 12 / px) return look(near[1]);
    if (first(o, dir, [standBox()])) { const b = standBox(); return { ...named('ball', v), boxes: [[b[0], b[1], b[2], b[2] + 0.5, b[4], b[5]]], proud: 0.1, act: { do: throws } }; }
    if (first(o, dir, [stripBox()])) { const w = landsOn(seen.chances, Math.max(0, Math.min(0.999999, (onLevel(o, dir, TOP + DEEP)[0] - lay.strip[0]) / (lay.strip[1] - lay.strip[0])))), box = piece(w); return { ...named('chances', v, 'piece', { word: told(w), n: ofHundred(chances[w]) }), boxes: box ? [box] : [], proud: 0.15, act: { do: () => say(w) } }; }
    if (first(o, dir, [tileBox(BACK)])) return { ...named('next', v), boxes: [tileBox(BACK)], whole: ending(), proud: 0.05, act: null };
    return null;
  }
  /* the free place, and before it the words it comes after: alone it is only an empty place */
  const ending = () => [BACK, LAST, LAST - 1, LAST - 2].slice(0, now().lay.small ? 3 : 4).map(i => tileBox(i));
  /* The named parts, to be looked at from nearer: name is the label's. What is as long as the table would have to be made smaller to be seen
     whole beside its story: so the view goes to a line under the table, where nothing is seen of it, half as long, and shows it from its end at the right (end) as far as there is
     room, half as much again as that line (kit/near.js, leanTo). On a phone two rows are shown about their middle */
  const inTwo = b => { const x = (b[0] + b[1]) / 2; return b[1] - b[0] < 3 * STEP ? [b] : [[b[0], x, ...b.slice(2)], [x, ...b.slice(1)]]; };
  const lineUnder = (boxes, end) => { const [x0, x1, , y1, z0, z1] = boxes.reduce((a, b) => a.map((v, k) => (k % 2 ? Math.max(v, b[k]) : Math.min(v, b[k])))), long = Math.hypot(x1 - x0, y1 - TOP, z1 - z0) / 1.92, x = end === null ? 0 : end - long / 0.66 / 2, z = (z0 + z1) / 2; return [x - long / 2, x + long / 2, -1.2, -1, z - 0.1, z + 0.1]; };
  /* the strip draws together when it is looked at closely, and is still shown from as far as it was long: this lies under the table, where it began */
  const farEnd = [-49.6, -49.4, -1.2, -1, 9, 17];
  function spots() {
    const { row, lay } = now();
    if (!lay) return [];
    const ends = [0, LAST].map(i => footOf(lay, i)), mid = boxes => [0, 1, 2].map(k => (Math.min(...boxes.map(b => b[k * 2])) + Math.max(...boxes.map(b => b[k * 2 + 1]))) / 2), of = (key, boxes) => ({ id: key, name: key, boxes, at: mid(boxes), entire: true });
    const from = (key, boxes, end) => { const line = lineUnder(boxes, end); return { ...of(key, [...boxes.flatMap(inTwo), line]), at: [(line[0] + line[1]) / 2, line[2], line[4]], entire: false }; };
    return [from('words', row.map((_, i) => { const [x0, x1, , ...more] = tileBox(i); return [x0 - 2, x1 + 2, TOP + 0.3, ...more]; }), lay.small ? null : 35), from('looks', [[ends[0][0] - 6, Math.max(ends[1][0], footOf(lay, 4)[0]) + 6, TOP + 0.5, Math.max(6, lay.high), ends[0][2] - 1, ends[1][2] + 1]], lay.small ? null : 34), { ...(lay.small ? from('chances', [stripBox(), standBox()], 25.5) : from('chances', [[DRAWN - 0.6, ...stripBox().slice(1)], standBox(), farEnd], 48)), as: ['ball'], name: ['chances', 'drop', 'finer'] }, of('next', ending())];
  }
  return { telling, labels, pick, spots };
}
