/** Draws the PNG icons from public/favicon.svg: `npm run icons`. */
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const svg = readFileSync('public/favicon.svg', 'utf8');
const ICONS = [
  { file: 'public/icons/icon-192.png', size: 192, inset: 0 },
  { file: 'public/icons/icon-512.png', size: 512, inset: 0 },
  // Phones cut these two into their own shape, so the background fills the square.
  { file: 'public/icons/maskable-512.png', size: 512, inset: 10 },
  { file: 'public/icons/apple-touch-icon.png', size: 180, inset: 4 },
  { file: 'src-tauri/app-icon.png', size: 1024, inset: 0 },
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const { file, size, inset } of ICONS) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<body style="margin:0;padding:${inset}%;box-sizing:border-box;height:100vh;` +
      `background:${inset ? '#07161c' : 'transparent'}">${svg}</body>`,
  );
  await page.screenshot({ path: file, omitBackground: true });
}
await browser.close();
