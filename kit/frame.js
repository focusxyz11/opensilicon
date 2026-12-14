/* The frame: the one layer of words above the world, the same at every level and every place (docs/ARCHITECTURE.md,
   "The system"). Concepts, questions and challenges live here, never as objects in the scene (CLAUDE.md, "Designed
   like a game"). It holds, always in the same places:
     the question at the top left, one at a time;       the number at the top right, from an engine, with its kind
     one control at the bottom left;                    the levels at the bottom, the marker easing with the dial
     "break it" at the bottom right;                    one short caption, low on the picture
   No side panel, no corner window, no step-by-step guide. A place fills the frame; the frame never decides anything. */

/* how true a number is: an engine's kinds, then the kinds of a sourced fact (engines/data/facts.json) */
export const KIND = {
  measured: 'measured', modeled: 'computed', rough: 'rough ~', law: 'the law',
  reported: 'reported', peer: 'peer-reviewed', claim: 'vendor claim', estimate: 'estimate', projection: 'projection'
};
const CAPTION_MAX = 140;

const el = (tag, cls, parent, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  parent?.append(e);
  return e;
};

export function createFrame(host, { levels, onLevel }) {
  const top = el('header', 'frame-top', host);
  const where = el('p', 'frame-where', top);
  const brand = el('a', 'frame-brand', where, 'Open Silicon');
  brand.href = '#/';
  const placeName = el('span', 'frame-place', where);
  const question = el('p', 'frame-question', top);

  const number = el('div', 'frame-number', top);
  const numberKicker = el('p', 'frame-kicker', number);
  const numberLine = el('p', 'frame-figure', number);
  const value = el('span', 'frame-value', numberLine);
  const unit = el('span', 'frame-unit', numberLine);

  /* the scale bar: a length on the picture at the depth of what the camera looks at */
  /* the meters: the scale bar and the time bar, bottom left on a desktop, under the number on a phone */
  const meters = el('div', 'frame-meters', top);
  const scale = el('div', 'frame-scale', meters);
  const scaleBar = el('span', 'frame-scale-bar', scale);
  const scaleText = el('span', 'frame-scale-text', scale);
  scale.setAttribute('aria-hidden', 'true');

  /* time: how much of the thing's time passes in one second of looking, and how old it is; shown only where the
     level lets time be bent */
  const time = el('label', 'frame-time', meters);
  const timeName = el('span', 'frame-time-name', time, 'Time');
  const timeInput = el('input', null, time);
  Object.assign(timeInput, { type: 'range', min: 0, max: 1, step: 0.001 });
  const timeText = el('output', 'frame-time-text', time);
  let onTime = null;
  timeInput.addEventListener('input', () => onTime?.(+timeInput.value));
  void timeName;

  const words = el('div', 'frame-words', host);
  const caption = el('p', 'frame-caption', words);
  caption.setAttribute('aria-live', 'polite');
  const tradeoff = el('p', 'frame-tradeoff', words);

  const bottom = el('footer', 'frame-bottom', host);
  const control = el('label', 'frame-control', bottom);
  const controlName = el('span', 'frame-control-name', control);
  const input = el('input', null, control);
  input.type = 'range';
  const output = el('output', 'frame-control-value', control);
  let onInput = null, format = String;
  input.addEventListener('input', () => { output.textContent = format(+input.value); if (onInput) onInput(+input.value); });

  const strip = el('nav', 'frame-levels', bottom);
  strip.setAttribute('aria-label', 'Levels of visualization');
  const marker = el('span', 'frame-levels-marker', strip);
  const buttons = levels.map((l, i) => {
    const b = el('button', 'frame-level', strip, l.name);
    b.type = 'button';
    b.title = l.question;
    b.addEventListener('click', () => onLevel(i));
    return b;
  });
  /* the names again, light, inside the marker: as it slides, each name turns light exactly where the marker covers it */
  const lit = el('span', 'frame-levels-lit', marker);
  lit.setAttribute('aria-hidden', 'true');
  const litNames = levels.map(l => el('span', 'frame-level frame-level-lit', lit, l.name));

  const breakButton = el('button', 'frame-break', bottom);
  breakButton.type = 'button';
  let onBreak = null;
  breakButton.addEventListener('click', () => { if (onBreak) onBreak(); });

  /* the place's own words, kept while a challenge stands in for them */
  const placeWords = { number: null, caption: '' };
  let challenged = false;
  function showNumber(n) {
    number.hidden = !n;
    if (!n) return;
    if (!KIND[n.kind]) throw new RangeError(`a number's kind is one of ${Object.keys(KIND)}, not "${n.kind}"`);
    value.textContent = n.text ?? n.value.toLocaleString('en-US', { maximumFractionDigits: n.digits ?? 1, minimumFractionDigits: n.digits ?? 1 });
    unit.textContent = n.unit;
    numberKicker.replaceChildren();
    if (n.label && n.source?.url) {
      const a = el('a', 'frame-source', numberKicker, n.label);
      Object.assign(a, { href: n.source.url, target: '_blank', rel: 'noopener', title: `${n.source.text}, checked ${n.source.checked}` });
    } else if (n.label) numberKicker.append(n.label);
    numberKicker.append(`${n.label ? ' · ' : ''}${KIND[n.kind]}`);
  }
  function showCaption(text) {
    caption.textContent = text || '';
    caption.classList.toggle('frame-caption-on', !!text);
  }

  let lastLevel = -1;
  return {
    place(name) { placeName.textContent = name ? ` · ${name}` : ''; },
    question(text) { question.textContent = text || ''; },
    /* number({ value | text, digits, unit, kind, label, source? }): kind says how true it is (KIND); a number taken
       from a fact carries source { text, url, checked }, and its label links there */
    number(n) {
      placeWords.number = n;
      if (!challenged) showNumber(n);
    },
    caption(text) {
      if (text && text.length > CAPTION_MAX) throw new Error(`a caption is at most ${CAPTION_MAX} characters: "${text.slice(0, 40)}…"`);
      placeWords.caption = text;
      if (!challenged) showCaption(text);
    },
    /* challenge({ number, verdict, tradeoff }) or null: while a challenge runs, its judge's words stand in for the
       place's; when it ends, the place's words come back */
    challenge(c) {
      challenged = !!c;
      showNumber(c ? c.number : placeWords.number);
      showCaption(c ? c.verdict : placeWords.caption);
      tradeoff.textContent = c?.tradeoff ? `The trade-off: ${c.tradeoff}` : '';
      tradeoff.classList.toggle('frame-tradeoff-on', !!c?.tradeoff);
    },
    /* control({ name, min, max, step, value, unit, format, onInput }) or null */
    control(c) {
      control.hidden = !c;
      onInput = c?.onInput ?? null;
      if (!c) return;
      controlName.textContent = c.name;
      Object.assign(input, { min: c.min, max: c.max, step: c.step ?? 'any', value: c.value });
      format = c.format ?? (v => `${v} ${c.unit}`);
      output.textContent = format(c.value);
    },
    controlValue(v) { input.value = v; output.textContent = format(v); },
    /* breakIt({ label, onClick, broken }) or null */
    breakIt(b) {
      breakButton.hidden = !b;
      onBreak = b?.onClick ?? null;
      if (!b) return;
      breakButton.textContent = b.label;
      breakButton.classList.toggle('frame-break-on', !!b.broken);
    },
    /* time({ dial, text, opacity, onInput }) or null */
    time(s) {
      time.style.opacity = s ? String(s.opacity) : '0';
      time.style.pointerEvents = s && s.opacity > 0.5 ? 'auto' : 'none';
      if (!s) return;
      onTime = s.onInput;
      if (document.activeElement !== timeInput && Math.abs(+timeInput.value - s.dial) > 0.0005) timeInput.value = s.dial;
      if (timeText.textContent !== s.text) timeText.textContent = s.text;
    },
    /* scale({ px, label, opacity }) or null: px is the bar's length on screen */
    scale(s) {
      scale.style.opacity = s ? String(s.opacity ?? 1) : '0';
      if (!s) return;
      scaleBar.style.width = `${s.px.toFixed(1)}px`;
      if (scaleText.textContent !== s.label) scaleText.textContent = s.label;
    },
    /* the boxes the frame's words take on screen, [left, top, right, bottom] in the page's pixels: the names on the
       picture keep out of them (kit/labels.js). Only what shows counts: a caption faded out, an empty question or a
       meter at nothing leaves its place free. */
    occupied() {
      const shown = [question, number, bottom];
      if (caption.classList.contains('frame-caption-on')) shown.push(caption);
      if (tradeoff.classList.contains('frame-tradeoff-on')) shown.push(tradeoff);
      if (+(scale.style.opacity || 0) > 0.02) shown.push(scale);
      if (+(time.style.opacity || 0) > 0.02) shown.push(time);
      return shown.filter(e => e.textContent.trim()).map(e => {
        const r = e.getBoundingClientRect();
        return [r.left, r.top, r.right, r.bottom];
      }).filter(([l, t, r, b]) => r > l && b > t);
    },
    /* the levels the place in focus has; the others can't be chosen there */
    available(ids) {
      buttons.forEach((btn, i) => {
        const on = ids.includes(levels[i].id);
        btn.disabled = !on;
        btn.title = on ? levels[i].question : `${levels[i].name}: not drawn for this place yet`;
      });
    },
    /* the level marker follows the dial's value, so it eases with the picture */
    level(v) {
      if (Math.abs(v - lastLevel) < 1e-4) return;
      lastLevel = v;
      const a = buttons[Math.floor(v)], b = buttons[Math.min(buttons.length - 1, Math.floor(v) + 1)], t = v - Math.floor(v);
      const x = a.offsetLeft + (b.offsetLeft - a.offsetLeft) * t, w = a.offsetWidth + (b.offsetWidth - a.offsetWidth) * t;
      marker.style.transform = `translateX(${x.toFixed(1)}px)`;
      marker.style.width = `${w.toFixed(1)}px`;
      lit.style.transform = `translateX(${(-x).toFixed(1)}px)`;
      litNames.forEach((n, i) => { n.style.left = `${buttons[i].offsetLeft}px`; n.style.top = `${buttons[i].offsetTop - marker.offsetTop}px`; });
      buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(Math.round(v) === i)));
    }
  };
}
