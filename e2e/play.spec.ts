import { cellIn, enemyCells, enemyWaters, expect, startBattle, test, yourWaters } from './game.ts';

test('wins a battle, saves the score and finds it again', async ({ page }) => {
  await startBattle(page);
  const { ships } = await enemyCells(page);
  for (const cell of ships) {
    await cellIn(enemyWaters(page), cell).click();
    await page.clock.runFor(1000);
  }
  const result = page.getByRole('dialog', { name: 'You won' });
  await expect(result).toContainText('in 17 shots');
  await result.getByLabel('Name for the high scores').fill('Ada');
  await result.getByRole('button', { name: 'Save score' }).click();
  await expect(result.getByRole('row', { name: /1 Ada 17 Probability/ })).toBeVisible();

  await page.goto('/');
  await page.reload();
  await expect(page.getByRole('link', { name: 'Resume battle' })).toHaveCount(0);
  await page.getByRole('button', { name: 'High scores' }).click();
  await expect(page.getByRole('row', { name: /1 Ada 17 Probability/ })).toBeVisible();
});

test('the AI answers each shot, and extra clicks cost nothing', async ({ page }) => {
  await startBattle(page);
  const { ships, empty } = await enemyCells(page);
  const shots = page.getByText(/^\d+ shots$/);
  await cellIn(enemyWaters(page), empty).click();
  await expect(page.getByRole('status')).toContainText('Probability is searching your waters');

  // During the AI's turn.
  await cellIn(enemyWaters(page), ships[0] ?? 0).click({ force: true });
  await expect(shots).toHaveText(['1 shots', '0 shots']);
  await page.clock.runFor(1000);
  await expect(page.getByRole('status')).toContainText('Your turn');
  await expect(shots).toHaveText(['1 shots', '1 shots']);

  // On a used cell.
  await cellIn(enemyWaters(page), empty).click({ force: true });
  await expect(shots).toHaveText(['1 shots', '1 shots']);
  await expect(page.getByRole('status')).toContainText('Your turn');
});

test('a reload resumes the battle, even during the AI’s turn', async ({ page }) => {
  await startBattle(page);
  const { empty } = await enemyCells(page);
  await cellIn(enemyWaters(page), empty).click();
  await page.reload();
  await expect(cellIn(enemyWaters(page), empty)).toHaveAccessibleName(/miss/);
  await page.clock.runFor(1000);
  await expect(page.getByRole('status')).toContainText('Your turn');

  await page.goto('/#/home');
  await page.getByRole('link', { name: 'Resume battle' }).click();
  await expect(cellIn(enemyWaters(page), empty)).toHaveAccessibleName(/miss/);
});

test('starts with defaults when the stored data is corrupt', async ({ page }) => {
  await page.addInitScript(() => {
    for (const key of ['game', 'scores', 'settings']) {
      localStorage.setItem(`battleship:${key}`, '{"broken":');
    }
  });
  await page.goto('/#/battle');
  await expect(page.getByRole('link', { name: 'Play', exact: true })).toBeVisible();
});

test('the AI’s view marks its next target', async ({ page }) => {
  await startBattle(page);
  const heat = page.locator('.waters-yours .heat');
  await expect(heat).toHaveCount(0);
  await page.getByLabel('Show the AI’s view').check();
  await expect(heat).toHaveCount(1);
  await expect(yourWaters(page).locator('[data-top]').first()).toBeAttached();
  await page.reload();
  await expect(page.getByLabel('Show the AI’s view')).toBeChecked();
});
