import { shipAt, sunkShips } from '../game/battle.ts';
import { cellsOf, lengthOf, lineOf } from '../game/fleet.ts';
import { CELLS, type Cell, type Side } from '../game/types.ts';

/**
 * Everything an AI may use: the answers to its own shots. It never receives the fleet, so it
 * cannot peek.
 */
export type Knowledge = {
  misses: ReadonlySet<Cell>;
  /** Hits on ships that are still afloat. */
  openHits: ReadonlySet<Cell>;
  /** Cells of sunk ships, which are shown to the attacker. */
  sunk: ReadonlySet<Cell>;
  /** Lengths of the ships still afloat. */
  remaining: readonly number[];
};

export function observe(side: Side): Knowledge {
  const sunkFleet = sunkShips(side);
  const sunk = new Set(sunkFleet.flatMap((placement) => cellsOf(placement) ?? []));
  const isHit = (cell: Cell) => shipAt(side.fleet, cell) !== undefined;
  return {
    misses: new Set(side.shots.filter((cell) => !isHit(cell))),
    openHits: new Set(side.shots.filter((cell) => isHit(cell) && !sunk.has(cell))),
    sunk,
    remaining: side.fleet
      .filter((placement) => !sunkFleet.includes(placement))
      .map((placement) => lengthOf(placement.ship))
      .sort((a, b) => b - a),
  };
}

export const isUsed = (known: Knowledge, cell: Cell): boolean =>
  known.misses.has(cell) || known.openHits.has(cell) || known.sunk.has(cell);

const linesByLength = new Map<number, readonly Cell[][]>();

/** Every position on an empty board for a ship of this length. */
function allLines(length: number): readonly Cell[][] {
  let lines = linesByLength.get(length);
  if (!lines) {
    lines = [false, true].flatMap((vertical) =>
      Array.from({ length: CELLS }, (_, start) => lineOf(start, length, vertical)).filter(
        (line) => line !== null,
      ),
    );
    linesByLength.set(length, lines);
  }
  return lines;
}

/** The positions a ship of this length could still have. */
export function possibleLines(known: Knowledge, length: number): Cell[][] {
  return allLines(length).filter((line) =>
    line.every((cell) => !known.misses.has(cell) && !known.sunk.has(cell)),
  );
}
