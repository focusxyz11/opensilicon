/* For whoever comes by keyboard, or does not see the picture.

   The hand is never empty: when what had the focus goes away (its story closes, its button has done its work, another picture stands there), the focus goes
   on to what comes next there, as soon as that can be seen. One rule for every button, so none has to know of it. Whoever uses a mouse is left alone.

   And one quiet voice says where one has come to and what it does for somebody, once it has come to rest: never at every press. */

/* next(last): where to go from what is gone, { e, in: what it stood in }, or null while that is not to be seen yet */
export function createFocus(next) {
  let keyed = false, last = null, since = 0;
  const regions = '.closer, .needs, .calls, .find, .spine, .caption, .names, .controls';
  addEventListener('keydown', e => { if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) keyed = true; }, { capture: true });
  addEventListener('pointerdown', () => { keyed = false; last = null; }, { capture: true });
  const is = e => ({ e, in: e.closest(regions)?.classList[0] ?? '', thing: e.dataset?.thing ?? null });
  addEventListener('focusin', e => { last = keyed && e.target !== document.body ? is(e.target) : null; since = 0; }, { capture: true });
  const gone = ({ e, thing }) => !e.isConnected || document.activeElement !== e || (e.classList.contains('label') && (e.style.opacity === '0' || (e.dataset.thing ?? null) !== thing));   // a name's element is lent to another name
  return {
    keyed: () => keyed,
    /* once a frame, while the picture stands still */
    tick(dt, rests) {
      if (!keyed || !last || !gone(last)) return;
      if (document.activeElement !== document.body && document.activeElement !== last.e) { last = null; return; }
      if (!rests) return;
      since += dt;
      const to = next(last, since > 2);
      if (to) { to.focus({ preventScroll: true }); if (document.activeElement === to) { last = is(to); since = 0; return; } }
      if (since > 4) last = null;
    }
  };
}

/* say({ where, … }): what may be said now; whatever of it is new is said once nothing has changed for a moment */
export function createVoice(host) {
  const e = document.createElement('p'); let was = null, now = null, at = 0;
  e.className = 'voice'; e.setAttribute('role', 'status'); host.append(e);
  return t => {
    const key = JSON.stringify(t), time = performance.now();
    if (key !== now) { now = key; at = time; return; }
    if (!at || time - at < 700) return;
    at = 0;
    const old = was ?? t; was = t;   // what stands there when the page opens is read anyway
    const news = Object.keys(t).filter(k => t[k] && t[k] !== old[k]).map(k => t[k]);
    if (news.length) e.textContent = news.join('. ');
  };
}
