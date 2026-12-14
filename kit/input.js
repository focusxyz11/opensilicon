/* How a visitor turns the dials: every gesture sets a target, never a value, so whatever it moves eases there.
     wheel or pinch        zoom
     drag                  turn the picture (the camera's own easing; it springs back a little at the ends)
     ← →, 1 to 4           the level of visualization
     A  pull apart,  C  cut open,  T  one flip or years,  X  look across (each toggles its dial)
     [ ]                   time a step slower or faster
     + −                   zoom
   Settled 13 December 2026, can be changed. The level strip and the frame's control work by pointer too. */

export function createInput(target, dials, { levels, orbit }) {
  const toggle = k => dials.set(k, dials.target(k) > 0.5 ? 0 : 1);

  target.addEventListener('wheel', e => {
    e.preventDefault();
    dials.nudge('zoom', -e.deltaY * 0.0012);
  }, { passive: false });

  /* one pointer turns the picture; two pinch to zoom */
  let drag = null, pinch = null;
  const down = new Map();
  const spread = () => { const [a, b] = [...down.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  target.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    down.set(e.pointerId, { x: e.clientX, y: e.clientY });
    target.setPointerCapture(e.pointerId);
    if (down.size === 2) { drag = null; pinch = spread(); }
    else drag = { x: e.clientX, y: e.clientY, turn: orbit.target.turn, tilt: orbit.target.tilt };
  });
  target.addEventListener('pointermove', e => {
    if (!down.has(e.pointerId)) return;
    down.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && down.size === 2) {
      const now = spread();
      dials.nudge('zoom', Math.log(now / pinch) * 0.6);
      pinch = now;
    } else if (drag) {
      orbit.target.turn = Math.max(-0.9, Math.min(0.9, drag.turn - (e.clientX - drag.x) * 0.005));
      orbit.target.tilt = Math.max(-0.35, Math.min(0.5, drag.tilt + (e.clientY - drag.y) * 0.004));
    }
  });
  const end = e => { down.delete(e.pointerId); drag = null; if (down.size < 2) pinch = null; };
  target.addEventListener('pointerup', end);
  target.addEventListener('pointercancel', end);

  addEventListener('keydown', e => {
    if (e.target.closest?.('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowright') dials.set('level', Math.round(dials.target('level')) + 1);
    else if (k === 'arrowleft') dials.set('level', Math.round(dials.target('level')) - 1);
    else if (/^[1-9]$/.test(k) && +k <= levels.length) dials.set('level', +k - 1);
    else if (k === 'a') toggle('apart');
    else if (k === 'c') toggle('cut');
    else if (k === 't') toggle('time');
    else if (k === 'x') toggle('across');
    else if (k === '[') dials.nudge('time', -0.05);
    else if (k === ']') dials.nudge('time', 0.05);
    else if (k === '+' || k === '=') dials.nudge('zoom', 0.15);
    else if (k === '-') dials.nudge('zoom', -0.15);
    else return;
    e.preventDefault();
  });
}
