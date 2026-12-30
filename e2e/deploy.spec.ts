import type { Locator, Page } from '@playwright/test';
import { cellIn, expect, test, yourWaters } from './game.ts';

const centre = async (locator: Locator) => {
  const box = await locator.boundingBox();
  if (!box) throw new Error('Not visible');
  return [box.x + box.width / 2, box.y + box.height / 2] as const;
};

async function drag(page: Page, from: Locator, to: readonly [number, number]) {
  await page.mouse.move(...(await centre(from)));
  await page.mouse.down();
  await page.mouse.move(...to, { steps: 8 });
  await page.mouse.up();
}

const shipCells = (page: Page, ship: string) =>
  yourWaters(page).getByRole('button', { name: new RegExp(`, ${ship}$`) });
const names = (locator: Locator) =>
  locator.evaluateAll((cells) => cells.map((c) => c.ariaLabel?.split(',')[0]));

test.beforeEach(async ({ page }) => {
  await page.goto('/#/deploy');
});

test('drags a ship onto the board, then to another place', async ({ page }) => {
  const water = yourWaters(page);
  await drag(page, page.getByRole('button', { name: /^Cruiser/ }), await centre(cellIn(water, 22)));
  expect(await names(shipCells(page, 'Cruiser'))).toEqual(['C3', 'C4', 'C5']);
  // Grabbed by its middle, the ship keeps the same grip.
  await drag(page, cellIn(water, 23), await centre(cellIn(water, 55)));
  expect(await names(shipCells(page, 'Cruiser'))).toEqual(['F5', 'F6', 'F7']);
});

test('a bad drop puts the ship back', async ({ page }) => {
  const water = yourWaters(page);
  await cellIn(water, 0).click(); // The carrier covers A1 to A5.
  await cellIn(water, 40).click(); // The battleship covers E1 to E4.
  await drag(page, cellIn(water, 40), await centre(cellIn(water, 1)));
  await expect(page.getByRole('status')).toContainText('does not fit there');
  expect(await names(shipCells(page, 'Battleship'))).toEqual(['E1', 'E2', 'E3', 'E4']);

  await drag(page, cellIn(water, 40), [5, 5]);
  await expect(page.getByRole('status')).toContainText('Drop ships on the board');
  expect(await names(shipCells(page, 'Battleship'))).toEqual(['E1', 'E2', 'E3', 'E4']);
  await expect(shipCells(page, 'Carrier')).toHaveCount(5);
});

test('the keyboard still works after a drag', async ({ page }) => {
  const water = yourWaters(page);
  await drag(page, page.getByRole('button', { name: /^Cruiser/ }), await centre(cellIn(water, 22)));
  await cellIn(water, 70).focus();
  await page.keyboard.press('Enter');
  expect(await names(shipCells(page, 'Carrier'))).toEqual(['H1', 'H2', 'H3', 'H4', 'H5']);
});

test('a quick drop lands where the pointer was released', async ({ page }) => {
  const from = await centre(page.getByRole('button', { name: /^Cruiser/ }));
  const to = await centre(cellIn(yourWaters(page), 22));
  // The release arrives before the page can react to any movement.
  await page.getByRole('button', { name: /^Cruiser/ }).evaluate(
    (ship, [down, up]) => {
      const send = (
        type: string,
        [clientX, clientY]: readonly [number, number],
        target: EventTarget,
      ) => target.dispatchEvent(new PointerEvent(type, { clientX, clientY, bubbles: true }));
      send('pointerdown', down, ship);
      return new Promise<void>((done) =>
        setTimeout(() => {
          send('pointermove', up, window);
          send('pointerup', up, window);
          done();
        }, 100),
      );
    },
    [from, to] as const,
  );
  await expect(shipCells(page, 'Cruiser')).toHaveCount(3);
  expect(await names(shipCells(page, 'Cruiser'))).toEqual(['C3', 'C4', 'C5']);
});

test('places the fleet by keyboard only', async ({ page }) => {
  await cellIn(yourWaters(page), 0).focus();
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight', 'Tab']) {
    await page.keyboard.press('Enter');
    await page.keyboard.press(key);
    // The carrier and battleship lie flat, the other three stand up.
    if (await page.getByText('Place your Cruiser').isVisible()) await page.keyboard.press('r');
  }
  expect(await names(shipCells(page, 'Battleship'))).toEqual(['B1', 'B2', 'B3', 'B4']);
  expect(await names(shipCells(page, 'Cruiser'))).toEqual(['C1', 'D1', 'E1']);
  expect(await names(shipCells(page, 'Destroyer'))).toEqual(['C3', 'D3']);
  await expect(page.getByRole('button', { name: /^Start against/ })).toBeEnabled();
});

test('starts only with a complete fleet', async ({ page }) => {
  const start = page.getByRole('button', { name: /^Start against/ });
  await expect(start).toBeDisabled();
  await page.getByRole('button', { name: 'Random' }).click();
  await expect(start).toBeEnabled();
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(start).toBeDisabled();
});

test.describe('with touch', () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 640 } });

  test('taps place a ship and turn it', async ({ page }) => {
    const water = yourWaters(page);
    await page.getByRole('button', { name: /^Destroyer/ }).tap();
    await cellIn(water, 44).tap();
    expect(await names(shipCells(page, 'Destroyer'))).toEqual(['E5', 'E6']);
    await cellIn(water, 44).tap();
    await cellIn(water, 44).tap();
    expect(await names(shipCells(page, 'Destroyer'))).toEqual(['E5', 'F5']);
  });
});
