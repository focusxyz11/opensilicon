/* The one place for control: the level strip, with what you can change sitting on it, in the same place on every
   level. A dial is the only kind of control: a name, its value, a track; a dial with a few named stops is the same
   dial. Each judge on the strip carries its engine's verdict as a mark. The stage's strip (stage/layer.js) is used
   as it is; the tray is one row added to it.

   Aiming for: stage/layer.js, once #23 is approved.

   createControl(strip) → { dials(list, onChange), verdicts({ level: true | false | null }), attach() }
     a dial: { id, name, min, max, step, value, say(value) → words } */

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function createControl(strip) {
  const tray = document.createElement('div');
  tray.className = 'tray';
  tray.setAttribute('role', 'group');
  tray.setAttribute('aria-label', 'What you can change');
  let key = '', marks = {};

  function mark() {
    strip.querySelectorAll('.lv').forEach(a => {
      const level = a.getAttribute('href').split('/').pop(), v = marks[level];
      a.dataset.verdict = v === true ? 'yes' : v === false ? 'no' : 'none';
      a.title = v === true ? 'Its judge says yes' : v === false ? 'Its judge says not yet' : 'No judge has answered yet';
    });
  }

  /* the caption stands just above the strip, however tall the strip is */
  const size = () => document.documentElement.style.setProperty('--strip-h', strip.offsetHeight + 'px');
  new ResizeObserver(size).observe(strip);

  return {
    /* the stage rewrites the strip when the address changes: put the tray and the marks back */
    attach() { strip.prepend(tray); mark(); size(); },
    dials(list, onChange) {
      const k = list.map(d => d.id).join('|');
      if (k !== key) {
        key = k;
        tray.innerHTML = list.map(d => `<label class="dial"><span class="dial-name"></span><output class="dial-value"></output>` +
          `<input type="range" data-dial="${d.id}"></label>`).join('');
        tray.querySelectorAll('input').forEach(input => input.addEventListener('input', () => onChange(input.dataset.dial, +input.value)));
        tray.classList.remove('tray-in'); void tray.offsetWidth; tray.classList.add('tray-in');
      }
      list.forEach(d => {
        const input = tray.querySelector(`[data-dial="${d.id}"]`), label = input.parentNode;
        input.min = d.min; input.max = d.max; input.step = d.step;
        if (+input.value !== d.value) input.value = d.value;
        input.style.setProperty('--at', ((d.value - d.min) / (d.max - d.min) * 100).toFixed(1) + '%');
        input.setAttribute('aria-valuetext', d.say(d.value));
        label.querySelector('.dial-name').textContent = d.name;
        label.querySelector('.dial-value').textContent = d.say(d.value);
      });
    },
    verdicts(v) { marks = v; mark(); }
  };
}
