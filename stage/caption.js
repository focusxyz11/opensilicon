/* The caption: the one place words go on the picture (CLAUDE.md: visual-first, words are the picture's caption). One
   caption at a time, short (at most two lines, 160 characters), beside the thing it is about when it is about a
   thing, else low on the picture above the level strip. A new caption fades the old one out; never a panel, never
   a stack of text. */

export const CAPTION_MAX = 160;

export function createCaption(host, labels) {
  const el = document.createElement('p');
  el.className = 'caption';
  el.setAttribute('aria-live', 'polite');
  host.append(el);
  let anchor = null;
  return {
    /* say(text, { at: { obj, offset } }) — at: the 3D point it is about, or none */
    say(text, o = {}) {
      if (text && text.length > CAPTION_MAX) throw new Error(`a caption is at most ${CAPTION_MAX} characters: "${text.slice(0, 40)}…"`);
      el.classList.remove('caption-on');
      if (anchor) { anchor.el.remove(); labels.list.splice(labels.list.indexOf(anchor), 1); anchor = null; }
      if (!text) return;
      requestAnimationFrame(() => {
        el.textContent = text;
        el.classList.toggle('caption-at', !!o.at);
        if (o.at) {
          /* a caption about a thing rides on a label of its own at the thing */
          anchor = labels.add(o.at.obj, o.at.offset, '', { layer: o.layer || 'place', cls: 'caption-anchor', rank: 100 });
          anchor.el.append(el);
        } else if (el.parentNode !== host) host.append(el);
        requestAnimationFrame(() => el.classList.add('caption-on'));
      });
    },
    clear() { this.say(''); }
  };
}
