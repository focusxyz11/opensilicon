/* What can be measured where one stands, while something is wrong with a machine (lab/cases.js): it stands under the name of the layer, in the place of its line.
   First the one thing to do; then what was read, and what could be done about it; then what that did. onLook(): measure; onMend(): repair; onTry(address): there a hand can do the same.
   Where a fault shows only now and then, there is no such one thing to do: the visitor chooses two numbers, and sees what comes out (kit/gauges.js); it can be repaired while what stands there is wrong. onPair(i): these. */

import { createGauges } from './gauges.js';
import { hashOf } from './ways.js';
import { word } from '../words/index.js';

export function createProbe({ onLook, onMend, onPair, onTry }) {
  const e = document.createElement('div'), says = document.createElement('p'), did = document.createElement('p'), why = document.createElement('b'), b = document.createElement('button'), big = document.createElement('p'), way = document.createElement('a'), pads = createGauges(onPair);
  big.className = 'probe-big'; says.className = 'probe-says';
  e.className = 'probe'; e.hidden = true; b.type = 'button'; did.className = 'probe-did'; e.setAttribute('aria-live', 'polite');
  e.append(pads.e, big, says, did, b);
  let doing = null, was = '', trying = null;
  way.addEventListener('click', v => { if (trying) { v.preventDefault(); onTry(trying); } });
  b.addEventListener('click', () => doing?.());
  return {
    e,
    /* { place, busy, seen: { odd, says } or null, repair: its part or null, did: { id, met, n, why: which question is left, old: it is the part that was put out of work, shown: here one sees what caused it, way: { href } or { to: an address of the lab } } or null }, or null */
    tell(d) {
      const key = d ? JSON.stringify(d) : ''; if (key === was) return; was = key; e.hidden = !d; if (!d) return;
      const { place, busy, seen, repair, did: done, pairs, id } = d, t = (k, f) => word(`lab.cases.${k}`, f);
      e.classList.toggle('pairs', !!pairs); pads.e.hidden = big.hidden = !pairs; if (!pairs) big.className = 'probe-big';   // the four wires are laid out by their class, also where they should be gone
      if (pairs) { pads.show({ id, ...pairs }); big.className = `probe-big${pairs.wires ? ' wires' : ''}${pairs.odd ? ' odd' : ''}`; if (pairs.wires) big.replaceChildren(...pairs.wires.map((v, i) => { const s = document.createElement('span'); s.textContent = v; s.className = i === 1 || i === 2 ? 'mid' : ''; return s; })); else big.textContent = pairs.big ?? ''; }
      says.hidden = !pairs && ((!busy && !seen) || (!!done?.met && !done.shown)); says.textContent = busy ? t('looking') : pairs ? pairs.says : seen?.says ?? ''; says.classList.toggle('odd', !!seen?.odd && !busy && !pairs);
      did.hidden = !done; did.classList.toggle('shown', !!done?.shown); if (done) { did.textContent = done.shown ? '' : t(done.met ? `${done.id}.${done.old ? 'old' : 'met'}` : 'done.none', { n: done.n }); if (!done.met && done.none) did.textContent = t(`${id}.none`); if (done.why) { why.textContent = t(`${done.id}.${done.why}`); did.append(' ', why); trying = done.way?.to ?? null; if (done.way) { way.href = done.way.href ?? hashOf(done.way.to); way.textContent = t(`${id}.way`); did.append(' ', way); } else if (done.why === 'why') did.append(` ${t('on')}`); } }
      b.hidden = busy || (!!seen && !repair) || !!done || (!!pairs && !(seen && pairs.odd)); b.textContent = seen ? (repair ? t(`repair.${repair}`) : '') : t(`look.${place}.do`); b.className = seen ? 'share' : 'there big-go'; doing = seen ? onMend : onLook;
    }
  };
}
