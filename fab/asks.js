/* A big question, met where things are made. A thing raises it (`asks`, fab/things.js), in its story and on the page, and it
   opens right here: the lab's own question (kit/question.js), out of the picture and back into it. The picture draws back
   to the foot meanwhile, small and still, and is the way back, as in the lab. */

import { createQuestion, sightAt } from '../kit/question.js';
import { load, save } from '../kit/visit.js';

const mix = (a, b, t) => a + (b - a) * t;

/* called(): what the way back is called; room(): where the thing lies on the page, [x0, y0, x1, y1]; onPlace(address): into the lab */
export function createAsks(frame, { world, still, called, room, onPlace }) {
  const visit = load(), body = document.body;
  const keep = () => save({ ...load(), best: visit.best, heard: visit.heard });
  let pushed = false, from = null, last = null;
  const question = createQuestion(frame, { visit, onKeep: keep, still, onPlace, onBack: () => close(), layer: () => null, called });
  /* the browser's own way back leads out of it too */
  function open(id, at = null) { if (question.now() === id) return; if (!question.now()) from = room(); if (!question.now() && !at) { history.pushState(null, '', `#ask-${id}`); pushed = true; } question.show(id); }
  function close() { if (!question.now()) return; if (pushed) { pushed = false; history.back(); } else question.show(null); }
  return {
    question, open, close, now: () => question.now(),
    /* the browser went back: whoever was in a question is out of it. Whether that was it */
    came() { pushed = false; if (!question.now()) return false; question.show(null); return true; },
    /* v: how far it is open, 0 to 1; plate: the picture's own piece of the page. The picture is not drawn anew for it, only
       laid smaller, so it is whatever stood there */
    at(v, plate, W, H) {
      body.style.setProperty('--ask', v.toFixed(3));
      body.classList.toggle('wondering', v > 0); body.classList.toggle('asking', v > 0.4); body.classList.toggle('asked', v > 0.4);
      question.at(v);
      if (question.now() !== last) { last = question.now(); if (last && location.hash !== `#ask-${last}`) history.replaceState(null, '', `#ask-${last}`); }   // one question may lead to the next
      if (!v) { if (world.style.transform) world.style.transform = ''; return plate; }
      const k = 1 - (1 - v) ** 2, to = sightAt(W, H), q = from ?? [0, 0, W, H], wide = to[2] - to[0], high = to[3] - to[1], ratio = wide / high, w = Math.min(plate[2] - plate[0], Math.max(q[2] - q[0], (q[3] - q[1]) * ratio) * 1.04), mid = [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2];
      const shown = plate.map((p, i) => mix(p, to[i], k)), cw = mix(plate[2] - plate[0], w, k), s = (shown[2] - shown[0]) / cw, ch = (shown[3] - shown[1]) / s, x = mix((plate[0] + plate[2]) / 2, mid[0], k) - cw / 2, y = mix((plate[1] + plate[3]) / 2, mid[1], k) - ch / 2;
      world.style.transformOrigin = '0 0'; world.style.transform = `translate(${(shown[0] - x * s).toFixed(2)}px, ${(shown[1] - y * s).toFixed(2)}px) scale(${s.toFixed(5)})`;
      return [x, y, x + cw, y + ch];
    }
  };
}
