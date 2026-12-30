import { expect, test } from './game.ts';

test('plays without a connection after one visit', async ({ page, context, browserName }) => {
  test.skip(browserName === 'firefox', 'Playwright cannot take Firefox’s service worker offline');
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('link', { name: 'Play', exact: true }).click();
  await page.getByRole('button', { name: 'Random' }).click();
  await page.getByRole('button', { name: /^Start against/ }).click();
  await expect(page.getByRole('grid', { name: 'Enemy waters' })).toBeVisible();
  const fonts = await page.evaluate(() => document.fonts.check('600 20px "Barlow Condensed"'));
  expect(fonts).toBe(true);
});
