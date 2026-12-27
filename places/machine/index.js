/* The machine as it stands in a room: a dark box, its lid and one long side off, and in it what eight packages need to be
   fed, joined and kept cool. One lies bare: there the way goes down. Sizes and the way in: size.js. The
   boxes: build.js. What is round: round.js. Nothing moves by itself: nothing you could see does. A cooler can be
   lifted off, one at a time. The more a package draws than for one answer, the warmer its cooler and the air behind look;
   while heat is followed each thing has the colour of all it draws (engines/cooling.js). */

import { MM, MODULES, OPEN, OUTLINES, SWITCHES, SUPPLIES, STICKS, BOX, BACK, FRONT, NEAR, FAR, FLOOR, TOP, BOARD, SHELVES, HEART, LOOSE, LYING, SHARE, WAY, ROUND, cooler, own, wayAt, poseIn, roomIn, fitIn, cornersOf, between } from './size.js';
import { build } from './build.js';
import { coolerOf, moreAt, tinge } from '../cooled/parts.js';
import { createRound } from './round.js';
import { calm } from '../../kit/boxes.js';
import { first } from '../../kit/touch.js';
import { labelsOf, part, word } from '../../words/index.js';
import { runEngine } from '../../engines/contract.js';
import cooling, { MOST, REST } from '../../engines/cooling.js';
import { mix, smooth } from '../stack/parts.js';
import { createCooled, CUTS, HERE } from '../cooled/index.js';

const LIFT = [160, 215], SLOW = 0.8;   // drawn: how far a cooler is lifted, in mm, from the side and from above; in how many seconds

/* a material of the kit's; at Real its colour, how far toward it, how rough, how much a metal */
const LOOKS = {
  case: ['gate', '#1b1c20', 0.85, 0.46, 0.4], inside: ['gate', '#34363c', 0.75, 0.62, 0.3], cover: ['contact', '#a6abb2', 0.85, 0.34, 0.92], fin: ['contact', '#9a9fa7', 0.7, 0.42, 0.85], dull: ['sheet', '#666c77', 0.8, 0.4, 0.8],
  copper: ['copper', '#96593a', 0.95, 0.3, 0.92], board: ['coat', '#24221f', 0.85, 0.5, 0.15], part: ['gate', '#17181b', 0.8, 0.5, 0.15], plastic: ['gate', '#26282d', 0.8, 0.55, 0.1], metal: ['contact', '#a9adb4', 0.6, 0.36, 0.88],
  substrate: ['spacer', '#93836f', 0.8, 0.6, 0], silicon: ['silicon', '#3d434d', 0.7, 0.3, 0.5], die: ['silicon', '#7d8696', 0.85, 0.14, 0.8]
};

/* the heat of each thing and of the air, against the most */
export function heatsAt(each) {
  const c = v => Math.min(1, v), out = { package: c(each / MOST) };
  for (const [k, [share, n]] of Object.entries(SHARE)) out[k] = c(REST * share / n / MOST);
  out.air = 0.42 * runEngine(cooling, { each }).values.warmer / runEngine(cooling, { each: MOST }).values.warmer;
  return out;
}

export function createMachine(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), body = new THREE.Group(), colour = new THREE.Color();
  scene.add(group);
  group.add(body);
  const looks = Object.fromEntries(Object.entries(LOOKS).map(([k, [name]]) => [k, kit.copy(name)])), meshes = [];
  /* one mesh for each look */
  function lay(to, list, hood = -1) {
    for (const look of new Set(list.map(p => p.look))) {
      const mine = list.filter(p => p.look === look), m = kit.mesh(to, mine.length, looks[look]);
      mine.forEach((p, i) => { kit.set(m, i, p.box.map(v => v * MM)); m.setColorAt(i, colour.setScalar(p.tone)); });
      kit.sent(m);
      if (look === 'fin') m.receiveShadow = false;   // or they flicker
      meshes.push({ m, hood, list: mine, heats: mine.map(p => p.heat) });
    }
  }
  const all = build(), hoods = MODULES.map(() => new THREE.Group());
  lay(body, all.filter(p => p.cooler === null));
  hoods.forEach((g, i) => { body.add(g); lay(g, all.filter(p => p.cooler === i), i); });
  /* the bare package stands here itself (places/package/). The cooler that lay on it lies on its side on the ground, with the mark the chip left */
  const loose = new THREE.Group(), [lx, ly, lz] = LOOSE.size, c = coolerOf([-lx / 2, lx / 2, 0, ly, -lz / 2, lz / 2]).map(([look, b, tone]) => ({ look, tone, heat: null, box: [b[0], b[1], b[4], b[5], -b[3], -b[2]] }));
  c.push({ look: 'copper', tone: 0.92, heat: null, box: [-34, 34, -34, 34, 0, 1.2] }, { look: 'dull', tone: 1.1, heat: null, box: [-13, 13, -15.6, 15.6, 1.1, 1.5] });
  lay(loose, c);
  const boxed = meshes.slice(0, -1 * new Set(c.map(p => p.look)).size), cut = createCooled(stage, kit, body, boxed);   // cut open: places/cooled/
  loose.position.set(LOOSE.at[0] * MM, (LOOSE.at[1] + lz / 2) * MM, LOOSE.at[2] * MM);
  loose.rotation.y = LOOSE.turn;
  body.add(loose);
  const rounds = new THREE.Group(), round = createRound(stage, rounds);
  rounds.scale.setScalar(MM);
  body.add(rounds);

  /* which cooler is up, how far each is, how far one leans over to see under it; share: how many packages write one word together */
  let up = -1, lean = 0, level = 0, share = 1, narrow = false, live = {}, warm = 0, long = '', zoomNow = -1, warmed = '', more = 0, told = '', near = null, page; const round_ = { turn: 0, tilt: 0 };   // how far one is led round (ROUND)
  const lift = hoods.map(() => 0), risen = i => mix(...LIFT, lean) * (narrow && level > 0.5 ? 0.4 : 1) * smooth(0, 1, lift[i]), raised = (b, i) => [b[0], b[1], b[2] + risen(i), b[3] + risen(i), b[4], b[5]];
  const toggle = i => { up = up === i ? -1 : i; };
  const lit = l => l.map(b => b.map(x => x * MM));
  /* what can be done to a cooler; and all the room it takes, with what it covered */
  const offOn = i => ({ do: () => toggle(i), says: () => word(`machine.does.${up === i ? 'on' : 'off'}`) });
  const both = i => { const a = own(MODULES[i]), b = raised(cooler(MODULES[i]), i); return a.map((v, k) => (k % 2 ? Math.max : Math.min)(v, b[k])); };

  const around = [...cornersOf(BOX), ...cornersOf(LYING)];
  function look(zoom, { size: [W, H], unit, room: given, wider = 1, small = false, away = 0, close = null, dt = 0, still }) {
    const lens = H / 2 / Math.tan(stage.camera.fov * Math.PI / 360), room = small ? given : roomIn(given, H, 1 - away), p = poseIn(room), seen = stage.seen();
    for (const k of ['turn', 'tilt']) round_[k] += ((ROUND[close]?.[k] ?? p[k]) - p[k] - round_[k]) * (still ? 1 : 1 - Math.exp(-dt / 0.45));
    const pose = { turn: p.turn + round_.turn, tilt: mix(p.tilt + round_.tilt, 1.2, lean) };
    const f = fitIn(around, pose, room, lens);
    const whole = { span: f.d * unit / lens / wider, center: HEART, ...pose, aside: [f.at[0] / W - 0.5, f.at[1] / H - 0.5] };
    return level > 0 ? cut.toward(whole, cut.view({ size: [W, H], unit, wider, small }, room), level) : between(whole, { span: WAY.span, center: [0, 0, 0], tilt: WAY.tilt, turn: WAY.turn, aside: seen.aside }, wayAt(zoom));
  }

  /* left out: a name that would lie on one before it; close to a thing, one that leaves the picture */
  function apart(list) {
    const stood = [];
    for (const l of list) {
      const p = stage.project?.(...l.at);
      if (!p || (narrow && !near)) continue;
      const half = l.text.length * 3.55 + 9, y = p[1] + (l.down ? 20 : -44), [x0, x1] = [p[0] - half, p[0] + half];
      if (near ? x0 < (page[0] > 900 ? 170 : 10) || y < 96 : stood.some(o => x0 < o[1] && x1 > o[0] && Math.abs(y - o[2]) < 24)) l.w = 0; else stood.push([x0, x1, y]);
    }
    return list;
  }

  return {
    group,
    update(state) {
      const { zoom, style, heat, dt, still, values, wait, size, unit } = state;
      /* it sinks away as one goes on from the package */
      const sunk = Math.max(smooth(WAY.to, WAY.to + 0.05, zoom), zoom < WAY.own ? 0 : smooth(0, 0.48, state.level));
      group.visible = zoom >= WAY.seen && sunk < 1;
      body.position.y = -420 * MM * sunk;
      level = zoom < WAY.own ? state.level : 0;
      const down = cut.cut(level);
      loose.position.y = (LOOSE.at[1] + lz / 2 - down) * MM; rounds.position.y = -down * MM; loose.visible = rounds.visible = down < 419;
      zoomNow = zoom; narrow = state.small || state.away > 0.5; near = state.close ?? null; page = size;
      if (!group.visible) { up = -1; lean = round_.turn = round_.tilt = 0; lift.fill(0); return null; }
      live = values; warm = heat; share = state.set.share; long = values.boxLong;
      if (zoom > WAY.own || (state.close !== undefined && state.close !== 'cooler')) up = -1;   // it goes back on when one looks away from it

      hoods.forEach((g, i) => { const to = i === up ? 1 : 0, by = still ? 1 : dt / SLOW; lift[i] = lift[i] < to ? Math.min(to, lift[i] + by) : Math.max(to, lift[i] - by); g.position.y = risen(i) * MM; });
      const over = up < 0 || level > 0 || MODULES[up].col === 0 || up === OPEN + 2 ? 0 : 1;   // at the open side, and behind the bare one, one sees in anyway
      lean += (over - lean) * (still ? 1 : 1 - Math.exp(-dt / 0.32));

      const past = zoom >= WAY.to || (state.level > 0 && !level), v = look(zoom, state), perMm = unit / v.span;
      for (const [k, [, to, by, rough, metal]] of Object.entries(LOOKS)) {
        const m = looks[k], real = (1 - heat) * (1 - smooth(0, 0.6, level));
        if (level && LOOKS[k][0] === 'gate') m.color.lerp(colour.set('#b3afa5'), smooth(0, 0.6, level));   // blue is power there
        m.color.lerp(colour.set(to), by * real);
        m.userData.side.copy(m.color).multiplyScalar(k === 'fin' || k === 'cover' ? 0.92 : 0.88);
        m.roughness = mix(m.roughness, rough, real); m.metalness = mix(m.metalness, metal, real);
      }
      if (level < 0.5) for (const [k, gap, to] of [['fin', 9, '#b4b7bc'], ['dull', 10, '#74787f']]) calm(looks[k], gap * perMm, colour.set(to));
      /* at the package, what stands round it is only a hint of where it lies */
      const hint = 0.8 * smooth(-0.035, 0, zoom);
      if (hint > 0) { colour.setRGB(...style.sky, THREE.SRGBColorSpace).multiplyScalar(0.42); for (const m of Object.values(looks)) { m.color.lerp(colour, hint); m.userData.side.lerp(colour, hint); m.roughness = mix(m.roughness, 0.95, hint); m.metalness *= 1 - hint; } }

      const each = Math.min(MOST, wait.all * wait.energy / wait.share), off = lift.map(v => v.toFixed(1)), key = `${each.toFixed(0)}|${off}|${hint.toFixed(2)}`, h = heatsAt(each), bare = 1 - hint / 0.8;
      if (heat > 0 && key !== warmed) { warmed = key; for (const { m, heats, hood } of meshes) kit.warm(m, i => (heats[i] ? Math.min(1, h[heats[i][0]] * heats[i][1]) * (1 - (lift[hood] ?? 0)) * bare : 0)); }   // one that is off carries nothing
      more += (moreAt(each) - more) * (still ? 1 : 1 - Math.exp(-dt / 0.5));
      const shows = more * (1 - smooth(0, 0.4, level)) * bare, now = `${shows.toFixed(2)}|${off}`;
      if (now !== told) { told = now; for (const { m, list, hood } of meshes) if (hood >= 0) tinge(m, list, shows * (1 - lift[hood]), colour); }
      round.update(style, heat, h.air, shows);
      cut.update({ level, dt, still, watts: each, off: up === HERE, warmth: h.air / 0.42, close: state.close });
      return past ? null : { ...v, span: v.span * MM, center: v.center.map(x => x * MM), by: 1 - smooth(WAY.over, WAY.to, zoom), alone: true, bent: zoom < WAY.from + 0.01 };   // its length stands on it
    },
    holds: (zoom, level) => zoom >= WAY.seen && zoom < WAY.own && level < 1.5,
    telling: () => (level > 0.5 && up === HERE ? { on: false, text: word('machine.stuck', live) } : level > 0.5 ? { on: true, text: word('machine.flow', live) } : warm < 0.5 ? null : { on: true, text: word('machine.telling', live) }),
    stops: () => up >= 0,
    values: () => (up < 0 ? {} : { carried: word('machine.nothing', live) }),

    /* the nearest outline the ray meets; a cooler where it hangs */
    pick(o, d, v) {
      const ray = o.map(x => x / MM); let best = null;
      if (level > 0.5) { const hit = cut.pick(ray, d, risen(HERE)); return hit && { ...part('machine', hit.key, v), boxes: lit(hit.boxes), proud: 0.3 * MM, act: hit.key === 'cooler' ? offOn(HERE) : null }; }
      const meet = (key, list, act) => { const hit = first(ray, d, list); if (hit && (!best || hit.t < best.t)) best = { t: hit.t, key, i: hit.i, act }; };
      const hung = MODULES.map((m, i) => (i === OPEN ? null : raised(cooler(m), i)));
      meet('cooler', hung);
      meet('bare', MODULES.map(own));
      meet('loose', [LYING]);
      for (const k of ['between', 'supply', 'fans', 'board', 'computer']) meet(k, OUTLINES[k]);
      meet(null, [[BACK, BOARD[0], SHELVES.packages, SHELVES.packages + 2, FAR, NEAR], [BACK, FRONT, SHELVES.computer, SHELVES.computer + 2, FAR, NEAR - 6]]);   // a shelf hides what lies under it
      if (!best?.key) return null;
      const { key, i } = best, said = k => part('machine', k, v), proud = 0.6 * MM;
      if (key === 'cooler') return { ...said('cooler'), boxes: lit([hung[i]]), proud, act: offOn(i), now: () => lit([both(i)]) };
      if (key === 'loose') return { ...said('loose'), boxes: [], whole: lit([LYING]), now: () => lit([LYING]), act: {}, fill: { carried: word('machine.apart') } };   // it lies turned, and what is lit never does
      if (key === 'bare') return { ...said('package'), boxes: lit([own(MODULES[i])]), proud, act: { go: 'package/real' } };
      return { ...said(key), boxes: lit(OUTLINES[key]), whole: lit(OUTLINES[key]), proud, act: null };
    },
    labels() {
      const w = (1 - smooth(-0.135, -0.115, zoomNow)) * (1 - smooth(0, 0.25, level)), s = narrow ? 3 : 2, names = labelsOf('machine'), l = (id, at, more = {}) => ({ id, text: names[id], at: at.map(x => x * MM), w, ...more });
      if (level > 0.5) return group.visible ? cut.names(risen(HERE), names, narrow).map(n => ({ ...n, at: n.at.map(x => x * MM), w: cut.shown })) : [];
      return !group.visible ? [] : apart([
        l('cooler', [MODULES[HERE].x, TOP + 4 + risen(HERE), MODULES[HERE].z]),
        l('between', [SWITCHES[s][0] + 90, SWITCHES[s][3], SWITCHES[s][4] + 40]),
        l('fans', [FRONT - 60, BOX[3], narrow ? NEAR - 110 : (FAR + NEAR) / 2 - 60]),
        l('supply', [SUPPLIES[0][0] + 100, SUPPLIES[0][2] + 20, NEAR], { down: true }),
        l('loose', [LYING[0] + 60, LYING[3], LYING[5]]),
        l('computer', [STICKS[7][1] - 20, STICKS[7][2] + 14, NEAR])
      ]);
    },
    bars: () => (group.visible && !narrow ? [{ from: [BACK * MM, FLOOR * MM, (NEAR + 26) * MM], to: [FRONT * MM, FLOOR * MM, (NEAR + 26) * MM], text: long, w: (1 - smooth(-0.135, -0.115, zoomNow)) * (1 - lean) * (1 - smooth(0, 0.4, level)) }] : []),
    spots(v) {
      const names = labelsOf('machine');
      return Object.entries(level > 0.5 ? CUTS : { cooler: [cooler(MODULES[HERE])], loose: [LYING], ...OUTLINES }).map(([id, l]) => { const b = lit(l), s = [0, 2, 4].map(k => (Math.min(...b.map(q => q[k])) + Math.max(...b.map(q => q[k + 1]))) / 2); return { id, fill: id === 'loose' ? { carried: word('machine.apart') } : undefined, entire: id !== 'cooler' && id !== 'package', name: id in names ? id : undefined, boxes: b, at: s, act: id === 'package' ? { go: 'package/real' } : id === 'cooler' ? offOn(HERE) : null, now: level > 0.5 && cut.shows[id] ? () => lit(cut.shows[id](risen(HERE))) : id === 'cooler' ? () => lit([both(HERE)]) : id === 'between' ? () => lit([...l, ...(share > 1 ? MODULES.slice(0, share).map((m, i) => (i === OPEN ? own(m) : both(i))) : [])]) : undefined }; });
    }
  };
}
