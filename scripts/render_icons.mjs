// Renders the app icon set from inline SVG with the preinstalled Playwright Chromium.
// Usage: node scripts/render_icons.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets');

function star(cx, cy, outer, inner, points = 8) {
  const coords = [];
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    coords.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return coords.join(' ');
}

function beads(cx, cy, radius, count, size, fill) {
  let out = '';
  const gap = 0.55; // radians left open at the bottom for the tassel
  for (let i = 0; i < count; i += 1) {
    const a = Math.PI / 2 + gap / 2 + (i / (count - 1)) * (Math.PI * 2 - gap);
    out += `<circle cx="${(cx + radius * Math.cos(a)).toFixed(2)}" cy="${(cy + radius * Math.sin(a)).toFixed(2)}" r="${size}" fill="${fill}"/>`;
  }
  return out;
}

/** The emblem: eight-point star, misbaha ring and crescent, centred at 512,512. */
function emblem({ gold = 'url(#gold)', scale = 1, mono = false } = {}) {
  const s = scale;
  const stroke = mono ? '#FFFFFF' : gold;
  const fill = mono ? '#FFFFFF' : gold;
  return `
  <g transform="translate(512 512) scale(${s}) translate(-512 -512)">
    <polygon points="${star(512, 512, 330, 268)}" fill="none" stroke="${stroke}" stroke-width="22" stroke-linejoin="round"/>
    <circle cx="512" cy="512" r="236" fill="none" stroke="${stroke}" stroke-width="6" opacity="${mono ? 1 : 0.55}"/>
    ${beads(512, 512, 196, 33, 15, fill)}
    <circle cx="512" cy="728" r="20" fill="${fill}"/>
    <path d="M500 748 L524 748 L548 842 L476 842 Z" fill="${fill}"/>
    <path d="M560 400 A120 120 0 1 0 600 600 A96 96 0 1 1 560 400 Z" fill="${fill}"/>
    <path d="M612 452 l9 19 21 3 -15 15 4 21 -19 -10 -19 10 4 -21 -15 -15 21 -3 Z" fill="${fill}"/>
  </g>`;
}

const defs = `
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="75%">
      <stop offset="0" stop-color="#1A5A44"/>
      <stop offset="0.55" stop-color="#0E3528"/>
      <stop offset="1" stop-color="#07170F"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF0BE"/>
      <stop offset="0.45" stop-color="#E7C062"/>
      <stop offset="1" stop-color="#A97C25"/>
    </linearGradient>
    <pattern id="girih" width="128" height="128" patternUnits="userSpaceOnUse">
      <g stroke="#D9B45A" stroke-width="2" fill="none" opacity="0.5">
        <rect x="32" y="32" width="64" height="64"/>
        <rect x="32" y="32" width="64" height="64" transform="rotate(45 64 64)"/>
      </g>
    </pattern>
  </defs>`;

const svg = (body, background = true) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${defs}
  ${background ? '<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="1024" fill="url(#girih)" opacity="0.08"/>' : ''}
  ${body}
</svg>`;

const outputs = [
  { file: 'icon.png', size: 1024, markup: svg(emblem({ scale: 1.08 })), transparent: false },
  { file: 'adaptive-icon.png', size: 1024, markup: svg(emblem({ scale: 0.82 }), false), transparent: true },
  { file: 'adaptive-icon-mono.png', size: 1024, markup: svg(emblem({ scale: 0.82, mono: true }), false), transparent: true },
  { file: 'splash-icon.png', size: 1024, markup: svg(emblem({ scale: 1.2 }), false), transparent: true },
  { file: 'favicon.png', size: 96, markup: svg(emblem({ scale: 1.12 })), transparent: false },
  { file: 'notification-icon.png', size: 96, markup: svg(emblem({ scale: 1.14, mono: true }), false), transparent: true },
];

await mkdir(assets, { recursive: true });
const browser = await chromium.launch();
try {
  for (const output of outputs) {
    const page = await browser.newPage({ viewport: { width: output.size, height: output.size }, deviceScaleFactor: 1 });
    const html = `<!doctype html><html><body style="margin:0;background:transparent">
      <img src="data:image/svg+xml;base64,${Buffer.from(output.markup).toString('base64')}" width="${output.size}" height="${output.size}" style="display:block"/>
    </body></html>`;
    await page.setContent(html);
    await page.waitForFunction(() => Array.from(document.images).every((image) => image.complete));
    const buffer = await page.screenshot({ omitBackground: output.transparent, clip: { x: 0, y: 0, width: output.size, height: output.size } });
    await writeFile(path.join(assets, output.file), buffer);
    await page.close();
    console.log(`wrote assets/${output.file}`);
  }
} finally {
  await browser.close();
}
