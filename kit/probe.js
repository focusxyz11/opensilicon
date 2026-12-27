/* What can be measured where one stands, while something is wrong with a machine (lab/cases.js): it stands under the name of the layer, in the place of its line.
   First the one thing to do; then what was read, and what could be done about it; then what that did. onLook(): measure; onMend(): repair. */

import { word } from '../words/index.js';

export function createProbe({ onLook, onMend }) {
  const e = document.createElement('div'), says = document.createElement('p'), did = document.createElement('p'), why = document.createElement('b'), b = document.createElement('button');
  e.className = 'probe'; e.hidden = true; b.type = 'button'; did.className = 'probe-did'; e.setAttribute('aria-live', 'polite');
  e.append(says, did, b);
  let doing = null, was = '';
  b.addEventListener('click', () => doing?.());
  return {
    e,
    /* { place, busy, seen: { odd, says } or null, repair: its part or null, did: { id, met, n, why } or null }, or null */
    tell(d) {
      const key = d ? JSON.stringify(d) : ''; if (key === was) return; was = key; e.hidden = !d; if (!d) return;
      const { place, busy, seen, repair, did: done } = d, t = (k, f) => word(`lab.cases.${k}`, f);
      says.hidden = (!busy && !seen) || !!done?.met; says.textContent = busy ? t('looking') : seen?.says ?? ''; says.classList.toggle('odd', !!seen?.odd && !busy);
      did.hidden = !done; if (done) { did.textContent = t(done.met ? `${done.id}.met` : 'done.none', { n: done.n }); if (done.why) { why.textContent = t(`${done.id}.why`); did.append(' ', why); } }
      b.hidden = busy || (!!seen && !repair) || !!done; b.textContent = seen ? (repair ? t(`repair.${repair}`) : '') : t(`look.${place}.do`); b.className = seen ? 'share' : 'there big-go'; doing = seen ? onMend : onLook;
    }
  };
}
