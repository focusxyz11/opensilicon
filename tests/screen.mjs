/* The page as a visitor sees it, for the checks that need a browser (tests/check.mjs, tests/screen.test.js): Chromium through
   Playwright, and every text that can be read. */

import { createRequire } from 'node:module';

/* the browser, or an error where there is none */
export async function open() {
  let kit;
  try { kit = await import('playwright'); } catch { kit = createRequire('/opt/npm-tools/')('playwright'); }
  const browser = await (kit.chromium ?? kit.default.chromium).launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  /* a page may take long to open where others are drawn beside it on the same machine: that is no fault of the page */
  for (const k of ['newPage', 'newContext']) { const make = browser[k].bind(browser); browser[k] = async how => { const p = await make(how); p.setDefaultNavigationTimeout(120000); return p; }; }
  return browser;
}
/* every line of text a visitor can see just now: a question's page covers the lab, so there only its own words count */
export const texts = root => {
  const seen = e => { let o = 1; for (let p = e; p && p.nodeType === 1; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden') return 0; o *= +c.opacity; } return o; };
  const shrunk = e => { const s = e.offsetHeight ? e.getBoundingClientRect().height / e.offsetHeight : 1; return s < 0.95 ? s : 1; };   // a height is a whole number there, so it is never exactly 1
  const list = [], walk = document.createTreeWalker(root ? document.querySelector(root) : document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode, s = n.textContent.trim(), e = n.parentElement;
    if (!s || /^(SCRIPT|STYLE)$/.test(e.tagName) || seen(e) < 0.3) continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    for (const b of r.getClientRects()) if (b.width > 2 && b.height > 2 && b.bottom > 0 && b.top < innerHeight) list.push({ s, x: b.x, y: b.y, w: b.width, h: b.height, size: parseFloat(getComputedStyle(e).fontSize) * shrunk(e) });
  }
  return list;
};
