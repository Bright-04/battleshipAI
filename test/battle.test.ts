import { describe, expect, test } from 'vitest';
import { fire, shipAt, startBattle, sunkShips } from '../src/game/battle.ts';
import { cellsOf } from '../src/game/fleet.ts';
import type { Battle, Fleet } from '../src/game/types.ts';

/** One ship per row, from the left: carrier in row 0 down to destroyer in row 4. */
const FLEET: Fleet = [
  { ship: 'carrier', start: 0, vertical: false },
  { ship: 'battleship', start: 10, vertical: false },
  { ship: 'cruiser', start: 20, vertical: false },
  { ship: 'submarine', start: 30, vertical: false },
  { ship: 'destroyer', start: 40, vertical: false },
];
const TARGETS = FLEET.flatMap((p) => cellsOf(p)!);

describe('a battle', () => {
  test('the player goes first and turns alternate, hit or miss', () => {
    const start = startBattle(FLEET, FLEET);
    expect(start.turn).toBe(0);
    const afterHit = fire(start, 0);
    expect(afterHit.turn).toBe(1);
    expect(afterHit.sides[1].shots).toEqual([0]);
    expect(fire(afterHit, 99).turn).toBe(0);
  });

  test('a used cell or a cell off the board costs no turn', () => {
    const battle = fire(fire(startBattle(FLEET, FLEET), 5), 5);
    expect(fire(battle, 5)).toBe(battle);
    for (const cell of [-1, 100, 0.5, Number.NaN]) expect(fire(battle, cell)).toBe(battle);
  });

  test('a ship sinks with its last cell', () => {
    const almost = { fleet: FLEET, shots: [40] };
    expect(sunkShips(almost)).toEqual([]);
    expect(sunkShips({ fleet: FLEET, shots: [41, 40] }).map((p) => p.ship)).toEqual(['destroyer']);
  });

  test('sinking the whole fleet wins and ends the battle', () => {
    let battle: Battle = startBattle(FLEET, FLEET);
    TARGETS.forEach((target, i) => {
      expect(battle.winner).toBeNull();
      battle = fire(battle, target);
      if (i < TARGETS.length - 1) battle = fire(battle, 99 - i);
    });
    expect(battle.winner).toBe(0);
    expect(fire(battle, 99)).toBe(battle);
  });

  test('finds the ship on a cell', () => {
    expect(shipAt(FLEET, 12)?.ship).toBe('battleship');
    expect(shipAt(FLEET, 14)).toBeUndefined();
  });
});
