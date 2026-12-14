/* The README picture, taken from the lab itself: the switch on the stage at each level of visualization, side by
   side, with nothing drawn by hand. Run from the repository root:  node .github/assets/hero.mjs
   It serves the repo, opens the stage in headless Chrome, takes the world at every level with the frame hidden, lays
   the four out with the level names in the lab's own type, and writes hero.webp. Needs Playwright with Chromium. */

import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { serve } from '../../tests/serve.mjs';
import { LEVELS } from '../../kit/levels.js';
import { STYLES, shared } from '../../kit/styles.js';

const here = dirname(fileURLToPath(import.meta.url));
/* what each level keeps, in the words of docs/LEVELS.md (a proposal, #32) */
const KEEPS = { real: 'keeps the look', cutaway: 'keeps the structure, at true size', larger: 'keeps what happens', idea: 'keeps the law' };
const TILE = { width: 900, height: 600 };

const server = await serve();
const base = server.url;

const { chromium } = await import('playwright').catch(() => createRequire(import.meta.url)('playwright'));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: TILE, deviceScaleFactor: 2 });
await page.goto(`${base}#/switch/real`);
await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 30000 });
await page.addStyleTag({ content: '#frame, #labels { display: none !important; }' });

const tiles = [];
for (const [i, level] of LEVELS.entries()) {
  await page.evaluate(l => window.__lab.dials.set('level', l), i);
  await page.waitForFunction(() => window.__lab.dials.settled(), null, { timeout: 30000 });
  await page.waitForTimeout(600);
  tiles.push((await page.screenshot({ type: 'png' })).toString('base64'));
}

/* the layout: the four takes in a row, each on its own level's sky, the names under them in the frame's type */
const { type, frame } = shared();
const cells = LEVELS.map((l, i) => `
  <figure style="margin:0;overflow:hidden">
    <img src="data:image/png;base64,${tiles[i]}" style="display:block;width:132%;margin:-4% -16% -14%">
    <figcaption><b>${l.name}</b><span>${KEEPS[l.id]}</span></figcaption>
  </figure>`).join('');
await page.setViewportSize({ width: 1800, height: 900 });
await page.setContent(`<!doctype html><html><head>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;600&family=JetBrains+Mono:wght@500&display=swap">
  <style>
    body { margin: 0; background: ${STYLES.real.sky}; color: ${frame.ink}; font-family: ${type.sans}; }
    main { width: 1800px; }
    .row { display: grid; grid-template-columns: repeat(4, 1fr); }
    figcaption { display: grid; gap: 6px; padding: 4px 0 30px; text-align: center; }
    figcaption b { font: 600 26px/1.1 ${type.sans}; }
    figcaption span { font: 500 15px/1.2 ${type.mono}; letter-spacing: .04em; color: ${frame.muted}; }
    p { margin: 0; padding: 4px 0 28px; text-align: center; font: 500 15px/1 ${type.mono}; letter-spacing: .18em; text-transform: uppercase; color: ${frame.muted}; }
  </style></head><body><main><div class="row">${cells}</div><p>One switch · one stage · the level eases, never cuts</p></main></body></html>`);
await page.waitForTimeout(800);
/* each name sits on its own take's ground: the colour of the take's bottom edge */
await page.evaluate(async () => {
  for (const f of document.querySelectorAll('figure')) {
    const img = f.querySelector('img');
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight });
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const [r, gr, b] = g.getImageData(img.naturalWidth / 2, Math.round(img.naturalHeight * 0.86), 1, 1).data;
    f.style.background = `rgb(${r}, ${gr}, ${b})`;
  }
  const figs = [...document.querySelectorAll('figure')].map(f => f.style.background);
  document.querySelector('p').style.background = `linear-gradient(90deg, ${figs.join(', ')})`;
});
const png = await page.locator('main').screenshot();
/* WebP keeps the README light: the browser encodes it from the screenshot */
const webp = await page.evaluate(async b64 => {
  const img = new Image();
  img.src = 'data:image/png;base64,' + b64;
  await img.decode();
  const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
  c.getContext('2d').drawImage(img, 0, 0);
  return c.toDataURL('image/webp', 0.88).split(',')[1];
}, png.toString('base64'));
await writeFile(join(here, 'hero.webp'), Buffer.from(webp, 'base64'));
await browser.close();
server.close();
console.log('wrote hero.webp');
