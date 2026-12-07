#!/usr/bin/env node
// Draws public/og.png, the picture shown when a link to the site is shared.
// Run `node scripts/og.mjs` again after changing the name or the line below it.

import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const name = 'Sakthi Saravanan';
const line = 'Blog, working notes and projects.';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#13120f"/>
  <rect x="80" y="80" width="56" height="6" fill="#ff8a4c"/>
  <text x="80" y="330" font-family="Georgia, 'Times New Roman', serif" font-size="104" fill="#ebe6da" letter-spacing="-3">${name}<tspan fill="#ff8a4c">.</tspan></text>
  <text x="84" y="410" font-family="Georgia, 'Times New Roman', serif" font-size="40" fill="#989284">${line}</text>
  <text x="84" y="552" font-family="Menlo, Monaco, monospace" font-size="24" fill="#989284" letter-spacing="1">✎ blog   ◇ notes   ▸ projects</text>
</svg>`;

const out = fileURLToPath(new URL('../public/og.png', import.meta.url));
await sharp(Buffer.from(svg)).png().toFile(out);
console.log(`Wrote ${out}`);
