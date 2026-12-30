import type { Random } from './random.ts';
import {
  CELLS,
  type Cell,
  columnOf,
  type Fleet,
  isOnBoard,
  type Placement,
  rowOf,
  SHIPS,
  type ShipId,
  SIZE,
} from './types.ts';

export function lengthOf(ship: ShipId): number {
  return SHIPS.find((kind) => kind.id === ship)?.length ?? 0;
}

/** The cells of a straight line, or null when it leaves the board. */
export function lineOf(start: Cell, length: number, vertical: boolean): Cell[] | null {
  if (!isOnBoard(start)) return null;
  const from = vertical ? rowOf(start) : columnOf(start);
  if (from + length > SIZE) return null;
  return Array.from({ length }, (_, i) => start + i * (vertical ? SIZE : 1));
}

/** The cells a ship covers, bow first, or null when it leaves the board. */
export function cellsOf({ ship, start, vertical }: Placement): Cell[] | null {
  return lineOf(start, lengthOf(ship), vertical);
}

/** Whether a ship fits. Its own old position, if it has one, does not count. */
export function canPlace(fleet: Fleet, placement: Placement): boolean {
  const cells = cellsOf(placement);
  if (!cells) return false;
  return fleet.every(
    (other) =>
      other.ship === placement.ship || !cellsOf(other)?.some((cell) => cells.includes(cell)),
  );
}

export function place(fleet: Fleet, placement: Placement): Fleet {
  return [...remove(fleet, placement.ship), placement];
}

export function remove(fleet: Fleet, ship: ShipId): Fleet {
  return fleet.filter((other) => other.ship !== ship);
}

export function isComplete(fleet: Fleet): boolean {
  return (
    fleet.length === SHIPS.length &&
    SHIPS.every(({ id }) => fleet.some((placement) => placement.ship === id)) &&
    fleet.every((placement) => canPlace(fleet, placement))
  );
}

export function randomFleet(random: Random): Fleet {
  let fleet: Fleet = [];
  for (const { id } of SHIPS) {
    let placement: Placement;
    do {
      placement = {
        ship: id,
        start: Math.floor(random() * CELLS),
        vertical: random() < 0.5,
      };
    } while (!canPlace(fleet, placement));
    fleet = place(fleet, placement);
  }
  return fleet;
}
