/* The system's own rules. A rule that only stands in a document is forgotten as the lab grows, so each is held here:
   one home for each kind of thing, every address whole, nothing visible written in code, and never too much to read. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { PLACES, LAYERS, DIVE, ADDRESSES, FOLLOWED, FINDINGS, FOLLOWS, MACHINES, MADE, QUESTIONS, HOME, STACK, alike, askAt, asksOf, onStack, placesOf, find, standing } from '../lab/atlas.js';
import { NONE, changes, sliderAt } from '../lab/sliders.js';
import { hashOf } from '../kit/ways.js';
import { linkKey, raisedBy, splitThing, thingsAt } from '../lab/things.js';
import { elsewhere } from '../kit/visit.js';
import { map } from '../lab/map.mjs';
import { valuesAt, aSecond, PULL, waitAt } from '../lab/numbers.js';
import { MEASURES, judged } from '../lab/measures.js';
import { ENGLISH, LANGUAGES, everyString, speak, word, wordsAt, labelsOf, part, takesOf, downOf, storyOf } from '../words/index.js';
import { FACTS } from '../engines/data/facts.js';
import { runEngine } from '../engines/contract.js';
import { index, search } from '../kit/find.js';
import { createStack, between, COUNT } from '../places/stack/index.js';
import { createBoxes } from '../kit/boxes.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { plateAt } from '../kit/sheet.js';
import { sightAt } from '../kit/question.js';
import { createDials } from '../kit/dials.js';
import { LEVEL_IDS } from '../kit/levels.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const files = (dir = ROOT) => readdirSync(dir).filter(n => !['.git', 'node_modules', 'vendor', 'shots'].includes(n)).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? files(p) : [relative(ROOT, p)]; });
const read = p => readFileSync(join(ROOT, p), 'utf8');
const ALL = files(), KB = list => list.reduce((n, p) => n + statSync(join(ROOT, p)).size, 0) / 1024;
const V = valuesAt({ supply: 0.8, alive: 200, heat: 44, passes: true, reads: '0', least: 0.6, most: 0.67 });

test('an address in the browser leads to one place only, from the lab and from the factory alike', () => {
  assert.equal(new Set(FINDINGS.map(a => hashOf(a.address))).size, FINDINGS.length);
  assert.equal(hashOf('switch/cutaway.gate'), '#switch-cutaway.gate');
  for (const f of ['kit/app.js', 'fab/app.js']) assert.match(read(f), /hashOf\(/, `${f} writes an address in its own way`);
});

test('from the lab to where things are made, and back, nothing goes out of sight: both pages hand over what they show', () => {
  const css = read('kit/style.css'), key = read('kit/flight.js').match(/KEY = '([\w-]+)'/)[1], long = read('kit/flight.js').match(/LONG = (\d+)/)[1];
  assert.match(css, /@view-transition \{ navigation: auto; \}/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{ ::view-transition-group/);
  for (const [page, app] of [['index.html', 'kit/app.js'], ['fab/index.html', 'fab/app.js']]) {
    const head = read(page).split('</head>')[0], src = head.match(/src: '([^']+)', blocking: 'render'/)[1];
    /* the head waits for the page's own app, the very file its foot asks for, so that it runs once */
    assert.ok(head.includes(`'${key}'`) && head.includes(`< ${long}`) && read(page).split('</head>')[1].includes(`src="${src}"`) && app.endsWith(src), page);
    for (const does of ['leaving(', 'arrived(', 'settling(', 'asItStood(']) assert.ok(read(app).includes(does), `${app}: ${does}`);
  }
});

test('every address is whole: it stands somewhere, says everything, asks and leads on', () => {
  for (const a of FINDINGS) {
    const w = wordsAt(a.address), at = a.address;
    assert.equal(a.at.up ? onStack(a.at.open, a.at.deep, a.at.made) : standing(a.at.zoom, a.at.level, a.follow, a.at.made), a, at);
    for (const k of ['name', 'lead', 'keeps', 'guess']) assert.ok(typeof w[k] === 'string' && w[k], `${at} has no ${k}`);
    assert.ok(w.body.length && w.lead.length < 130, at);
    assert.equal(w.asks.length, a.leads.length, `${at}: one place to lead to for each question`);
    assert.ok(a.leads.length, `${at} is a dead end`);
    a.leads.forEach((to, i) => { assert.notEqual(find(to), a); assert.match(w.asks[i], /\?$/); });
    w.sources.forEach(s => assert.ok(s, `${at}: a source with no name`));
  }
  const zooms = DIVE.map(p => p.zoom);
  assert.deepEqual(zooms, [...zooms].sort((a, b) => a - b), 'in the order the way down meets them');
  for (const p of PLACES) assert.deepEqual(Object.keys(ENGLISH[p.id].levels).sort(), Object.keys(p.levels).sort(), `${p.id}: words and atlas list the same levels`);
  /* what can be followed can be followed everywhere inside, and at every level there is something to say */
  for (const f of FOLLOWS) for (const p of DIVE) { assert.ok(p.follow?.[f]?.real, `${f} is lost at ${p.id}`); for (const a of ADDRESSES.filter(a => a.place === p.id && a.level !== STACK)) assert.equal(standing(a.at.zoom, a.at.level, f).follow, f); assert.deepEqual(Object.keys(ENGLISH[p.id].follow[f]).sort(), Object.keys(p.follow[f]).sort(), `${p.id}: words and atlas follow ${f} at the same levels`); }
  assert.deepEqual(Object.keys(ENGLISH).sort(), ['lab', 'questions', 'stuck', 'cards', ...PLACES.map(p => p.id), ...MACHINES.slice(1).map(m => m.id)].sort(), 'one file of words a place, and one a machine');
});

test('one stack, and every layer has the same shape: a line, a plate with named parts, a way down, questions, words', () => {
  assert.equal(LAYERS.length, 8);
  assert.equal(COUNT, LAYERS.length);
  assert.deepEqual(LAYERS.map(p => p.layer), LAYERS.map((_, i) => i), 'counted from the top');
  assert.equal(HOME, `whole/${STACK}`);
  const kit = { boxes: () => ({}), balls: () => ({}) };
  LAYERS.forEach((p, i) => {
    const w = ENGLISH[p.id];
    assert.ok(p.levels[STACK], `${p.id} is not on the stack`);
    assert.ok(p.asks.length >= 2, `${p.id} asks nothing big`);
    assert.ok(w.rail && w.line && w.line.length < 50 && Object.keys(w.parts).length >= 2 && Object.keys(w.labels).length >= 2, `${p.id}: its name, what it is in a line, and what its parts are`);
    /* the dial's choice is kept from layer to layer wherever it is built, and else the plate is shown */
    for (const l of [STACK, ...LEVEL_IDS]) assert.equal(alike(i, l).address, `${p.id}/${p.levels[l] ? l : STACK}`);
    /* the big question under each layer in the document is its own */
    assert.ok(asksOf(p.id).length);
  });
});

test('the plates are really nested: each has a door to the next, and every part and name on them has its words', () => {
  const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, stack = createStack(stage, createBoxes(stage));
  stack.sets.forEach((set, m) => set.forEach((p, i) => {
    const machine = MACHINES[m].id, id = LAYERS[i].id, last = i === COUNT - 1, doors = p.spots.filter(s => s.door);
    assert.equal(p === stack.sets[0][i], !MACHINES[m].changes.includes(id), `${machine}: ${id} is another plate exactly where the atlas says it changes`);
    stack.show({ open: 1, at: i, made: m });
    assert.equal(doors.length, last ? 0 : 1, `${id}: one way down`);
    if (!last) { const { at, scale } = stack.doorOf(i); assert.ok(scale > 0.02 && scale < 0.6 && Math.abs(at[0]) < 50 && Math.abs(at[2]) < 22, `${id}: its door lies on the plate, and what is behind it is smaller`); }
    for (const s of p.spots) { const said = part(id, s.id, V, machine); assert.ok(said.name && said.line && !/[{}]/.test(said.line), `${machine} ${id}: the part ${s.id} says nothing`); if (s.name) assert.ok(s.name in labelsOf(id, machine), `${machine} ${id}: ${s.name} has no name`); }
    p.update(1, { dt: 0.016, still: false, busy: 0.4, made: 1, which: m });
    /* and what joins it to the next: what one word takes here, and what of it the next layer is */
    const t = takesOf(id, machine, V); assert.ok(t.much && t.much.length < 24 && t.of && !/[{}]/.test(t.much + t.of), `${machine} ${id}: what one word takes here`);
    if (!last) assert.ok(downOf(id, machine).length < 44, `${machine} ${id}: what the next layer is in it`);
  }));
  /* the problem is one line under one plate */
  stack.sets.forEach((set, m) => {
    const of = LAYERS.map(() => m), step = { still: false, busy: 0.1, made: 1, of: [of], troubles: [2, 6] };
    for (let k = 0; k < 300; k++) stack.tick(1 / 60, { ...step, pace: LAYERS.map((_, i) => (i === 3 ? 1 : 0)), linked: { i: 3, show: 1, grow: 1 } });
    stack.show({ of });
    /* one layer moves at a time, and one link shows at a time: the frame round its door has become the edge of the next */
    assert.deepEqual(stack.links.map(l => l.mesh.visible), stack.links.map((_, i) => i === 3));
    assert.deepEqual(set.map(p => (p.warm > 0.5 ? 1 : 0)), LAYERS.map((_, i) => (i === [2, 6][m] ? 1 : 0)));
  });
  assert.ok(stack.timeOf(3) > 4 && stack.timeOf(0) < 0.1, 'the others wait');
  /* machines change one layer at a time, each plate where it lies, and nothing else moves */
  assert.deepEqual(between(0, 1).map(i => LAYERS[i].id), MACHINES[1].changes);
  stack.show({ of: LAYERS.map((_, i) => (i <= 2 ? 1 : 0)) });
  LAYERS.forEach((l, i) => { const [a, b] = stack.sets.map(s => s[i]), seen = i <= 2 ? b : a; assert.ok(seen.g.visible && seen.g.position.x === 0, l.id); if (a !== b) assert.equal((i <= 2 ? a : b).g.visible, false); });
});

test('the problem is where an engine says it is, and moves when the work changes', () => {
  assert.equal(waitAt(1).limit, 'road');
  assert.equal(waitAt(PULL.answers.max).limit, 'full', 'when no more answers fit, the memory is the trouble');
  /* and it moves when a layer is changed: to the chip when the road is wide, to the switch when its voltage is low */
  for (const [k, by, id] of [['road', { road: PULL.road.max }, 'chip'], ['supply', { supply: PULL.supply.min }, 'switch']]) { assert.equal(MACHINES[0].troubles[waitAt(1, 0, by).limit], id); assert.ok(k in changes('today')); }
  for (const id of Object.values(changes('today'))) { assert.ok(LAYERS.some(p => p.id === id)); assert.ok(takesOf(id, 'today', V, 'changed').of); }
  { let last = Infinity; for (const n of [1, 4, 16, 64, 95]) { const e = waitAt(n).energy; assert.ok(e > 0 && e < last, 'answers that share a reading take less each'); last = e; } }
  let last = 0; for (const n of [1, 4, 16, 64, 95]) { const b = waitAt(n).busy; assert.ok(b >= last && b <= 100); last = b; }
  for (const k of ['road', 'sums']) assert.ok(word(`lab.frame.${k}`));
});

test('another machine answers a problem, goes through all eight layers, and is judged by the same law', () => {
  const all = [...Array(PULL.answers.max).keys()].map(n => n + 1);
  MACHINES.forEach((x, m) => {
    /* whatever its engine says holds it up lies at a layer, and is said in words */
    for (const n of all) assert.ok(waitAt(n, m).limit in x.troubles, `${x.id}: ${waitAt(n, m).limit}`);
    for (const [limit, at] of Object.entries(x.troubles)) { assert.ok(LAYERS.some(p => p.id === at)); assert.ok(word(`${m ? x.id : 'lab.frame'}.${limit}`)); }
    if (!m) return;
    const w = ENGLISH[x.id];
    assert.ok(MACHINES.slice(0, m).some(before => x.answers in before.troubles), `${x.id} is an answer to a problem of a machine before it`);
    assert.match(w.whatIf, /\?$/, 'it is offered as a question');
    /* and it fails in a new way: by something that held up no machine before it, brought about with what a visitor can move */
    const pulls = [{}, ...Object.keys(changes(x.id)).map(k => ({ [k]: PULL[k].max }))], brings = Object.keys(x.troubles).filter(t => !MACHINES.slice(0, m).some(before => t in before.troubles));
    assert.ok(brings.some(t => pulls.some(change => all.some(n => waitAt(n, m, change).limit === t))), `${x.id} is held up by nothing that did not hold up a machine before it`);
    assert.deepEqual(MADE.filter(a => a.machine === x.id && a.level === STACK).map(a => a.place), ['whole', ...LAYERS.map(p => p.id)], `${x.id} is carried through every layer`);
    assert.deepEqual(Object.keys(w.says).sort(), Object.keys(x.says).sort());
    assert.deepEqual(Object.keys(w.lines).sort(), [...x.changes].sort(), `${x.id}: a changed layer says what it is now, and no other does`);
    /* it is better at something and worse at something: no machine wins at everything, in words or in energy */
    for (const [count, more] of [['all', 1], ['energy', -1]]) {
      const ahead = (n, a, c) => (waitAt(n, a)[count] - waitAt(n, c)[count]) * more > 0;
      /* where one is never ahead of today's, its line says so (never), and so does the page of the whole of it, in numbers */
      assert.equal(all.some(n => ahead(n, m, 0)), x.never !== count, `${x.id} against today's: ${count}`);
      if (x.never) assert.match(w.says.whole.body.join(' '), /\{takes(?!Today)\w+\}.*\{takesToday\}/, `${x.id} owns up to what it takes`);
      assert.equal(all.some(n => MACHINES.some((_, k) => k !== m && ahead(n, k, m))), x.first !== count, `${x.id} always wins: ${count}`);
    }
    /* and where nothing is ever ahead of it by one, today's machine is by what a word costs */
    if (x.first) { const cost = MEASURES.find(q => q.id === 'cost'); assert.ok(all.some(n => judged(cost, waitAt(n)).v < judged(cost, waitAt(n, m)).v), `${x.id} always wins`); }
  });
  /* the faster one is not always the one that takes less */
  assert.ok(all.some(n => (waitAt(n, 1).all > waitAt(n).all) !== (waitAt(n, 1).energy < waitAt(n).energy)));
  assert.equal(aSecond(waitAt(27).all), aSecond(waitAt(27, 1).all), 'where today catches up with memory that adds, as the page shows it');
  assert.ok(waitAt(26).all < waitAt(26, 1).all && waitAt(28).all > waitAt(28, 1).all);
});

test('no number is typed into a sentence, and every brace can be filled', () => {
  for (const a of FINDINGS) {
    const w = wordsAt(a.address);
    for (const t of [w.lead, ...w.body, w.turn ?? '', w.keeps, w.guess]) {
      for (const [, k] of t.matchAll(/\{(\w+)\}/g)) assert.ok(k in V || k in PULL, `${a.address}: {${k}}`);
      assert.doesNotMatch(t.replace('2 nm test chip', '').replace('27 °C', ''), /\d\s?(nm|V|mV|µA|pJ|%|°C)/, `${a.address} types a number`);
    }
  }
});

test('a word tied to the picture is tied to a thing that is there', () => {
  for (const a of FINDINGS) for (const t of [wordsAt(a.address).lead, ...wordsAt(a.address).body, wordsAt(a.address).turn ?? '']) for (const [, w, id] of t.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) assert.ok(thingsAt(a.address).includes(id ?? w), `${a.address}: "${w}" is tied to ${id ?? w}, and lab/things.js has: ${thingsAt(a.address).join(' ')}`);
  for (const p of PLACES) for (const k of Object.keys(ENGLISH[p.id].parts ?? {})) { const s = part(p.id, k, { ...V, supply: '1.20 V', n: 1, of: 2, volts: '1.10 V', need: '40%', width: '9 nm', pitch: 9, high: '9', times: '9', mm: '12', ticks: '9 ticks', adds: '36 adds' }); assert.doesNotMatch(s.name + s.line, /[{}]/, `${p.id}.${k}`); }
});

test('nothing visible is written in code: every word lives in words/', () => {
  for (const p of ALL.filter(p => /^(kit|places|lab)\/.*\.js$/.test(p))) {
    const code = read(p).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '').replace(/throw new \w+\([^;]*;/g, '');
    for (const [, s] of code.matchAll(/(?:text|name|line|title|placeholder|textContent)\s*[:=]\s*['"`]([^'"`]*)['"`]/g)) assert.doesNotMatch(s, /[A-Za-z]{3,} [a-z]{2,}|^[A-Z][a-z]{2,}/, `${p} writes "${s}"`);
    for (const [, s] of code.matchAll(/el\('\w+', '[^']*', ['"`]([^'"`]+)['"`]/g)) assert.fail(`${p} writes "${s}"`);
  }
});

test('a language may be partial and never breaks what it does not translate', async () => {
  for (const code of LANGUAGES.filter(c => c !== 'en')) for (const f of readdirSync(join(ROOT, 'words', code))) {
    const own = (await import(`../words/${code}/${f}`)).default, base = ENGLISH[f.replace('.js', '')];
    const walk = (a, b, at) => { for (const [k, v] of Object.entries(a)) { assert.ok(b?.[k] !== undefined, `${code}/${f}: ${at}${k} is not in English`); if (typeof v === 'object') walk(v, b[k], `${at}${k}.`); else assert.deepEqual([...v.matchAll(/\{\w+\}/g)].map(String).sort(), [...b[k].matchAll(/\{\w+\}/g)].map(String).sort(), `${code}/${f}: ${at}${k} lost a number`); } };
    walk(own, base, '');
  }
  await speak('test');
  assert.match(wordsAt('gate/idea').name, /^⟦.*⟧$/);
  await speak('xx');
  assert.equal(wordsAt('gate/idea').name, ENGLISH.gate.levels.idea.name, 'a language we do not have is English');
  await speak('en');
  assert.equal(JSON.stringify(everyString(ENGLISH, s => s)), JSON.stringify(ENGLISH), 'strings only');
});

test('there is no way laid out: from anywhere the questions lead almost everywhere', () => {
  for (const a of FINDINGS) { const seen = new Set([a.address]), next = [a.address]; while (next.length) for (const to of find(next.pop()).leads) if (!seen.has(to)) { seen.add(to); next.push(to); } assert.ok(seen.size >= FINDINGS.length * 0.7, `from ${a.address} the questions lead to only ${seen.size} of ${FINDINGS.length}`); }
  let n = 0; const roll = () => (n = (n * 16807 + 11) % 2147483647) / 2147483647;
  assert.ok(!elsewhere(['gate/idea'], ['gate/real'], 3, roll).includes('gate/idea'), 'what is not met yet comes first');
  assert.equal(new Set(elsewhere([], [], 3, roll).map(a => find(a).place)).size, 3);
});

test('no question owns a place: several wait in each, most are met in several, and none is ever answered', async () => {
  const ids = QUESTIONS.map(q => q.id);
  assert.deepEqual(Object.keys(ENGLISH.questions).sort(), [...ids].sort(), 'words and atlas list the same questions');
  assert.deepEqual(ALL.filter(f => f.startsWith('questions/')).sort(), ids.map(i => `questions/${i}.js`).sort(), 'one picture a question');
  for (const p of PLACES.filter(p => p.id !== 'whole')) {
    assert.ok(p.asks.length >= 2 && p.asks.length <= 4 && new Set(p.asks).size === p.asks.length && p.asks.every(q => ids.includes(q)), `${p.id}: a few questions, never one and never a wall of them`);
    /* one at a time, in words, another each time; what the visitor is doing can bring one up */
    const heard = []; for (let i = 0; i < p.asks.length; i++) heard.push(askAt(p.id, 'looking', heard));
    assert.equal(new Set(heard).size, p.asks.length, `${p.id}: all of them come round`);
    for (const doing of ['heat', 'broken']) { const near = p.asks.filter(q => QUESTIONS.find(x => x.id === q).when === doing); if (near.length) assert.ok(near.includes(askAt(p.id, doing, heard))); }
  }
  assert.doesNotMatch(read('kit/frame.js') + read('kit/words.js') + read('kit/question.js'), /createElementNS|<svg/, 'a question is shown as itself, never as a sign to be guessed');
  assert.ok(ids.filter(q => placesOf(q).length > 1).length >= ids.length * 0.6);
  for (const q of QUESTIONS) {
    assert.ok(placesOf(q.id).length, `${q.id} is felt nowhere`);
    for (const m of q.meets) assert.ok(ids.includes(m) && m !== q.id);
    const say = k => word(`questions.${q.id}.${k}`), card = (await import(`../questions/${q.id}.js`)).default;
    assert.match(say('ask'), /\?$/); assert.match(say('open'), /\?$/);
    /* its challenge can be met, is not met at the start, and is judged by an engine or by nobody */
    const judge = i => (card.engine ? runEngine(card.engine, i) : card.run(i)), first = judge(card.input(...card.start)), grid = [...Array(41).keys()].map(k => k / 40);
    assert.ok(!first.passes, `${q.id} is won before it is touched`);
    const won = (card.two ? grid.flatMap(u => grid.map(v => [u, v])) : grid.map(u => [u, 0.5])).filter(([u, v]) => judge(card.input(u, v)).passes);
    assert.ok(won.length, `${q.id} cannot be met`);
    for (const [u, v] of [card.start, won[0]]) { const i = card.input(...[u, v].concat(0.5).slice(0, 2)), r = card.read(judge(i), (k, f) => word(`questions.${q.id}.${k}`, f), i); assert.ok(r.reads.length && typeof r.said === 'string', q.id); for (const [n, k] of r.reads) { assert.ok(n); say(`reads.${k}`); } }
  }
});

test('a question is raised by things and leads on to things: at every place it stands a thing there asks it, and its picture is never only a way back to the one it was asked at', () => {
  for (const p of PLACES) for (const q of p.asks ?? []) assert.ok(raisedBy(q).some(to => find(splitThing(to).address).place === p.id), `${p.id}: nothing here raises ${q}`);
  for (const { id } of QUESTIONS) {
    const ways = [...read(`questions/${id}.js`).matchAll(/'(\w+\/\w+(?:~\w+)?)\.(\w+)'/g)].filter(([, at]) => FINDINGS.some(a => a.address === at)).map(([, at, thing]) => ({ to: `${at}.${thing}`, key: linkKey(at, thing), at, thing }));
    assert.ok(ways.length, `${id}: no way out of its picture`);
    for (const { to, at, thing } of ways) { assert.ok(thingsAt(at).includes(thing), `${id}: ${to}`); assert.ok(storyOf(find(at).place, thing, find(at).machine).is, `${id}: ${to} has no story`); }
    for (const from of raisedBy(id)) { const { address, id: t } = splitThing(from); assert.ok(ways.some(w => w.key !== linkKey(address, t)), `${id}: asked at ${from}, its picture leads only back there`); }
  }
});

test('a question keeps its place: it opens out of the picture, the layer stays in sight, and is the way back', () => {
  /* the layer lies at the foot, in the middle, whole, and leaves the question most of the page */
  for (const [W, H] of [[390, 844], [360, 640], [1100, 800], [1280, 620], [1440, 900], [2560, 1440]]) {
    const [x0, y0, x1, y1] = sightAt(W, H);
    assert.ok(Math.abs(x0 + x1 - W) < 1e-6 && y1 < H && y0 > H * 0.8 && y1 - y0 >= 56, `${W} by ${H}`);
    assert.ok((W - (x1 - x0)) / 2 > 110, `${W}: room for the way back beside it`);
  }
  assert.match(word('lab.question.close'), /\{layer\}/, 'the way back says where it goes');
  /* the title is the words over the picture, grown: both break into the same lines, so the widths go with the sizes */
  const css = read('kit/style.css'), of = (rule, k) => Number(css.match(new RegExp(`\\n${rule} \\{[^}]*?${k}`))[1]);
  assert.equal(of('\\.ask-inside h1', 'width: min\\(([\\d.]+)em'), (of('\\.big-ask', 'width: min\\((\\d+)px') - 40) / of('\\.big-ask', 'font: 400 (\\d+)px'));
  assert.ok(Math.abs(of('\\.ask-inside h1\\.long', 'width: min\\(([\\d.]+)em') - (of('\\.big-ask\\.long', 'width: min\\((\\d+)px') - 40) / of('\\.big-ask\\.long', 'font-size: (\\d+)px')) < 0.05);
  /* and it is a way that is gone, in and out, never a cut */
  for (const [a, b] of [[0, 1], [1, 0]]) { const d = createDials(); d.jump('ask', a); d.set('ask', b); let t = 0; while (d.value('ask') !== b) { const was = d.value('ask'); d.tick(1 / 60); t += 1 / 60; assert.ok((d.value('ask') - was) * (b - a) >= 0 && Math.abs(d.value('ask') - was) < 0.02 && t < 3); } assert.ok(t > 1.3 && t < 2.2, `${t.toFixed(1)} s`); }
});

test('the small print can be read: who says so, and what is a guess, on the page and in a story, over the sheet and over the sky', () => {
  const css = read('kit/style.css'), tone = k => css.match(new RegExp(`--${k}: (#[0-9a-f]{6})`))[1], light = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  for (const ground of ['sheet', 'sky']) for (const k of ['note', 'accent-ink']) assert.ok((light(tone(ground)) + 0.05) / (light(tone(k)) + 0.05) >= 4.5, `${k} on ${ground}`);
  for (const rule of ['\\.claim \\.page-source, \\.page-end details', '\\.closer \\.guessed', '\\.page \\.page-thing \\.guessed, \\.page \\.page-also']) { const [, size, color] = css.match(new RegExp(`\\n${rule} \\{ font-size: (?:max\\()?([\\d.]+)px[^}]*color: var\\(--([\\w-]+)\\)`)) ?? []; assert.ok(size >= 13 && color === 'note', `${rule}: ${size} ${color}`); }
});

test('the page is one even sheet: nothing glows, fades or lies behind the words, and the picture never touches them', () => {
  const css = read('kit/style.css'), from = css.indexOf('/* reading: '), page = css.slice(from, css.indexOf('/* where today', from));
  assert.ok(from > 0);
  assert.doesNotMatch(page, /gradient|mask|blur|shadow|::before/, 'no light, no haze and no soft edge on the page');
  for (const [W, H] of [[1280, 720], [1440, 900], [1920, 1080], [2560, 1440]]) {
    const [x0] = plateAt(W, H), [, names] = css.match(/body:not\(\.fab, \.brain\) \.page \{ left: (\d+)px/), [, margin, less] = css.match(/margin-left: (\d+)px; width: min\(calc\(var\(--reading\) \* 33\), 55vw - (\d+)px\)/);
    for (const size of [18, 20.5, 23.5]) assert.ok(+names + +margin + Math.min(size * 33, W * 0.55 - less) < x0 - 20, `${W}: the words reach the picture`);
  }
});

test('search finds a place by its name, by a part, and by a word in its text', () => {
  const list = index(), top = t => search(list, t)[0]?.address;
  assert.equal(top('city of blocks'), 'blocks/real');
  assert.equal(top('cutaway gate'), 'gate/cutaway');
  assert.equal(top('distance is heat'), 'wiring/real+heat');
  assert.match(top('oxide') ?? top('insulating skin'), /^switch\//);
  assert.match(top('red blood cell'), /^wiring\//);
  assert.match(top('memory that adds'), /~adds$/);
  assert.ok(search(list, "moore's law").some(f => f.ask === 'moore'));
  assert.deepEqual(search(list, 'zebra'), []);
  assert.deepEqual(search(list, '  '), []);
});

test('every file can be read by the browser: nothing half joined is left in it', () => {
  for (const f of ALL.filter(f => /\.(js|mjs|css|html)$/.test(f))) assert.doesNotMatch(read(f), /^(<{7} |={7}$|>{7} )/m, `${f}: two versions were joined and not settled`);
  /* the two pages themselves are loaded by no test, for they need a screen */
  for (const f of ['kit/app.js', 'fab/app.js']) { const r = spawnSync(process.execPath, ['--check', join(ROOT, f)], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); }
});

test('what a file asks of another is there: a browser stops at the first name that is not', () => {
  for (const f of ALL.filter(f => /\.m?js$/.test(f))) for (const [, names, from] of read(f).matchAll(/^import (?:\w+, )?\{([^}]*)\} from '(\.[^']+)';/gm)) {
    const at = join(f, '..', from), text = ALL.includes(at) ? read(at) : null; if (from.includes('vendor')) continue; assert.ok(text !== null, `${f}: there is no ${at}`);
    for (const n of names.split(',').map(x => x.split(' as ')[0].trim()).filter(Boolean)) assert.match(text, new RegExp(`export[^;]*?[\\s{,]${n.replace('$', '\\$')}\\s*[=(,}{]|export (?:async )?(?:function\\*?|class|const|let) ${n.replace('$', '\\$')}\\b|export [^;]*? as ${n}\\b`), `${f}: ${at} has no ${n}`);
  }
});

test('every fact the page cites has a name in words', () => FACTS.forEach(f => assert.ok(word(`lab.facts.${f.id}`), f.id)));

test('the map is the lab as it is now', () => assert.equal(read('MAP.md'), map(), 'MAP.md is behind: npm run map'));

test('there is little to read, and it stays little', () => {
  const docs = ALL.filter(p => p.endsWith('.md')).sort();
  assert.deepEqual(docs, ['CLAUDE.md', 'MAP.md', 'README.md'], 'direction lives in the core page, what is built in MAP.md; a new document needs the owner');
  assert.ok(KB(['CLAUDE.md']) < 2.5 && KB(['README.md']) < 4, 'CLAUDE.md and README.md stay short');
  /* to work on one place: the rules, the atlas, its words and its own code */
  const WIRES = ['wires/', 'chip/size.js', 'chip/blocks.js'];   // the wires have a folder of their own; of the Chip's they read its sizes and its plan
  const folder = { whole: 'stack', chip: 'chip', blocks: 'chip', topwires: WIRES, wiring: WIRES, lowwires: WIRES, gate: 'gate', switch: 'switch' };
  for (const p of PLACES) {
    const need = ['CLAUDE.md', 'lab/atlas.js', `words/en/${p.id}.js`, ...ALL.filter(f => [folder[p.id] ?? p.id].flat().some(d => f.startsWith(`places/${/[/.]/.test(d) ? d : `${d}/`}`)) && !MACHINES.some(m => f.endsWith(`/${m.id}.js`)))];
    assert.ok(KB(need) < 60, `${p.id} takes ${KB(need).toFixed(0)} KB to read before a change; split it`);
  }
  /* the Block's city is drawn on the chip, and what is its own lies in its own folder: that is no more to read either */
  assert.ok(KB(['CLAUDE.md', 'lab/atlas.js', 'words/en/blocks.js', 'engines/adder.js', 'places/stack/parts.js', ...ALL.filter(f => f.startsWith('places/blocks/'))]) < 60, 'the Block, by itself');
  assert.ok(KB(['CLAUDE.md', 'lab/atlas.js', 'words/en/blocks.js', 'engines/waiting.js', 'places/stack/parts.js', ...ALL.filter(f => f.startsWith('places/queue/'))]) < 60, 'and what it is about');
  assert.ok(KB(['CLAUDE.md', 'lab/atlas.js', 'words/en/beneath-inside.js', 'engines/under.js', 'engines/data/beneath.js', 'places/stack/parts.js', ...ALL.filter(f => f.startsWith('places/beneath/'))]) < 60, 'and what lies under a bank');
  for (const own of [['places/flows/index.js', 'engines/onward.js'], ['places/flows/across.js', 'engines/spread.js', 'engines/flows.js']]) assert.ok(KB(['CLAUDE.md', 'lab/atlas.js', 'words/en/flows-inside.js', 'places/stack/parts.js', ...own]) < 60, `where numbers flow, ${own[0]}`);
  /* so do the Chip's own three ways of being drawn, each a work by itself */
  for (const own of [['places/die/cut.js'], ['places/die/road.js', 'places/die/trip.js', 'engines/trip.js'], ['places/dark/index.js', 'engines/dark.js', 'words/en/chip-idea.js']]) assert.ok(KB(['CLAUDE.md', 'lab/atlas.js', 'words/en/chip.js', 'places/stack/parts.js', ...own]) < 60, `the Chip, ${own[0]}`);
  /* and the Atom's, of which the free electrons and their step lie in a folder of their own */
  for (const own of ['freed', 'step']) assert.ok(KB(['CLAUDE.md', 'lab/atlas.js', 'words/en/atom.js', 'places/stack/parts.js', 'places/free/index.js', 'places/free/lattice.js', `places/free/${own}.js`]) < 60, `the Atom, ${own}`);
  /* and on one machine: the same, with its own words, its own plates and what plates are made of */
  for (const m of MACHINES.slice(1)) assert.ok(KB(['CLAUDE.md', 'lab/atlas.js', 'machines/index.js', `machines/${m.id}.js`, 'engines/wait.js', `words/en/${m.id}.js`, `places/stack/${m.id}.js`, 'places/stack/index.js', 'places/stack/parts.js']) < 65, m.id);
  /* a file or a page named in a comment is really there */
  for (const f of ALL.filter(f => /\.(js|mjs|css)$/.test(f))) for (const [, named] of read(f).matchAll(/\b((?:docs|kit|places|engines|words|lab|tests)\/[\w./-]+\.(?:js|mjs|md|css))\b/g)) assert.ok(existsSync(join(ROOT, named)) || /Old repo|before-zero|old lab|focusxyz11/i.test(read(f)), `${f} names ${named}, which is not there`);
});

test('a caption is one claim: the picture carries the rest, and the page tells it', () => {
  const words = t => t.trim().split(/\s+/).length;
  for (const a of [...ADDRESSES, ...MADE]) {
    const { name, lead } = wordsAt(a.address);
    assert.ok(words(lead) <= 14, `${a.address}: its line has ${words(lead)} words`);
    assert.ok(words(name) <= 7, `${a.address}: its name has ${words(name)} words`);
  }
  for (const m of MACHINES) for (const p of LAYERS) { const t = takesOf(p.id, m.id); assert.ok(words(`${t.much} ${t.of}`) <= 10, `${m.id}, ${p.id}: what one word takes there`); }
});

test('a slider stands only where it moves something: where a level says there is none, the picture has its own grip, or nothing in it answers to a slider', () => {
  const none = [...ADDRESSES, ...MADE].map(a => a.address).filter(a => !sliderAt(a));
  assert.deepEqual(none, NONE);
  const grip = { 'atom/larger': 'warmth', 'atom/idea': 'warmth' };   // heat and floor are dragged in the picture there (places/free/)
  const still = ['switch/real', 'atom/real'];   // a voltage cannot be seen on metal or on an atom at true size; where heat is followed at the Switch it can
  assert.deepEqual(none, [...still, ...Object.keys(grip)]); assert.equal(sliderAt('switch/real+heat'), 'supply');
  assert.ok(Object.keys(grip).every(a => thingsAt(a).includes(grip[a])), 'the grip can be asked about');
});
