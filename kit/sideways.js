/* A slider answers a finger that goes sideways. One that goes up or down only began there and means the page, or the next layer: the slider then stays where it was. */
export function sideways(root) {
  let on = null;
  const back = () => { if (on.s.value === on.was) return; on.s.value = on.was; on.s.dispatchEvent(new Event('input', { bubbles: true })); };
  root.addEventListener('pointerdown', e => { const s = e.pointerType === 'touch' && e.target.closest?.('input[type=range]'); on = s ? { s, x: e.clientX, y: e.clientY, was: s.value, up: null } : null; }, true);
  root.addEventListener('pointermove', e => { if (!on || on.up !== null) return; const x = Math.abs(e.clientX - on.x), y = Math.abs(e.clientY - on.y); if (Math.max(x, y) < 9) return; on.up = y > x; if (on.up) back(); }, true);
  root.addEventListener('input', e => { if (on?.up && e.target === on.s) on.s.value = on.was; }, true);   // the browser goes on moving it under the finger
  root.addEventListener('pointercancel', () => { if (on && on.up !== false) { on.up = true; back(); } }, true);   // the page has begun to scroll
  for (const over of ['touchend', 'touchcancel']) root.addEventListener(over, () => { on = null; }, true);
}
