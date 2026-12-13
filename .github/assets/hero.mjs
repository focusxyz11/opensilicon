/* The README's picture: one switch on one stage, drawn at the four levels of visualization with the lab's own style
   sets (kit/styles.js), as one continuous strip, with the frame above it. Run: node .github/assets/hero.mjs
   It writes hero.webp; it needs Playwright and the fonts named below. */

import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { STYLES, shared } from '../../kit/styles.js';
import { LEVELS } from '../../kit/levels.js';
import { swingLimit } from '../../engines/swing.js';

const here = dirname(fileURLToPath(import.meta.url));
const W = 1800, H = 764, LIFT = 56;
const { frame, flows } = shared();
const SERIF = "'Crimson Text', Georgia, serif", SANS = "Inter, 'Helvetica Neue', Arial, sans-serif", MONO = "'DejaVu Sans Mono', ui-monospace, monospace";

/* oblique projection: x to the right, depth y up and to the right, z up */
const D = [0.62, -0.36];
const S = 1.22;
const P = (o, x, y, z) => [o[0] + S * (x + y * D[0]), o[1] - S * (z - y * D[1])];
const pts = a => a.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');

const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const shade = (c, k) => '#' + hex(c).map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0')).join('');

/* a box's three visible faces: front (y0), top (z1), right (x1) */
function box(o, [x0, x1], [y0, y1], [z0, z1], fill, st, opt = {}) {
  const f = [P(o, x0, y0, z0), P(o, x1, y0, z0), P(o, x1, y0, z1), P(o, x0, y0, z1)];
  const t = [P(o, x0, y0, z1), P(o, x1, y0, z1), P(o, x1, y1, z1), P(o, x0, y1, z1)];
  const r = [P(o, x1, y0, z0), P(o, x1, y1, z0), P(o, x1, y1, z1), P(o, x1, y0, z1)];
  const s = `stroke="${st.ink}" stroke-width="${st.w}" stroke-linejoin="round"`;
  const front = opt.section ? opt.section : fill;
  let out = '';
  const lit = (poly, id) => opt.real ? `<polygon points="${pts(poly)}" fill="url(#${id})"/>` : '';
  if (!opt.noRight) out += `<polygon points="${pts(r)}" fill="${shade(fill, -0.16)}" ${s}/>` + lit(r, 'sideShade');
  if (!opt.noTop) out += `<polygon points="${pts(t)}" fill="${shade(fill, 0.14)}" ${s}/>` + lit(t, 'topSheen');
  out += `<polygon points="${pts(f)}" fill="${front}" ${s}/>` + lit(f, 'frontShade');
  if (opt.hatch) out += hatch(f, st.hatch);
  if (opt.shine) out += `<polygon points="${pts([P(o, x0 + 4, y0 + 6, z1), P(o, x1 - 4, y0 + 6, z1), P(o, x1 - 4, y0 + 9, z1), P(o, x0 + 4, y0 + 9, z1)])}" fill="#ffffff" fill-opacity=".35"/>`;
  return out;
}
let clipId = 0;
function hatch(poly, color) {
  const id = `h${clipId++}`, xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  const [a, b, c, d] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let lines = '';
  for (let x = a - (d - c); x < b; x += 9) lines += `<line x1="${x.toFixed(1)}" y1="${d}" x2="${(x + d - c).toFixed(1)}" y2="${c}"/>`;
  return `<clipPath id="${id}"><polygon points="${pts(poly)}"/></clipPath><g clip-path="url(#${id})" stroke="${color}" stroke-width="1">${lines}</g>`;
}

/* the switch: a gate-all-around transistor, in local units; x along the channel, y into depth, z up */
const PARTS = [
  { role: 'silicon', x: [-12, 232], y: [-10, 92], z: [-20, 0], base: true },
  { role: 'doped', x: [0, 60], y: [10, 70], z: [0, 70] },
  { role: 'plain', x: [60, 78], y: [6, 74], z: [0, 96] },
  { role: 'gate', x: [78, 142], y: [0, 80], z: [0, 110], shine: true },
  { role: 'plain', x: [142, 160], y: [6, 74], z: [0, 96] },
  { role: 'doped', x: [160, 220], y: [10, 70], z: [0, 70] }
];
const SHEETS = [[16, 28], [40, 52], [64, 76]];
const CONTACTS = [{ x: [18, 42], z: [70, 128] }, { x: [98, 122], z: [110, 150] }, { x: [178, 202], z: [70, 128] }];

function transistor(o, level) {
  const S = STYLES[level], R = S.roles;
  const line = S.ink.line;
  const st = { ink: line > 0.5 ? S.ink.color : shade(R.silicon, -0.45), w: line > 0.5 ? 1.6 : 0.8, hatch: `${S.ink.color}14` };
  const cut = level !== 'real';
  const Y0 = cut ? 40 : null;
  let g = '';
  for (const p of PARTS) {
    const y = cut && !p.base ? [Math.max(p.y[0], Y0), p.y[1]] : p.y;
    const fill = R[p.role];
    g += box(o, p.x, y, p.z, fill, st, { shine: level === 'real' && p.shine, hatch: cut && !p.base, real: level === 'real' });
  }
  if (cut) {
    /* the sheets, seen in the section: only their cut faces show; in Larger than life the oxide is drawn thick */
    for (const [z0, z1] of SHEETS) {
      if (level === 'larger') {
        const ox = [P(o, 70, Y0, z0 - 5), P(o, 150, Y0, z0 - 5), P(o, 150, Y0, z1 + 5), P(o, 70, Y0, z1 + 5)];
        g += `<polygon points="${pts(ox)}" fill="${R.oxide}" stroke="${st.ink}" stroke-width="${st.w}"/>`;
      }
      const f = [P(o, 60, Y0, z0), P(o, 160, Y0, z0), P(o, 160, Y0, z1), P(o, 60, Y0, z1)];
      g += `<polygon points="${pts(f)}" fill="${R.silicon}" stroke="${st.ink}" stroke-width="${st.w}"/>`;
    }
  }
  for (const c of CONTACTS) {
    const y = cut ? [Y0, 52] : [28, 52];
    g += box(o, c.x, y, c.z, R.contact, st, { hatch: cut, real: level === 'real' });
    if (level === 'real') g += box(o, [c.x[0] - 4, c.x[1] + 4], [24, 56], [c.z[1], c.z[1] + 8], R.copper, st, { shine: true, real: true });
  }
  if (level === 'larger') g = `<ellipse cx="${P(o, 110, 40, 60)[0]}" cy="${P(o, 110, 40, 60)[1]}" rx="120" ry="110" fill="url(#gateGlow)"/>` + g + electrons(o, Y0);
  return g;
}

function electrons(o, Y0) {
  let g = '<g>';
  const xs = [70, 92, 114, 136, 152];
  for (const [z0, z1] of SHEETS) {
    const z = (z0 + z1) / 2;
    xs.forEach((x, i) => {
      if ((i + z0) % 4 === 0) return;
      const [px, py] = P(o, x, Y0, z);
      g += `<line x1="${(px - 22).toFixed(1)}" y1="${py.toFixed(1)}" x2="${(px - 6).toFixed(1)}" y2="${py.toFixed(1)}" stroke="${flows.electron}" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>`;
      g += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9" fill="${flows.electron}" fill-opacity=".22"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.6" fill="${flows.electron}"/>`;
    });
  }
  for (const [x, z] of [[14, 20], [30, 34], [44, 18], [20, 50], [40, 56], [10, 40], [178, 30], [200, 50]]) {
    const [px, py] = P(o, x, Y0, z);
    g += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9" fill="${flows.electron}" fill-opacity=".22"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.6" fill="${flows.electron}"/>`;
  }
  return g + '</g>';
}

/* the idea: no transistor shape, only the law: a barrier the gate lowers, electrons waiting at its foot */
function idea(o) {
  const S = STYLES.idea, ink = S.ink.color, paper = S.roles.plain;
  const hill = (x, a) => 24 + a * Math.exp(-(((x - 110) / 34) ** 2));
  const n = 44, X = i => -12 + (244 * i) / n;
  let g = '';
  /* the top surface in strips, back to front, shaded by slope */
  for (let i = 0; i < n; i++) {
    const [xa, xb] = [X(i), X(i + 1)], [za, zb] = [hill(xa, 74), hill(xb, 74)];
    const k = Math.max(-0.12, Math.min(0.08, (za - zb) / 60));
    const q = [P(o, xa, 0, za), P(o, xb, 0, zb), P(o, xb, 90, zb), P(o, xa, 90, za)];
    g += `<polygon points="${pts(q)}" fill="${shade(paper, k > 0 ? -k * 0.9 : -k * 0.2)}" stroke="${shade(paper, k > 0 ? -k * 0.9 : -k * 0.2)}" stroke-width=".6"/>`;
  }
  /* ridge lines across the surface, the ink of a hand-drawn figure */
  for (let i = 2; i < n; i += 4) g += `<polyline points="${pts([P(o, X(i), 0, hill(X(i), 74)), P(o, X(i), 90, hill(X(i), 74))])}" fill="none" stroke="${ink}" stroke-opacity=".28" stroke-width="1"/>`;
  /* the front face and the right end */
  const front = [P(o, -12, 0, -20)];
  for (let i = 0; i <= n; i++) front.push(P(o, X(i), 0, hill(X(i), 74)));
  front.push(P(o, 232, 0, -20));
  g += `<polygon points="${pts([P(o, 232, 0, -20), P(o, 232, 90, -20), P(o, 232, 90, hill(232, 74)), P(o, 232, 0, hill(232, 74))])}" fill="${shade(paper, -0.1)}" stroke="${ink}" stroke-width="1.6"/>`;
  g += `<polygon points="${pts(front)}" fill="${shade(paper, -0.04)}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>`;
  /* the hill before the gate lowered it */
  const before = [];
  for (let i = 0; i <= n; i++) before.push(P(o, X(i), 0, hill(X(i), 124)));
  g += `<polyline points="${pts(before)}" fill="none" stroke="${ink}" stroke-width="1.4" stroke-dasharray="6 6" stroke-opacity=".7"/>`;
  /* the gate's push, the one accent */
  const [ax, ay] = P(o, 110, 0, 172), [bx, by] = P(o, 110, 0, 104);
  g += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by - 8}" stroke="${frame.accent}" stroke-width="3.2" stroke-linecap="round"/><polygon points="${pts([[bx - 7, by - 12], [bx + 7, by - 12], [bx, by]])}" fill="${frame.accent}"/>`;
  /* electrons: many at the foot, fewer up the slope, a few over the top */
  const balls = [[0, 14], [16, 14], [32, 14], [8, 34], [24, 34], [40, 34], [0, 54], [16, 54], [32, 54], [10, 74], [26, 74], [50, 24], [48, 58], [66, 40], [84, 62], [110, 30], [146, 50], [176, 28], [206, 64]];
  for (const [x, y] of balls) {
    const [cx, cy] = P(o, x, y, hill(x, 74) + 8);
    g += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="8" fill="${flows.electron}" stroke="${ink}" stroke-width="1.2"/><circle cx="${(cx - 2).toFixed(1)}" cy="${(cy - 2.5).toFixed(1)}" r="2" fill="#ffffff" fill-opacity=".8"/>`;
  }
  return g;
}

const CX = [300, 730, 1160, 1590];
const BASE_Y = 572;
const sky = LEVELS.map(l => STYLES[l.id].sky), floor = LEVELS.map(l => STYLES[l.id].floor);
const stops = c => c.map((v, i) => `<stop offset="${[0.12, 0.38, 0.62, 0.88][i]}" stop-color="${v}"/>`).join('');
const GIVES = ['keeps everything', 'gives up the surface', 'bends size and time', 'gives up the shape'];
const swing = swingLimit(300);

let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><linearGradient id="sky" x1="0" x2="1">${stops(sky)}</linearGradient><linearGradient id="floor" x1="0" x2="1">${stops(floor)}</linearGradient>
<linearGradient id="topSheen" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".38"/></linearGradient><linearGradient id="frontShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient><linearGradient id="sideShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient><radialGradient id="gateGlow"><stop offset="0" stop-color="${flows.electron}" stop-opacity=".28"/><stop offset="1" stop-color="${flows.electron}" stop-opacity="0"/></radialGradient>
<radialGradient id="shadow"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<g font-family="${MONO}" font-size="15" letter-spacing="2.2" fill="${frame.muted}"><text x="64" y="72">THE QUESTION</text><text x="${W - 64}" y="72" text-anchor="end">THE SWITCH · COMPUTED AT 300 K</text></g>
<text x="62" y="124" font-family="${SERIF}" font-style="italic" font-size="44" fill="${frame.ink}">Fight physics to keep logic exact,</text>
<text x="62" y="174" font-family="${SERIF}" font-style="italic" font-size="44" fill="${frame.ink}">or let physical law compute?</text>
<text x="${W - 250}" y="168" text-anchor="end" font-family="${SERIF}" font-size="104" fill="${frame.ink}">${swing.toFixed(1)}</text>
<text x="${W - 64}" y="140" text-anchor="end" font-family="${SERIF}" font-style="italic" font-size="30" fill="${frame.ink}">mV per</text>
<text x="${W - 64}" y="168" text-anchor="end" font-family="${SERIF}" font-style="italic" font-size="30" fill="${frame.ink}">tenfold</text>
<line x1="${W - 520}" y1="190" x2="${W - 64}" y2="190" stroke="${frame.ink}" stroke-width="1.4"/>
<g transform="translate(0,-${LIFT})">
<polygon points="${pts([[20, 606], [W - 110, 606], [W - 20, 548], [110, 548]])}" fill="url(#floor)"/>
<polygon points="${pts([[20, 606], [W - 110, 606], [W - 110, 620], [20, 620]])}" fill="url(#floor)" stroke="${frame.line}"/>
<polygon points="${pts([[W - 110, 606], [W - 20, 548], [W - 20, 562], [W - 110, 620]])}" fill="${shade(floor[3], -0.12)}"/>`;

LEVELS.forEach((l, i) => {
  const o = [CX[i] - 170, BASE_Y];
  svg += `<ellipse cx="${CX[i] + 4}" cy="${BASE_Y + 14}" rx="205" ry="30" fill="url(#shadow)"/>`;
  svg += l.id === 'idea' ? idea(o) : transistor(o, l.id);
  svg += `<text x="${CX[i] - 36}" y="676" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="30" fill="${frame.ink}">${l.name}</text>`;
  svg += `<text x="${CX[i] - 36}" y="708" text-anchor="middle" font-family="${MONO}" font-size="17" fill="${frame.muted}">${GIVES[i]}</text>`;
});
svg += `<g font-family="${MONO}" font-size="14" fill="${frame.muted}" letter-spacing=".5"><text x="${CX[2] - 6}" y="${BASE_Y - 236}" text-anchor="middle">oxide ×10 thicker · time slowed 10¹² times</text></g>`;

/* the level dial: one value easing between the levels, never a cut */
const T = [CX[0] - 36, CX[3] - 36], ty = 760, knob = T[0] + (T[1] - T[0]) * (1.62 / 3);
svg += `<line x1="${T[0]}" y1="${ty}" x2="${T[1]}" y2="${ty}" stroke="${frame.line}" stroke-width="3" stroke-linecap="round"/>`;
svg += `<line x1="${T[0]}" y1="${ty}" x2="${knob}" y2="${ty}" stroke="${frame.ink}" stroke-width="3" stroke-linecap="round"/>`;
CX.forEach(x => { svg += `<circle cx="${x - 36}" cy="${ty}" r="6" fill="${frame.panel}" stroke="${frame.ink}" stroke-width="2"/>`; });
[0.7, 0.45, 0.25].forEach((a, k) => { svg += `<circle cx="${knob - 26 * (k + 1)}" cy="${ty}" r="11" fill="${frame.accent}" fill-opacity="${a * 0.35}"/>`; });
svg += `<circle cx="${knob}" cy="${ty}" r="12" fill="${frame.accent}" stroke="${frame.panel}" stroke-width="3"/>`;
svg += `<text x="${(T[0] + T[1]) / 2}" y="${ty + 40}" text-anchor="middle" font-family="${MONO}" font-size="15" letter-spacing="1.6" fill="${frame.muted}">ONE OBJECT · ONE STAGE · THE LEVEL EASES, NEVER CUTS</text>`;
svg += '</g></svg>';

try {
  const { chromium } = await import('playwright').catch(() => createRequire(import.meta.url)('playwright'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const png = await page.locator('svg').screenshot();
  /* WebP keeps the README light: the browser encodes it from the screenshot */
  const webp = await page.evaluate(async b64 => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.9).split(',')[1];
  }, png.toString('base64'));
  writeFileSync(join(here, 'hero.webp'), Buffer.from(webp, 'base64'));
  await browser.close();
  console.log('wrote hero.webp');
} catch (e) {
  console.error('hero.webp needs Playwright:', e.message);
  process.exitCode = 1;
}
