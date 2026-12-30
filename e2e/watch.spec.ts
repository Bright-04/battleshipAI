import { expect, test } from './game.ts';

test('two AIs play to the end, and pause on request', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#/watch');
  const shots = page.getByText(/^\d+ shots? taken$/);
  await page.clock.runFor(500);
  await page.getByRole('button', { name: 'Pause' }).click();
  const paused = await shots.allTextContents();
  await page.clock.runFor(5000);
  await expect(shots).toHaveText(paused);

  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Fast').check();
  // Each shot sets the next timer after React has drawn, so time moves in steps.
  await expect(async () => {
    await page.clock.runFor(100);
    await expect(page.getByRole('status')).toContainText(/wins in \d+ shots/, { timeout: 1 });
  }).toPass({ timeout: 25_000, intervals: [0] });
  await page.getByRole('button', { name: 'New battle' }).click();
  await expect(shots).toHaveText(['0 shots taken', '0 shots taken']);
});
