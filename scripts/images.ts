/** Draws the README's mockups and the link preview from the real game: `npm run images`. */
import { type Browser, chromium, type Page } from '@playwright/test';
import { preview } from 'vite';

const OUT = 'docs/images';
const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

const server = await preview({ preview: { port: 4199, strictPort: true } });
const base = server.resolvedUrls?.local[0];
if (!base) throw new Error('The preview server did not start');

type Shot = { viewport: { width: number; height: number }; seed: number };

/** Opens the game with a fixed random sequence, so that the pictures stay the same. */
async function open(browser: Browser, { viewport, seed }: Shot): Promise<Page> {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
  await page.addInitScript((start) => {
    let state = start;
    Math.random = () => {
      state = (state * 48271) % 2147483647;
      return state / 2147483647;
    };
    localStorage.setItem('battleship:settings', JSON.stringify({ heatmap: true, sound: false }));
  }, seed);
  await page.clock.install();
  return page;
}

async function capture(page: Page): Promise<string> {
  // Animations run on real time, not on the page's clock.
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
        .map((animation) => animation.finished),
    ),
  );
  const png = await page.screenshot();
  return `data:image/png;base64,${png.toString('base64')}`;
}

async function battle(browser: Browser, shot: Shot, turns: number): Promise<string> {
  const page = await open(browser, shot);
  await page.goto(`${base}#/deploy`);
  await page.getByRole('button', { name: 'Random' }).click();
  await page.getByRole('button', { name: /^Start/ }).click();
  const free = page.locator('.waters-enemy .cell:not([data-state])');
  for (let i = 0; i < turns; i++) {
    await free.nth((i * 41 + 13) % (100 - i)).click();
    await page.clock.runFor(1000);
  }
  await page.mouse.move(0, 0);
  await page.clock.runFor(500);
  return capture(page);
}

async function hunt(browser: Browser, shot: Shot, time: number): Promise<string> {
  const page = await open(browser, shot);
  await page.goto(base ?? '');
  for (let passed = 0; passed < time; passed += 100) await page.clock.runFor(100);
  return capture(page);
}

async function watch(browser: Browser, shot: Shot, time: number): Promise<string> {
  const page = await open(browser, shot);
  await page.goto(`${base}#/watch`);
  for (let passed = 0; passed < time; passed += 100) await page.clock.runFor(100);
  return capture(page);
}

async function deploy(browser: Browser, shot: Shot): Promise<string> {
  const page = await open(browser, shot);
  await page.goto(`${base}#/deploy`);
  await page.getByRole('button', { name: /^B2,/ }).click();
  await page.keyboard.press('r');
  await page.getByRole('button', { name: /^D4,/ }).click();
  await page.getByRole('button', { name: /^E7,/ }).click();
  await page.getByRole('button', { name: /^C9,/ }).hover();
  return capture(page);
}

const STYLE = `
  * { box-sizing: border-box; margin: 0 }
  body { background: transparent; font-family: Barlow, sans-serif }
  .stage { position: relative; display: inline-block; padding: 56px 72px 64px; border-radius: 28px;
    background: radial-gradient(90% 120% at 75% 0, #1b5361, #0d2a33 60%, #091c23) }
  .laptop { width: 1000px }
  .laptop .lid { padding: 14px 14px 18px; border-radius: 20px 20px 0 0; background: #1c2528; box-shadow: 0 0 0 1px #3b4a4e, 0 40px 60px -20px #0009 }
  .laptop img { display: block; width: 100%; border-radius: 6px }
  .laptop .base { position: relative; height: 20px; margin: 0 -56px; border-radius: 3px 3px 18px 18px; background: linear-gradient(#aebabb, #6d7a7c) }
  .laptop .base::after { content: ''; position: absolute; left: 50%; width: 150px; height: 8px; translate: -50%; border-radius: 0 0 8px 8px; background: #57646699 }
  .phone { padding: 9px; border-radius: 40px; background: #1c2528; box-shadow: 0 0 0 1px #55666b, 0 30px 50px -12px #000c }
  .phone img { display: block; width: 100%; border-radius: 31px }
  .front { position: absolute; right: 36px; bottom: 30px; width: 262px }
`;
const laptop = (src: string) =>
  `<div class="laptop"><div class="lid"><img src="${src}"></div><div class="base"></div></div>`;
const phone = (src: string, className = '') =>
  `<div class="phone ${className}"><img src="${src}"></div>`;

async function compose(browser: Browser, file: string, html: string, scale = 1.6) {
  const page = await browser.newPage({
    viewport: { width: 1600, height: 1400 },
    deviceScaleFactor: scale,
  });
  await page.setContent(`<style>${STYLE}</style>${html}`);
  await page.locator('.stage').screenshot({ path: file, omitBackground: true });
}

const browser = await chromium.launch();
const [wide, tall, home, placing, watching, phoneHome] = await Promise.all([
  battle(browser, { viewport: DESKTOP, seed: 11 }, 17),
  battle(browser, { viewport: PHONE, seed: 23 }, 12),
  hunt(browser, { viewport: DESKTOP, seed: 5 }, 8000),
  deploy(browser, { viewport: PHONE, seed: 3 }),
  watch(browser, { viewport: DESKTOP, seed: 8 }, 11000),
  hunt(browser, { viewport: PHONE, seed: 5 }, 8000),
]);

await Promise.all([
  compose(
    browser,
    `${OUT}/hero.png`,
    `<div class="stage" style="padding-right: 290px">${laptop(wide)}${phone(tall, 'front')}</div>`,
  ),
  compose(browser, `${OUT}/watch.png`, `<div class="stage">${laptop(watching)}</div>`, 1.2),
  compose(browser, `${OUT}/home.png`, `<div class="stage">${laptop(home)}</div>`, 1.2),
  compose(
    browser,
    `${OUT}/phones.png`,
    `<div class="stage" style="display: inline-flex; gap: 44px">${[phoneHome, placing, tall]
      .map((src) => phone(src).replace('class="phone "', 'class="phone" style="width: 290px"'))
      .join('')}</div>`,
    1.3,
  ),
  compose(
    browser,
    'public/social.png',
    `<div class="stage" style="width: 1200px; height: 630px; overflow: hidden; border-radius: 0; padding: 46px 0 0 100px">${laptop(home)}</div>`,
    1,
  ),
]);
await browser.close();
await server.close();
