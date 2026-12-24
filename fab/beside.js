/* Two pictures of one moment: at the left what becomes of the chip, at the right where in the factory that is done. One hand on
   time moves both. The factory is the visitor's own, as it was last redesigned (fab/line.js): change a machine there, and the
   wafer goes another way here. The one can be given the whole page, and the other grows out of its half until it is the
   factory. Where each step is done: engines/steps.js (doerOf); here only what is not a step of the line. */

import { STEPS, doerOf } from '../engines/steps.js';
import { NAMES } from '../engines/lap.js';

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const KINDS = STEPS.map(doerOf), ROUND = NAMES, RIDE = 0.3;
/* the rooms that are houses, not steps of the line; and in the room of the wafer, which steps are done in the house that packs */
const HOUSE = { crystal: 'crystal', join: 'pack', box: 'hall', mind: 'taught' }, PACKED = ['try', 'cut', 'pick'];

export function createBeside({ stage, redo, names, say, still }) {
  const el = (tag, cls) => { const e = document.createElement(tag); e.className = cls; return e; };
  const left = el('button', 'side'), right = el('button', 'side'), tag = el('div', 'house kind doer');
  for (const b of [left, right]) { b.type = 'button'; b.append(el('b', ''), el('small', '')); }
  names.append(left, right, tag);
  let floor = '', way = [], round = [], view = null, was = '';
  const put = (e, v) => { if (e.textContent !== v) e.textContent = v; };

  /* where the wafer is at this moment: { slot, from, long, ride } or { house }; name: what that place is called */
  function guide(room, i, p, id) {
    const now = redo.state.floor.join();
    if (now !== floor) { floor = now; way = redo.scene.route(KINDS, redo.state.floor); round = redo.scene.route(ROUND, redo.state.floor); }
    const house = HOUSE[room] ?? (room === 'wafer' && PACKED.includes(id) ? 'pack' : null);
    if (house) return { house, name: say(`beside.houses.${house}`) };
    let q, ride = smooth(0, RIDE, p), kind;
    if (room === 'wafer') { if (id === 'blank') return { slot: null, name: '' }; if (id === 'print') { q = round[1]; ride = 1; kind = 'print'; } else { const u = Math.min(ROUND.length - 1e-6, p * ROUND.length), k = Math.floor(u); q = round[k]; ride = smooth(0, 0.4, u - k); kind = ROUND[k]; } } else { q = way[i]; kind = KINDS[i]; }
    return { ...q, ride, kind, name: q.slot === null ? '' : say(STEPS[i]?.id === 'flash' && room === 'spot' ? 'beside.oven' : `line.kinds.${kind}.name`) };
  }

  return {
    left, right,
    guide,
    /* how the half at the right is looked at: the part of the floor that matters, in the room between x0 and x1, top and foot */
    camera(f, dt, room, { x0, x1, top, foot, W, H, by }) {
      const v = f.view, tilt = 0.7, turn = 0.24, want = { x: v.x, z: v.z, mid: v.mid, span: Math.max((v.high * Math.cos(tilt) + v.deep * Math.sin(tilt)) * H / (by * Math.max(110, foot - top)), 1.08 * (v.broad + v.deep * Math.sin(turn)) * H / (by * (x1 - x0))) };
      if (!view || was !== room) view = want; was = room;
      const soft = still() ? 1 : 1 - Math.exp(-dt / 0.6);
      view = { x: mix(view.x, want.x, soft), z: mix(view.z, want.z, soft), mid: mix(view.mid, want.mid, soft), span: Math.exp(mix(Math.log(view.span), Math.log(want.span), soft)) };
      return { span: view.span, center: [view.x, view.mid, view.z], tilt, turn, shade: 0.9, aside: [(x0 + x1) / 2 / W - 0.5, (top + foot) / 2 / H - 0.5] };
    },
    /* the names of the two pictures, and that of the machine, once the camera stands */
    after(g, { on, two, mid, W, L, alone }) {
      put(left.firstChild, say('beside.chip')); put(left.lastChild, say('beside.chipAct'));
      put(right.firstChild, g.house ? g.name : say('beside.factory')); put(right.lastChild, say(alone ? 'beside.show' : 'beside.factoryAct'));
      const show = 1 - smooth(0, 0.4, two);
      left.style.opacity = on * show; right.style.opacity = show; for (const [b, s] of [[left, on * show], [right, show]]) b.style.visibility = s > 0.05 ? '' : 'hidden';
      left.style.left = `${(L + mid) / 2}px`; right.style.left = `${mix(W - 110, (mid + W) / 2, on)}px`;
      const at = g.slot !== null && g.slot !== undefined ? stage.project(...redo.scene.nameAt(g.slot)) : null, seen = at && g.name ? on * show : 0;
      tag.style.opacity = seen; tag.style.visibility = seen > 0.05 ? '' : 'hidden';
      if (at) { put(tag, g.name); tag.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px) translate(-50%, -100%)`; }
    },
    away() { for (const e of [left, right, tag]) { e.style.opacity = 0; e.style.visibility = 'hidden'; } view = null; }
  };
}
