/* The Mind, Larger than life: one next word being chosen, by a mind that is really calculated (engines/next.js). The words so
   far lie in a row. The last one looks back at the others, each look as thick as it counts. Under them lies one strip of
   always the same length: everything the mind could say, each word as wide as it is likely. A ball falls on it, anywhere, and
   the piece it falls on is the next word: that is all that choosing is, so nothing here is played.
   With coarser numbers (set.bits) it really thinks with those. Then one thin bar lies behind the strip: where the piece would be, and
   how wide, that was the likeliest with the numbers it learned.
   Nothing moves under a hand. Left alone it writes on by itself, but only until a hand has pressed anywhere on the picture, changed what it is set to or gone close to a thing:
   from then on only the ball and a click write, until one comes here anew. While the pointer lies over the table, and for some seconds after, it does not begin either; and a
   word that is already on its way waits in the free place, for the row moves only once the pointer has gone. A finger gives no such sign: when it lands just after the row has
   moved by itself, it means the word that lay there while it aimed.
   A word that a hand changes goes down into the table, and the other comes up in its place, blue for a moment; only then do the looks and the strip answer.
   Where things lie and how a look is drawn: places/mind/table.js. The solid parts: places/mind/things.js. What is written on
   it and what a click does: places/mind/names.js. */

import { mix, smooth } from '../stack/parts.js';
import { WORDS, BACK, LAST, FIRST, swapOf, thinks, keptIn, chancesOf, landsOn } from '../../engines/next.js';
import { onLevel } from '../../kit/touch.js';
import { TILE, TOP, DEEP, DRAWN, footOf, lowest, view } from './table.js';
import { createThings } from './things.js';
import { createNames } from './names.js';

const N = WORDS.length, GAP = 0.34;
/* choosing, step by step, and how many seconds each takes: the ball is thrown; the piece it falls on turns blue; goes to the free
   place; is a word there; the row moves up; the last word looks back; and what it could say is laid out anew */
const STEPS = [['throw', 0.95], ['lands', 0.3], ['goes', 1.25], ['stays', 0.35], ['shift', 0.75], ['looks', 0.6], ['lays', 0.5]];
const LATELY = 1.5, AIMS = 0.9, TURNS = 0.56, BLUE = 2.4;   // seconds: the pointer was over it just now; a finger takes to land where it aimed; a word takes to be changed for another, and stays blue
const ARRIVE = 8, SAID = 3.2;   // seconds until it writes on by itself, and that what it said is told

export function createMind(stage, kit) {
  const group = new stage.THREE.Group();
  stage.scene.add(group);
  group.visible = false;
  const { tables, tiles, pegs, stand, looks, ball, tone, put } = createThings(stage, kit, group);

  let table = tables[0], lay = null, drawn = 0, px = 9, high = 0, small = false, roll = Math.random;
  /* the words so far and which are covered up; what the mind makes of them; and what is seen of that, on its way there */
  let row = [...FIRST], covered = Array(BACK).fill(false), mind = null, chances = null, daring = 1, bits = 16, finer = null;   // finer: the word it would most likely have said with the numbers it learned, where that is another one, and its place on the strip
  const seen = { looks: Array(BACK).fill(0), there: Array(BACK).fill(1), turns: Array(BACK).fill(null), down: Array(BACK).fill(0), chances: new Float64Array(N), up: new Float64Array(N).fill(1), finer: [0, 0, 0] };   // finer: where its bar begins and ends, and how much of it is there; turns: the word that is going and for how long; down: how far a word has gone into the table
  /* one word being chosen: which step it is at and for how long, where the ball falls (u) and on what. mine: a hand has touched it */
  let step = -1, since = 0, u = 0.5, falls = 0, how = 0, said = null, alone = 0, mine = false, hurry = 1, after = null, reach = 1, begun = false, meant = false;   // meant: a hand has said which word
  let itself = false, over = Infinity, moved = Infinity;   // itself: this word nobody asked for; over, moved: seconds since the pointer was over the table, and since the row moved by itself

  const think = () => { mind = thinks(row, covered, keptIn(bits)); }, lays = () => { chances = chancesOf(mind.sums, daring); finer = bits < 16 ? wouldSay() : null; if (finer && chances[finer.word] === Math.max(...chances)) finer = null; };
  const wouldSay = () => { const c = chancesOf(thinks(row, covered).sums, daring), word = c.indexOf(Math.max(...c)), from = c.slice(0, word).reduce((a, v) => a + v, 0); return { word, at: [from, from + c[word]] }; };
  const id = () => STEPS[step]?.[0], share = () => Math.min(1, since / (STEPS[step]?.[1] ?? 1));
  /* it stands as at the beginning, all of it at once */
  function begin(words = FIRST) { row = [...words]; covered.fill(false); step = -1; since = alone = 0; said = after = null; itself = false; over = moved = Infinity; hurry = reach = 1; mine = false; think(); lays(); seen.looks = [...mind.looks]; seen.there.fill(1); seen.turns.fill(null); seen.chances.set(chances); seen.up.fill(1); seen.finer = finer ? [...finer.at, 1] : [0, 0, 0]; }
  begin();

  function next() {
    const was = id(); step++; since = 0;
    if (was === 'throw') { falls = landsOn(chances, u); how = chances[falls]; said = { word: falls, how, for: 0, mine: meant }; }
    if (was === 'lands') seen.up[falls] = 0;
    if (was === 'shift') { if (itself) moved = 0; row = [...row.slice(1), falls]; covered = [...covered.slice(1), false]; seen.there = [...seen.there.slice(1), 1]; seen.turns = [...seen.turns.slice(1), null]; seen.looks.fill(0); think(); seen.looks = [...mind.looks]; if (after) { hurry = 1; const f = after; after = null; f(1); } }
    if (was === 'looks') { lays(); seen.up.fill(1); }
    if (step >= STEPS.length) { step = -1; alone = 0; }
  }
  const waits = () => itself && !after && over < LATELY && id() === 'stays';   // the word lies in the free place, and the row does not move under the pointer
  /* what a hand asked for while a word is on its way: that word is finished first, quickly */
  const later = f => { const first = after; after = by => { first?.(by); f(by); }; hurry = 5; };
  const settling = () => ['looks', 'lays'].includes(id()), start = (w, by = false) => { itself = by; lays(); seen.up.fill(1); step = 0; since = 0; meant = w !== undefined; u = meant ? within(w) : roll(); };
  /* where the ball has to fall for this word, and not another */
  const within = w => { let a = 0; for (let k = 0; k < w; k++) a += chances[k]; return a + chances[w] / 2; };
  function draw(w) { if (step < 0 || settling()) start(w); else if (id() !== 'throw') later(() => { if (id() !== 'throw') { seen.looks.fill(0); start(chances[w] > 0 ? w : undefined); } }); }
  /* a hand does something to the row. While a ball is in the air it is taken back; a word on its way comes first, and the
     row has moved up by one by then */
  function touch(f) {
    mine = true;
    if (step < 0 || settling()) { f(moved < AIMS ? 1 : 0); moved = Infinity; think(); lays(); return; }
    if (id() === 'throw') { step = -1; f(0); think(); lays(); return; }
    later(by => { f(by); think(); });
  }
  const turn = i => touch(by => { const k = i - by; if (k < 0) return; if (covered[k]) covered[k] = false; else { const t = seen.turns[k], was = t && t.for < TURNS / 2 ? t.was : row[k]; row[k] = swapOf(row, k); seen.turns[k] = { was, for: t ? Math.max(0, Math.min(t.for, TURNS - t.for)) : 0 }; said = { word: row[k], turned: true, for: 0 }; } });
  const cover = i => touch(by => { const k = i - by; if (k >= 0 && k < LAST) { covered[k] = !covered[k]; if (said?.turned) said = null; } });
  const throws = () => { mine = true; draw(); }, say = w => { mine = true; draw(w); };

  const middle = w => { let a = 0; for (let k = 0; k < w; k++) a += seen.chances[k]; const [x0, x1] = lay.strip; return [x0 + a * (x1 - x0), x0 + (a + seen.chances[w]) * (x1 - x0)]; };
  const piece = w => { const [a, b] = middle(w), g = Math.min(GAP, (b - a) * 0.2) / 2; return b - a > 0.012 ? [a + g, b - g, TOP + 0.05, TOP + 0.05 + DEEP * Math.min(1, 0.35 + (b - a) * 0.4) * mix(0.02, 1, seen.up[w]), lay.strip[2], lay.strip[3]] : null; };

  function update({ zoom, level, dt, still, held, into = 1, away = 0, size = [1440, 900], unit = 800, room = [0, 0, ...size], small: phone = false, wider = 1, close = null, set = {} }) {
    group.visible = zoom < -0.22;
    if (!group.visible) { if (begun) { begin(); begun = false; } daring = set.daring ?? 1; bits = set.bits ?? 16; return null; }
    if (!begun) { begun = true; daring = set.daring ?? 1; bits = set.bits ?? 16; begin(); }
    if (!lay || phone !== small) { small = phone; table = tables[small ? 1 : 0]; looks.lie(table.lay); lay = { ...table.lay }; drawn = 0; }
    if (close) mine = true;   // what is looked at closely does not go on by itself
    if ((set.daring ?? 1) !== daring || (set.bits ?? 16) !== bits) { daring = set.daring ?? 1; if (bits !== (set.bits ?? 16)) { bits = set.bits ?? 16; think(); } mine = true; if (!['goes', 'stays', 'shift', 'looks'].includes(id())) lays(); }

    /* time goes on. With less motion a word is there at once, and none comes by itself */
    over += dt; moved += held ? 0 : dt;
    const time = held || waits() ? 0 : dt * hurry;
    if (said && (said.for += held ? 0 : dt) > SAID && step < 0) said = null;
    if (still) while (step >= 0) next();
    else if (step >= 0) { since += time; while (step >= 0 && since > STEPS[step][1] && !waits()) { const more = since - STEPS[step][1]; next(); since = more; } }
    else if (!mine && !held && into > 0.98) { alone = over < LATELY ? 0 : alone + dt; if (alone > ARRIVE) start(undefined, true); }

    const s = share(), at = id(), ease = tau => (still || held ? 1 : 1 - Math.exp(-dt / tau));
    reach = at === 'stays' ? 1 - smooth(0, 1, s) : at === 'shift' ? 0 : at === 'looks' ? smooth(0, 1, s) : 1;
    if (!small) { drawn += ((close === 'chances' ? 1 : 0) - drawn) * ease(0.2); const [x0, x1, ...z] = table.lay.strip; lay.strip = [mix(x0, DRAWN, drawn), x1, ...z]; table.b.set(table.lies, [lay.strip[0] - 0.6, x1 + 0.6, TOP - 0.5, TOP + 0.05, z[0] - 0.6, z[1] + 0.6]); }
    for (const t of seen.turns) if (t) t.for += still || held ? TURNS + dt : dt;
    const first = seen.turns.some(t => t && t.for < TURNS);   // first the word, then what comes of it
    for (let i = 0; i < BACK; i++) { if (!first) seen.looks[i] += (mind.looks[i] - seen.looks[i]) * ease(0.16); seen.there[i] += ((covered[i] ? 0 : 1) - seen.there[i]) * ease(0.11); if (seen.turns[i]?.for > TURNS + BLUE) seen.turns[i] = null; }
    if (!first) for (let w = 0; w < N; w++) seen.chances[w] += (chances[w] - seen.chances[w]) * ease(at === 'lays' ? 0.13 : 0.16);

    if (finer) for (const k of [0, 1]) seen.finer[k] = seen.finer[2] < 0.01 ? finer.at[k] : seen.finer[k] + (finer.at[k] - seen.finer[k]) * ease(0.13);
    seen.finer[2] += ((finer ? 1 : 0) - seen.finer[2]) * ease(0.13);

    /* the row, moving up by one when a word has come */
    const shift = at === 'shift' ? smooth(0, 1, s) : 0;
    const gone = small ? 0 : { next: LAST - 2, words: 1, looks: 1, chances: 2 }[close] ?? 0;   // how many of the oldest go down into the table, so that a row looked at from close by does not run on under the list of layers
    for (let i = 0; i < BACK; i++) {
      const [a, z] = lay.at(i), [c, w] = lay.at(i - 1), off = i ? 1 : 1 - smooth(0.1, 0.8, shift), t = seen.there[i], turn = seen.turns[i], sinks = turn ? Math.sin(Math.PI * Math.min(1, turn.for / TURNS)) : 0, down = seen.down[i] += ((i < gone ? 1 : 0) - seen.down[i]) * ease(0.2);
      /* on a phone one of them goes up to the older row: through the lane between the two, so that it crosses no other */
      const up = small && i === 5, x = !i ? a - 3 * shift : mix(a, c, up ? smooth(0.05, 0.75, shift) : shift), deep = !i ? z : up ? mix(z, w, 0.5 * (smooth(0, 0.3, shift) + smooth(0.6, 1, shift))) : mix(z, w, shift);
      put(tiles[i], [x, off < 0.2 ? -9 : TOP + 0.02 + (up ? Math.sin(Math.PI * shift) * 1.5 : 0) - TILE[1] * sinks - 1.1 * TILE[1] * down, deep], [off, mix(0.3, 1, t) * off, off], tone.word, tone.wait, 1 - t);
      if (turn?.for > TURNS / 2) tiles[i].material.color.lerp(tone.work, 1 - smooth(0.5, 1, (turn.for - TURNS) / BLUE));
      const f = footOf(lay, i); pegs[i].position.set(f[0], TOP + 0.25 * mix(0.35, 1, t) - down, f[2]); pegs[i].scale.y = mix(0.35, 1, t);
      if (i < LAST) looks.put(i, seen.looks[i], t * (1 - down), reach);
    }
    /* the piece the ball fell on: blue, up out of the strip, over to the free place, and there it is a word */
    const goes = at === 'goes' ? s : at === 'stays' || at === 'shift' ? 1 : 0, last = tiles[BACK], [sx0, sx1, z0, z1] = lay.strip;
    last.visible = at === 'goes' || goes > 0;
    if (last.visible) {
      /* it draws together into a word where it lay, and only then sets off, between the strip and the row, over nothing that can be read */
      const [a, b] = middle(falls), [x, z] = lay.at(BACK), [x1, z2] = lay.at(LAST), big = smooth(0, 0.4, goes), along = smooth(0.3, 0.92, goes), up = smooth(0.58, 0.96, goes);
      put(last, [mix(mix((a + b) / 2, x, along), x1, shift), TOP + 0.02 + 5.4 * smooth(0.12, 0.5, goes) * (1 - smooth(0.7, 1, goes)), mix(mix((z0 + z1) / 2, z, up), z2, shift)], [mix(Math.max(0.05, (b - a - GAP) / TILE[0]), 1, big), mix(DEEP / TILE[1], 1, big), mix((z1 - z0) / TILE[2], 1, big)], tone.work, tone.word, at === 'goes' ? 0 : at === 'stays' ? smooth(0, 1, s) : 1);
    }
    /* the strip */
    WORDS.forEach((_, w) => { const p = table.pieces[w], box = piece(w), on = w === falls && at === 'lands' ? smooth(0, 1, s) : 0; table.b.set(p, seen.up[w] > 0.03 ? box : null); if (on) table.b.tint(p, 'likely', 'work', on); else table.b.tint(p, 'piece', 'likely', smooth(0.02, 0.5, seen.chances[w])); });
    { const [from, to, w] = seen.finer, at = u => mix(sx0, sx1, u); table.b.set(table.finer, w > 0.02 ? [at(from), Math.max(at(to), at(from) + 0.3), TOP, TOP + 0.6 * w, z0 - 1.6, z0 - 0.85] : null); }
    /* what the last word found, on its way down into the strip */
    { const [a, b, y0, y1, c, d] = table.way, go = at === 'looks' ? smooth(0.7, 1, s) : at === 'lays' ? 1 : 0, gone = at === 'lays' ? smooth(0.2, 0.9, s) : 0; table.b.set(table.runs, go > gone + 0.02 ? [a + 0.4, b - 0.4, y0, y1 + 0.12, mix(c, d, gone), mix(c, d, go)] : null); }
    table.b.send();
    /* the ball: thrown from its stand to a place on the strip that is as likely as any other; there it is used up, and another comes */
    const R = 1.75, [bx, bz] = lay.ball, home = [bx, TOP + 0.7 + R * 0.86, bz]; let r = R, p = home;
    stand.position.set(bx, TOP + 0.35, bz);
    if (at === 'throw') { const to = [mix(sx0, sx1, u), TOP + DEEP + R, (z0 + z1) / 2]; p = [mix(home[0], to[0], s), mix(home[1], to[1], s) + 4 * 13 * s * (1 - s), mix(home[2], to[2], s)]; }
    else if (at === 'lands') { p = [mix(sx0, sx1, u), TOP + DEEP + R * mix(1, 0.2, smooth(0, 1, s)), (z0 + z1) / 2]; r = R * (1 - smooth(0.2, 1, s)); }
    else if (at && at !== 'lays') r = R * (at === 'looks' ? smooth(0, 1, s) : 0);
    ball.put(0, ...p, r); ball.send();
    tables.forEach(t => { t.own.visible = t === table; });

    /* the table fills the room the words leave, which is measured already, so it is made no wider for them */
    const [x0, y0, x1, y1] = room, v = view(lay, [x0, y0, x1, small ? lowest(y1, size[1], away) : y1], { size, unit, above: small ? 20 : 34, under: small ? 34 : 40, most: small ? 1e4 : size[0] * 0.7 });
    px = v.px; high = v.box[1];
    return { by: 1, span: v.span / wider, center: v.center, tilt: v.tilt, turn: v.turn, aside: v.aside, alone: true, bent: true, turns: 0.3 };
  }

  const { telling, labels, pick: find, spots } = createNames(() => ({ row, covered, mind, chances, bits, finer, seen, said, turns: TURNS, falls, step: id(), share: share(), reach, lay, small, px, high, mine, visible: group.visible }), { stage, tiles, looks, middle, piece, turn, cover, throws, say });

  /* asked again and again for as long as the pointer is on the picture. Over the table, a ball that nobody threw is taken back */
  function pick(o, d, v) {
    const g = lay && onLevel(o, d, TOP), [x0, x1, z0, z1] = lay?.table ?? [];
    if (g && g[0] > x0 - 3 && g[0] < x1 + 3 && g[2] > z0 - 3 && g[2] < z1 + 3) { over = 0; if (itself && id() === 'throw') step = -1; }
    return find(o, d, v);
  }
  const place = {
    group, update, telling, labels, pick, spots, grab() { mine = true; return null; }, turn, cover, say, beside: 34, draw: throws, bars: () => [], holds: zoom => zoom < -0.22,
    now: () => ({ row: row.map(w => WORDS[w]), covered: [...covered], looks: mind.looks, chances, finer: finer && { ...finer, word: WORDS[finer.word] }, step: id() ?? null, mine, px }),
    /* for the look check: these words, and a ball that falls at u and is `at` seconds on its way; without it, nothing moves */
    show(words, { at = null, falls: f = 0.5, hides = [] } = {}) { begin(words ?? FIRST); hides.forEach(i => { covered[i] = true; }); think(); lays(); mine = true; if (at !== null) { step = 0; u = f; since = 0; let left = at; while (step >= 0 && left > STEPS[step][1]) { left -= STEPS[step][1]; next(); } since = left; } }
  };
  group.name = 'mind'; group.userData.place = place;
  return place;
}
