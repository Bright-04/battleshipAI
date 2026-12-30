import { test as base, type Page } from '@playwright/test';
import { cellsOf } from '../src/game/fleet.ts';
import { type Cell, cellName, type Fleet } from '../src/game/types.ts';

export { expect } from '@playwright/test';

/** Fails a test when the page logs an error, which includes blocked content. */
export const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(String(error)));
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
      await use(errors);
      if (errors.length > 0) throw new Error(`The page logged errors:\n${errors.join('\n')}`);
    },
    { auto: true },
  ],
});

export const enemyWaters = (page: Page) => page.getByRole('grid', { name: 'Enemy waters' });
export const yourWaters = (page: Page) => page.getByRole('grid', { name: 'Your waters' });

/** A cell of a board, whatever has happened to it. */
export const cellIn = (grid: ReturnType<typeof enemyWaters>, cell: Cell) =>
  grid.getByRole('button', { name: new RegExp(`^${cellName(cell)},`) });

/** Starts a battle on a clock that the test controls. */
export async function startBattle(page: Page): Promise<void> {
  await page.clock.install();
  await page.goto('/#/deploy');
  await page.getByRole('button', { name: 'Random' }).click();
  await page.getByRole('button', { name: /^Start against/ }).click();
}

/** The enemy's ship cells, read from the saved battle, and one empty cell. */
export async function enemyCells(page: Page): Promise<{ ships: Cell[]; empty: Cell }> {
  const fleets: Fleet[] = await page.evaluate(
    () => JSON.parse(localStorage.getItem('battleship:game') ?? '').fleets,
  );
  const ships = (fleets[1] ?? []).flatMap((placement) => cellsOf(placement) ?? []);
  const empty = Array.from({ length: 100 }, (_, cell) => cell).find((c) => !ships.includes(c));
  return { ships, empty: empty ?? 0 };
}
