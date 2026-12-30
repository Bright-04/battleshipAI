import { describe, expect, test } from 'vitest';
import { canPlace, cellsOf, isComplete, randomFleet } from '../src/game/fleet.ts';
import { seeded } from '../src/game/random.ts';
import { cellAt, type Fleet } from '../src/game/types.ts';

describe('placing ships', () => {
  test('a horizontal ship covers neighbouring columns', () => {
    expect(cellsOf({ ship: 'cruiser', start: cellAt(2, 4), vertical: false })).toEqual([
      24, 25, 26,
    ]);
  });

  test('a vertical ship covers neighbouring rows', () => {
    expect(cellsOf({ ship: 'cruiser', start: cellAt(2, 4), vertical: true })).toEqual([24, 34, 44]);
  });

  test('a ship does not wrap onto the next row or leave the board', () => {
    expect(cellsOf({ ship: 'carrier', start: cellAt(0, 5), vertical: false })).not.toBeNull();
    expect(cellsOf({ ship: 'carrier', start: cellAt(0, 6), vertical: false })).toBeNull();
    expect(cellsOf({ ship: 'carrier', start: cellAt(6, 0), vertical: true })).toBeNull();
    expect(cellsOf({ ship: 'destroyer', start: -1, vertical: false })).toBeNull();
    expect(cellsOf({ ship: 'destroyer', start: 1.5, vertical: false })).toBeNull();
  });

  test('ships may touch but not overlap', () => {
    const fleet: Fleet = [{ ship: 'cruiser', start: cellAt(0, 0), vertical: false }];
    expect(canPlace(fleet, { ship: 'destroyer', start: cellAt(1, 0), vertical: false })).toBe(true);
    expect(canPlace(fleet, { ship: 'destroyer', start: cellAt(0, 2), vertical: true })).toBe(false);
  });

  test('a ship can move over the cells it already covers', () => {
    const fleet: Fleet = [{ ship: 'cruiser', start: cellAt(0, 0), vertical: false }];
    expect(canPlace(fleet, { ship: 'cruiser', start: cellAt(0, 1), vertical: false })).toBe(true);
  });

  test('random fleets are complete and legal', () => {
    const random = seeded(1);
    for (let i = 0; i < 500; i++) expect(isComplete(randomFleet(random))).toBe(true);
  });

  test('a fleet with a missing, repeated or overlapping ship is not complete', () => {
    const fleet = randomFleet(seeded(2));
    expect(isComplete(fleet.slice(1))).toBe(false);
    expect(isComplete([...fleet.slice(1), fleet[1]!])).toBe(false);
    expect(isComplete(fleet.map((p) => ({ ...p, start: 0, vertical: false })))).toBe(false);
  });
});
