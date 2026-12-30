import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { cellIn, enemyCells, enemyWaters, expect, startBattle, test, yourWaters } from './game.ts';

async function check(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
}

for (const viewport of [
  { width: 360, height: 640 },
  { width: 1280, height: 720 },
]) {
  test.describe(`${viewport.width} px wide`, () => {
    test.use({ viewport });

    test('start, help and scores', async ({ page }) => {
      await page.goto('/');
      await check(page);
      for (const name of ['How to play', 'High scores']) {
        await page.getByRole('button', { name }).click();
        await check(page);
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toHaveCount(0);
      }
    });

    test('placing ships', async ({ page }) => {
      await page.goto('/#/deploy');
      await cellIn(yourWaters(page), 0).click();
      await check(page);
    });

    test('a battle', async ({ page }) => {
      await startBattle(page);
      const { ships, empty } = await enemyCells(page);
      await page.getByLabel('Show the AI’s view').check();
      for (const cell of [ships[0] ?? 0, empty]) {
        await cellIn(enemyWaters(page), cell).click();
        await page.clock.runFor(1000);
      }
      await check(page);
    });

    test('AI vs AI', async ({ page }) => {
      await page.goto('/#/watch');
      await expect(page.getByText('3 shots taken').first()).toBeVisible();
      await page.getByRole('button', { name: 'Pause' }).click();
      await check(page);
    });
  });
}
